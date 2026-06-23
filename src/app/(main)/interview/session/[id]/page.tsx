import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db/prisma"
import { redirect } from "next/navigation"
import { InterviewSessionClient } from "./InterviewSessionClient"

export const dynamic = "force-dynamic"

export default async function SessionPage({ params }: { params: Promise<{ id: string }> }) {
  const userSession = await auth()
  if (!userSession?.user?.id) redirect("/login")

  const { id } = await params

  const session = await prisma.interviewSession.findUnique({
    where: { id },
    include: { problem: true },
  })

  if (!session) redirect("/interview")
  if (session.userId !== userSession.user.id) redirect("/interview")
  if (session.status !== "IN_PROGRESS") redirect(`/interview/results/${id}`)
  if (!session.problem) redirect("/interview")

  return (
    <InterviewSessionClient
      sessionId={session.id}
      timeLimit={session.timeLimit}
      problemTitle={session.problem.title}
      problemDescription={session.problem.description}
      problemId={session.problem.id}
    />
  )
}
