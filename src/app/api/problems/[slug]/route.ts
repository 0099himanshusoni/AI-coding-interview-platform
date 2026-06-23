import { prisma } from "@/lib/db/prisma"

export const dynamic = "force-dynamic"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  try {
    const problem = await prisma.problem.findUnique({
      where: { slug },
      include: {
        examples: true,
        hints: { orderBy: { order: "asc" } },
        topics: true,
        solutions: true,
      },
    })
    if (!problem) {
      return Response.json({ error: "Not found" }, { status: 404 })
    }
    return Response.json(problem)
  } catch (error) {
    return Response.json({ error: String(error) }, { status: 500 })
  }
}
