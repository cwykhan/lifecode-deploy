import "server-only"
import { DODO_BRONZE_CENTS, type DodoMode } from "@/lib/dodoCheckout"
import type { ReadingInput } from "@/lib/readingSession"
import { redisCommand } from "@/lib/server/redis"

export const DODO_ORDER_TTL = 60 * 60 * 24 * 30
export const DODO_COOKIE = "kupfate_dodo_session"

export type DodoOrder = {
  id: string
  buyer: string
  mode: DodoMode
  sessionId: string
  productId: string
  reading: ReadingInput
}

type DodoConfig = { mode: DodoMode; apiKey: string; webhookKey: string; productId: string; origin: string }

export function dodoConfig(): DodoConfig | null {
  const mode = process.env.DODO_PAYMENTS_ENVIRONMENT
  const apiKey = process.env.DODO_PAYMENTS_API_KEY
  const webhookKey = process.env.DODO_PAYMENTS_WEBHOOK_KEY
  const productId = process.env.DODO_BRONZE_PRODUCT_ID
  const configuredOrigin = process.env.DODO_CHECKOUT_ORIGIN
  const origin = configuredOrigin || "https://www.kupfate.com"
  if ((mode !== "live_mode" && mode !== "test_mode") ||
      !apiKey || !webhookKey || !productId || !/^pdt_[a-zA-Z0-9_-]+$/.test(productId)) return null

  try {
    const url = new URL(origin)
    const isTest = mode === "test_mode"
    const hostname = url.hostname.replace(/\.$/, "")
    const productionHost = hostname === "kupfate.com" || hostname === "www.kupfate.com"
    if (isTest && (!configuredOrigin || productionHost)) return null

    const loopback = isTest && (hostname === "127.0.0.1" || hostname === "localhost")
    if (url.origin !== origin || (url.protocol !== "https:" && !loopback)) return null
    return { mode, apiKey, webhookKey, productId, origin }
  } catch {
    return null
  }
}

export async function dodoRequest(config: DodoConfig, path: string, body?: object, idempotencyKey?: string) {
  const api = config.mode === "live_mode" ? "https://live.dodopayments.com" : "https://test.dodopayments.com"
  const response = await fetch(api + path, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {})
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(8000)
  })
  if (!response.ok) throw new Error("Dodo request failed")
  return response.json()
}

export function isBronzeProduct(productId: string, product: {
  product_id?: string
  is_recurring?: boolean
  price?: {
    currency?: string
    price?: number
    type?: string
    tax_inclusive?: boolean
    pay_what_you_want?: boolean
    purchasing_power_parity?: boolean
    discount?: number
    discount_bps?: number
  }
} | null) {
  const price = product?.price
  return product?.product_id === productId && product.is_recurring === false &&
    price?.type === "one_time_price" && price.currency === "USD" && price.price === DODO_BRONZE_CENTS &&
    price.tax_inclusive === true && !price.pay_what_you_want && !price.purchasing_power_parity &&
    !price.discount && !price.discount_bps
}

export function confirmsBronzeOrder(order: DodoOrder, paymentId: string, payment: {
  payment_id?: string
  checkout_session_id?: string
  metadata?: Record<string, string>
  status?: string
  currency?: string
  total_amount?: number
  refund_status?: string | null
  subscription_id?: string | null
  subscription_ids?: string[]
  product_cart?: { product_id: string; quantity: number; addons?: unknown[] }[] | null
}) {
  const cart = payment.product_cart
  return payment.payment_id === paymentId && payment.checkout_session_id === order.sessionId &&
    payment.metadata?.kupfate_order_id === order.id && payment.status === "succeeded" &&
    payment.currency === "USD" && payment.total_amount === DODO_BRONZE_CENTS &&
    !payment.refund_status && !payment.subscription_id && !payment.subscription_ids?.length &&
    cart?.length === 1 && cart[0].product_id === order.productId &&
    cart[0].quantity === 1 && !cart[0].addons?.length
}

export function dodoOrderKey(id: string) {
  return `kupfate:dodo:order:${id}`
}

export function dodoReceiptKey(id: string) {
  return `kupfate:dodo:receipt:${id}`
}

export async function readDodoOrder(id: string): Promise<DodoOrder | null> {
  const raw = await redisCommand(["GET", dodoOrderKey(id)])
  return typeof raw === "string" ? JSON.parse(raw) : null
}
