"use client"

import { useState, useEffect, useRef, useCallback } from "react"

export function useVoiceChat() {
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [transcript, setTranscript] = useState("")
  const [micError, setMicError] = useState("")
  const [browserSupport, setBrowserSupport] = useState(true)
  const [isBrave, setIsBrave] = useState(false)

  const listeningRef = useRef(false)
  const restartTimeoutRef = useRef<any>(null)
  const speakRef = useRef<(text: string) => void>(() => {})
  const doStartRecognitionAndListenRef = useRef<() => void>(() => {})

  useEffect(() => {
    const nav = (window as any).navigator
    if (nav?.brave?.isBrave) {
      nav.brave.isBrave.then((b: boolean) => setIsBrave(b))
    }
  }, [])

  const speak = useCallback((text: string) => {
    setIsSpeaking(true)
    speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 1
    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)
    speechSynthesis.speak(utterance)
  }, [])

  useEffect(() => { speakRef.current = speak }, [speak])

  const stopSpeaking = useCallback(() => {
    speechSynthesis.cancel()
    setIsSpeaking(false)
  }, [])

  const doStartRecognition = useCallback(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) { setBrowserSupport(false); return null }

    const recognition = new SpeechRecognition()
    recognition.lang = "en-US"
    recognition.interimResults = true
    recognition.continuous = false

    recognition.onresult = (event: any) => {
      let final = ""
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          final += event.results[i][0].transcript
        }
      }
      if (final) setTranscript((prev) => prev + " " + final)
    }

    recognition.onerror = (e: any) => {
      if ((e.error === "no-speech" || e.error === "aborted") && listeningRef.current) {
        restartTimeoutRef.current = setTimeout(() => doStartRecognitionAndListenRef.current(), 300)
        return
      }
      if (e.error === "network") {
        setMicError(isBrave
          ? "Brave Shields blocks the microphone — turn Shields off for this site, or type your answer below"
          : "Network error — check your internet connection, or type your answer using the text box below")
      } else if (e.error === "not-allowed") {
        setMicError("Microphone blocked — allow mic access in your browser settings, or type your answer below")
      } else {
        setMicError("Microphone unavailable — type your answer below instead")
      }
      setIsListening(false)
      listeningRef.current = false
    }

    recognition.onend = () => {
      if (listeningRef.current) {
        restartTimeoutRef.current = setTimeout(() => doStartRecognitionAndListenRef.current(), 150)
      } else {
        setIsListening(false)
      }
    }

    return recognition
  }, [isBrave])

  const doStartRecognitionAndListen = useCallback(() => {
    const recognition = doStartRecognition()
    if (!recognition) return
    try { recognition.start() } catch { return }
    listeningRef.current = true
    setIsListening(true)
    setMicError("")
  }, [doStartRecognition])

  useEffect(() => {
    doStartRecognitionAndListenRef.current = doStartRecognitionAndListen
  }, [doStartRecognitionAndListen])

  const startListening = useCallback(() => {
    setTranscript("")
    setMicError("")
    if (isSpeaking) stopSpeaking()
    doStartRecognitionAndListen()
  }, [isSpeaking, stopSpeaking, doStartRecognitionAndListen])

  const retryMic = useCallback(() => {
    setMicError("")
    doStartRecognitionAndListen()
  }, [doStartRecognitionAndListen])

  const stopListening = useCallback(() => {
    listeningRef.current = false
    if (restartTimeoutRef.current) { clearTimeout(restartTimeoutRef.current); restartTimeoutRef.current = null }
    setIsListening(false)
  }, [])

  const handleTap = useCallback(() => {
    if (isListening) {
      stopListening()
      const t = transcript.trim()
      return t
    } else {
      startListening()
      return null
    }
  }, [isListening, transcript, stopListening, startListening])

  return {
    isListening, setIsListening,
    isSpeaking, setIsSpeaking,
    transcript, setTranscript,
    micError, setMicError,
    browserSupport, setBrowserSupport,
    isBrave,
    speak, stopSpeaking,
    speakRef,
    startListening, stopListening,
    retryMic,
    doStartRecognitionAndListen, doStartRecognitionAndListenRef,
    handleTap,
    listeningRef, restartTimeoutRef,
  }
}
