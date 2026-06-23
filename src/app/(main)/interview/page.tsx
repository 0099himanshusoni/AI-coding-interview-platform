"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

interface ProblemSummary {
  id: string
  title: string
  slug: string
  difficulty: string
}

interface PastSession {
  id: string
  type: string
  status: string
  startedAt: string
  problem: { title: string } | null
}

export default function InterviewPage() {
  const router = useRouter()
  const [difficulty, setDifficulty] = useState("BEGINNER")
  const [problems, setProblems] = useState<ProblemSummary[]>([])
  const [pastSessions, setPastSessions] = useState<PastSession[]>([])
  const [loaded, setLoaded] = useState(false)

  if (!loaded) {
    fetch("/api/interview/data")
      .then((r) => r.json())
      .then((d) => { setProblems(d.problems || []); setPastSessions(d.pastSessions || []); setLoaded(true) })
      .catch(() => setLoaded(true))
  }

  const startVoice = () => router.push(`/interview/voice?difficulty=${difficulty}`)
  const startHybrid = () => router.push(`/interview/hybrid?difficulty=${difficulty}`)
  const startPeer = () => router.push(`/interview/peer?difficulty=${difficulty}`)

  const difficultyColor = (d: string) => d === "EASY" ? "text-green-600" : d === "MEDIUM" ? "text-yellow-600" : "text-red-600"

  const filteredProblems = problems.filter((p) => {
    if (difficulty === "BEGINNER") return p.difficulty === "EASY"
    if (difficulty === "ADVANCED") return p.difficulty === "HARD"
    return true
  })

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-2">Interview Simulation</h1>
        <p className="text-[var(--muted-foreground)]">Choose your interview type and difficulty level.</p>
      </div>

      <div className="flex items-center gap-3 mb-6 p-4 rounded-lg border border-[var(--border)] bg-[var(--muted)]">
        <span className="text-sm font-medium">Interview Difficulty:</span>
        <div className="flex gap-1">
          {["BEGINNER", "INTERMEDIATE", "ADVANCED"].map((level) => (
            <button
              key={level}
              onClick={() => setDifficulty(level)}
              className={`px-4 py-1.5 text-sm rounded-lg font-medium transition-all ${
                difficulty === level
                  ? level === "BEGINNER"
                    ? "bg-green-600 text-white"
                    : level === "INTERMEDIATE"
                    ? "bg-yellow-600 text-white"
                    : "bg-red-600 text-white"
                  : "bg-[var(--background)] border border-[var(--border)] hover:bg-[var(--accent)]"
              }`}
            >
              {level.charAt(0) + level.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
        <span className="text-xs text-[var(--muted-foreground)] ml-2">
          {difficulty === "BEGINNER" ? "Basic arrays, loops, strings" : difficulty === "INTERMEDIATE" ? "Medium difficulty problems" : "Hard problems & complex algorithms"}
        </span>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-8">
        <button onClick={startVoice} className="p-5 rounded-lg border border-[var(--border)] hover:border-[var(--primary)] transition-colors group text-left">
          <div className="text-xl mb-1">🎤</div>
          <h2 className="text-base font-bold mb-1 group-hover:text-[var(--primary)]">Voice Interview</h2>
          <p className="text-xs text-[var(--muted-foreground)]">Resume-based AI voice interview at {difficulty.toLowerCase()} level.</p>
        </button>

        <button onClick={startHybrid} className="p-5 rounded-lg border border-[var(--border)] hover:border-[var(--primary)] transition-colors group text-left">
          <div className="text-xl mb-1">🎧</div>
          <h2 className="text-base font-bold mb-1 group-hover:text-[var(--primary)]">Hybrid Voice + Coding</h2>
          <p className="text-xs text-[var(--muted-foreground)]">AI talks + you code. Dual evaluation at {difficulty.toLowerCase()} level.</p>
        </button>

        <div className="p-5 rounded-lg border border-[var(--primary)] bg-[var(--accent)]">
          <div className="text-xl mb-1">💻</div>
          <h2 className="text-base font-bold mb-1 text-[var(--primary)]">Coding Interview</h2>
          <p className="text-xs text-[var(--muted-foreground)] mb-2">Select a problem below to start a coding interview.</p>
          <Link href="/generate" className="text-xs text-[var(--primary)] hover:underline">+ Generate custom problem</Link>
        </div>

        <button onClick={startPeer} className="p-5 rounded-lg border border-[var(--border)] hover:border-[var(--primary)] transition-colors group text-left">
          <div className="text-xl mb-1">👥</div>
          <h2 className="text-base font-bold mb-1 group-hover:text-[var(--primary)]">Peer Practice</h2>
          <p className="text-xs text-[var(--muted-foreground)]">Practice with a friend at {difficulty.toLowerCase()} level.</p>
        </button>
      </div>

      <div className="rounded-lg border border-[var(--border)] overflow-hidden mb-8">
        <div className="px-4 py-3 bg-[var(--muted)] border-b border-[var(--border)] flex items-center justify-between">
          <span className="font-medium text-sm">
            Problems ({filteredProblems.length})
          </span>
          <Link href="/problems" className="text-xs text-[var(--primary)] hover:underline">Browse all</Link>
        </div>
        {!loaded ? (
          <div className="p-8 text-center text-sm text-[var(--muted-foreground)]">Loading...</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-[var(--muted)]">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Problem</th>
                <th className="text-left px-4 py-3 font-medium">Difficulty</th>
                <th className="text-right px-4 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredProblems.length === 0 ? (
                <tr><td colSpan={3} className="px-4 py-6 text-center text-[var(--muted-foreground)] text-sm">No problems at this difficulty. Try a different level.</td></tr>
              ) : (
                filteredProblems.map((p) => (
                  <tr key={p.id} className="border-t border-[var(--border)] hover:bg-[var(--muted)]/50">
                    <td className="px-4 py-3 font-medium">{p.title}</td>
                    <td className={`px-4 py-3 text-sm ${difficultyColor(p.difficulty)}`}>{p.difficulty}</td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/interview/start/${p.slug}?difficulty=${difficulty.toLowerCase()}`}
                        className="inline-block px-3 py-1.5 text-sm rounded-lg bg-[var(--primary)] text-white font-medium hover:opacity-90 transition-opacity"
                      >
                        Start Interview
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {pastSessions.length > 0 && (
        <div className="rounded-lg border border-[var(--border)] overflow-hidden">
          <div className="px-4 py-3 bg-[var(--muted)] border-b border-[var(--border)]">
            <span className="font-medium text-sm">Past Sessions</span>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-[var(--muted)]">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Type</th>
                <th className="text-left px-4 py-3 font-medium">Problem</th>
                <th className="text-left px-4 py-3 font-medium">Date</th>
                <th className="text-right px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pastSessions.map((s) => (
                <tr key={s.id} className="border-t border-[var(--border)]">
                  <td className="px-4 py-3">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--accent)] text-[var(--primary)]">{s.type}</span>
                  </td>
                  <td className="px-4 py-3">{s.problem?.title || "Voice / Hybrid"}</td>
                  <td className="px-4 py-3 text-[var(--muted-foreground)]">{new Date(s.startedAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <Link href={`/interview/replay/${s.id}`} className="px-3 py-1.5 text-sm rounded-lg border border-[var(--border)] hover:bg-[var(--muted)] transition-colors">Replay</Link>
                    <Link href={`/interview/results/${s.id}`} className="px-3 py-1.5 text-sm rounded-lg bg-[var(--primary)] text-white hover:opacity-90 transition-opacity">Results</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
