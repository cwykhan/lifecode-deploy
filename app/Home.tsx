"use client"

import { useEffect, useRef, useState } from "react"
import Landing from "@/components/Landing"
import Bi from "@/components/BilingualText"
import { generateDestinyExperience } from "@/lib/destinyCode"
import BronzeCheckout from "@/components/BronzeCheckout"
import type { DodoMode } from "@/lib/dodoCheckout"
import ShareSignatureButton from "@/components/ShareSignatureButton"
import { savedReadingInput, type ReadingInput } from "@/lib/readingSession"
import ZodiacAvatar from "@/components/ZodiacAvatar"
import CheonmunStarAnimal from "@/components/CheonmunStarAnimal"
import DestinyScore from "@/components/DestinyScore"
import DestinyCharacter from "@/components/DestinyCharacter"
import WealthRelationshipStyle from "@/components/WealthRelationshipStyle"
import PlanetBirthSignature from "@/components/PlanetBirthSignature"
import CosmicIdentity from "@/components/CosmicIdentity"
import TenSpiritPlainReading from "@/components/TenSpiritPlainReading"
import MonthField from "@/components/MonthField"

const energyColor: Record<string, string> = {
  Tree: "bg-blue-500",
  Fire: "bg-red-500",
  Earth: "bg-yellow-400",
  Metal: "bg-zinc-300",
  Water: "bg-neutral-950"
}

function getTodayLocalDate() {
  const now = new Date()
  const yyyy = now.getFullYear()
  const mm = String(now.getMonth() + 1).padStart(2, "0")
  const dd = String(now.getDate()).padStart(2, "0")
  return `${yyyy}-${mm}-${dd}`
}

function birthFields(input: ReadingInput) {
  const date = [input.year, input.month, input.day].map((value, index) => String(value).padStart(index === 0 ? 4 : 2, "0")).join("-")
  const time = [input.hour, input.minute].map(value => String(value).padStart(2, "0")).join(":")
  return { date, time }
}

function focusSection(id: string) {
  const target = document.getElementById(id)
  target?.focus({ preventScroll: true })
  target?.scrollIntoView({ block: "start" })
}

export default function Home({ dodoMode }: { dodoMode?: DodoMode }) {
  const [birthDate, setBirthDate] = useState("")
  const [birthTime, setBirthTime] = useState("")
  const [gender, setGender] = useState<ReadingInput["gender"]>("male")
  const [showMore, setShowMore] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(false)
  const [sampleReading, setSampleReading] = useState(true)
  const [checkoutCancelled, setCheckoutCancelled] = useState(false)
  const focusReadingResult = useRef(false)

  const decode = async (savedInput?: ReadingInput, sample = false) => {
    setLoading(true)
    setError(false)
    setShowMore(false)
    if (!savedInput && !sample) setCheckoutCancelled(false)

    try {
      const [year, month, day] = birthDate.split("-").map(Number)
      const [hour, minute] = birthTime.split(":").map(Number)
      const input = savedInput || { year, month, day, hour, minute, gender }

      const res = await fetch("/api/saju", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Kupfate-Reading-Source": sample ? "sample" : savedInput ? "restored" : "manual"
        },
        body: JSON.stringify({ ...input, plan: "free" })
      })

      const data = await res.json()

      if (!res.ok || data?.error || !data?.pillars || !data.fiveEnergy?.ratio) {
        if (!sample) setError(true)
        return
      }

      const reading = { ...data, input }
      if (!savedInput && !sample) focusReadingResult.current = true
      setResult(reading)
      setSampleReading(sample)
      if (!sample) {
        try {
          localStorage.setItem("lastSajuResult", JSON.stringify(reading))
        } catch {
          // Reading and checkout remain usable when browser storage is unavailable.
        }
      }
    } catch {
      if (!sample) setError(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const url = new URL(window.location.href)
    const cancelled = url.searchParams.get("checkout") === "cancelled"
    if (cancelled) {
      url.searchParams.delete("checkout")
      window.history.replaceState(window.history.state, "", url.href)
    }
    let savedInput: ReadingInput | null = null
    try {
      savedInput = savedReadingInput(localStorage.getItem("lastSajuResult"))
    } catch {
      // Fall back to a sample when browser storage is unavailable.
    }
    if (savedInput) {
      const { date, time } = birthFields(savedInput)
      setBirthDate(date)
      setBirthTime(time)
      setGender(savedInput.gender)
      if (cancelled) {
        setCheckoutCancelled(true)
        focusReadingResult.current = true
      }
      void decode(savedInput)
    } else {
      const [year, month, day] = getTodayLocalDate().split("-").map(Number)
      void decode({ year, month, day, hour: 0, minute: 0, gender: "male" }, true)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!result || !focusReadingResult.current) return
    focusReadingResult.current = false
    window.dispatchEvent(new Event("kupfate-reading-focus"))
    focusSection("free-reading-result")
  }, [result])

  useEffect(() => {
    if (!showMore) return
    window.dispatchEvent(new Event("kupfate-reading-focus"))
    focusSection("bronze-reading")
  }, [showMore])

  const openBronze = () => {
    if (showMore) focusSection("bronze-reading")
    else setShowMore(true)
  }

  const reset = () => {
    setResult(null)
    setShowMore(false)
    setError(false)
    setBirthDate("")
    setBirthTime("")
    focusSection("birth-date")
  }

  const pillars = result?.pillars
  const five = result?.fiveEnergy?.ratio
  const destiny = result ? generateDestinyExperience(result) : null
  const reading: ReadingInput | undefined = result?.input
  const readingFields = reading ? birthFields(reading) : undefined
  const needsRefresh = Boolean(reading && readingFields &&
    (birthDate !== readingFields.date || birthTime !== readingFields.time || gender !== reading.gender))

  return (
    <main className="site-shell">
      <section>
        <div className="site-container">
          <Landing birthDate={birthDate} birthTime={birthTime} gender={gender} loading={loading} readingError={error} setBirthDate={setBirthDate} setBirthTime={setBirthTime} setGender={value => setGender(value === "female" ? "female" : "male")} decode={() => {
            window.dispatchEvent(new Event("kupfate-reading-focus"))
            void decode()
          }}>
          {result && reading && readingFields && pillars && five && destiny && (
            <section className="result-content" aria-label="Your destiny reading">
              <div className="kup-result-heading">
                <h2 id="free-reading-result" tabIndex={-1}><Bi en={sampleReading ? "Sample Saju reading" : "Your free Saju reading"} ko={sampleReading ? "사주 분석 예시" : "내 무료 사주 분석 결과"} es={sampleReading ? "Ejemplo de lectura Saju" : "Tu lectura Saju gratuita"} /></h2>
                {sampleReading ? (
                  <p><Bi en="Enter your birth details above to see your own reading." ko="위에 생년월일과 태어난 시간을 입력하면 내 분석을 볼 수 있습니다." es="Introduce tus datos de nacimiento arriba para ver tu lectura." /></p>
                ) : (
                  <p className="kup-reading-details">{readingFields.date.replaceAll("-", ".")} · {readingFields.time}</p>
                )}
              </div>
              {checkoutCancelled && <p className="kup-flow-notice" role="status"><Bi en="Checkout closed. Your free reading is still here." ko="결제창을 닫았습니다. 무료 분석 결과는 그대로입니다." es="El pago se cerró. Tu lectura gratuita sigue aquí." /></p>}
              {!sampleReading && <>
              <aside className="kup-bronze-summary" aria-label="Bronze reading offer">
                <div><h3><Bi en="Bronze report · $5 USD" ko="브론즈 리포트 · 미화 $5" es="Informe Bronze · $5 USD" /></h3><p><Bi en="Explore your work, relationships, and five-element balance." ko="일과 관계, 오행의 균형을 더 자세히 살펴보세요." es="Explora tu trabajo, tus relaciones y el equilibrio de los cinco elementos." /></p><p className="kup-checkout-note"><Bi en="One-time payment · English report" ko="1회 결제 · 영문 리포트" es="Pago único · Informe en inglés" /></p></div>
                <button id="bronze-open" type="button" className="kup-bronze-cta" aria-expanded={showMore} aria-controls="bronze-reading" onClick={openBronze}><Bi en="See what’s included" ko="구성 및 결제 보기" es="Ver contenido y pago" /></button>
              </aside>
              <BronzeCheckout dodoMode={dodoMode} reading={reading} open={showMore} needsRefresh={needsRefresh}
                onEdit={() => focusSection("birth-date")}
                onClose={() => {
                  setShowMore(false)
                  focusSection("bronze-open")
                }} />
              </>}
              <div className="kup-analysis-columns">
                <div className="kup-analysis-col">
                  <article className="kup-analysis-panel"><p className="kup-eyebrow">ABOUT YOU</p><h3><Bi en="Your Energy Balance" ko="나의 기운 균형" /></h3><div className="kup-sample-life"><strong>{destiny.lifeCode}</strong><p><Bi en={destiny.rarityText} ko={({"COMMON STRUCTURE":"기본적인 균형 안에 나만의 특징이 담겨 있습니다.","CELESTIAL VARIANT":"특정 기운이 두드러져 뚜렷한 특징을 보입니다.","EXTREME STRUCTURE":"강한 기운이 장점과 주의할 점을 함께 만듭니다.","RARE STRUCTURE":"한 가지 기운이 나의 성향에 큰 영향을 줍니다."} as Record<string,string>)[destiny.rarity] || "나의 기운을 살펴봅니다."} /></p></div></article>
                  <ZodiacAvatar pillar={pillars.year} result={result} />
                </div>
                <PlanetBirthSignature pillars={pillars} result={result} />
                <div className="kup-mansion-card">
                  <CheonmunStarAnimal result={result} />
                </div>
                <div className="kup-cosmic-card">
                  <CosmicIdentity result={result} />
                </div>
                <article className="kup-analysis-panel kup-birth-chart">
                  <h3><Bi en="Your Birth Chart" ko="나의 성격과 기운표" /></h3>
                  <div className="kup-pillars">
                    {Object.entries({ year: "Year", month: "Month", day: "Day", hour: "Hour" }).map(([key, label]) => {
                      const { stem, branch } = pillars[key]
                      return (
                        <div key={key}>
                          <span>{label}</span>
                          <strong>
                            <span data-energy={stem.element}>{stem.symbol}</span>
                            <span data-energy={branch.element}>{branch.symbol}</span>
                          </strong>
                          <small>{stem.element} / {branch.element}</small>
                        </div>
                      )
                    })}
                  </div>
                </article>
                <article className="kup-analysis-panel"><h3><Bi en="Your Five Elements" ko="나를 이루는 다섯 기운" /></h3>{Object.entries(five).map(([name,value]:any)=><div className="kup-energy-sample" key={name}><span>{name} · {value}%</span><div><i className={energyColor[name] || "bg-blue-500"} style={{width:`${value}%`}}/></div></div>)}</article>
              </div>
              <div className="kup-payment-flow">
                {sampleReading ? (
                  <button type="button" className="kup-more-button" onClick={() => focusSection("birth-date")}>
                    <Bi en="Start my free reading" ko="내 사주 무료 분석 시작" es="Empezar mi lectura gratis" />
                  </button>
                ) : (
                  <button type="button" className="kup-more-button" aria-expanded={showMore} aria-controls="bronze-reading" onClick={openBronze}>
                    <Bi en="See Bronze report · $5" ko="브론즈 리포트 보기 · $5" es="Ver informe Bronze · $5" />
                  </button>
                )}
                <ShareSignatureButton result={result} />

                <button
                  onClick={reset}
                  className="w-fit rounded-2xl border border-[#397cba]/40 bg-gradient-to-r from-yellow-500 via-amber-400 to-yellow-600 px-10 py-5 text-lg font-black tracking-widest text-[#edf6ff] shadow-sm transition-all duration-300 hover:scale-105 hover:shadow-[0_0_60px_rgba(255,215,0,0.55)]"
                ><Bi en="✦ TRY ANOTHER BIRTHDAY" ko="다른 생년월일로 다시 보기" /></button>
              </div>
            </section>
          )}
          </Landing>

          <footer className="site-footer">
            <div className="flex justify-center gap-6">
              <a href="/privacy" className="hover:text-[#f4f8ff]"><Bi en="Privacy Policy" ko="개인정보 처리방침" /></a>
              <a href="/terms" className="hover:text-[#f4f8ff]"><Bi en="Terms of Service" ko="이용약관" /></a>
              <a href="/refund" className="hover:text-[#f4f8ff]"><Bi en="Refund Policy" ko="환불 안내" /></a>
              <a href="/contact" className="hover:text-[#f4f8ff]"><Bi en="Contact" ko="문의하기" /></a>
            </div>
            <p className="mt-4"><Bi en="© kupfate. Ancient Korean sky wisdom for modern life." ko="한국 전통의 지혜로 나의 삶을 살펴보세요." /></p>
          </footer>
        </div>
      </section>
    </main>
  )
}
