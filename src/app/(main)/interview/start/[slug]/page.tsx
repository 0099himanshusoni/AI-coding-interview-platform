"use client"

import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"

interface Problem {
  id: string
  title: string
  slug: string
  difficulty: string
  description: string
  examples: { id: string; input: string; output: string; explanation?: string }[]
}

const DIFFICULTY_LEVELS = ["BEGINNER", "INTERMEDIATE", "ADVANCED"] as const

export default function StartInterviewPage() {
  const router = useRouter()
  const params = useParams()
  const slug = params.slug as string

  const [problem, setProblem] = useState<Problem | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [difficulty, setDifficulty] = useState<string>("BEGINNER")

  useEffect(() => {
    async function fetchProblem() {
      const res = await fetch(`/api/problems/${slug}`)
      if (!res.ok) return router.replace("/interview")
      const data = await res.json()
      setProblem(data)
      setLoading(false)
    }
    fetchProblem()
  }, [slug, router])

  async function handleStart() {
    if (!problem) return
    setSubmitting(true)

    const res = await fetch("/api/interview/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ problemId: problem.id, difficulty }),
    })

    if (!res.ok) {
      setSubmitting(false)
      return
    }

    const { sessionId } = await res.json()
    router.push(`/interview/session/${sessionId}?difficulty=${difficulty.toLowerCase()}`)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-[var(--muted-foreground)]">Loading problem...</p>
      </div>
    )
  }

  if (!problem) return null

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-2">{problem.title}</h1>
      <span
        className={`inline-block text-xs font-medium px-2 py-1 rounded-full mb-6 ${
          problem.difficulty === "EASY"
            ? "bg-green-100 text-green-700"
            : problem.difficulty === "MEDIUM"
              ? "bg-yellow-100 text-yellow-700"
              : "bg-red-100 text-red-700"
        }`}
      >
        {problem.difficulty}
      </span>

      <p className="text-sm text-[var(--muted-foreground)] mb-6">{problem.description}</p>

      {problem.examples.length > 0 && (
        <div className="mb-6 space-y-4">
          <h2 className="font-semibold text-sm">Examples</h2>
          {problem.examples.map((ex, i) => (
            <div key={ex.id} className="p-4 rounded-lg border border-[var(--border)] bg-[var(--muted)] text-sm">
              <p><strong>Input:</strong> {ex.input}</p>
              <p><strong>Output:</strong> {ex.output}</p>
              {ex.explanation && <p className="mt-1 text-[var(--muted-foreground)]">{ex.explanation}</p>}
            </div>
          ))}
        </div>
      )}

      <div className="mb-6 p-4 rounded-lg border border-[var(--border)] bg-[var(--accent)]">
        <h2 className="font-semibold text-sm mb-2">Brief Introduction</h2>
        <p className="text-sm text-[var(--muted-foreground)]">
          Welcome! You&apos;re about to solve <strong>{problem.title}</strong> at the{" "}
          <strong>{difficulty.charAt(0) + difficulty.slice(1).toLowerCase()}</strong> level.
          The AI interviewer will guide you through the problem. Let&apos;s begin!
        </p>
      </div>

      <div className="mb-6">
        <label htmlFor="difficulty" className="block text-sm font-medium mb-2">
          Select Difficulty Level
        </label>
        <select
          id="difficulty"
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          className="w-full p-2.5 rounded-lg border border-[var(--border)] bg-background text-sm"
        >
          {DIFFICULTY_LEVELS.map((level) => (
            <option key={level} value={level}>
              {level.charAt(0) + level.slice(1).toLowerCase()}
            </option>
          ))}
        </select>
      </div>

      <button
        onClick={handleStart}
        disabled={submitting}
        className="px-6 py-2.5 rounded-lg bg-[var(--primary)] text-white font-medium text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
      >
        {submitting ? "Starting..." : "Start Interview"}
      </button>
    </div>
  )
}
