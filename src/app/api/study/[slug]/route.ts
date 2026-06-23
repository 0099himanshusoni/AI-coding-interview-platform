import { prisma } from "@/lib/db/prisma"
import { NextResponse } from "next/server"

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params
    const material = await prisma.studyMaterial.findUnique({ where: { slug } })
    if (!material) {
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    }
    return NextResponse.json({ material })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
