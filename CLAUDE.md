# VoiceQ API

Voice-activated task queue for 1000Problems. iOS app captures voice, transcribes on-device, sends to this API. Cowork cron executes bugs/tasks autonomously.

## Tech Stack
- Framework: Next.js 15 (App Router)
- Language: TypeScript
- Database: Neon PostgreSQL (`@neondatabase/serverless`)
- Hosting: Vercel (free tier)
- Auth: Single API key in `X-API-Key` header

## Project Structure
```
src/
  app/
    page.tsx              -- Landing/status page
    api/
      tasks/
        route.ts          -- POST (create task), GET (list with filters)
        [id]/
          route.ts        -- GET (single task), PATCH (update status)
        history/
          route.ts        -- GET (completed/failed tasks)
      projects/
        route.ts          -- GET (list active projects)
  lib/
    db.ts                 -- Neon connection + query helpers
    auth.ts               -- API key validation middleware
    types.ts              -- Shared TypeScript types
```

## Database Schema

### voice_tasks
```sql
CREATE TABLE voice_tasks (
    id              SERIAL PRIMARY KEY,
    project_name    VARCHAR(100) NOT NULL,
    task_type       VARCHAR(20) NOT NULL CHECK (task_type IN ('bug', 'task', 'feature')),
    transcription   TEXT NOT NULL,
    status          VARCHAR(20) NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending', 'in_progress', 'completed', 'waiting_for_review', 'failed')),
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    started_at      TIMESTAMP WITH TIME ZONE,
    completed_at    TIMESTAMP WITH TIME ZONE,
    execution_notes TEXT,
    error_message   TEXT,
    execution_id    VARCHAR(50)
);

CREATE INDEX idx_voice_tasks_status ON voice_tasks(status);
CREATE INDEX idx_voice_tasks_project ON voice_tasks(project_name);
```

### projects
```sql
CREATE TABLE projects (
    id              SERIAL PRIMARY KEY,
    name            VARCHAR(100) NOT NULL UNIQUE,
    display_name    VARCHAR(100) NOT NULL,
    github_repo     VARCHAR(200) NOT NULL,
    is_active       BOOLEAN DEFAULT true
);

INSERT INTO projects (name, display_name, github_repo) VALUES
    ('vybe', 'Vybe PM', 'esotopic/Vybe'),
    ('b3tz', 'B3tz', 'esotopic/B3tz'),
    ('rubberjoints', 'RubberJointsAI', 'esotopic/RubberJointsAI'),
    ('1000problems', '1000Problems', 'esotopic/1000problems-next'),
    ('gstack-review', 'GSTACK Review', 'esotopic/GstackReview');
```

## API Endpoints

### POST /api/tasks
Create a voice task.
Request: `{ "project_name": "b3tz", "task_type": "bug", "transcription": "The login button..." }`
Response (201): `{ "id": 1, "project_name": "b3tz", "task_type": "bug", "status": "pending", "created_at": "..." }`
Validation:
- transcription must be non-empty and >= 10 chars
- project_name must exist in projects table
- task_type must be one of: bug, task, feature
- Return 400 with error message on validation failure

### GET /api/tasks
List tasks with filters.
Query params: `?status=pending&project_name=b3tz`
Response (200): `{ "tasks": [...] }`

### GET /api/tasks/:id
Get single task.
Response (200): full task object
Response (404): `{ "error": "Task not found" }`

### PATCH /api/tasks/:id
Update task status (used by cron).
Request: `{ "status": "completed", "execution_notes": "Fixed in commit abc123" }`
Valid transitions: pending->in_progress, in_progress->completed, in_progress->failed, pending->waiting_for_review
Return 400 on invalid transition.

### GET /api/projects
List active projects.
Response (200): `{ "projects": [{ "name": "vybe", "display_name": "Vybe PM" }, ...] }`

### GET /api/tasks/history
Completed/failed tasks for history tab.
Query params: `?project_name=b3tz`
Response (200): `{ "tasks": [...] }` ordered by completed_at DESC

## Auth
Every API request must include `X-API-Key` header matching `VOICEQ_API_KEY` env var.
Return 401 `{ "error": "Unauthorized" }` if missing or invalid.
Exception: GET / (landing page) is public.

## Environment Variables
```
DATABASE_URL=postgresql://...@neon.tech/neondb?sslmode=require
VOICEQ_API_KEY=[generated-api-key]
```

## Deployment
- Auto-deploys on push to main via Vercel git integration
- Vercel project: voiceq-api

## Critical Implementation Notes (from GSTACK review)

1. Input validation is non-negotiable. Every POST/PATCH must validate all fields. Empty transcription, invalid project_name, bad task_type = 400.

2. State machine transitions must be enforced. PATCH /api/tasks/:id must check current status before allowing transition. No jumping from pending to completed.

3. Idempotency on cron pickup. When cron marks a task in_progress, use SELECT FOR UPDATE to lock the row. Add execution_id column. If task is already in_progress and started_at > 30 min ago, allow re-pickup (timeout recovery).

4. Rate limiting. Add rate limit: max 10 requests/min per API key. Return 429.

5. Error responses must be consistent. Always return `{ "error": "message" }` with appropriate HTTP status.

## State Machine
```
pending -> in_progress     (cron picks up bug/task)
pending -> waiting_for_review  (feature tasks)
in_progress -> completed   (execution succeeds)
in_progress -> failed      (execution fails or timeout >30min)
waiting_for_review -> pending  (developer re-queues after design)
failed -> pending          (manual retry)
```

## Conventions
- Use neon() from @neondatabase/serverless for all DB queries
- SQL template literals (tagged template) for parameterized queries
- No ORMs. Raw SQL only.
- All API responses are JSON
- Timestamps in ISO 8601 format
- Error responses: { "error": "Human-readable message" }

## Known Issues
- Neon free tier: cold start on first query (~500ms), 20 concurrent connections max
- Vercel free tier: 100 GB bandwidth, serverless function timeout 10s
