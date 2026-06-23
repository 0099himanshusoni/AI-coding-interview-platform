"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import dynamic from "next/dynamic"
import { useVoiceChat } from "@/lib/hooks/useVoiceChat"

const CodeEditor = dynamic(() => import("@/components/editor/CodeEditor"), { ssr: false })

interface ProblemData {
  title: string
  description: string
  examples: { input: string; output: string }[]
}

export default function HybridSessionPage({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState("")
  const searchParams = useSearchParams()
  const router = useRouter()
  const topic = searchParams.get("topic") || "arrays"

  const [messages, setMessages] = useState<{ role: string; content: string }[]>([])
  const [started, setStarted] = useState(false)
  const [timeLeft, setTimeLeft] = useState(1200)
  const [language, setLanguage] = useState("javascript")
  const [code, setCode] = useState("// Write your solution here\n")
  const [silenceCountdown, setSilenceCountdown] = useState(0)
  const chatEndRef = useRef<HTMLDivElement>(null)
  const messagesRef = useRef(messages)
  const silenceTimerRef = useRef<any>(null)
  const countdownRef = useRef<any>(null)
  const [difficulty, setDifficulty] = useState("INTERMEDIATE")

  const {
    isListening, setIsListening,
    isSpeaking, setIsSpeaking,
    transcript, setTranscript,
    micError, setMicError,
    browserSupport,
    speakRef,
    doStartRecognitionAndListen,
    retryMic,
    stopListening: hookStopListening,
    listeningRef,
    restartTimeoutRef,
  } = useVoiceChat()

  const [currentProblem, setCurrentProblem] = useState<ProblemData | null>(null)
  const [showProblem, setShowProblem] = useState(true)
  const [phase, setPhase] = useState<"theory" | "coding">("theory")
  const timelineRef = useRef<{ time: number; code: string }[]>([])
  const timelineIntervalRef = useRef<any>(null)
  const codeRef = useRef(code)

  useEffect(() => { params.then((p) => setId(p.id)) }, [params])

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }) }, [messages, transcript])

  useEffect(() => { messagesRef.current = messages }, [messages])
  useEffect(() => { codeRef.current = code }, [code])

  useEffect(() => {
    if (!started) return
    const elapsed = 1200 - timeLeft
    timelineIntervalRef.current = setInterval(() => {
      timelineRef.current.push({ time: elapsed, code: codeRef.current })
    }, 5000)
    return () => { if (timelineIntervalRef.current) clearInterval(timelineIntervalRef.current) }
  }, [started, timeLeft])

  const recordTimelineEvent = useCallback(() => {
    if (!started) return
    const elapsed = 1200 - timeLeft
    const prev = timelineRef.current[timelineRef.current.length - 1]
    if (!prev || prev.code !== codeRef.current) {
      timelineRef.current.push({ time: elapsed, code: codeRef.current })
    }
  }, [started, timeLeft])

  const clearSilenceTimer = useCallback(() => {
    if (silenceTimerRef.current) { clearTimeout(silenceTimerRef.current); silenceTimerRef.current = null }
    if (countdownRef.current) { clearInterval(countdownRef.current); countdownRef.current = null }
    setSilenceCountdown(0)
  }, [])

  const startSilenceTimer = useCallback((isCoding: boolean) => {
    clearSilenceTimer()
    if (isCoding) return // no auto-advance during coding — you're typing, not speaking
    const timeout = 20
    setSilenceCountdown(timeout)

    countdownRef.current = setInterval(() => {
      setSilenceCountdown((prev) => Math.max(0, prev - 1))
    }, 1000)

    silenceTimerRef.current = setTimeout(async () => {
      setSilenceCountdown(0)
      const currentMessages = messagesRef.current
      const currentCode = codeRef.current
      if (currentMessages.length === 0) return

      if (isCoding && currentCode.trim() && currentCode !== "// Write your solution here\n") {
        const reviewMsg = `**Quick Code Review**\nThe AI will review your code and ask a follow-up.`
        const reviewBody = JSON.stringify({
          sessionId: id,
          messages: [...currentMessages, { role: "assistant", content: reviewMsg }],
          code: currentCode, language,
          problemTitle: currentProblem?.title || `${topic} problem`,
          problemDescription: currentProblem?.description || `Solve a ${topic} problem.`,
          forcedNext: true,
          problem: currentProblem,
          reviewCode: true,
          difficulty,
        })

        try {
          const res = await fetch("/api/interview/hybrid/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: reviewBody,
          })
          const data = await res.json()
          const reply = data.message || "Let's review your code. Solid approach! Now, what about edge cases?"
          setMessages((prev) => [...prev, { role: "assistant", content: reply }])
          speakRef.current(reply)
          const isCodingNext = data.isCodingQuestion === true
          setPhase(isCodingNext ? "coding" : "theory")
          return
        } catch {}
      }

      try {
        const res = await fetch("/api/interview/hybrid/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId: id,
            messages: currentMessages, code: currentCode, language,
            problemTitle: currentProblem?.title || `${topic} problem`,
            problemDescription: currentProblem?.description || `Solve a ${topic} problem.`,
            forcedNext: true,
            problem: currentProblem,
            difficulty,
          }),
        })
        const data = await res.json()
        const reply = data.message || "Let's move to the next topic."
        setMessages((prev) => [...prev, { role: "assistant", content: reply }])
        speakRef.current(reply)
        const isCodingNext = data.isCodingQuestion === true
        setPhase(isCodingNext ? "coding" : "theory")
      } catch {}
    }, timeout * 1000)
  }, [id, code, language, topic, currentProblem, clearSilenceTimer, difficulty])

  const speak = useCallback((text: string) => {
    setIsSpeaking(true)
    speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 1

    const isCodingQ = text.toLowerCase().includes("code") || text.toLowerCase().includes("implement") || text.toLowerCase().includes("write")

    utterance.onend = () => {
      setIsSpeaking(false)
      startSilenceTimer(isCodingQ)
    }
    utterance.onerror = () => {
      setIsSpeaking(false)
      startSilenceTimer(isCodingQ)
    }
    speechSynthesis.speak(utterance)
  }, [startSilenceTimer])

  useEffect(() => { speakRef.current = speak }, [speak, speakRef])

  const stopSpeaking = useCallback(() => {
    speechSynthesis.cancel()
    setIsSpeaking(false)
    clearSilenceTimer()
  }, [clearSilenceTimer])

  const doSendMessage = useCallback(async (content: string) => {
    clearSilenceTimer()
    const currentMessages = messagesRef.current
    const newMessages = [...currentMessages, { role: "user", content }]
    setMessages(newMessages)
    setTranscript("")
    try {
      const res = await fetch("/api/interview/hybrid/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: id, messages: newMessages, code, language,
          problemTitle: currentProblem?.title || `${topic} problem`,
          problemDescription: currentProblem?.description || `Solve a ${topic} problem.`,
          problem: currentProblem, difficulty,
        }),
      })
      const data = await res.json()
      const reply = data.message || "Interesting, tell me more."
      setMessages((prev) => [...prev, { role: "assistant", content: reply }])
      speak(reply)
      const isCodingNext = data.isCodingQuestion === true
      if (isCodingNext !== undefined) setPhase(isCodingNext ? "coding" : "theory")
    } catch {
      const fallback = "Could you elaborate on your approach?"
      setMessages((prev) => [...prev, { role: "assistant", content: fallback }])
      speak(fallback)
    }
  }, [id, code, language, topic, currentProblem, speak, clearSilenceTimer, difficulty])

  const startListening = useCallback(() => {
    clearSilenceTimer()
    setTranscript(""); setMicError("")
    if (isSpeaking) stopSpeaking()
    doStartRecognitionAndListen()
  }, [isSpeaking, stopSpeaking, doStartRecognitionAndListen, clearSilenceTimer])

  const handleTap = useCallback(() => {
    if (isListening) { hookStopListening(); const t = transcript.trim(); if (t) doSendMessage(t) }
    else { startListening() }
  }, [isListening, transcript, hookStopListening, startListening, doSendMessage])

  const startInterview = useCallback(async () => {
    setStarted(true)
    const level = difficulty.charAt(0) + difficulty.slice(1).toLowerCase()
    try {
      const res = await fetch("/api/interview/hybrid/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: id, messages: [], code, language,
          problemTitle: `${topic} problem`,
          problemDescription: `Solve a ${topic} problem.`,
          difficulty,
        }),
      })
      const data = await res.json()
      const reply = data.message || `Welcome to the ${level} hybrid interview! Let's start with ${topic}.`
      if (data.problem) setCurrentProblem(data.problem)
      setMessages([{ role: "assistant", content: reply }])
      speak(reply)
      const isCodingNext = data.isCodingQuestion === true
      setPhase(isCodingNext ? "coding" : "theory")
    } catch {
      const intro = `Welcome to the ${level} hybrid interview! Let's start with a theory question about ${topic}.`
      setMessages([{ role: "assistant", content: intro }])
      speak(intro)
    }
  }, [id, code, language, topic, speak, difficulty])

  const handleEnd = useCallback(async () => {
    hookStopListening(); speechSynthesis.cancel(); clearSilenceTimer()
    recordTimelineEvent()
    try {
      await fetch("/api/interview/hybrid/end", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: id, messages: messagesRef.current, code, language,
          problemTitle: currentProblem?.title || `${topic} problem`,
          problemDescription: currentProblem?.description || `Solve a ${topic} problem.`,
          timeline: timelineRef.current,
        }),
      })
    } catch {}
    router.push(`/interview/results/${id}`)
  }, [id, code, language, topic, router, currentProblem, hookStopListening, clearSilenceTimer, recordTimelineEvent])

  useEffect(() => {
    if (!started) return
    const interval = setInterval(() => { setTimeLeft((t) => { if (t <= 1) { clearInterval(interval); handleEnd(); return 0 }; return t - 1 }) }, 1000)
    return () => clearInterval(interval)
  }, [started])

  const minutes = Math.floor(timeLeft / 60); const seconds = timeLeft % 60

  if (!browserSupport) {
    return <div className="min-h-screen flex items-center justify-center p-6"><div className="text-center"><h2 className="text-xl font-bold mb-2">Browser Not Supported</h2><p className="text-[var(--muted-foreground)]">Use Chrome or Edge for voice features.</p></div></div>
  }

  return (
    <div className="flex flex-col h-screen">
      <div className="flex items-center justify-between px-6 py-3 border-b border-[var(--border)] bg-[var(--muted)]">
        <h1 className="text-lg font-bold">Hybrid Interview: {topic}</h1>
        <div className="flex items-center gap-4">
          {started && (
            <>
              {phase === "theory" ? (
                <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-300 dark:border-blue-700">
                  Theory
                </span>
              ) : (
                <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 border border-green-300 dark:border-green-700">
                  Coding
                </span>
              )}
              <div className="text-xl font-mono font-bold">{String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}</div>
            </>
          )}
          {started ? (
            <button onClick={handleEnd} className="px-4 py-1.5 text-sm rounded-lg bg-red-600 text-white font-medium hover:opacity-90">End Interview</button>
          ) : (
            <button onClick={startInterview} className="px-4 py-1.5 text-sm rounded-lg bg-[var(--primary)] text-white font-medium hover:opacity-90">Start Interview</button>
          )}
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <div className="w-2/5 flex flex-col border-r border-[var(--border)]">
          {currentProblem && (
            <div className="border-b border-[var(--border)]">
              <button
                onClick={() => setShowProblem(!showProblem)}
                className="flex items-center justify-between w-full px-4 py-2 text-sm font-medium hover:bg-[var(--muted)] transition-colors"
              >
                <span>Problem: {currentProblem.title}</span>
                <span className="text-xs text-[var(--muted-foreground)]">{showProblem ? "▲" : "▼"}</span>
              </button>
              {showProblem && (
                <div className="px-4 pb-3 text-xs space-y-2">
                  <p className="text-[var(--muted-foreground)]">{currentProblem.description}</p>
                  {currentProblem.examples.length > 0 && (
                    <div className="space-y-1">
                      <span className="font-medium text-[var(--foreground)]">Examples:</span>
                      {currentProblem.examples.map((ex, i) => (
                        <div key={i} className="pl-2 border-l-2 border-[var(--border)]">
                          <div><span className="text-[var(--muted-foreground)]">Input:</span> {ex.input}</div>
                          <div><span className="text-[var(--muted-foreground)]">Output:</span> {ex.output}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.length === 0 && (
              <div className="p-4 space-y-3">
                <h3 className="font-semibold text-sm text-center">Choose Your Level</h3>
                <p className="text-xs text-[var(--muted-foreground)] text-center mb-2">
                  Select difficulty then click Start
                </p>
                <div className="flex flex-col gap-2">
                  {[
                    { key: "BEGINNER", label: "Beginner", desc: "Basic concepts", bg: "bg-green-50 dark:bg-green-950", border: "border-green-400", selected: "bg-green-600", ring: "ring-green-500" },
                    { key: "INTERMEDIATE", label: "Intermediate", desc: "Applied knowledge", bg: "bg-yellow-50 dark:bg-yellow-950", border: "border-yellow-400", selected: "bg-yellow-600", ring: "ring-yellow-500" },
                    { key: "ADVANCED", label: "Advanced", desc: "Deep expertise", bg: "bg-red-50 dark:bg-red-950", border: "border-red-400", selected: "bg-red-600", ring: "ring-red-500" },
                  ].map((lvl) => (
                    <button
                      key={lvl.key}
                      onClick={() => setDifficulty(lvl.key)}
                      className={`flex items-center gap-3 w-full p-3 rounded-xl border-2 text-left text-sm transition-all ${
                        difficulty === lvl.key
                          ? `${lvl.selected} text-white border-transparent ring-2 ${lvl.ring}`
                          : `${lvl.bg} ${lvl.border} hover:opacity-80`
                      }`}
                    >
                      <div className={`size-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        difficulty === lvl.key ? "border-white" : "border-[var(--muted-foreground)]"
                      }`}>
                        {difficulty === lvl.key && <div className="size-2 rounded-full bg-white" />}
                      </div>
                      <div>
                        <div className="font-semibold">{lvl.label}</div>
                        <div className={`text-xs ${difficulty === lvl.key ? "text-white/80" : "text-[var(--muted-foreground)]"}`}>
                          {lvl.desc}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((msg, i) => (
              <div key={i} className={`p-3 rounded-lg text-sm ${msg.role === "assistant" ? "bg-[var(--muted)] border border-[var(--border)]" : "bg-[var(--primary)] text-white ml-8"}`}>{msg.content}</div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {started && (
            <div className="p-3 border-t border-[var(--border)] space-y-2">
              {silenceCountdown > 0 && !isListening && !isSpeaking && (
                <div className="text-xs text-center text-[var(--muted-foreground)] animate-pulse">
                  Auto-advancing in {silenceCountdown}s...
                </div>
              )}
              {micError && (
                <div className="p-2 rounded bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-xs flex items-start gap-2">
                  <span className="flex-1">{micError}</span>
                  <button onClick={retryMic} className="px-2 py-0.5 text-xs rounded bg-red-200 dark:bg-red-800 hover:opacity-80 shrink-0">Retry</button>
                </div>
              )}
              {transcript && <div className="p-2 rounded bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-xs italic">{transcript}</div>}
              <div className="flex gap-2">
                <button onClick={handleTap} className={`flex-1 py-3 rounded-lg text-sm font-medium transition-all ${isListening ? "bg-red-600 text-white animate-pulse" : "bg-[var(--primary)] text-white hover:opacity-90"}`}>
                  {isListening ? "Stop & Send" : isSpeaking ? "Interrupt AI & Speak" : "Tap to Speak"}
                </button>
                <button onClick={() => { if (transcript.trim()) doSendMessage(transcript.trim()) }} disabled={!transcript.trim()} className="px-4 py-1 text-sm rounded-lg bg-[var(--muted)] border border-[var(--border)] disabled:opacity-50">Send Text</button>
              </div>
              {isSpeaking && <p className="text-xs text-center text-[var(--muted-foreground)]">AI is speaking — tap to interrupt and reply</p>}
              {silenceCountdown > 0 && !isListening && !isSpeaking && (
                <p className="text-xs text-center text-[var(--muted-foreground)]">Waiting for your response...</p>
              )}
            </div>
          )}
        </div>

        <div className="w-3/5 flex flex-col">
          <div className="flex items-center justify-between px-4 py-2 border-b border-[var(--border)] bg-[var(--muted)]">
            <select value={language} onChange={(e) => setLanguage(e.target.value)} className="text-sm px-2 py-1 rounded border border-[var(--border)] bg-transparent focus:outline-none">
              <option value="javascript">JavaScript</option>
              <option value="typescript">TypeScript</option>
              <option value="python">Python</option>
              <option value="java">Java</option>
              <option value="cpp">C++</option>
            </select>
          </div>
          <div className="flex-1">
            <CodeEditor
              value={code}
              onChange={(v) => { setCode(v); recordTimelineEvent() }}
              language={language}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
