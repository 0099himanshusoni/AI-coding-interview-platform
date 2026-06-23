import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db/prisma"
import { redirect } from "next/navigation"
import Link from "next/link"

export const dynamic = "force-dynamic"

export default async function VoiceResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) redirect("/login")

  const { id } = await params
  const interviewSession = await prisma.interviewSession.findUnique({
    where: { id },
    include: { feedback: true },
  })

  if (!interviewSession || interviewSession.userId !== session.user.id) redirect("/interview")

  const fb = interviewSession.feedback

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-lg">
        <h1 className="text-2xl font-bold mb-2">Interview Complete</h1>
        <p className="text-[var(--muted-foreground)] mb-8">Voice interview results</p>

        {fb ? (
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: "Overall", value: fb.overallScore },
                { label: "Communication", value: fb.communication },
                { label: "Technical", value: fb.problemSolving },
              ].map((s) => (
                <div key={s.label} className="p-4 rounded-lg border border-[var(--border)] bg-[var(--muted)] text-center">
                  <p className="text-3xl font-bold">{s.value ?? "—"}</p>
                  <p className="text-sm text-[var(--muted-foreground)]">{s.label}</p>
                </div>
              ))}
            </div>

            {fb.notes && (
              <div className="p-4 rounded-lg border border-[var(--border)]">
                <h3 className="font-medium mb-2">Feedback</h3>
                <p className="text-sm text-[var(--muted-foreground)]">{fb.notes}</p>
              </div>
            )}
          </div>
        ) : (
          <p className="text-[var(--muted-foreground)]">Feedback being generated...</p>
        )}

        <div className="mt-8 flex gap-3">
          <Link href="/interview/voice" className="px-4 py-2 text-sm rounded-lg border border-[var(--border)] hover:bg-[var(--muted)]">
            Try Again
          </Link>
          <Link href="/interview" className="px-4 py-2 text-sm rounded-lg bg-[var(--primary)] text-white hover:opacity-90">
            All Interviews
          </Link>
        </div>
      </div>
    </div>
  )
}
