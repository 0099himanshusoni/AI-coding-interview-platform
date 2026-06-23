import { auth } from "@/lib/auth"
import { prisma } from "@/lib/db/prisma"
import { NextResponse } from "next/server"
import vm from "vm"

export async function POST(req: Request) {
  const userSession = await auth()
  if (!userSession?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { code, problemId } = await req.json()
  if (!code || !problemId) {
    return NextResponse.json({ error: "code and problemId required" }, { status: 400 })
  }

  const problem = await prisma.problem.findUnique({
    where: { id: problemId },
    include: { testCases: { orderBy: { order: "asc" } } },
  })

  if (!problem) {
    return NextResponse.json({ error: "Problem not found" }, { status: 404 })
  }

  const results: {
    testCaseId: string
    passed: boolean
    actualOutput: string | null
    expectedOutput: string
    error: string | null
    isHidden: boolean
  }[] = []

  for (const tc of problem.testCases) {
    try {
      const input = JSON.parse(tc.input)

      const functionName = guessFunctionName(code)
      const argValues = Object.values(input)
      const argString = argValues.map((v) => JSON.stringify(v)).join(", ")

      const wrappedCode = `
        ${code}
        const _result = ${functionName}(${argString});
        _result;
      `

      const script = new vm.Script(wrappedCode)
      const context = vm.createContext({ console })
      const actualOutput = script.runInContext(context, { timeout: 5000, breakOnSigint: true })

      const expected = JSON.parse(tc.expected)
      const passed = deepEqual(actualOutput, expected)

      results.push({
        testCaseId: tc.id,
        passed,
        actualOutput: JSON.stringify(actualOutput),
        expectedOutput: tc.expected,
        error: null,
        isHidden: tc.isHidden,
      })
    } catch (e: any) {
      results.push({
        testCaseId: tc.id,
        passed: false,
        actualOutput: null,
        expectedOutput: tc.expected,
        error: e.message || String(e),
        isHidden: tc.isHidden,
      })
    }
  }

  const passedCount = results.filter((r) => r.passed).length
  const totalCount = results.length

  return NextResponse.json({
    passed: passedCount,
    total: totalCount,
    results,
  })
}

function guessFunctionName(code: string): string {
  const match = code.match(/(?:function|const|let|var)\s+(\w+)\s*(?:=|[(])/)
  if (match) return match[1]
  const arrowMatch = code.match(/const\s+(\w+)\s*=\s*(?:\(|[a-zA-Z])/)
  if (arrowMatch) return arrowMatch[1]
  return "solve"
}

function deepEqual(a: any, b: any): boolean {
  if (a === b) return true
  if (a == null || b == null) return a === b
  if (typeof a !== typeof b) return false
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false
    return a.every((v, i) => deepEqual(v, b[i]))
  }
  if (typeof a === "object") {
    const ka = Object.keys(a)
    const kb = Object.keys(b)
    if (ka.length !== kb.length) return false
    return ka.every((k) => deepEqual(a[k], b[k]))
  }
  return a === b
}
