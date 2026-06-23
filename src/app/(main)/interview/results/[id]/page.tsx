import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db/prisma"
import { redirect } from "next/navigation"
import Link from "next/link"

export const dynamic = "force-dynamic"

export default async function ResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const userSession = await auth()
  if (!userSession?.user?.id) redirect("/login")

  const { id } = await params

  const session = await prisma.interviewSession.findUnique({
    where: { id },
    include: {
      problem: true,
      feedback: true,
    },
  })

  if (!session || session.userId !== userSession.user.id) redirect("/interview")

  const fb = session.feedback

  const parseList = (val: string | string[] | null | undefined): string[] => {
    if (!val) return []
    if (Array.isArray(val)) return val
    try { return JSON.parse(val) } catch { return [] }
  }

  const scoreColor = (score: number | null) => {
    if (!score) return "text-gray-400"
    if (score >= 80) return "text-green-500"
    if (score >= 60) return "text-yellow-500"
    return "text-red-500"
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <Link href="/interview" className="text-sm text-[var(--primary)] hover:underline">
          &larr; Back to Interviews
        </Link>
      </div>

      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-1">Interview Results</h1>
        <p className="text-[var(--muted-foreground)]">{session.type === "HYBRID" ? "Hybrid Voice + Coding" : session.problem?.title || "Voice Interview"}</p>
      </div>

      {fb ? (
        <>
          <div className="grid grid-cols-4 gap-4 mb-8">
            {[
              { label: "Overall", value: fb.overallScore },
              { label: "Communication", value: fb.communication },
              { label: "Problem Solving", value: fb.problemSolving },
              { label: "Code Quality", value: fb.codeQuality },
            ].map((s) => (
              <div
                key={s.label}
                className="p-4 rounded-lg border border-[var(--border)] bg-[var(--muted)] text-center"
              >
                <p className="text-3xl font-bold mb-1">
                  <span className={scoreColor(s.value)}>{s.value ?? "—"}</span>
                </p>
                <p className="text-sm text-[var(--muted-foreground)]">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="space-y-4">
            {fb.notes && (
              <div className="p-4 rounded-lg border border-[var(--border)]">
                <h3 className="font-medium mb-2">AI Evaluation</h3>
                <p className="text-sm text-[var(--muted-foreground)] whitespace-pre-wrap">{fb.notes}</p>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="p-8 text-center text-[var(--muted-foreground)]">
          Feedback is being generated. Check back soon.
        </div>
      )}

      <div className="mt-8 flex gap-3 flex-wrap">
        {session.problem?.slug && (
          <Link
            href={`/problems/${session.problem.slug}`}
            className="px-4 py-2 text-sm rounded-lg border border-[var(--border)] hover:bg-[var(--muted)] transition-colors"
          >
            Review Problem
          </Link>
        )}
        <Link
          href="/interview"
          className="px-4 py-2 text-sm rounded-lg bg-[var(--primary)] text-white hover:opacity-90 transition-opacity"
        >
          Try Another Interview
        </Link>
        <Link
          href="/dashboard?plan=true"
          className="px-4 py-2 text-sm rounded-lg border border-[var(--border)] hover:bg-[var(--muted)] transition-colors"
        >
          Get Study Plan
        </Link>
      </div>
    </div>
  )
}
