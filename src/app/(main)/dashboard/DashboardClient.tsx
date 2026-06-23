"use client"

import { useState, useEffect, useCallback } from "react"
import { useSearchParams } from "next/navigation"

interface WeekPlan {
  focus: string
  problems: string[]
  tips: string
}

interface StudyPlan {
  week1: WeekPlan
  week2: WeekPlan
  week3: WeekPlan
  week4: WeekPlan
}

export default function DashboardClient() {
  const searchParams = useSearchParams()
  const [plan, setPlan] = useState<StudyPlan | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [expanded, setExpanded] = useState(false)
  const [weakTopics, setWeakTopics] = useState<string[]>(["trees", "dynamic programming", "graphs", "arrays"])
  const [loadingTopics, setLoadingTopics] = useState(false)

  const generatePlan = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/study-plan/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weakTopics }),
      })
      const data = await res.json()
      if (data.plan) {
        setPlan(data.plan)
      } else {
        setError(data.error || "Failed to generate plan")
      }
    } catch {
      setError("Failed to generate study plan")
    } finally {
      setLoading(false)
    }
  }, [weakTopics])

  useEffect(() => {
    async function fetchWeakTopics() {
      setLoadingTopics(true)
      try {
        const res = await fetch("/api/user/stats")
        const data = await res.json()
        if (data.weakTopics?.length) setWeakTopics(data.weakTopics)
      } catch {} finally { setLoadingTopics(false) }
    }
    fetchWeakTopics()
  }, [])

  useEffect(() => {
    if (searchParams.get("plan") === "true") {
      setExpanded(true)
      generatePlan()
    }
  }, [searchParams, generatePlan])

  const toggleExpanded = () => {
    const next = !expanded
    setExpanded(next)
    if (next && !plan) {
      generatePlan()
    }
  }

  const weeks = ["week1", "week2", "week3", "week4"] as const
  const weekLabels = ["Week 1", "Week 2", "Week 3", "Week 4"]

  return (
    <div className="rounded-xl border border-[var(--border)] overflow-hidden">
      <button
        onClick={toggleExpanded}
        className="w-full flex items-center justify-between p-5 text-left hover:bg-[var(--muted)/0.5] transition-colors"
      >
        <h2 className="text-lg font-semibold">AI Study Plan</h2>
        <span className="text-sm text-[var(--muted-foreground)]">{expanded ? "Collapse" : "Expand"}</span>
      </button>

      {expanded && (
        <div className="px-5 pb-5 space-y-4">
          {!plan && !loading && !error && (
            <div className="text-center py-4">
              <p className="text-sm text-[var(--muted-foreground)] mb-3">
                Generate a personalized 4-week study plan based on your weak topics.
              </p>
              <button
                onClick={generatePlan}
                className="px-5 py-2 rounded-lg text-sm font-medium bg-[var(--primary)] text-white hover:opacity-90 transition-opacity"
              >
                Generate Study Plan
              </button>
            </div>
          )}

          {loading && (
            <div className="text-center py-8">
              <p className="text-sm text-[var(--muted-foreground)]">Generating your study plan...</p>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-lg bg-red-100 dark:bg-red-950 text-red-600 text-sm">
              {error}
            </div>
          )}

          {plan && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {weeks.map((week, i) => {
                const w = plan[week]
                return (
                  <div
                    key={week}
                    className="p-4 rounded-lg border border-[var(--border)] bg-[var(--muted)]"
                  >
                    <h3 className="font-semibold text-sm mb-2">{weekLabels[i]}</h3>
                    <p className="text-xs text-[var(--muted-foreground)] mb-2">
                      Focus: <span className="font-medium text-[var(--foreground)]">{w.focus}</span>
                    </p>
                    <div className="mb-2">
                      <p className="text-xs font-medium mb-1">Problems:</p>
                      <ul className="space-y-0.5">
                        {w.problems.map((p, j) => (
                          <li key={j} className="text-xs text-[var(--muted-foreground)] list-disc list-inside">
                            {p}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <p className="text-xs text-[var(--muted-foreground)]">
                      <span className="font-medium">Tips:</span> {w.tips}
                    </p>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
