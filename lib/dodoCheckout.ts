export type DodoMode = "test_mode" | "live_mode"

export const DODO_BRONZE_CENTS = 500
export const DODO_ORDER_ID = /^[0-9a-f-]{36}$/

export function isDodoCheckoutUrl(value: unknown, mode: DodoMode): value is string {
  if (typeof value !== "string") return false
  try {
    const url = new URL(value)
    const expectedOrigin = mode === "live_mode"
      ? "https://checkout.dodopayments.com"
      : "https://test.checkout.dodopayments.com"
    return url.origin === expectedOrigin && !url.username && !url.password
  } catch {
    return false
  }
}
