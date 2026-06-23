import { notFound } from "next/navigation"
import { prisma } from "@/lib/db/prisma"
import { auth } from "@/lib/auth"
import ReplayClient from "./ReplayClient"

export default async function ReplayPage({ params }: { params: Promise<{ id: string }> }) {
  const userSession = await auth()
  if (!userSession?.user?.id) return notFound()

  const { id } = await params
  const session = await prisma.interviewSession.findUnique({
    where: { id },
    include: { problem: true, feedback: true },
  })

  if (!session || session.userId !== userSession.user.id) return notFound()

  const serialized = {
    ...session,
    startedAt: session.startedAt.toISOString(),
    endedAt: session.endedAt?.toISOString() ?? null,
  }

  return <ReplayClient session={serialized} />
}
