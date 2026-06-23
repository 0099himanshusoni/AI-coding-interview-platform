"use client"

import { useState, useRef } from "react"
import { useRouter } from "next/navigation"

export default function VoiceInterviewSetup() {
  const router = useRouter()
  const [mode, setMode] = useState<"upload" | "skills">("skills")
  const [skills, setSkills] = useState("")
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleStart = async () => {
    setLoading(true)
    try {
      let resumeText = ""
      let skillsList: string[] = []

      if (mode === "upload" && resumeFile) {
        const text = await resumeFile.text()
        resumeText = text
      }

      if (mode === "skills" && skills.trim()) {
        skillsList = skills.split(",").map((s) => s.trim()).filter(Boolean)
      }

      const res = await fetch("/api/interview/voice/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeText: resumeText || undefined,
          skills: skillsList.length > 0 ? skillsList : undefined,
          timeLimit: 900,
        }),
      })
      const data = await res.json()
      router.push(`/interview/voice/session/${data.sessionId}`)
    } catch {
      alert("Failed to start interview")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-lg">
        <h1 className="text-2xl font-bold mb-2">Voice Interview</h1>
        <p className="text-[var(--muted-foreground)] mb-8">
          AI-powered voice interview based on your skills. No coding required.
        </p>

        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setMode("skills")}
            className={`px-4 py-2 text-sm rounded-lg font-medium transition-colors ${
              mode === "skills" ? "bg-[var(--primary)] text-white" : "bg-[var(--muted)]"
            }`}
          >
            Type Skills
          </button>
          <button
            onClick={() => setMode("upload")}
            className={`px-4 py-2 text-sm rounded-lg font-medium transition-colors ${
              mode === "upload" ? "bg-[var(--primary)] text-white" : "bg-[var(--muted)]"
            }`}
          >
            Upload Resume
          </button>
        </div>

        {mode === "skills" ? (
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">
              Enter your skills (comma separated)
            </label>
            <textarea
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="React, Node.js, Python, AWS, SQL, TypeScript..."
              className="w-full h-32 px-4 py-3 rounded-lg border border-[var(--border)] bg-transparent focus:outline-none focus:ring-1 focus:ring-[var(--primary)] resize-none"
            />
          </div>
        ) : (
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">Upload Resume (TXT or PDF)</label>
            <input
              ref={fileRef}
              type="file"
              accept=".txt,.pdf"
              onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
              className="w-full text-sm"
            />
          </div>
        )}

        <button
          onClick={handleStart}
          disabled={loading}
          className="w-full py-3 rounded-lg bg-[var(--primary)] text-white font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
        >
          {loading ? "Starting..." : "Start Voice Interview"}
        </button>
      </div>
    </div>
  )
}
