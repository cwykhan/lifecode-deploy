"use client"

import { useEffect, useState } from "react"
import Landing from "@/components/Landing"
import Bi from "@/components/BilingualText"
import { generateDestinyExperience } from "@/lib/destinyCode"
import PayPalButton from "@/components/PayPalButton"
import ShareSignatureButton from "@/components/ShareSignatureButton"
import FounderPlatinumBanner from "@/components/FounderPlatinumBanner"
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
  { id: "bronze", name: "BRONZE", price: "$5", desc: "Core reading and Useful Energy." },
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

  const decode = async () => {
    setLoading(true)
    setError("")
    setShowMore(false)

    try {
      const [year, month, day] = birthDate.split("-").map(Number)
      const [hour, minute] = birthTime.split(":").map(Number)

      const res = await fetch("/api/saju", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ year, month, day, hour, minute, gender, plan: "free" })
      })

      const data = await res.json()

      if (!res.ok || data.error) {
        setError(JSON.stringify(data, null, 2))
        return
      }

      setResult({ ...data, input: { year, month, day, hour, minute, gender } })
      localStorage.setItem("lastSajuResult", JSON.stringify({ ...data, input: { year, month, day, hour, minute, gender } }))
    } catch (e) {
      setError(String(e))
    } finally {
      setLoading(false)
    }
  }

  // The date field already defaults to today; use that same input for the first reading.
  useEffect(() => {
    void decode()
    // Run once on page load; subsequent readings are triggered by the existing form.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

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
          <Landing birthDate={birthDate} birthTime={birthTime} gender={gender} loading={loading} visitorCount={visitorCount} setBirthDate={setBirthDate} setBirthTime={setBirthTime} setGender={setGender} decode={decode} />

          {error && (
            <section className="mt-8 rounded-3xl border border-red-500 bg-[#302238] p-6">
              <h2 className="text-xl font-bold text-[#72d9ff]"><Bi en="Engine Error" ko="분석 중 오류가 발생했습니다" /></h2>
              <pre className="mt-4 whitespace-pre-wrap text-sm text-[#72d9ff]">{error}</pre>
            </section>
          )}

          {!result && !error && <div className="kup-auto-loading" role="status"><Bi en="Preparing today's birth chart…" ko="오늘 날짜의 기본 명식을 계산하고 있습니다…" /></div>}
          {result && pillars && five && destiny && (
            <section className="result-content" aria-label="Your destiny reading">
              <div className="kup-result-heading"><p className="kup-eyebrow">YOUR BIRTH CHART · FREE READING</p><h2><Bi en="Your Natural Energy" ko="나의 타고난 기운" /></h2><p><Bi en="Your birth chart and easy-to-read energy guide" ko="태어난 날짜로 보는 기본 명식과 쉬운 풀이" /></p></div>
              <div className="kup-analysis-columns">
                <div className="kup-analysis-col">
                  <article className="kup-analysis-panel"><p className="kup-eyebrow">YOUR NATURAL STRENGTH</p><h3><Bi en="Your Energy Balance" ko="나의 기운 균형" /></h3><div className="kup-sample-life"><strong>{destiny.lifeCode}</strong><p><Bi en={destiny.rarityText} ko={({"COMMON STRUCTURE":"기본적인 균형 안에 나만의 특징이 담겨 있습니다.","CELESTIAL VARIANT":"특정 기운이 두드러져 뚜렷한 특징을 보입니다.","EXTREME STRUCTURE":"강한 기운이 장점과 주의할 점을 함께 만듭니다.","RARE STRUCTURE":"한 가지 기운이 나의 성향에 큰 영향을 줍니다."} as Record<string,string>)[destiny.rarity] || "나의 기운을 살펴봅니다."} /></p></div></article>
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
                  <h3><Bi en="Your Birth Chart" ko="나의 타고난 기운표" /></h3>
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
                <article className="kup-analysis-panel"><h3><Bi en="Your Five Energies" ko="나를 이루는 다섯 기운" /></h3>{Object.entries(five).map(([name,value]:any)=><div className="kup-energy-sample" key={name}><span>{name} · {value}%</span><div><i className={energyColor[name] || "bg-blue-500"} style={{width:`${value}%`}}/></div></div>)}</article>
              </div>
              <div className="kup-payment-flow">
                <button type="button" className="kup-more-button" aria-expanded={showMore} onClick={() => setShowMore(v => !v)}>
                  <Bi en={showMore ? "Close detailed reading" : "See my detailed destiny · Bronze $5"} ko={showMore ? "상세 안내 닫기" : "내 운명 더 자세히 보기 · Bronze $5"} />
                  <span aria-hidden="true">{showMore ? "−" : "↓"}</span>
                </button>
                {showMore && (
                <div className="rounded-3xl border border-[#397cba]/50 bg-[#102039] p-8 shadow-sm">
                  <h2 className="text-4xl font-black text-[#9cdbff]"><Bi en="Unlock Full kupfate Report" ko="더 깊이 알아보는 나의 사주" /></h2>

                  <p className="mt-4 text-lg leading-8 text-[#e4efff]"><Bi en="The free scan reveals only the surface structure. Choose a premium tier to unlock deeper interpretation." ko="무료 분석으로 기본 구조를 확인하고, 유료 리포트에서 더 자세한 해석을 살펴보세요." /></p>

                  <FounderPlatinumBanner />

                  <div className="mt-8 grid gap-5 md:grid-cols-4">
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
                        <p className="mt-4 text-sm leading-6 text-[#e4efff]"><Bi en={plan.desc} ko={({bronze:"핵심 해석과 용신 안내",silver:"직업·균형·내면 성향 안내",gold:"직업·재물·관계·건강 해석",platinum:"kupfate 종합 리포트"} as Record<string,string>)[plan.id]} /></p>
                      </button>
                    ))}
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
                          <p className="font-black text-[#a6e2ff]"><Bi en="Locked Premium Sections" ko="유료 리포트에 포함된 내용" /></p>
                          <ul className="mt-4 list-disc space-y-2 pl-6">
                            <li><Bi en="Career direction and work pattern" ko="직업 방향과 일하는 방식" /></li>
                            <li><Bi en="Wealth and money flow tendency" ko="재물과 자금 흐름의 성향" /></li>
                            <li><Bi en="Relationship and partner dynamics" ko="관계와 배우자 성향" /></li>
                            <li><Bi en="Health imbalance signal" ko="건강과 기운 불균형의 경향" /></li>
                            <li><Bi en="Hidden risk and correction strategy" ko="내면의 취약점과 균형 방향" /></li>
                            <li><Bi en="Useful Energy deep interpretation" ko="용신에 대한 심층 해석" /></li>
                          </ul>
                        </div>

                        <PayPalButton plan={selectedPlan}
                        sajuInput={result?.input}
                        />
                        </>
                    )}
                  </div>
                </div>

                )}
                <ShareSignatureButton result={result} />

                <button
                  onClick={reset}
                  className="w-fit rounded-2xl border border-[#397cba]/40 bg-gradient-to-r from-yellow-500 via-amber-400 to-yellow-600 px-10 py-5 text-lg font-black tracking-widest text-[#edf6ff] shadow-sm transition-all duration-300 hover:scale-105 hover:shadow-[0_0_60px_rgba(255,215,0,0.55)]"
                ><Bi en="✦ RE-ENTER DESTINY DATA" ko="다른 생년월일로 다시 보기" /></button>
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
