export type ReadingInput = {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  gender: "male" | "female"
}

export function savedReadingInput(raw: string | null): ReadingInput | null {
  if (!raw) return null

  try {
    const input = JSON.parse(raw)?.input
    if (!input || typeof input !== "object") return null

    const { year, month, day, hour, minute, gender } = input
    if (![year, month, day, hour, minute].every(Number.isSafeInteger)) return null
    if (year < 1 || year > 9999 || month < 1 || month > 12 || day < 1 || day > 31) return null
    if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null
    if (gender !== "male" && gender !== "female") return null

    const date = new Date(0)
    date.setUTCFullYear(year, month - 1, day)
    if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null

    return { year, month, day, hour, minute, gender }
  } catch {
    return null
  }
}
