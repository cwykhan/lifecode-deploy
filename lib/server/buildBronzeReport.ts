import "server-only"
import { execFileSync } from "node:child_process"
import path from "node:path"
import type { ReadingInput } from "@/lib/readingSession"
import { getBronzeReport } from "@/lib/server/premiumReports"

export function buildBronzeReport(input: ReadingInput) {
  const scriptPath = path.join(process.cwd(), "engine", "node", "runSajuEngine.js")
  const output = execFileSync(
    process.execPath,
    [scriptPath, ...[input.year, input.month, input.day, input.hour, input.minute].map(String)],
    { encoding: "utf8", timeout: 15000, maxBuffer: 1024 * 1024 }
  )

  const result = { ...JSON.parse(output), input }
  return { result, report: getBronzeReport(result) }
}
