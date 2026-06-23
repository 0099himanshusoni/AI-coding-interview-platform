import { notFound } from "next/navigation"
import { prisma } from "@/lib/db/prisma"
import { ProblemClient } from "@/components/problems/ProblemClient"

export default async function ProblemPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  const problem = await prisma.problem.findUnique({
    where: { slug },
    include: {
      examples: true,
      hints: { orderBy: { order: "asc" } },
      topics: true,
      solutions: true,
    },
  })

  if (!problem) notFound()

  return <ProblemClient problem={problem} />
}
