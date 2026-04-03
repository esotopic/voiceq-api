export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-950 to-zinc-900 text-white flex flex-col items-center justify-center px-6">
      <main className="max-w-2xl text-center space-y-8">
        <div className="flex items-center justify-center gap-3 mb-4">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="24" cy="24" r="22" stroke="#f97316" strokeWidth="2" fill="none" />
            <rect x="20" y="12" width="8" height="16" rx="4" fill="#f97316" />
            <path d="M14 24c0 5.5 4.5 10 10 10s10-4.5 10-10" stroke="#f97316" strokeWidth="2" strokeLinecap="round" fill="none" />
            <line x1="24" y1="36" x2="24" y2="40" stroke="#f97316" strokeWidth="2" strokeLinecap="round" />
            <line x1="19" y1="40" x2="29" y2="40" stroke="#f97316" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <h1 className="text-4xl font-bold tracking-tight">VoiceQ</h1>
        </div>

        <p className="text-xl text-zinc-300 leading-relaxed">
          Voice-activated task queue for the 1000Problems ecosystem. Capture bugs, tasks, and feature ideas on the go. AI executes them autonomously.
        </p>

        <div className="grid grid-cols-3 gap-6 pt-4">
          <div className="bg-zinc-800/50 rounded-xl p-5 border border-zinc-700/50">
            <div className="text-3xl mb-2">🎙️</div>
            <h3 className="font-semibold text-sm mb-1">Capture</h3>
            <p className="text-xs text-zinc-400">Open iOS app, pick project, speak your idea. Under 10 seconds.</p>
          </div>
          <div className="bg-zinc-800/50 rounded-xl p-5 border border-zinc-700/50">
            <div className="text-3xl mb-2">⚡</div>
            <h3 className="font-semibold text-sm mb-1">Execute</h3>
            <p className="text-xs text-zinc-400">Bugs and tasks run autonomously. Features park for design review.</p>
          </div>
          <div className="bg-zinc-800/50 rounded-xl p-5 border border-zinc-700/50">
            <div className="text-3xl mb-2">✅</div>
            <h3 className="font-semibold text-sm mb-1">Ship</h3>
            <p className="text-xs text-zinc-400">Changes committed, deployed, and marked done. Check your phone.</p>
          </div>
        </div>

        <div className="pt-6 flex flex-wrap justify-center gap-3 text-xs text-zinc-500">
          <span className="bg-zinc-800 px-3 py-1 rounded-full">Next.js</span>
          <span className="bg-zinc-800 px-3 py-1 rounded-full">Neon PostgreSQL</span>
          <span className="bg-zinc-800 px-3 py-1 rounded-full">Vercel</span>
          <span className="bg-zinc-800 px-3 py-1 rounded-full">SwiftUI</span>
          <span className="bg-zinc-800 px-3 py-1 rounded-full">Apple Speech</span>
        </div>

        <p className="text-sm text-zinc-600 pt-8">
          Part of <a href="https://1000problems.com" className="text-orange-500 hover:text-orange-400 underline">1000Problems</a>
        </p>
      </main>
    </div>
  );
}
