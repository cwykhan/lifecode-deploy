"use client"

import { useEffect, useRef, useState } from "react"
import Bi from "@/components/BilingualText"
import type { ReadingInput } from "@/lib/readingSession"

export default function PayPalButton({ sajuInput }: { sajuInput: ReadingInput }) {
  const submitting = useRef(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)

  useEffect(() => {
    const resetOnBack = (event: PageTransitionEvent) => {
      if (!event.persisted) return
      submitting.current = false
      setLoading(false)
    }
    window.addEventListener("pageshow", resetOnBack)
    return () => window.removeEventListener("pageshow", resetOnBack)
  }, [])

  const startCheckout = async () => {
    if (submitting.current) return
    submitting.current = true
    setLoading(true)
    setError(false)

    try {
      const response = await fetch("/api/paypal/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ plan: "bronze", sajuInput })
      })
      if (!response.ok) throw new Error("Order creation failed")

      const { orderId, approvalUrl } = await response.json()
      if (typeof orderId !== "string" || typeof approvalUrl !== "string") {
        throw new Error("Invalid PayPal order response")
      }
      const url = new URL(approvalUrl)
      if (url.protocol !== "https:" || url.hostname !== "www.paypal.com") {
        throw new Error("Invalid PayPal approval URL")
      }
      window.location.assign(url.href)
    } catch {
      submitting.current = false
      setLoading(false)
      setError(true)
    }
  }

  return (
    <div className="kup-paypal-action">
      <button type="button" className="kup-bronze-cta" onClick={startCheckout} disabled={loading} aria-busy={loading}>
        <Bi en={loading ? "Opening PayPal…" : "Continue to PayPal · $5"}
          ko={loading ? "PayPal 결제 화면을 여는 중…" : "PayPal에서 $5 결제하기"}
          es={loading ? "Abriendo PayPal…" : "Continuar a PayPal · $5"} />
      </button>
      {error && <p className="kup-flow-error" role="alert">
        <Bi en="PayPal didn’t open. Your reading is still here. Try the payment button again."
          ko="PayPal 결제 화면을 열지 못했습니다. 분석 결과는 그대로 있습니다. 결제 버튼을 다시 눌러 주세요."
          es="PayPal no se abrió. Tu lectura sigue aquí. Vuelve a pulsar el botón de pago." />
      </p>}
    </div>
  )
}
