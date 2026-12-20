"use client"

import Bi from "@/components/BilingualText"
import DodoButton from "@/components/DodoButton"
import type { DodoMode } from "@/lib/dodoCheckout"
import PayPalButton from "@/components/PayPalButton"
import type { ReadingInput } from "@/lib/readingSession"

export default function BronzeCheckout({
  dodoMode,
  reading,
  open,
  onClose,
  onEdit,
  needsRefresh
}: {
  dodoMode?: DodoMode
  reading: ReadingInput
  open: boolean
  onClose: () => void
  onEdit: () => void
  needsRefresh: boolean
}) {
  const birthDate = [reading.year, reading.month, reading.day].map(value => String(value).padStart(2, "0")).join(".")
  const birthTime = [reading.hour, reading.minute].map(value => String(value).padStart(2, "0")).join(":")

  return (
    <section id="bronze-reading" hidden={!open} tabIndex={-1} aria-labelledby="bronze-title" className="kup-bronze-detail">
      <div className="kup-checkout-header">
        <h2 id="bronze-title"><Bi en="Bronze report" ko="브론즈 리포트" es="Informe Bronze" /></h2>
        <button type="button" className="kup-flow-link" onClick={onClose}>
          <Bi en="Close" ko="닫기" es="Cerrar" />
        </button>
      </div>
      <div className="kup-bronze-purchase">
        <div>
          <h3><Bi en="What’s included" ko="리포트 내용" es="Qué incluye" /></h3>
          <ul className="kup-report-contents">
            <li><Bi en="Work, talents, and money habits" ko="일과 재능, 돈을 다루는 성향" es="Trabajo, talentos y hábitos con el dinero" /></li>
            <li><Bi en="Love and relationships" ko="사랑과 인간관계" es="Amor y relaciones" /></li>
            <li><Bi en="Five-element balance and a personal action guide" ko="오행의 균형과 개인별 실천 안내" es="Equilibrio de los cinco elementos y guía personal" /></li>
          </ul>
          <details className="mt-4 rounded-lg border border-[#345477] px-4 py-2">
            <summary className="cursor-pointer py-2 text-[#a6e2ff]"><Bi
              en="Read a Bronze sample" ko="브론즈 리포트 예시 보기" es="Ver una muestra de Bronze" /></summary>
            <p className="kup-checkout-note mt-2">Career and Expression</p>
            <p className="mt-1 text-[#e4efff]">In traditional five-element interpretation, Output represents the expression of skills, ideas, and work. Reflection prompt: Which skill do people already ask you for help with? Try using it in one repeatable task this week.</p>
          </details>
        </div>
        <div className="kup-checkout-order">
          <p className="kup-checkout-price">$5 USD</p>
          <p className="kup-checkout-note"><Bi en="Pay once · English report" ko="1회 결제 · 영문 리포트" es="Pago único · Informe en inglés" /></p>
          <p className="kup-checkout-birth">
            <Bi en="Birth details for your report" ko="리포트에 사용할 생년월일과 시간" es="Datos de nacimiento del informe" />
            <strong>{birthDate} · {birthTime}</strong>
          </p>
          {needsRefresh ? (
            <p className="kup-flow-error" role="status"><Bi en="Your birth details changed. Update your free reading before buying." ko="입력한 생년월일 또는 시간이 바뀌었습니다. 구매 전에 무료 분석을 다시 실행해 주세요." es="Tus datos han cambiado. Actualiza tu lectura gratuita antes de comprar." /></p>
          ) : (
            dodoMode ? <DodoButton mode={dodoMode} reading={reading} /> : <PayPalButton sajuInput={reading} />
          )}
          <button type="button" className="kup-flow-link" onClick={onEdit}>
            <Bi en={needsRefresh ? "Return to the free reading form" : "Edit birth details"} ko={needsRefresh ? "무료 분석 입력으로 돌아가기" : "생년월일과 시간 수정"} es={needsRefresh ? "Volver al formulario de lectura gratuita" : "Editar los datos de nacimiento"} />
          </button>
          <p className="kup-checkout-note"><Bi en="Your report opens after payment is confirmed." ko="결제가 확인되면 이 사이트에서 리포트가 열립니다." es="Tu informe se abrirá cuando se confirme el pago." /></p>
        </div>
      </div>
    </section>
  )
}
