"use client"
import type { FormEvent, ReactNode } from "react"
import Bi from "./BilingualText"
type Props={birthDate:string;birthTime:string;gender:string;loading:boolean;readingError:boolean;children?:ReactNode;setBirthDate:(v:string)=>void;setBirthTime:(v:string)=>void;setGender:(v:string)=>void;decode:()=>void}
export default function Landing(p:Props){
 function submit(e:FormEvent){e.preventDefault();if(!p.loading)p.decode()}
 return <>
  <header className="site-header">
   <a href="/" className="brand" aria-label="kupfate home / 홈"><span className="brand-mark" aria-hidden="true">K<span>/</span></span>kupfate<span className="brand-dot">®</span></a>
   <nav aria-label="Main navigation / 주 메뉴"><a href="#discover"><Bi en="ABOUT YOU" ko="나를 알아보기"/></a><a href="#elements"><Bi en="FIVE ELEMENTS" ko="다섯 가지 기운"/></a><a href="#reading" className="nav-reading"><Bi en="FREE READING ↗" ko="무료로 보기"/></a></nav>
  </header>
  <section className="hero-stage" id="discover">
   <div className="hero-visual" aria-hidden="true"><img src="/images/kupfate_MR_261019.png" alt="" width={789} height={599} fetchPriority="high"/></div>
   <div className="sf-coordinate" aria-hidden="true">kupfate / DISCOVER YOURSELF <span>01 — 05</span></div>
   <div className="hero-copy">
    <div className="eyebrow"><span className="status-dot"/><Bi en="YOUR BIRTHDAY TELLS A STORY." ko="생일로 알아보는 나의 이야기."/></div>
    <h1>DISCOVER<br/><span>YOURSELF.</span><span lang="ko" className="hero-ko">나는 어떤 사람일까요?</span></h1>
    <p className="hero-description"><Bi en="Find out more about your personality with Korean Saju and the five elements." ko="한국 전통 사주로 나의 성격과 특징을 알아보세요."/></p>
    <a href="#reading" className="hero-cta"><Bi en="TRY IT FREE" ko="무료로 알아보기"/><span aria-hidden="true">↗</span></a>
    <p className="hero-assurance"><Bi en="FREE READING · NO SIGN-UP · NO CARD" ko="무료 분석 · 회원가입 없이 · 카드 등록 없이"/></p>
   </div>
   <div className="visual-caption"><span className="caption-line"/><Bi en="EVERY BIRTHDAY IS UNIQUE." ko="사람마다 다른 나만의 이야기."/></div>
  </section>
  <section className="code-strip" id="elements" aria-label="Five energy codes / 다섯 기운의 코드">
   <div className="code-strip-title"><Bi en={"YOUR FIVE\nELEMENTS."} ko="나를 이루는 다섯 가지 기운"/></div>
   {[["T","TREE","성장 · 확장","tree"],["F","FIRE","열정 · 표현","fire"],["E","EARTH","안정 · 축적","earth"],["M","METAL","판단 · 정제","metal"],["W","WATER","지혜 · 유연함","water"]].map(([code,en,ko,tone])=><div className={`code-token ${tone}`} key={code}><strong>{code}</strong><Bi en={en} ko={ko}/></div>)}
  </section>
  <section className="reading-section" id="reading">
   <div className="reading-heading"><h2><Bi en="Get your free Saju reading" ko="내 사주 무료로 보기" es="Obtén tu lectura Saju gratis"/></h2><p className="reading-summary"><Bi en="Enter your birthday and birth time." ko="생년월일과 태어난 시간을 입력하세요."/></p><span className="form-free"><Bi en="No sign-up or card needed" ko="회원가입·카드 등록 없이 이용" es="Sin registro ni tarjeta"/></span></div>
   <form className="reading-card" onSubmit={submit}>
    <div className="form-fields"><div><label className="field-label" htmlFor="birth-date"><Bi en="Birth date" ko="생년월일 · 양력"/></label><input id="birth-date" type="date" required disabled={p.loading} value={p.birthDate} onChange={e=>p.setBirthDate(e.target.value)}/></div><div><label className="field-label" htmlFor="birth-time"><Bi en="Birth time" ko="태어난 시간"/></label><input id="birth-time" type="time" required disabled={p.loading} value={p.birthTime} onChange={e=>p.setBirthTime(e.target.value)}/></div></div>
    <fieldset className="gender-field" disabled={p.loading}><legend className="field-label"><Bi en="Gender" ko="성별"/></legend><div className="gender-options"><button type="button" aria-pressed={p.gender==="male"} onClick={()=>p.setGender("male")}><Bi en="Male" ko="남성"/></button><button type="button" aria-pressed={p.gender==="female"} onClick={()=>p.setGender("female")}><Bi en="Female" ko="여성"/></button></div></fieldset>
    <button type="submit" className="reading-submit" disabled={p.loading} aria-busy={p.loading}><Bi en={p.loading?"READING YOUR CHART…":"SHOW MY FREE READING"} ko={p.loading?"사주를 분석하고 있습니다…":"내 사주 무료로 보기"}/><span aria-hidden="true">↗</span></button>
    {p.readingError && <p className="kup-flow-error" role="alert"><Bi en="We couldn’t load your reading. Check your birth details and try again." ko="분석 결과를 불러오지 못했습니다. 생년월일과 시간을 확인한 뒤 다시 시도해 주세요." es="No pudimos cargar tu lectura. Revisa tus datos de nacimiento e inténtalo de nuevo."/></p>}
    <p className="privacy-note"><Bi en="Your latest reading is saved in this browser for your return." ko="다시 확인할 수 있도록 최근 분석 결과를 이 브라우저에 저장합니다."/></p>
   </form>
  </section>
  {p.children}
  <section className="discovery-strip" aria-label="What you can explore / 알아볼 수 있는 것">{[["01","PERSONALITY","나의 성격","Find out what makes you unique.","나만의 성격과 특징을 알아보세요.","lavender"],["02","WORK & TALENT","일과 재능","Explore your talents and how you work.","나의 재능과 일하는 방식을 알아보세요.","mint"],["03","RELATIONSHIPS","사람과 관계","Explore how you get along with others.","다른 사람들과 어떻게 어울리는지 알아보세요.","peach"]].map(([n,en,ko,desc,descKo,tone])=><article className={`discovery-item ${tone}`} key={n}><span className="feature-number">{n} /</span><h3><Bi en={en} ko={ko}/></h3><p><Bi en={desc} ko={descKo}/></p><span className="feature-arrow" aria-hidden="true">↗</span></article>)}</section>
  <p className="cultural-note"><Bi en="Korean Saju, reimagined for self-discovery. A cultural interpretation, not a scientific prediction." ko="나를 발견하는 새로운 한국 사주. 과학적 예측이 아닌 전통문화에 기반한 해석입니다."/></p>
 </>
}
