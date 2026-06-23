"use client"

import { useState, useCallback, useEffect } from "react"
import dynamic from "next/dynamic"
import type { Problem, Example, Hint, Topic, Solution } from "@/generated/prisma/client"

const CodeEditor = dynamic(() => import("@/components/editor/CodeEditor"), { ssr: false })

interface ProblemWithRelations extends Problem {
  examples: Example[]
  hints: Hint[]
  topics: Topic[]
  solutions: Solution[]
}

interface AIReviewResult {
  overview: string
  score: number
  bugs: { lineStart: number | null; lineEnd: number | null; description: string; severity: string; suggestion: string }[]
  optimizations: { description: string; impact: string; suggestion: string }[]
  complexity: { timeComplexity: string; spaceComplexity: string; explanation: string }
  suggestions: { type: string; content: string }[]
}

export function ProblemClient({ problem }: { problem: ProblemWithRelations }) {
  const storageKey = `code-${problem.id}`
  const [language, setLanguage] = useState("javascript")
  const [code, setCode] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem(storageKey)
      if (saved) return saved
    }
    return problem.starterCode || "// Write your solution here\n"
  })

  useEffect(() => {
    localStorage.setItem(storageKey, code)
  }, [code, storageKey])
  const [showHints, setShowHints] = useState(false)
  const [hintIndex, setHintIndex] = useState(0)
  const [output, setOutput] = useState<string | null>(null)
  const [isRunning, setIsRunning] = useState(false)

  const [aiHint, setAiHint] = useState<string | null>(null)
  const [loadingHint, setLoadingHint] = useState(false)

  const [review, setReview] = useState<AIReviewResult | null>(null)
  const [loadingReview, setLoadingReview] = useState(false)

  const [testResults, setTestResults] = useState<{ passed: boolean; actualOutput: string | null; expectedOutput: string; error: string | null; isHidden: boolean }[] | null>(null)

  const [showNotes, setShowNotes] = useState(false)
  const [noteContent, setNoteContent] = useState("")
  const [noteId, setNoteId] = useState<string | null>(null)
  const [savingNote, setSavingNote] = useState(false)
  const [loadingNote, setLoadingNote] = useState(false)
  const [noteSaved, setNoteSaved] = useState(false)

  const fetchNote = useCallback(async () => {
    setLoadingNote(true)
    try {
      const res = await fetch(`/api/notes?problemId=${problem.id}`)
      const data = await res.json()
      const note = data.notes?.[0]
      if (note) { setNoteContent(note.content); setNoteId(note.id) }
      else { setNoteContent(""); setNoteId(null) }
    } catch {} finally { setLoadingNote(false) }
  }, [problem.id])

  const handleSaveNote = useCallback(async () => {
    if (!noteContent.trim()) return
    setSavingNote(true)
    setNoteSaved(false)
    try {
      const res = await fetch(noteId ? `/api/notes/${noteId}` : "/api/notes", {
        method: noteId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: `Notes: ${problem.title}`, content: noteContent, problemId: problem.id }),
      })
      const data = await res.json()
      if (data.note) { setNoteId(data.note.id); setNoteSaved(true); setTimeout(() => setNoteSaved(false), 2000) }
    } catch {} finally { setSavingNote(false) }
  }, [noteContent, noteId, problem.title, problem.id])

  const handleRun = useCallback(async () => {
    setIsRunning(true)
    setOutput(null)
    setTestResults(null)
    try {
      const res = await fetch("/api/code/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, problemId: problem.id }),
      })
      const data = await res.json()
      if (data.results) {
        setTestResults(data.results)
        setOutput(`Passed: ${data.passed}/${data.total} test cases`)
      } else {
        setOutput(JSON.stringify(data, null, 2))
      }
    } catch {
      setOutput("Error running code")
    } finally {
      setIsRunning(false)
    }
  }, [code, problem.id])

  const handleAiHint = useCallback(async () => {
    setLoadingHint(true)
    setAiHint(null)
    try {
      const res = await fetch("/api/ai/hints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          language,
          problemTitle: problem.title,
          problemDescription: problem.description,
          level: 2,
        }),
      })
      const data = await res.json()
      setAiHint(data.hint || data.error || "No hint available")
    } catch {
      setAiHint("Failed to get AI hint. Check your GROQ_API_KEY.")
    } finally {
      setLoadingHint(false)
    }
  }, [code, language, problem.title, problem.description])

  const handleReview = useCallback(async () => {
    setLoadingReview(true)
    setReview(null)
    try {
      const res = await fetch("/api/ai/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language, problemTitle: problem.title }),
      })
      const data = await res.json()
      setReview(data.error ? null : data)
      if (data.error) setOutput("Review error: " + data.error)
    } catch {
      setOutput("Failed to get AI review. Check your GROQ_API_KEY.")
    } finally {
      setLoadingReview(false)
    }
  }, [code, language, problem.title])

  const constraints: string[] = typeof problem.constraints === "string" ? JSON.parse(problem.constraints) : (problem.constraints as string[])
  const difficultyColor = problem.difficulty === "EASY" ? "text-green-600" : problem.difficulty === "MEDIUM" ? "text-yellow-600" : "text-red-600"

  return (
    <div className="flex h-full">
      <div className="w-1/2 p-6 overflow-y-auto border-r border-[var(--border)]">
        <div className="mb-4">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-xl font-bold">{problem.title}</h1>
            <span className={`text-sm font-medium ${difficultyColor}`}>{problem.difficulty}</span>
          </div>
          <div className="flex gap-1 flex-wrap">
            {problem.topics.map((t) => (
              <span key={t.id} className="px-2 py-0.5 text-xs rounded-full bg-[var(--accent)] text-[var(--primary)]">
                {t.name}
              </span>
            ))}
          </div>
        </div>

        <div className="prose prose-sm max-w-none mb-6">
          <p className="whitespace-pre-wrap text-sm leading-relaxed">{problem.description}</p>
        </div>

        {problem.examples.map((ex, i) => (
          <div key={ex.id} className="mb-4 p-4 rounded-lg bg-[var(--muted)] border border-[var(--border)]">
            <p className="font-medium text-sm mb-1">Example {i + 1}:</p>
            <p className="text-sm"><span className="font-medium">Input:</span> {ex.input}</p>
            <p className="text-sm"><span className="font-medium">Output:</span> {ex.output}</p>
            {ex.explanation && <p className="text-sm mt-1"><span className="font-medium">Explanation:</span> {ex.explanation}</p>}
          </div>
        ))}

        {constraints.length > 0 && (
          <div className="mb-4">
            <p className="font-medium text-sm mb-1">Constraints:</p>
            <ul className="list-disc list-inside text-sm text-[var(--muted-foreground)] space-y-1">
              {constraints.map((c, i) => <li key={i}>{c}</li>)}
            </ul>
          </div>
        )}

        <div className="flex gap-2 mb-4">
          <button onClick={() => setShowHints(!showHints)} className="text-sm text-[var(--primary)] hover:underline">
            {showHints ? "Hide" : "Show"} Hints ({problem.hints.length})
          </button>
          <button onClick={handleAiHint} disabled={loadingHint} className="text-sm px-3 py-1 rounded-lg bg-purple-600 text-white hover:opacity-90 disabled:opacity-50 transition-opacity">
            {loadingHint ? "Thinking..." : "AI Hint"}
          </button>
          <button onClick={() => window.open(`/generate?topic=${encodeURIComponent(problem.topics[0]?.name || "algorithms")}&difficulty=${problem.difficulty}`, "_blank")} className="text-sm px-3 py-1 rounded-lg bg-orange-600 text-white hover:opacity-90 transition-opacity">
            Generate Variant
          </button>
          <button onClick={handleReview} disabled={loadingReview} className="text-sm px-3 py-1 rounded-lg bg-emerald-600 text-white hover:opacity-90 disabled:opacity-50 transition-opacity">
            {loadingReview ? "Reviewing..." : "AI Review"}
          </button>
          <button
            onClick={() => { setShowNotes(!showNotes); if (!showNotes) fetchNote() }}
            className={`text-sm px-3 py-1 rounded-lg transition-opacity ${showNotes ? "bg-sky-600 text-white" : "bg-sky-100 dark:bg-sky-900 text-sky-700 dark:text-sky-300 border border-sky-300"}`}
          >
            {showNotes ? "Hide Notes" : "Notes"}
          </button>
        </div>

        {showNotes && (
          <div className="mt-3 p-4 rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-sky-700 dark:text-sky-300">Your Notes</span>
              {loadingNote && <span className="text-xs text-sky-500">Loading...</span>}
            </div>
            <textarea
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="Write your notes about this problem..."
              className="w-full h-28 p-3 rounded-lg border border-sky-200 dark:border-sky-700 bg-white dark:bg-sky-900/50 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-sky-500"
            />
            <div className="flex items-center justify-between mt-2">
              <button
                onClick={handleSaveNote}
                disabled={savingNote || !noteContent.trim()}
                className="px-4 py-1.5 text-sm rounded-lg bg-sky-600 text-white font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
              >
                {savingNote ? "Saving..." : noteSaved ? "Saved!" : "Save Note"}
              </button>
              {noteContent && !noteId && (
                <span className="text-xs text-sky-500">Will create a new note</span>
              )}
              {noteId && (
                <span className="text-xs text-sky-500">Linked to this problem</span>
              )}
            </div>
          </div>
        )}

        {showHints && (
          <div className="mt-3 space-y-2">
            {problem.hints.slice(0, hintIndex + 1).map((h, i) => (
              <div key={h.id} className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-sm">
                <span className="font-medium">Hint {i + 1}:</span> {h.content}
              </div>
            ))}
            {hintIndex < problem.hints.length - 1 && (
              <button onClick={() => setHintIndex((i) => i + 1)} className="text-sm text-[var(--primary)] hover:underline">
                Reveal next hint
              </button>
            )}
          </div>
        )}

        {aiHint && (
          <div className="mt-3 p-3 rounded-lg bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 text-sm">
            <span className="font-medium text-purple-700 dark:text-purple-300">AI Suggestion:</span>
            <p className="mt-1 text-purple-900 dark:text-purple-100">{aiHint}</p>
          </div>
        )}

        {review && (
          <div className="mt-3 space-y-3">
            <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-medium text-emerald-700 dark:text-emerald-300">Code Review</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-200 dark:bg-emerald-800 text-emerald-800 dark:text-emerald-200">
                  Score: {review.score}/100
                </span>
              </div>
              <p className="text-sm text-emerald-900 dark:text-emerald-100">{review.overview}</p>

              {review.complexity && (
                <div className="mt-2 text-xs text-emerald-700 dark:text-emerald-300">
                  Time: {review.complexity.timeComplexity} | Space: {review.complexity.spaceComplexity}
                </div>
              )}
            </div>

            {review.bugs.length > 0 && (
              <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
                <span className="font-medium text-red-700 dark:text-red-300 text-sm">Bugs ({review.bugs.length})</span>
                {review.bugs.map((b, i) => (
                  <div key={i} className="mt-1 text-xs text-red-800 dark:text-red-200">
                    <span className="font-medium">L{b.lineStart || "?"}:</span> {b.description}
                  </div>
                ))}
              </div>
            )}

            {review.optimizations.length > 0 && (
              <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                <span className="font-medium text-blue-700 dark:text-blue-300 text-sm">Optimizations ({review.optimizations.length})</span>
                {review.optimizations.map((o, i) => (
                  <div key={i} className="mt-1 text-xs text-blue-800 dark:text-blue-200">
                    {o.description}
                  </div>
                ))}
              </div>
            )}

            {review.suggestions.length > 0 && (
              <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                <span className="font-medium text-amber-700 dark:text-amber-300 text-sm">Suggestions</span>
                {review.suggestions.map((s, i) => (
                  <div key={i} className="mt-1 text-xs text-amber-800 dark:text-amber-200">
                    <span className="font-medium capitalize">[{s.type}]:</span> {s.content}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="w-1/2 flex flex-col">
        <div className="flex items-center justify-between px-4 py-2 border-b border-[var(--border)] bg-[var(--muted)]">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="text-sm px-2 py-1 rounded border border-[var(--border)] bg-transparent focus:outline-none"
          >
            <option value="javascript">JavaScript</option>
            <option value="typescript">TypeScript</option>
            <option value="python">Python</option>
            <option value="java">Java</option>
            <option value="cpp">C++</option>
          </select>
          <button
            onClick={handleRun}
            disabled={isRunning}
            className="px-4 py-1.5 text-sm rounded-lg bg-[var(--primary)] text-white font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            {isRunning ? "Running..." : "Run"}
          </button>
        </div>

        <div className="flex-1">
          <CodeEditor value={code} onChange={setCode} language={language} />
        </div>

        {testResults && (
          <div className="border-t border-[var(--border)]">
            <div className="px-4 py-2 border-b border-[var(--border)] bg-[var(--muted)] text-xs font-medium">
              Results: {testResults.filter(r => r.passed).length}/{testResults.length} passed
            </div>
            <div className="max-h-32 overflow-y-auto p-2 space-y-1 bg-black">
              {testResults.map((r, i) => (
                <div key={i} className={`px-3 py-1.5 rounded text-xs font-mono ${r.passed ? "text-green-400" : "text-red-400"}`}>
                  <span className="font-bold">{r.passed ? "✓" : "✗"}</span> Test {i + 1}{r.isHidden ? " (hidden)" : ""}
                  {!r.passed && (
                    <span className="ml-2 opacity-70">
                      {r.error ? `Error: ${r.error}` : `Expected: ${r.expectedOutput}`}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
        {output && !testResults && (
          <div className="h-40 overflow-y-auto p-4 border-t border-[var(--border)] bg-black text-green-400 font-mono text-sm">
            {output}
          </div>
        )}
      </div>
    </div>
  )
}
