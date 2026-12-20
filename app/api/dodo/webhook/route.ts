import { Webhook } from "standardwebhooks"
import { DODO_ORDER_ID } from "@/lib/dodoCheckout"
import { confirmsBronzeOrder, dodoConfig, dodoReceiptKey, dodoRequest, readDodoOrder, DODO_ORDER_TTL } from "@/lib/server/dodo"
import { redisCommand } from "@/lib/server/redis"

export const runtime = "nodejs"

type DodoEvent = {
  type: string
  data?: { metadata?: Record<string, string>; payment_id?: string }
}

export async function POST(request: Request) {
  const config = dodoConfig()
  if (!config) return new Response(null, { status: 503 })

  let event: DodoEvent
  try {
    const verified = new Webhook(config.webhookKey).verify(await request.text(), {
      "webhook-id": request.headers.get("webhook-id") || "",
      "webhook-signature": request.headers.get("webhook-signature") || "",
      "webhook-timestamp": request.headers.get("webhook-timestamp") || ""
    })
    event = verified as DodoEvent
  } catch {
    return new Response(null, { status: 401 })
  }

  if (event?.type !== "payment.succeeded") return new Response(null, { status: 204 })
  const id = event?.data?.metadata?.kupfate_order_id
  const paymentId = event?.data?.payment_id
  if (!id || !DODO_ORDER_ID.test(id) || !paymentId || !/^pay_[a-zA-Z0-9_-]+$/.test(paymentId)) {
    return new Response(null, { status: 204 })
  }

  try {
    const order = await readDodoOrder(id)
    if (!order || order.id !== id || order.mode !== config.mode) return new Response(null, { status: 204 })
    const receipt = dodoReceiptKey(id)
    if (await redisCommand(["GET", receipt])) return new Response(null, { status: 204 })
    const payment = await dodoRequest(config, `/payments/${paymentId}`)
    if (!confirmsBronzeOrder(order, paymentId, payment)) {
      console.warn(JSON.stringify({ event: "kupfate_checkout_mismatch", provider: "dodo", mode: config.mode }))
      return new Response(null, { status: 204 })
    }
    if (await redisCommand(["SET", receipt, paymentId, "NX", "EX", DODO_ORDER_TTL]) === "OK") {
      console.info(JSON.stringify({ event: "kupfate_checkout_confirmed", provider: "dodo", mode: config.mode, amount: 500, currency: "USD" }))
    }
    return new Response(null, { status: 204 })
  } catch {
    // Acknowledgment follows the durable write. A failed lookup is retried by Dodo.
    return new Response(null, { status: 503 })
  }
}
