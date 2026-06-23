export function safeParseJSON<T>(text: string): T | null {
  if (!text || typeof text !== "string") return null

  let cleaned = text.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim()

  const extractJSON = (str: string): string => {
    const objMatch = str.match(/\{[\s\S]*\}/)
    if (objMatch) return objMatch[0]
    const arrMatch = str.match(/\[[\s\S]*\]/)
    if (arrMatch) return arrMatch[0]
    return str
  }

  cleaned = extractJSON(cleaned)

  const tryParse = (s: string): T | null => {
    try { return JSON.parse(s) as T } catch { return null }
  }

  const attempts = [
    () => tryParse(cleaned),
    () => {
      const unquotedKeys = cleaned.replace(/(\{|\,)\s*(\w+)\s*:/g, '$1"$2":')
      return tryParse(unquotedKeys)
    },
    () => {
      const stripped = cleaned.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/g, "")
      return tryParse(stripped)
    },
    () => {
      const singleQuotesReplaced = cleaned.replace(/'/g, '"')
      return tryParse(singleQuotesReplaced)
    },
  ]

  for (const attempt of attempts) {
    const result = attempt()
    if (result) return result
  }

  return null
}
