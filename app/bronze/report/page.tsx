import Link from "next/link"
import Bi from "@/components/BilingualText"
import { DODO_ORDER_ID } from "@/lib/dodoCheckout"
import DodoReport, { BronzePurchaseHelp } from "./DodoReport"

export default async function Page({ searchParams }: { searchParams: Promise<{ order?: string | string[] }> }) {
  const { order } = await searchParams
  const id = typeof order === "string" && DODO_ORDER_ID.test(order) ? order : null
  return (
    <main className="min-h-screen bg-[#142744] px-5 py-12 text-[#f4f8ff]">
      <div className="mx-auto max-w-3xl">
        <Link href="/#reading" className="text-lg font-bold text-[#a6e2ff]">kupfate</Link>
        <section className="mt-6 rounded-2xl border border-[#397cba] bg-[#102039] p-6">
          <h1 className="mb-5 text-2xl font-bold"><Bi en="Your Bronze report" ko="내 브론즈 리포트" es="Tu informe Bronze" /></h1>
          {id ? <DodoReport id={id} /> : <><p><Bi
            en="This order could not be found."
            ko="주문 정보를 찾을 수 없습니다."
            es="No se encontró el pedido." /></p><BronzePurchaseHelp /></>}
        </section>
      </div>
    </main>
  )
}
