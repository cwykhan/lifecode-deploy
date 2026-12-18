"use client"

import { useEffect, useState } from "react"
import Landing from "@/components/Landing"
import Bi from "@/components/BilingualText"
import { generateDestinyExperience } from "@/lib/destinyCode"
import PayPalButton from "@/components/PayPalButton"
import ShareSignatureButton from "@/components/ShareSignatureButton"
import { savedReadingInput, type ReadingInput } from "@/lib/readingSession"
import PremiumReportView from "@/components/PremiumReportView"
import ZodiacAvatar from "@/components/ZodiacAvatar"
import CheonmunStarAnimal from "@/components/CheonmunStarAnimal"
import DestinyScore from "@/components/DestinyScore"
import DestinyCharacter from "@/components/DestinyCharacter"
import WealthRelationshipStyle from "@/components/WealthRelationshipStyle"
import PlanetBirthSignature from "@/components/PlanetBirthSignature"
import CosmicIdentity from "@/components/CosmicIdentity"
import TenSpiritPlainReading from "@/components/TenSpiritPlainReading"
import MonthField from "@/components/MonthField"

const paidPlans = [
  { id: "bronze", name: "BRONZE", price: "$5", desc: "Learn about yourself and what helps you find balance." },
  { id: "silver", name: "SILVER", price: "$15", desc: "Career, balance, and hidden pattern guide." },
  { id: "gold", name: "GOLD", price: "$30", desc: "Career, wealth, relationship, and health report." },
  { id: "platinum", name: "PLATINUM", price: "$50", desc: "Full strategic kupfate blueprint." }
]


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

export default function Home() {
  const [birthDate, setBirthDate] = useState(getTodayLocalDate())
  const [birthTime, setBirthTime] = useState("00:00")
  const [gender, setGender] = useState("male")
  const [selectedPlan, setSelectedPlan] = useState("bronze")
  const [paidPlan, setPaidPlan] = useState("")
  const [showMore, setShowMore] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [visitorCount, setVisitorCount] = useState<number>(10000)
  const [sampleReading, setSampleReading] = useState(true)




  useEffect(() => {
    const loadVisitorCount = async () => {
      try {
        const res = await fetch("/api/visitors", {
          method: "POST",
          cache: "no-store"
        })

        const data = await res.json()

        if (
          typeof data?.count === "number" &&
          Number.isFinite(data.count)
        ) {
          setVisitorCount(Math.max(10000, data.count))
        }
      } catch {
        setVisitorCount(10000)
      }
    }

    loadVisitorCount()
  }, [])

  const decode = async (savedInput?: ReadingInput, sample = false) => {
    setLoading(true)
    setError("")
    setShowMore(false)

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

      if (!res.ok || data.error) {
        setError(JSON.stringify(data, null, 2))
        return
      }

      const reading = { ...data, input }
      setResult(reading)
      setSampleReading(sample)
      if (!sample) {
        try {
          localStorage.setItem("lastSajuResult", JSON.stringify(reading))
        } catch {
          // Reading and checkout remain usable when browser storage is unavailable.
        }
      }
    } catch (e) {
      setError(String(e))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let savedInput: ReadingInput | null = null
    try {
      savedInput = savedReadingInput(localStorage.getItem("lastSajuResult"))
    } catch {
      // Fall back to a sample when browser storage is unavailable.
    }
    if (savedInput) {
      setBirthDate(`${String(savedInput.year).padStart(4, "0")}-${String(savedInput.month).padStart(2, "0")}-${String(savedInput.day).padStart(2, "0")}`)
      setBirthTime(`${String(savedInput.hour).padStart(2, "0")}:${String(savedInput.minute).padStart(2, "0")}`)
      setGender(savedInput.gender)
      void decode(savedInput)
    } else {
      void decode(undefined, true)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!showMore) return
    window.dispatchEvent(new Event("kupfate-reading-focus"))
    const section = document.getElementById("bronze-reading")
    section?.focus({ preventScroll: true })
    section?.scrollIntoView({ behavior: "smooth", block: "start" })
  }, [showMore])

  const reset = () => {
    setResult(null)
    setShowMore(false)
    setError("")
  }

  const pillars = result?.pillars
  const five = result?.fiveEnergy?.ratio
  const destiny = result ? generateDestinyExperience(result) : null

  return (
    <main className="site-shell">
      <section>
        <div className="site-container">
          <Landing birthDate={birthDate} birthTime={birthTime} gender={gender} loading={loading} visitorCount={visitorCount} setBirthDate={setBirthDate} setBirthTime={setBirthTime} setGender={setGender} decode={() => {
            window.dispatchEvent(new Event("kupfate-reading-focus"))
            void decode()
          }} />

          {error && (
            <section className="mt-8 rounded-3xl border border-red-500 bg-[#302238] p-6">
              <h2 className="text-xl font-bold text-[#72d9ff]"><Bi en="Something went wrong" ko="분석 중 오류가 발생했습니다" /></h2>
              <pre className="mt-4 whitespace-pre-wrap text-sm text-[#72d9ff]">{error}</pre>
            </section>
          )}

          {!result && !error && <div className="kup-auto-loading" role="status"><Bi en="Loading today's sample reading…" ko="오늘 날짜의 예시 사주를 불러오고 있습니다…" /></div>}
          {result && pillars && five && destiny && (
            <section className="result-content" aria-label="Your destiny reading">
              <div className="kup-result-heading"><p className="kup-eyebrow">{sampleReading ? "SAMPLE READING" : "YOUR FREE READING"}</p><h2><Bi en="Your Personality and Energy" ko="나의 성격과 기운" /></h2><p><Bi en={sampleReading ? "Today's sample. Enter your birth details above for your personal reading." : "Your reading is based on the birth details below."} ko={sampleReading ? "오늘 날짜의 예시입니다. 위에 본인의 생년월일을 입력해 개인 분석을 확인하세요." : "아래 생년월일을 기준으로 분석한 결과입니다."} /></p><p className="kup-reading-details">{result.input.year}.{String(result.input.month).padStart(2, "0")}.{String(result.input.day).padStart(2, "0")} · {String(result.input.hour).padStart(2, "0")}:{String(result.input.minute).padStart(2, "0")}</p></div>
              <aside className="kup-bronze-summary" aria-label="Bronze reading offer">
                <div><p className="kup-eyebrow">BRONZE · $5 USD</p><h3><Bi en="Go deeper into your personal reading" ko="내 사주를 더 깊이 알아보세요" /></h3><p><Bi en="Explore work, money patterns, relationships, and balancing energies. One-time payment; report in English." ko="직업·재물 성향·관계·균형에 도움이 되는 기운을 살펴보세요. 1회 결제, 영문 리포트 제공." /></p></div>
                <button type="button" className="kup-bronze-cta" aria-expanded={showMore} aria-controls="bronze-reading" onClick={() => {
                  setShowMore(true)
                  document.getElementById("bronze-reading")?.scrollIntoView({ behavior: "smooth", block: "start" })
                }}><Bi en="See Bronze details · $5" ko="브론즈 상세 보기 · $5" /></button>
              </aside>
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
                <button type="button" className="kup-more-button" aria-expanded={showMore} aria-controls="bronze-reading" onClick={() => setShowMore(v => !v)}>
                  <Bi en={showMore ? "Close detailed reading" : "Get my full reading · $5"} ko={showMore ? "상세 안내 닫기" : "내 사주 자세히 보기 · $5"} />
                </button>
                {showMore && (
                <div id="bronze-reading" tabIndex={-1} className="kup-bronze-detail rounded-3xl border border-[#397cba]/50 bg-[#102039] p-8 shadow-sm">
                  <h2 className="text-4xl font-black text-[#9cdbff]"><Bi en="Your Bronze Reading · $5" ko="나의 브론즈 리포트 · $5" /></h2>

                  <p className="mt-4 text-lg leading-8 text-[#e4efff]"><Bi en="Want to learn more about yourself? Get the Bronze reading for $5." ko="나를 더 알고 싶으신가요? 5달러로 브론즈 상세 풀이를 확인하세요." /></p>

                  <div className="kup-bronze-purchase">
                  <div className="mt-8 grid gap-5">
                    {paidPlans.filter(plan => plan.id === "bronze").map((plan) => (
                      <button
                        key={plan.id}
                        onClick={() => setSelectedPlan(plan.id)}
                        className={[
                          "rounded-2xl border p-5 text-left transition",
                          selectedPlan === plan.id
                            ? "border-[#397cba] bg-[#1b3451] shadow-[0_0_40px_rgba(255,215,120,0.18)]"
                            : "border-[#345477] bg-[#142744] hover:border-[#397cba]"
                        ].join(" ")}
                      >
                        <p className="text-lg font-black tracking-widest text-[#e9f4ff]"><Bi en={plan.name} ko={({bronze:"브론즈",silver:"실버",gold:"골드",platinum:"플래티넘"} as Record<string,string>)[plan.id]} /></p>
                        <p className="mt-3 text-3xl font-black text-[#9cdbff]">{plan.price}</p>
                        <p className="mt-4 text-sm leading-6 text-[#e4efff]"><Bi en={plan.desc} ko={({bronze:"나의 성향과 균형에 도움이 되는 기운",silver:"직업·균형·내면 성향 안내",gold:"직업·재물·관계·건강 해석",platinum:"kupfate 종합 리포트"} as Record<string,string>)[plan.id]} /></p>
                      </button>
                    ))}
                    {sampleReading ? (
                      <a href="#reading" className="kup-bronze-cta"><Bi en="Enter my birth details" ko="내 생년월일 입력하기" /></a>
                    ) : (
                      <PayPalButton plan={selectedPlan} sajuInput={result?.input} />
                    )}
                    <p className="kup-checkout-note"><Bi en="One-time payment · USD $5. Your report opens here after PayPal confirms payment." ko="1회 결제 · 미화 5달러. PayPal 결제 확인 후 이 사이트에서 리포트가 열립니다." /></p>
                    <p className="kup-checkout-note"><Bi en="Report language · English" ko="리포트 언어 · 영어" /></p>
                    <p className="kup-checkout-birth"><Bi en="Birth details for this report" ko="결제할 리포트의 생년월일" /><br />{result.input.year}.{String(result.input.month).padStart(2, "0")}.{String(result.input.day).padStart(2, "0")} · {String(result.input.hour).padStart(2, "0")}:{String(result.input.minute).padStart(2, "0")}</p>
                    {sampleReading && <p className="kup-checkout-note"><a href="#reading"><Bi en="This is today's sample. Enter your birthday before purchasing your personal report." ko="현재는 오늘 날짜의 예시입니다. 개인 리포트를 구매하려면 먼저 본인의 생년월일을 입력하세요." /></a></p>}
                  </div>

                  <div className="mt-8 rounded-2xl border border-[#345477] bg-[#142744] p-7">
                    <h3 className="text-2xl font-black text-[#a6e2ff]">
                      <Bi en={paidPlan === selectedPlan ? `${selectedPlan.toUpperCase()} Report Unlocked` : `${selectedPlan.toUpperCase()} Report Preview`} ko={paidPlan === selectedPlan ? "구매한 리포트" : "리포트 미리보기"} />
                    </h3>

                    {paidPlan === selectedPlan ? (
                      <PremiumReportView result={result} plan={selectedPlan} />
                    ) : (
                      <>
                        <div className="mt-5 rounded-2xl border border-[#397cba]/40 bg-[#142744] p-6 text-lg leading-9 text-[#e4efff]">
                          <p className="font-black text-[#a6e2ff]"><Bi en="Explore Your Reading" ko="상세 풀이 안내" /></p>
                          <ul className="mt-4 list-disc space-y-2 pl-6">
                            <li><Bi en="Work and talents" ko="일과 재능" /></li>
                            <li><Bi en="Money habits" ko="돈을 다루는 성향" /></li>
                            <li><Bi en="Love and relationships" ko="사랑과 인간관계" /></li>
                            <li><Bi en="Day Master strength and five-energy balance" ko="일간의 신강도와 오행의 균형" /></li>
                            <li><Bi en="Useful and supporting energies" ko="나에게 도움이 되는 용신과 희신" /></li>
                            <li><Bi en="Personal action guide" ko="개인별 실천 안내" /></li>
                          </ul>
                        </div>

                        </>
                    )}
                  </div>
                  </div>
                </div>

                )}
                <ShareSignatureButton result={result} />

                <button
                  onClick={reset}
                  className="w-fit rounded-2xl border border-[#397cba]/40 bg-gradient-to-r from-yellow-500 via-amber-400 to-yellow-600 px-10 py-5 text-lg font-black tracking-widest text-[#edf6ff] shadow-sm transition-all duration-300 hover:scale-105 hover:shadow-[0_0_60px_rgba(255,215,0,0.55)]"
                ><Bi en="✦ TRY ANOTHER BIRTHDAY" ko="다른 생년월일로 다시 보기" /></button>
              </div>
            </section>
          )}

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
