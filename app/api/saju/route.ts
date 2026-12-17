import { execFileSync } from "node:child_process"
import path from "node:path"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

// Only a fixed classification is logged; no birth information, IP, or user ID.
// This is request telemetry, not a count of unique visitors or verified humans.
export async function POST(req: Request) {
  const declaredSource = req.headers.get("X-Kupfate-Reading-Source")
  const source = declaredSource === "sample" || declaredSource === "restored" || declaredSource === "manual"
    ? declaredSource : "unknown"
  const record = (outcome: "success" | "failure") => {
    console.info(JSON.stringify({ event: "kupfate_saju_result", source, outcome }))
  }
  try {
    const { year, month, day, hour, minute } = await req.json()

    const scriptPath = path.join(process.cwd(), "engine", "node", "runSajuEngine.js")
    const result = execFileSync(
      process.execPath,
      [scriptPath, String(year), String(month), String(day), String(hour), String(minute)],
      { encoding: "utf8", cwd: path.dirname(scriptPath), timeout: 15000, maxBuffer: 1024 * 1024 }
    )

    const data = JSON.parse(result)
    const response = Response.json(data)
    record(data && typeof data === "object" && !data.error ? "success" : "failure")
    return response
  } catch (error) {
    record("failure")
    return Response.json(
      {
        error: "saju engine failed",
        detail: String(error)
      },
      { status: 500 }
    )
  }
}
