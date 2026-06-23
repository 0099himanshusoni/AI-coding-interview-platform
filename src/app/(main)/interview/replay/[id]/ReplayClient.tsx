"use client"

import { useState, useRef, useEffect } from "react"
import dynamic from "next/dynamic"

const CodeEditor = dynamic(() => import("@/components/editor/CodeEditor"), { ssr: false })

interface TimelineEvent {
  time: number
  code: string
}

interface SessionData {
  id: string
  timeline: string | null
  startedAt: string
  endedAt: string | null
  timeLimit: number
  problem: { title: string; description: string; difficulty: string } | null
  feedback: { overallScore: number | null; communication: number | null; problemSolving: number | null; codeQuality: number | null; notes: string | null } | null
}

export default function ReplayClient({ session }: { session: SessionData }) {
  const timeline: TimelineEvent[] = session.timeline ? JSON.parse(session.timeline) : []
  const [currentIndex, setCurrentIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const intervalRef = useRef<any>(null)

  const totalEvents = timeline.length

  useEffect(() => {
    if (!playing) return
    intervalRef.current = setInterval(() => {
      setCurrentIndex((prev) => {
        if (prev >= totalEvents - 1) { setPlaying(false); return prev }
        return prev + 1
      })
    }, 1000 / speed)
    return () => clearInterval(intervalRef.current)
  }, [playing, speed, totalEvents])

  const currentCode = timeline[currentIndex]?.code || ""
  const currentTime = timeline[currentIndex]?.time || 0
  const totalDuration = timeline[totalEvents - 1]?.time || 0

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`
  }

  return (
    <div className="flex flex-col h-screen">
      <div className="flex items-center justify-between px-6 py-3 border-b border-[var(--border)] bg-[var(--muted)]">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-bold">Session Replay</h1>
          <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--accent)] text-[var(--primary)]">
            {session.problem?.title || "Interview"}
          </span>
        </div>
        {session.feedback && (
          <div className="flex items-center gap-3 text-sm">
            <span>Score: <strong>{session.feedback.overallScore ?? "N/A"}</strong></span>
            <span>Communication: <strong>{session.feedback.communication ?? "N/A"}</strong></span>
            <span>Problem Solving: <strong>{session.feedback.problemSolving ?? "N/A"}</strong></span>
            <span>Code Quality: <strong>{session.feedback.codeQuality ?? "N/A"}</strong></span>
          </div>
        )}
      </div>

      <div className="flex-1 flex">
        <div className="w-1/2 p-4 border-r border-[var(--border)] overflow-y-auto">
          <p className="text-xs text-[var(--muted-foreground)] mb-2 font-medium">Problem</p>
          <p className="text-sm leading-relaxed">{session.problem?.description || "No description"}</p>
          {session.feedback?.notes && (
            <div className="mt-4 p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-sm">
              <span className="font-medium">Feedback Notes:</span>
              <p className="mt-1">{session.feedback.notes}</p>
            </div>
          )}
        </div>

        <div className="w-1/2 flex flex-col">
          <div className="flex-1">
            <CodeEditor value={currentCode} onChange={() => {}} language="javascript" />
          </div>
        </div>
      </div>

      <div className="px-6 py-3 border-t border-[var(--border)] bg-[var(--muted)]">
        <div className="flex items-center gap-4 max-w-3xl mx-auto">
          <button
            onClick={() => { setPlaying(!playing) }}
            disabled={totalEvents === 0}
            className="px-4 py-1.5 text-sm rounded-lg bg-[var(--primary)] text-white font-medium disabled:opacity-50"
          >
            {playing ? "Pause" : "Play"}
          </button>
          <button
            onClick={() => setCurrentIndex(0)}
            className="px-3 py-1.5 text-sm rounded-lg border border-[var(--border)] hover:bg-[var(--background)]"
          >
            Restart
          </button>
          <select
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="px-2 py-1 text-sm rounded border border-[var(--border)] bg-transparent"
          >
            <option value={0.5}>0.5x</option>
            <option value={1}>1x</option>
            <option value={2}>2x</option>
            <option value={4}>4x</option>
          </select>
          <div className="flex-1 flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={Math.max(totalEvents - 1, 0)}
              value={currentIndex}
              onChange={(e) => { setCurrentIndex(Number(e.target.value)); setPlaying(false) }}
              className="flex-1"
            />
            <span className="text-sm font-mono min-w-[100px] text-right">
              {formatTime(currentTime)} / {formatTime(totalDuration)}
            </span>
          </div>
          {totalEvents > 0 && (
            <span className="text-xs text-[var(--muted-foreground)]">
              {currentIndex + 1}/{totalEvents} snapshots
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
