import { execFileSync } from "node:child_process"
import path from "node:path"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function POST(req: Request) {
  try {
    const { year, month, day, hour, minute } = await req.json()

    const scriptPath = path.join(process.cwd(), "engine", "node", "runSajuEngine.js")
    const result = execFileSync(
      process.execPath,
      [scriptPath, String(year), String(month), String(day), String(hour), String(minute)],
      { encoding: "utf8", cwd: path.dirname(scriptPath), timeout: 15000, maxBuffer: 1024 * 1024 }
    )

    return Response.json(JSON.parse(result))
  } catch (error) {
    return Response.json(
      {
        error: "saju engine failed",
        detail: String(error)
      },
      { status: 500 }
    )
  }
}
