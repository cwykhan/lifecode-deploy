import { randomUUID } from "node:crypto"
import { NextRequest, NextResponse } from "next/server"
import { DODO_ORDER_ID, isDodoCheckoutUrl } from "@/lib/dodoCheckout"
import { savedReadingInput } from "@/lib/readingSession"
import { DODO_COOKIE, DODO_ORDER_TTL, dodoConfig, dodoOrderKey, dodoRequest, isBronzeProduct, type DodoOrder } from "@/lib/server/dodo"
import { redisCommand } from "@/lib/server/redis"

export const runtime = "nodejs"

export async function POST(request: NextRequest) {
  const config = dodoConfig()
  if (!config) return NextResponse.json({ error: "Checkout unavailable" }, { status: 503 })
  if (request.headers.get("origin") !== config.origin) {
    return NextResponse.json({ error: "Invalid checkout origin" }, { status: 403 })
  }

  const body = await request.json().catch(() => null)
  const reading = savedReadingInput(JSON.stringify({ input: body?.reading }))
  if (!reading || reading.year < 1900 || reading.year > 2100) {
    return NextResponse.json({ error: "Birth details are invalid" }, { status: 400 })
  }

  try {
    const product = await dodoRequest(config, `/products/${config.productId}`)
    if (!isBronzeProduct(config.productId, product)) {
      return NextResponse.json({ error: "Bronze price is unavailable" }, { status: 503 })
    }

    const id = randomUUID()
    const existingBuyer = request.cookies.get(DODO_COOKIE)?.value
    const buyer = existingBuyer && DODO_ORDER_ID.test(existingBuyer) ? existingBuyer : randomUUID()
    const session = await dodoRequest(config, "/checkouts", {
      product_cart: [{ product_id: config.productId, quantity: 1 }],
      allowed_payment_method_types: ["credit", "debit", "apple_pay", "google_pay"],
      billing_currency: "USD",
      cancel_url: `${config.origin}/?checkout=cancelled#reading`,
      return_url: `${config.origin}/bronze/report?order=${id}`,
      feature_flags: { allow_discount_code: false, redirect_immediately: true, allow_editing_addons: false },
      metadata: { kupfate_order_id: id }
    }, id)

    if (typeof session.session_id !== "string" || !session.session_id ||
        !isDodoCheckoutUrl(session.checkout_url, config.mode)) {
      throw new Error("Invalid checkout")
    }

    const order: DodoOrder = { id, buyer, sessionId: session.session_id, productId: config.productId, mode: config.mode, reading }
    await redisCommand(["SET", dodoOrderKey(id), JSON.stringify(order), "EX", DODO_ORDER_TTL])
    console.info(JSON.stringify({ event: "kupfate_checkout_opened", provider: "dodo", mode: config.mode }))

    const response = NextResponse.json({ checkoutUrl: session.checkout_url }, { headers: { "Cache-Control": "no-store" } })
    response.cookies.set(DODO_COOKIE, buyer, {
      path: "/api/dodo", httpOnly: true, secure: config.origin.startsWith("https:"), sameSite: "lax", maxAge: DODO_ORDER_TTL
    })
    return response
  } catch {
    return NextResponse.json({ error: "Could not start checkout" }, { status: 503 })
  }
}
