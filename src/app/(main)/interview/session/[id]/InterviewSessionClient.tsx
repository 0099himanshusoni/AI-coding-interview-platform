"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import dynamic from "next/dynamic"
import { useRouter } from "next/navigation"

const CodeEditor = dynamic(() => import("@/components/editor/CodeEditor"), { ssr: false })

interface ChatMessage {
  role: "user" | "assistant"
  content: string
}

interface Props {
  sessionId: string
  timeLimit: number
  problemTitle: string
  problemDescription: string
  problemId: string
}

export function InterviewSessionClient({
  sessionId,
  timeLimit,
  problemTitle,
  problemDescription,
  problemId,
}: Props) {
  const router = useRouter()
  const [language, setLanguage] = useState("javascript")
  const [code, setCode] = useState("// Write your solution here\n")
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState("")
  const [sending, setSending] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [timeLeft, setTimeLeft] = useState(timeLimit)
  const [started, setStarted] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)
  const timelineRef = useRef<{ time: number; code: string }[]>([])
  const codeRef = useRef(code)
  const timelineIntervalRef = useRef<any>(null)

  useEffect(() => { codeRef.current = code }, [code])

  useEffect(() => {
    if (!started) return
    timelineIntervalRef.current = setInterval(() => {
      timelineRef.current.push({ time: timeLimit - timeLeft, code: codeRef.current })
    }, 5000)
    return () => { if (timelineIntervalRef.current) clearInterval(timelineIntervalRef.current) }
  }, [started, timeLimit, timeLeft])

  const recordTimelineEvent = useCallback(() => {
    if (!started) return
    const elapsed = timeLimit - timeLeft
    const prev = timelineRef.current[timelineRef.current.length - 1]
    if (!prev || prev.code !== codeRef.current) {
      timelineRef.current.push({ time: elapsed, code: codeRef.current })
    }
  }, [started, timeLimit, timeLeft])

  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60
  const isTimeLow = timeLeft < 300

  const sendMessage = useCallback(async (userMessage?: string) => {
    setSending(true)
    const updatedMessages = userMessage
      ? [...messages, { role: "user" as const, content: userMessage }]
      : messages

    if (userMessage) setMessages(updatedMessages)
    setInput("")

    try {
      const res = await fetch("/api/interview/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          messages: updatedMessages,
          code,
          language,
          problemTitle,
          problemDescription,
        }),
      })
      const data = await res.json()
      if (data.message) {
        setMessages((prev) => [...prev, { role: "assistant", content: data.message }])
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "I'm having trouble connecting. Please try again." },
      ])
    } finally {
      setSending(false)
    }
  }, [messages, code, language, sessionId, problemTitle, problemDescription])

  const startInterview = useCallback(async () => {
    setStarted(true)
    try {
      const res = await fetch("/api/interview/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          messages: [],
          code,
          language,
          problemTitle,
          problemDescription,
        }),
      })
      const data = await res.json()
      setMessages([
        {
          role: "assistant",
          content: data.message || `Welcome! I'll be your interviewer today. We're working on "${problemTitle}". Could you walk me through your initial approach?`,
        },
      ])
    } catch {
      setMessages([
        {
          role: "assistant",
          content: `Welcome to the interview! We're working on "${problemTitle}". Take your time to read the problem and let me know your thoughts.`,
        },
      ])
    }
  }, [sessionId, code, language, problemTitle, problemDescription])

  const handleSubmit = useCallback(async () => {
    if (submitting) return
    setSubmitting(true)
    const finalMessages = [
      ...messages,
      { role: "user" as const, content: "I'm done. Please evaluate my solution." },
    ]
    setMessages(finalMessages)
    try {
      await fetch("/api/interview/end", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          code,
          language,
          messages: finalMessages,
          timeline: timelineRef.current,
        }),
      })
      router.push(`/interview/results/${sessionId}`)
    } catch {
      setSubmitting(false)
    }
  }, [sessionId, code, language, messages, submitting, router])

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" })
    }
  }, [messages])

  useEffect(() => {
    if (!started) return
    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(interval)
          handleSubmit()
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [started, handleSubmit])

  return (
    <div className="flex flex-col h-screen">
      <div className="flex items-center justify-between px-6 py-3 border-b border-[var(--border)] bg-[var(--muted)]">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-bold">{problemTitle}</h1>
          <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--accent)] text-[var(--primary)]">
            Interview
          </span>
        </div>
        <div className="flex items-center gap-4">
          {started && (
            <div className={`text-xl font-mono font-bold ${isTimeLow ? "text-red-500 animate-pulse" : ""}`}>
              {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
            </div>
          )}
          {started ? (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="px-4 py-1.5 text-sm rounded-lg bg-emerald-600 text-white font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
            >
              {submitting ? "Evaluating..." : "Submit Solution"}
            </button>
          ) : (
            <button
              onClick={startInterview}
              className="px-4 py-1.5 text-sm rounded-lg bg-[var(--primary)] text-white font-medium hover:opacity-90 transition-opacity"
            >
              Start Interview
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <div className="w-2/5 flex flex-col border-r border-[var(--border)]">
          <div className="p-4 border-b border-[var(--border)] bg-[var(--muted)]">
            <p className="text-xs text-[var(--muted-foreground)] mb-1 font-medium">Problem</p>
            <p className="text-sm leading-relaxed">{problemDescription}</p>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.length === 0 && (
              <div className="text-center text-sm text-[var(--muted-foreground)] py-8">
                Click <strong>Start Interview</strong> to begin
              </div>
            )}
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`p-3 rounded-lg text-sm ${
                  msg.role === "assistant"
                    ? "bg-[var(--muted)] border border-[var(--border)]"
                    : "bg-[var(--primary)] text-white ml-8"
                }`}
              >
                {msg.content}
              </div>
            ))}
            {sending && (
              <div className="p-3 rounded-lg bg-[var(--muted)] border border-[var(--border)] text-sm text-[var(--muted-foreground)] animate-pulse">
                Interviewer is typing...
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {started && (
            <div className="p-3 border-t border-[var(--border)] flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && input.trim() && !sending) {
                    sendMessage(input.trim())
                  }
                }}
                placeholder="Ask a question or explain your approach..."
                className="flex-1 px-3 py-2 text-sm rounded-lg border border-[var(--border)] bg-transparent focus:outline-none focus:ring-1 focus:ring-[var(--primary)]"
              />
              <button
                onClick={() => input.trim() && sendMessage(input.trim())}
                disabled={!input.trim() || sending}
                className="px-3 py-2 text-sm rounded-lg bg-[var(--primary)] text-white disabled:opacity-50 transition-opacity"
              >
                Send
              </button>
            </div>
          )}
        </div>

        <div className="w-3/5 flex flex-col">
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
            {started && (
              <span className="text-xs text-[var(--muted-foreground)]">
                Time remaining: {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
              </span>
            )}
          </div>
          <div className="flex-1">
            <CodeEditor value={code} onChange={(v) => { setCode(v); recordTimelineEvent() }} language={language} />
          </div>
        </div>
      </div>
    </div>
  )
}
