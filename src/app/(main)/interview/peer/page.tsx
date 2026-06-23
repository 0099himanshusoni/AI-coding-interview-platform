"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

interface Question {
  id: string
  title: string
}

export default function PeerSetupPage() {
  const router = useRouter()
  const [creating, setCreating] = useState(false)
  const [joinCode, setJoinCode] = useState("")
  const [joining, setJoining] = useState(false)
  const [shareCode, setShareCode] = useState("")
  const [sessionId, setSessionId] = useState("")
  const [error, setError] = useState("")
  const [selectedQuestion, setSelectedQuestion] = useState("")
  const [questions, setQuestions] = useState<Question[]>([])
  const [showPicker, setShowPicker] = useState(false)
  const [isCustom, setIsCustom] = useState(false)
  const [customTitle, setCustomTitle] = useState("")
  const [customDesc, setCustomDesc] = useState("")

  const fetchQuestions = async () => {
    try {
      const res = await fetch("/api/peer/questions")
      const data = await res.json()
      if (data.questions) {
        setQuestions(data.questions)
        setShowPicker(true)
      }
    } catch {}
  }

  const handleCreate = async () => {
    if (isCustom) {
      if (!customTitle.trim()) { setError("Enter a question title"); return }
    } else {
      if (!selectedQuestion) { setError("Pick a question"); return }
    }
    setCreating(true)
    setError("")
    try {
      const body: any = {}
      if (isCustom) {
        body.customQuestion = { title: customTitle.trim(), description: customDesc.trim() }
      } else {
        body.questionId = selectedQuestion
      }
      const res = await fetch("/api/interview/peer/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (data.error) { setError(data.error); return }
      setShareCode(data.shareCode)
      setSessionId(data.sessionId)
      setShowPicker(false)
    } catch { setError("Failed to create room") }
    setCreating(false)
  }

  const handleJoin = async () => {
    setJoining(true)
    setError("")
    try {
      const res = await fetch("/api/interview/peer/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shareCode: joinCode.toUpperCase() }),
      })
      const data = await res.json()
      if (data.error) { setError(data.error); return }
      router.push(`/interview/peer/session/${data.sessionId}?player=2`)
    } catch { setError("Failed to join room") }
    setJoining(false)
  }

  const pickCustom = () => {
    setIsCustom(true)
    setSelectedQuestion("")
  }

  const pickBuiltin = (id: string) => {
    setSelectedQuestion(id)
    setIsCustom(false)
  }

  const copyCode = async () => {
    try { await navigator.clipboard.writeText(shareCode) } catch {}
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-2">Peer Practice Room</h1>
      <p className="text-[var(--muted-foreground)] mb-6">
        Practice with a friend. Pick a question, create a room, share the code, and code together live.
      </p>

      <div className="grid grid-cols-2 gap-6">
        <div className="p-6 rounded-lg border border-[var(--border)]">
          <h2 className="text-lg font-bold mb-3">Create a Room</h2>

          {!showPicker && !shareCode && (
            <button
              onClick={fetchQuestions}
              className="w-full py-2 rounded-lg bg-[var(--primary)] text-white font-medium hover:opacity-90 transition-opacity"
            >
              Pick a Question
            </button>
          )}

          {showPicker && !shareCode && (
            <div className="space-y-2">
              <p className="text-sm font-medium">Choose a question:</p>
              <div className="max-h-48 overflow-y-auto space-y-1">
                {questions.map((q) => (
                  <button
                    key={q.id}
                    onClick={() => pickBuiltin(q.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm border transition-all ${
                      selectedQuestion === q.id && !isCustom
                        ? "bg-[var(--primary)] text-white border-transparent"
                        : "border-[var(--border)] hover:bg-[var(--muted)]"
                    }`}
                  >
                    {q.title}
                  </button>
                ))}
                <button
                  onClick={pickCustom}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm border transition-all ${
                    isCustom
                      ? "bg-[var(--primary)] text-white border-transparent"
                      : "border-[var(--border)] hover:bg-[var(--muted)]"
                  }`}
                >
                  ✏️ Custom Question
                </button>
              </div>

              {isCustom && (
                <div className="space-y-2 pt-2 border-t border-[var(--border)]">
                  <input
                    type="text"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder="Question title (e.g., Merge Two Sorted Lists)"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--border)] bg-transparent focus:outline-none focus:ring-1 focus:ring-[var(--primary)]"
                  />
                  <textarea
                    value={customDesc}
                    onChange={(e) => setCustomDesc(e.target.value)}
                    placeholder="Question description — explain the problem, input/output format, and any edge cases"
                    rows={4}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--border)] bg-transparent focus:outline-none focus:ring-1 focus:ring-[var(--primary)] resize-none"
                  />
                </div>
              )}

              <button
                onClick={handleCreate}
                disabled={creating || (!selectedQuestion && !isCustom) || (isCustom && !customTitle.trim())}
                className="w-full py-2 rounded-lg bg-[var(--primary)] text-white font-medium hover:opacity-90 disabled:opacity-50 transition-opacity mt-2"
              >
                {creating ? "Creating..." : "Create Room"}
              </button>
            </div>
          )}

          {shareCode && (
            <div className="space-y-3">
              <p className="text-sm">Share this code with your partner:</p>
              <div className="text-3xl font-bold text-center tracking-widest py-4 bg-[var(--muted)] rounded-lg border border-[var(--border)]">
                {shareCode}
              </div>
              <div className="flex gap-2">
                <button onClick={copyCode} className="flex-1 py-2 rounded-lg border border-[var(--border)] text-sm hover:bg-[var(--muted)]">
                  Copy
                </button>
                <button onClick={() => router.push(`/interview/peer/session/${sessionId}?player=1`)} className="flex-1 py-2 rounded-lg bg-[var(--primary)] text-white text-sm hover:opacity-90">
                  Enter Room
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="p-6 rounded-lg border border-[var(--border)]">
          <h2 className="text-lg font-bold mb-3">Join a Room</h2>
          <div className="space-y-3">
            <p className="text-sm">Enter the room code shared by your partner:</p>
            <input
              type="text"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="XXX-XXX"
              className="w-full px-4 py-2 text-xl font-mono text-center tracking-widest rounded-lg border border-[var(--border)] bg-transparent focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              maxLength={7}
            />
            <button
              onClick={handleJoin}
              disabled={joining || joinCode.length < 7}
              className="w-full py-2 rounded-lg bg-[var(--primary)] text-white font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
            >
              {joining ? "Joining..." : "Join Room"}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-sm">
          {error}
        </div>
      )}
    </div>
  )
}
