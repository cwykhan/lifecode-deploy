"use client"

import { useEffect, useState } from "react"
import Bi from "@/components/BilingualText"

type State = { status: "pending" | "unavailable" | "missing" } |
  { status: "confirmed"; report: string; test: boolean }

export default function DodoReport({ id }: { id: string }) {
  const [state, setState] = useState<State>({ status: "pending" })
  const [retry, setRetry] = useState(0)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    // Dodo may append the buyer email and payment status to the return URL.
    window.history.replaceState(window.history.state, "", `/bronze/report?order=${id}`)
    const controller = new AbortController()
    let timer: number | undefined

    async function check(attempt: number) {
      try {
        const response = await fetch(`/api/dodo/report?order=${id}`, { signal: controller.signal, cache: "no-store" })
        const data = await response.json()
        if (controller.signal.aborted) return
        if (response.status === 202 && attempt < 7) {
          timer = window.setTimeout(() => { void check(attempt + 1) }, 2500)
          return
        }
        setState(data.status === "confirmed" && typeof data.report === "string"
          ? { status: "confirmed", report: data.report, test: data.test === true }
          : { status: response.status === 202 ? "pending" : response.status === 404 ? "missing" : "unavailable" })
        setChecking(false)
      } catch {
        if (!controller.signal.aborted) {
          setState({ status: "unavailable" })
          setChecking(false)
        }
      }
    }

    void check(0)
    return () => { controller.abort(); window.clearTimeout(timer) }
  }, [id, retry])

  if (state.status === "confirmed") {
    return <>
      {state.test && <p role="status" className="mb-4 text-[#a6e2ff]"><Bi
        en="Sandbox purchase" ko="테스트 구매" es="Compra de prueba" /></p>}
      <p className="whitespace-pre-line leading-relaxed">{state.report}</p>
    </>
  }

  return <>
    <p role="status" className="leading-relaxed">
      {state.status === "missing" ? <Bi
        en="Open this report in the browser you used to pay."
        ko="결제할 때 사용한 브라우저에서 다시 열어 주세요."
        es="Abre el informe en el navegador que usaste para pagar." /> : checking ? <Bi
        en="Confirming payment. This can take a moment."
        ko="결제를 확인하고 있습니다. 잠시만 기다려 주세요."
        es="Estamos confirmando el pago. Puede tardar un momento." /> : <Bi
        en="Confirmation has not arrived. If you already paid, check again here."
        ko="아직 결제가 확인되지 않았습니다. 이미 결제했다면 여기서 다시 확인해 주세요."
        es="El pago aún está pendiente. Si ya pagaste, vuelve a comprobarlo aquí." />}
    </p>
    {!checking && state.status !== "missing" && <button
      type="button" className="kup-bronze-cta mt-4" onClick={() => { setChecking(true); setRetry(retry + 1) }}>
      <Bi en="Check payment again" ko="결제 다시 확인" es="Volver a comprobar el pago" />
    </button>}
  </>
}
