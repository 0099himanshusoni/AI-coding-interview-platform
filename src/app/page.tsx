import Link from "next/link"

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)]">
        <div className="flex items-center gap-2">
          <div className="size-8 rounded-lg bg-[var(--primary)] flex items-center justify-center text-white font-bold text-sm">C</div>
          <span className="font-semibold text-lg">CodeAI</span>
        </div>
        <nav className="flex items-center gap-4">
          <Link href="/problems" className="text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors">
            Problems
          </Link>
          <Link href="/login" className="text-sm px-4 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] font-medium hover:opacity-90 transition-opacity">
            Sign In
          </Link>
        </nav>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 py-24 text-center">
        <h1 className="text-5xl font-bold tracking-tight max-w-2xl">
          Ace Your{" "}
          <span className="text-[var(--primary)]">Coding Interviews</span>{" "}
          with AI
        </h1>
        <p className="mt-6 text-lg text-[var(--muted-foreground)] max-w-xl">
          Practice coding problems, get AI-powered hints and code reviews,
          analyze complexity, and simulate real interviews — all in one place.
        </p>
        <div className="mt-10 flex items-center gap-4">
          <Link
            href="/problems"
            className="px-6 py-3 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] font-medium hover:opacity-90 transition-opacity"
          >
            Start Practicing
          </Link>
          <Link
            href="/login"
            className="px-6 py-3 rounded-lg border border-[var(--border)] font-medium hover:bg-[var(--muted)] transition-colors"
          >
            Sign Up Free
          </Link>
        </div>

        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl w-full text-left">
          {[
            { title: "Coding Editor", desc: "Monaco-powered editor with multi-language support, themes, and keybindings." },
            { title: "AI Hints & Review", desc: "Get personalized hints and full code reviews powered by Groq LLMs." },
            { title: "Interview Simulation", desc: "Practice with timed mock interviews and get structured feedback." },
          ].map((f) => (
            <div key={f.title} className="p-6 rounded-xl border border-[var(--border)] bg-[var(--muted)]">
              <h3 className="font-semibold mb-2">{f.title}</h3>
              <p className="text-sm text-[var(--muted-foreground)]">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
