import { PEER_QUESTIONS } from "@/lib/peer/questions"
import { NextResponse } from "next/server"

export async function GET() {
  const questions = PEER_QUESTIONS.map((q) => ({ id: q.id, title: q.title }))
  return NextResponse.json({ questions })
}
