import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db/prisma"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { resumeText, skills, type = "VOICE", timeLimit = 900 } = await req.json()

  const voiceSession = await prisma.interviewSession.create({
    data: {
      userId: session.user.id,
      type,
      resumeText: resumeText || null,
      skills: skills ? JSON.stringify(skills) : null,
      timeLimit,
      status: "IN_PROGRESS",
    },
  })

  return NextResponse.json({ sessionId: voiceSession.id })
}
