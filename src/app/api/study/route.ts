import { prisma } from "@/lib/db/prisma"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const materials = await prisma.studyMaterial.findMany({
      orderBy: { title: "asc" },
    })
    return NextResponse.json({ materials })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
