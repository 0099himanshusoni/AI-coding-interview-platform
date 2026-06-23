"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { useRouter } from "next/navigation"
import { useVoiceChat } from "@/lib/hooks/useVoiceChat"

export default function VoiceSessionPage({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState("")
  const router = useRouter()
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([])
  const [started, setStarted] = useState(false)
  const [timeLeft, setTimeLeft] = useState(900)
  const chatEndRef = useRef<HTMLDivElement>(null)
  const messagesRef = useRef(messages)
  const [difficulty, setDifficulty] = useState("BEGINNER")
  const handleEndRef = useRef<() => void>(() => {})

  const {
    isListening, setIsListening,
    isSpeaking, setIsSpeaking,
    transcript, setTranscript,
    micError, setMicError,
    browserSupport,
    speak, stopSpeaking,
    speakRef,
    startListening, stopListening,
    retryMic,
    doStartRecognitionAndListen,
    listeningRef,
  } = useVoiceChat()

  useEffect(() => {
    params.then((p) => setId(p.id))
  }, [params])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, transcript])

  const doSendMessage = useCallback(async (content: string) => {
    const currentMessages = messagesRef.current
    const newMessages = [...currentMessages, { role: "user", content }]
    setMessages(newMessages)
    setTranscript("")
    try {
      const res = await fetch("/api/interview/voice/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: id, messages: newMessages, difficulty }),
      })
      const data = await res.json()
      const reply = data.message || "Interesting, tell me more."
      setMessages((prev) => [...prev, { role: "assistant", content: reply }])
      speak(reply)
    } catch {
      const fallback = "Could you elaborate on that?"
      setMessages((prev) => [...prev, { role: "assistant", content: fallback }])
      speak(fallback)
    }
  }, [id, speak, difficulty])

  const handleTap = useCallback(() => {
    if (isListening) {
      stopListening()
      const t = transcript.trim()
      if (t) doSendMessage(t)
    } else {
      startListening()
    }
  }, [isListening, transcript, stopListening, startListening, doSendMessage])

  const startInterview = useCallback(async () => {
    setStarted(true)
    try {
      const res = await fetch("/api/interview/voice/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: id, messages: [], difficulty }),
      })
      const data = await res.json()
      const intro = data.message || "Welcome! Tell me about yourself."
      setMessages([{ role: "assistant", content: intro }])
      speak(intro)
    } catch {
      const intro = "Welcome! Tell me about your background."
      setMessages([{ role: "assistant", content: intro }])
      speak(intro)
    }
  }, [id, speak, difficulty])

  const handleEnd = useCallback(async () => {
    stopListening()
    speechSynthesis.cancel()
    try {
      await fetch("/api/interview/voice/end", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: id, messages: messagesRef.current }),
      })
    } catch {}
    router.push(`/interview/voice/results/${id}`)
  }, [id, router, stopListening])

  useEffect(() => {
    handleEndRef.current = handleEnd
  }, [handleEnd])

  useEffect(() => {
    if (!started) return
    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(interval); handleEndRef.current(); return 0 }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [started])

  useEffect(() => {
    messagesRef.current = messages
  }, [messages])

  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60

  if (!browserSupport) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center">
          <h2 className="text-xl font-bold mb-2">Browser Not Supported</h2>
          <p className="text-[var(--muted-foreground)]">Use Chrome or Edge for voice features.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex items-center justify-between px-6 py-3 border-b border-[var(--border)] bg-[var(--muted)]">
        <h1 className="text-lg font-bold">Voice Interview</h1>
        <div className="flex items-center gap-4">
          {started && (
            <div className="text-xl font-mono font-bold">
              {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
            </div>
          )}
          {started ? (
            <button onClick={handleEnd} className="px-4 py-1.5 text-sm rounded-lg bg-red-600 text-white font-medium hover:opacity-90 transition-opacity">
              End Interview
            </button>
          ) : (
            <button onClick={startInterview} className="px-4 py-1.5 text-sm rounded-lg bg-[var(--primary)] text-white font-medium hover:opacity-90 transition-opacity">
              Start Interview
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 flex flex-col max-w-3xl mx-auto w-full p-6">
        <div className="flex-1 overflow-y-auto space-y-4 mb-4">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="max-w-sm w-full mb-8">
                <h2 className="text-lg font-semibold mb-1 text-center">Choose Your Level</h2>
                <p className="text-sm text-[var(--muted-foreground)] text-center mb-4">
                  Select difficulty then click Start
                </p>
                <div className="flex flex-col gap-2">
                  {[
                    { key: "BEGINNER", label: "Beginner", desc: "Basic concepts, simple questions", bg: "bg-green-50 dark:bg-green-950", border: "border-green-400", selected: "bg-green-600", ring: "ring-green-500" },
                    { key: "INTERMEDIATE", label: "Intermediate", desc: "Applied knowledge, trade-offs", bg: "bg-yellow-50 dark:bg-yellow-950", border: "border-yellow-400", selected: "bg-yellow-600", ring: "ring-yellow-500" },
                    { key: "ADVANCED", label: "Advanced", desc: "Deep expertise, system thinking", bg: "bg-red-50 dark:bg-red-950", border: "border-red-400", selected: "bg-red-600", ring: "ring-red-500" },
                  ].map((lvl) => (
                    <button
                      key={lvl.key}
                      onClick={() => setDifficulty(lvl.key)}
                      className={`flex items-center gap-3 w-full p-4 rounded-xl border-2 text-left transition-all ${
                        difficulty === lvl.key
                          ? `${lvl.selected} text-white border-transparent ring-2 ${lvl.ring}`
                          : `${lvl.bg} ${lvl.border} hover:opacity-80`
                      }`}
                    >
                      <div className={`size-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        difficulty === lvl.key ? "border-white" : "border-[var(--muted-foreground)]"
                      }`}>
                        {difficulty === lvl.key && <div className="size-2.5 rounded-full bg-white" />}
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
              <p className="text-sm text-[var(--muted-foreground)]">
                Click <strong>Start Interview</strong> in the header to begin
              </p>
            </div>
          )}
          {messages.map((msg, i) => (
            <div key={i} className={`p-4 rounded-lg text-sm ${msg.role === "assistant" ? "bg-[var(--muted)] border border-[var(--border)]" : "bg-[var(--primary)] text-white ml-12"}`}>
              {msg.content}
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>

        {started && (
          <div className="border-t border-[var(--border)] pt-4 space-y-3">
            {micError && (
              <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-sm flex items-start gap-2">
                <span className="flex-1">{micError}</span>
                <button onClick={retryMic} className="px-2 py-1 text-xs rounded bg-red-200 dark:bg-red-800 text-red-800 dark:text-red-200 hover:opacity-80 shrink-0">
                  Retry Mic
                </button>
              </div>
            )}
            {transcript && (
              <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-sm italic">
                {transcript}
              </div>
            )}
            <div className="flex gap-3">
              <button
                onClick={handleTap}
                className={`flex-1 py-4 rounded-xl text-lg font-medium transition-all ${
                  isListening
                    ? "bg-red-600 text-white animate-pulse"
                    : "bg-[var(--primary)] text-white hover:opacity-90"
                }`}
              >
                {isListening ? "Stop & Send" : isSpeaking ? "Interrupt AI & Speak" : "Tap to Speak"}
              </button>
              <button
                onClick={() => { if (transcript.trim()) doSendMessage(transcript.trim()) }}
                disabled={!transcript.trim()}
                className="px-6 py-4 rounded-xl bg-[var(--muted)] border border-[var(--border)] text-sm disabled:opacity-50"
              >
                Send Text
              </button>
            </div>
            {isSpeaking && (
              <p className="text-xs text-center text-[var(--muted-foreground)]">AI is speaking — tap to interrupt and reply</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
