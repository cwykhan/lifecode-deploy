import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Bronze Korean Saju Report Sample | kupfate",
  description: "Read a sample of kupfate's personalized English Saju report. Start with a free reading, then choose Bronze for a one-time US$5 if you want to go deeper.",
  alternates: { canonical: "https://www.kupfate.com/bronze/sample" }
}

export default function BronzeSamplePage() {
  return (
    <main className="min-h-screen bg-[#142744] px-5 py-12 text-[#f4f8ff]">
      <div className="mx-auto max-w-2xl space-y-6">
        <Link href="/" className="text-lg font-bold text-[#a6e2ff]">kupfate</Link>
        <header className="space-y-3">
          <p className="text-[#a6e2ff]">Korean Saju · English report</p>
          <h1 className="text-3xl font-bold sm:text-4xl">Read a Bronze Saju report sample</h1>
          <p className="leading-relaxed">Start with your free five-element reading. If you want to explore work, money habits, and relationships in more depth, add the personalized Bronze report for a one-time US$5.</p>
        </header>
        <section aria-labelledby="bronze-sample-heading" className="space-y-3 rounded-2xl border border-[#397cba] bg-[#102039] p-5">
          <p className="text-sm text-[#a6e2ff]">Sample excerpt · Not your personal result</p>
          <h2 id="bronze-sample-heading" className="text-xl font-bold">Career and Expression</h2>
          <p className="leading-relaxed">In traditional five-element interpretation, Output represents the expression of skills, ideas, and work.</p>
          <p className="leading-relaxed"><strong>Reflection prompt:</strong> Which skill do people already ask you for help with? Try using it in one repeatable task this week.</p>
        </section>
        <Link href="/#reading" className="kup-bronze-cta inline-block">Start my free Saju reading</Link>
        <p className="text-sm leading-relaxed text-[#b3cce5]">No card needed for the free reading. The optional English Bronze report opens on this site after payment is confirmed. For entertainment and reflection, not forecasts or professional advice.</p>
      </div>
    </main>
  )
}
