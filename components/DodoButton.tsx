"use client"

import { useRef, useState } from "react"
import Bi from "@/components/BilingualText"
import { isDodoCheckoutUrl, type DodoMode } from "@/lib/dodoCheckout"
import type { ReadingInput } from "@/lib/readingSession"

export default function DodoButton({ reading, mode }: { reading: ReadingInput; mode: DodoMode }) {
  const active = useRef(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)

  async function start() {
    if (active.current) return
    active.current = true
    setBusy(true)
    setError(false)

    try {
      const response = await fetch("/api/dodo/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reading })
      })
      const { checkoutUrl } = await response.json()
      if (!response.ok || !isDodoCheckoutUrl(checkoutUrl, mode)) throw new Error("Invalid checkout")
      window.location.assign(checkoutUrl)
    } catch {
      active.current = false
      setBusy(false)
      setError(true)
    }
  }

  return <>
    {mode === "test_mode" && <p className="kup-checkout-note"><Bi
      en="Sandbox checkout · Test cards only"
      ko="테스트 결제 · 테스트 카드만 사용"
      es="Pago de prueba · Solo tarjetas de prueba" /></p>}
    <button type="button" className="kup-bronze-cta" onClick={start} disabled={busy}>
      <Bi
        en={busy ? "Opening checkout…" : "Pay by card · $5 USD"}
        ko={busy ? "결제창을 여는 중…" : "카드로 결제 · 미화 $5"}
        es={busy ? "Abriendo el pago…" : "Pagar con tarjeta · $5 USD"} />
    </button>
    {error && <p role="status" className="kup-flow-error"><Bi
      en="The checkout did not open. Your free reading is still here. Try again."
      ko="결제창을 열 수 없습니다. 무료 분석 결과는 그대로입니다. 다시 시도해 주세요."
      es="No se pudo abrir el pago. Tu lectura gratuita sigue aquí. Vuelve a intentarlo." /></p>}
  </>
}
