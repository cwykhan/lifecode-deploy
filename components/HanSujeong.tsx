"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import styles from "./HanSujeong.module.css";

const subscribe = (cb: () => void) => {
  window.addEventListener("kupfate-language-change", cb);
  window.addEventListener("storage", cb);
  return () => { window.removeEventListener("kupfate-language-change", cb); window.removeEventListener("storage", cb); };
};
const snapshot = () => localStorage.getItem("kupfate-language") || "en";
const serverSnapshot = () => "en";
const greetings = {
  ko: "안녕하세요. 저는 한수정입니다. 케이 업페이트에 오신 것을 환영합니다. 당신만의 특별한 이야기, 지금 함께 알아볼까요?",
  en: "Hello, I'm Han Sujeong. Welcome to K-Upfate. Your story is uniquely yours. Let's discover it together."
};

export default function HanSujeong() {
  const language = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  return <Avatar key={language} ko={language === "ko"} />;
}

function Avatar({ ko }: { ko: boolean }) {
  const [open, setOpen] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const [notice, setNotice] = useState("");
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  const manuallyControlled = useRef(false);
  const startTimer = useRef<number | undefined>(undefined);

  const cancel = useCallback(() => {
    window.clearTimeout(startTimer.current);
    if (utterance.current) {
      utterance.current = null;
      window.speechSynthesis.cancel();
    }
  }, []);

  const stop = () => {
    manuallyControlled.current = true;
    cancel();
    setSpeaking(false);
    setNotice("");
  };

  const speak = useCallback((automatic: boolean) => {
    if (automatic && manuallyControlled.current) return;
    if (!automatic) manuallyControlled.current = true;
    const synth = window.speechSynthesis;
    if (!synth || typeof window.SpeechSynthesisUtterance !== "function") {
      setNotice(ko ? "이 브라우저는 음성 재생을 지원하지 않습니다." : "This browser does not support speech playback.");
      return;
    }

    cancel();
    setSpeaking(false);
    setNotice("");
    const speech = new SpeechSynthesisUtterance(ko ? greetings.ko : greetings.en);
    speech.lang = ko ? "ko-KR" : "en-US";
    speech.rate = 1.2;
    speech.pitch = 0.92;
    const language = speech.lang.slice(0, 2).toLowerCase();
    const voices = synth.getVoices().filter(({ lang }) => lang.toLowerCase().split(/[-_]/)[0] === language);
    const voice = voices.find((candidate) => candidate.localService && candidate.lang.toLowerCase() === speech.lang.toLowerCase())
      ?? voices.find((candidate) => candidate.localService)
      ?? voices.find((candidate) => candidate.lang.toLowerCase() === speech.lang.toLowerCase())
      ?? voices[0];
    if (voice) speech.voice = voice;

    const fallback = ko ? "‘인사 듣기’를 눌러 재생해 주세요." : "Select Listen to play the greeting.";
    const failed = ko ? "음성을 재생하지 못했습니다. 브라우저의 음성 설정을 확인해 주세요." : "Speech playback failed. Check your browser’s voice settings.";
    const finish = (message = "") => {
      if (utterance.current !== speech) return;
      window.clearTimeout(startTimer.current);
      utterance.current = null;
      setSpeaking(false);
      setNotice(message);
    };
    speech.onstart = () => {
      if (utterance.current !== speech) return;
      window.clearTimeout(startTimer.current);
      setSpeaking(true);
    };
    speech.onpause = () => { if (utterance.current === speech) setSpeaking(false); };
    speech.onresume = () => { if (utterance.current === speech) setSpeaking(true); };
    speech.onend = () => finish();
    speech.onerror = ({ error }) => finish(automatic || error === "not-allowed" ? fallback : failed);
    utterance.current = speech;
    startTimer.current = window.setTimeout(() => {
      if (utterance.current !== speech) return;
      finish(automatic ? fallback : failed);
      synth.cancel();
    }, 3500);
    try {
      synth.speak(speech);
    } catch {
      finish(automatic ? fallback : failed);
    }
  }, [cancel, ko]);

  useEffect(() => {
    const timer = window.setTimeout(() => speak(true), 900);
    return () => {
      window.clearTimeout(timer);
      cancel();
    };
  }, [cancel, speak]);

  useEffect(() => {
    const focusReading = () => {
      manuallyControlled.current = true;
      cancel();
      setSpeaking(false);
      setNotice("");
      setOpen(false);
    };
    window.addEventListener("kupfate-reading-focus", focusReading);
    return () => window.removeEventListener("kupfate-reading-focus", focusReading);
  }, [cancel]);

  return <aside data-sujeong-control className={styles.widget} aria-label={ko ? "AI 상담가 한수정" : "AI advisor Han Sujeong"}>
    {open ? <section className={styles.panel}>
      <button type="button" className={styles.close} aria-label={ko ? "접기" : "Minimize"} onClick={() => { stop(); setOpen(false); }}>−</button>
      <div className={`${styles.portrait} ${speaking ? styles.speaking : ""}`}><Image src="/images/han-sujeong.png" alt="Han Sujeong" fill sizes="(max-width: 600px) 124px, 180px" style={{objectFit:"cover",objectPosition:"center 25%"}} /></div>
      <div className={styles.copy}><strong>{ko ? "한수정" : "Han Sujeong"}</strong><small>{ko ? "AI 운명 상담가 · AI 합성 음성" : "AI Destiny Advisor · AI-generated voice"}</small><p>{ko ? greetings.ko : greetings.en}</p>
      <button type="button" className={styles.play} onClick={speaking ? stop : () => speak(false)}>{speaking ? (ko ? "■ 음성 정지" : "■ Stop") : (ko ? "▶ 인사 듣기" : "▶ Listen")}</button>
      {notice && <p role="status">{notice}</p>}</div>
    </section> : <button type="button" className={styles.launcher} onClick={() => setOpen(true)} aria-label={ko ? "한수정 열기" : "Open Han Sujeong"}><Image src="/images/han-sujeong.png" alt="" fill sizes="64px" style={{objectFit:"cover",objectPosition:"center 25%"}} /></button>}
  </aside>;
}
