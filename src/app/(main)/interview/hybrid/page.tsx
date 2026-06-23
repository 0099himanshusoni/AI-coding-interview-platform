"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

export default function HybridSetupPage() {
  const router = useRouter()
  const [skills, setSkills] = useState("")
  const [topic, setTopic] = useState("arrays")
  const [creating, setCreating] = useState(false)

  const handleStart = async () => {
    setCreating(true)
    try {
      const res = await fetch("/api/interview/voice/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skills: skills.split(",").map((s) => s.trim()).filter(Boolean),
          type: "HYBRID",
        }),
      })
      const data = await res.json()
      if (data.sessionId) {
        router.push(`/interview/hybrid/session/${data.sessionId}?topic=${encodeURIComponent(topic)}`)
      }
    } catch {}
    setCreating(false)
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-2">Hybrid Voice + Coding Interview</h1>
      <p className="text-[var(--muted-foreground)] mb-6">
        AI will ask you questions verbally while you code. You'll be evaluated on both communication and code quality.
      </p>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Your Skills (comma-separated)</label>
          <input
            type="text"
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            placeholder="e.g., React, Node.js, Python, system design"
            className="w-full px-4 py-2 rounded-lg border border-[var(--border)] bg-transparent focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Coding Topic</label>
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-[var(--border)] bg-transparent focus:outline-none"
          >
            <option value="arrays">Arrays & Hashing</option>
            <option value="two-pointers">Two Pointers</option>
            <option value="sliding-window">Sliding Window</option>
            <option value="binary-search">Binary Search</option>
            <option value="linked-lists">Linked Lists</option>
            <option value="trees">Trees & Graphs</option>
            <option value="dynamic-programming">Dynamic Programming</option>
            <option value="strings">Strings</option>
            <option value="sorting">Sorting & Searching</option>
          </select>
        </div>

        <button
          onClick={handleStart}
          disabled={creating}
          className="w-full py-3 rounded-xl bg-[var(--primary)] text-white font-medium hover:opacity-90 disabled:opacity-50 transition-opacity text-lg"
        >
          {creating ? "Creating Session..." : "Start Hybrid Interview"}
        </button>
      </div>
    </div>
  )
}
