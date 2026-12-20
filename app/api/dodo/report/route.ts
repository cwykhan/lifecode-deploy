import { NextRequest, NextResponse } from "next/server"
import { DODO_ORDER_ID } from "@/lib/dodoCheckout"
import { buildBronzeReport } from "@/lib/server/buildBronzeReport"
import { DODO_COOKIE, dodoReceiptKey, readDodoOrder } from "@/lib/server/dodo"
import { redisCommand } from "@/lib/server/redis"

export const runtime = "nodejs"

function reply(data: object, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } })
}

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("order")
  const buyer = request.cookies.get(DODO_COOKIE)?.value
  if (!id || !DODO_ORDER_ID.test(id) || !buyer || !DODO_ORDER_ID.test(buyer)) {
    return reply({ status: "missing" }, 404)
  }

  try {
    const order = await readDodoOrder(id)
    if (!order || order.id !== id || order.buyer !== buyer) return reply({ status: "missing" }, 404)
    if (!await redisCommand(["GET", dodoReceiptKey(id)])) return reply({ status: "pending" }, 202)

    const { report } = buildBronzeReport(order.reading)
    return reply({ status: "confirmed", report, test: order.mode === "test_mode" })
  } catch {
    return reply({ status: "unavailable" }, 503)
  }
}
