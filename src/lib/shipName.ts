/** Extract clean letter-only primary token for cute ship-name blending. */
function extractPrimaryWord(rawName: string): string {
  const firstToken = rawName.trim().split(/\s+/)[0] ?? ''
  const letters = firstToken.replace(/[^\p{L}]/gu, '')
  return letters || firstToken
}

/** Generate a combined couple "Ship Name" (e.g., Prakrat + Himanshi -> Praknshi). */
export function generateShipName(firstName: string, secondName: string): string {
  const cleanFirst = extractPrimaryWord(firstName)
  const cleanSecond = extractPrimaryWord(secondName)

  if (!cleanFirst && !cleanSecond) return ''
  if (!cleanFirst) return cleanSecond
  if (!cleanSecond) return cleanFirst

  const headLength =
    cleanFirst.length >= 4 ? Math.ceil(cleanFirst.length / 2) : Math.min(cleanFirst.length, 2)
  const tailLength =
    cleanSecond.length >= 6
      ? Math.floor(cleanSecond.length / 2)
      : Math.min(cleanSecond.length, Math.max(2, Math.ceil(cleanSecond.length / 2)))

  const head = cleanFirst.slice(0, headLength)
  const tail = cleanSecond.slice(-tailLength)
  const merged = `${head}${tail}`.toLowerCase()

  return merged.charAt(0).toUpperCase() + merged.slice(1)
}
