"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import dynamic from "next/dynamic"

const CodeEditor = dynamic(() => import("@/components/editor/CodeEditor"), { ssr: false })

interface Question {
  title: string
  description: string
  examples: { input: string; output: string }[]
}

export default function PeerSessionPage({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState("")
  const searchParams = useSearchParams()
  const router = useRouter()
  const player = (searchParams.get("player") || "1") as "1" | "2"
  const isPlayer2 = player === "2"

  const [language, setLanguage] = useState("javascript")
  const [myCode, setMyCode] = useState("// Write your solution here\n")
  const [partnerCode, setPartnerCode] = useState("// Waiting for partner...\n")
  const [partnerName, setPartnerName] = useState("Player " + (isPlayer2 ? "1" : "2"))
  const [started, setStarted] = useState(false)
  const [timeLeft, setTimeLeft] = useState(1800)
  const [submitting, setSubmitting] = useState(false)
  const [question, setQuestion] = useState<Question | null>(null)
  const [connected, setConnected] = useState(false)
  const [showQuestion, setShowQuestion] = useState(true)
  const syncRef = useRef<any>(null)
  const codeRef = useRef(myCode)

  useEffect(() => {
    codeRef.current = myCode
  }, [myCode])

  useEffect(() => {
    params.then((p) => setId(p.id))
  }, [params])

  useEffect(() => {
    if (!id) return
    fetch(`/api/interview/peer/session/${id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.question) setQuestion(d.question)
        setPartnerName(d.partnerName || "Player " + (isPlayer2 ? "1" : "2"))
        if (isPlayer2 && d.player1Code) setPartnerCode(d.player1Code)
        if (!isPlayer2 && d.player2Code) setPartnerCode(d.player2Code)
      })
      .catch(() => {})
  }, [id, isPlayer2])

  useEffect(() => {
    if (!started) return
    let missedPings = 0
    syncRef.current = setInterval(async () => {
      try {
        const res = await fetch("/api/interview/peer/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId: id,
            code: codeRef.current,
            isPlayer2,
          }),
        })
        const data = await res.json()
        setConnected(true)
        missedPings = 0
        if (isPlayer2) {
          if (data.player1Code) setPartnerCode(data.player1Code)
        } else {
          if (data.player2Code) setPartnerCode(data.player2Code)
        }
      } catch {
        missedPings++
        if (missedPings > 3) setConnected(false)
      }
    }, 500)
    return () => { if (syncRef.current) clearInterval(syncRef.current) }
  }, [started, id, isPlayer2])

  useEffect(() => {
    if (!started) return
    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(interval); return 0 }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [started])

  const handleSubmit = useCallback(async () => {
    if (submitting) return
    setSubmitting(true)
    await fetch("/api/interview/peer/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: id, code: myCode, isPlayer2 }),
    })
    router.push(`/interview/results/${id}`)
  }, [id, myCode, isPlayer2, submitting, router])

  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60

  const questionPanel = question && showQuestion && (
    <div className="border-b border-[var(--border)] bg-[var(--sidebar)]">
      <div className="flex items-center justify-between px-4 py-2">
        <h2 className="font-bold text-sm">{question.title}</h2>
        <button onClick={() => setShowQuestion(false)} className="text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)]">Hide</button>
      </div>
      <div className="px-4 pb-3 max-h-40 overflow-y-auto text-xs text-[var(--muted-foreground)] space-y-1">
        <p className="whitespace-pre-wrap leading-relaxed">{question.description}</p>
        {question.examples.map((ex, i) => (
          <div key={i} className="pt-1">
            <span className="font-medium">Example {i + 1}:</span><br />
            Input: {ex.input}<br />
            Output: {ex.output}
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <div className="flex flex-col h-screen">
      <div className="flex items-center justify-between px-6 py-3 border-b border-[var(--border)] bg-[var(--muted)]">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-bold">Peer Practice — Player {player}</h1>
          {question && !showQuestion && (
            <button onClick={() => setShowQuestion(true)} className="text-xs px-2 py-1 rounded border border-[var(--border)] hover:bg-[var(--sidebar)]">
              Show Question
            </button>
          )}
        </div>
        <div className="flex items-center gap-4">
          {started && (
            <div className="flex items-center gap-2">
              <div className={`size-2 rounded-full ${connected ? "bg-green-500" : "bg-red-500"}`} title={connected ? "Connected" : "Disconnected"} />
              <div className="text-xl font-mono font-bold">
                {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
              </div>
            </div>
          )}
          {started ? (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="px-4 py-1.5 text-sm rounded-lg bg-emerald-600 text-white font-medium hover:opacity-90 disabled:opacity-50"
            >
              {submitting ? "Submitting..." : "Submit Solution"}
            </button>
          ) : (
            <button
              onClick={() => setStarted(true)}
              className="px-4 py-1.5 text-sm rounded-lg bg-[var(--primary)] text-white font-medium hover:opacity-90"
            >
              Start Practice
            </button>
          )}
        </div>
      </div>

      {questionPanel}

      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 flex flex-col border-r border-[var(--border)]">
          <div className="px-4 py-2 border-b border-[var(--border)] bg-[var(--muted)] flex items-center justify-between">
            <span className="text-sm font-medium">Your Code (Player {player})</span>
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
          </div>
          <div className="flex-1">
            <CodeEditor value={myCode} onChange={setMyCode} language={language} />
          </div>
        </div>

        <div className="flex-1 flex flex-col">
          <div className="px-4 py-2 border-b border-[var(--border)] bg-[var(--muted)] flex items-center justify-between">
            <span className="text-sm font-medium">
              {partnerName}&apos;s Code
            </span>
            <span className={`text-xs ${connected ? "text-green-600" : "text-red-500"}`}>
              {connected ? "● live" : "○ disconnected"}
            </span>
          </div>
          <div className="flex-1 opacity-80">
            <CodeEditor value={partnerCode} onChange={() => {}} language={language} />
          </div>
        </div>
      </div>
    </div>
  )
}
