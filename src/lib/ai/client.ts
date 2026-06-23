import OpenAI from "openai"

export const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
})

export const FAST_MODEL = "llama-3.1-8b-instant"
export const QUALITY_MODEL = "llama-3.3-70b-versatile"
