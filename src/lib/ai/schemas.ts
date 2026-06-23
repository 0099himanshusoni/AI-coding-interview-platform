import { z } from "zod"

const severityEnum = z.enum(["low", "medium", "high"]).catch("medium")
const impactEnum = z.enum(["low", "medium", "high"]).catch("medium")
const suggestionType = z.enum(["hint", "improvement", "alternative"]).catch("improvement")

export const codeReviewSchema = z.object({
  overview: z.string().catch("Code review completed."),
  score: z.number().min(0).max(100).catch(75),
  bugs: z.array(
    z.object({
      lineStart: z.number().nullable().catch(null),
      lineEnd: z.number().nullable().catch(null),
      description: z.string().catch(""),
      severity: severityEnum,
      suggestion: z.string().catch(""),
    })
  ).catch([]),
  optimizations: z.array(
    z.object({
      description: z.string().catch(""),
      impact: impactEnum,
      suggestion: z.string().catch(""),
    })
  ).catch([]),
  complexity: z.object({
    timeComplexity: z.string().catch("O(n)"),
    spaceComplexity: z.string().catch("O(1)"),
    explanation: z.string().catch("Basic analysis"),
  }).catch({ timeComplexity: "O(n)", spaceComplexity: "O(1)", explanation: "Basic analysis" }),
  suggestions: z.array(
    z.object({
      type: suggestionType,
      content: z.string().catch(""),
    })
  ).catch([]),
})

export const hintSchema = z.object({
  hint: z.string().catch("Review the problem constraints and think about edge cases."),
  level: z.number().int().min(1).max(3).catch(2),
})

export const complexitySchema = z.object({
  timeComplexity: z.string().catch("O(n)"),
  spaceComplexity: z.string().catch("O(1)"),
  explanation: z.string().catch("Basic analysis"),
})

export const interviewFeedbackSchema = z.object({
  overallScore: z.number().min(0).max(100).catch(75),
  communication: z.number().min(0).max(100).catch(70),
  problemSolving: z.number().min(0).max(100).catch(70),
  codeQuality: z.number().min(0).max(100).catch(70),
  strengths: z.array(z.string()).catch([]),
  improvements: z.array(z.string()).catch([]),
  notes: z.string().catch(""),
})
