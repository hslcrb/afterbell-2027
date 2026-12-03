"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion, useSpring, useTransform } from "motion/react";
import { GraduationCap, Pause, Play, Share2 } from "lucide-react";
import { daysBetween, graduationDate, todayKST } from "@/lib/benefits";
import { GodRays } from "@/components/ui/god-rays";
import { InteractiveButton } from "@/components/ui/interactive-button";
import "./graduation-hero.css";

const pad = (value: number) => String(value).padStart(2, "0");
const daySpring = { stiffness: 120, damping: 26 };

// Animated Number by Julien Thibeaut / Motion Primitives (MIT), demo 1429.
// https://21st.dev/@ibelick/components/animated-number
// Adapted to motion/react, two-digit days and reduced motion. The spring starts
// at the real server value, so this never counts up from an invented zero.
function AnimatedDay({ value }: { value: number }) {
  const reducedMotion = useReducedMotion();
  const spring = useSpring(value, daySpring);
  const display = useTransform(spring, current => pad(Math.round(current)));
  useEffect(() => {
    if (reducedMotion) spring.jump(value);
    else spring.set(value);
  }, [spring, value, reducedMotion]);
  return <motion.span>{display}</motion.span>;
}

export function GraduationHero({ initialNow, available, onExplore, onShare }: {
  initialNow: string;
  available: number;
  onExplore: () => void;
  onShare: () => void;
}) {
  const [now, setNow] = useState(() => new Date(initialNow));
  const [paused, setPaused] = useState(false);
  const reducedMotion = useReducedMotion();
  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const remaining = Math.max(0, new Date(graduationDate).getTime() - now.getTime());
  const calendarDays = Math.max(0, daysBetween(todayKST(now), "2027-01-08"));
  const parts = [Math.floor(remaining / 86400000), Math.floor(remaining / 3600000) % 24, Math.floor(remaining / 60000) % 60, Math.floor(remaining / 1000) % 60];
  const units = ["일", "시간", "분", "초"];
  const frozen = paused || Boolean(reducedMotion);

  return <section className="afterglow-hero" aria-labelledby="graduation-hero-title">
    <div className="afterglow-atmosphere" aria-hidden="true">
      <GodRays className="afterglow-rays" paused={frozen} />
      <div className="afterglow-shade" />
    </div>
    <div className="afterglow-content">
      <div className="afterglow-date"><GraduationCap size={16} /><time dateTime="2027-01-08">2027.01.08</time><span>우리의 졸업</span></div>
      <h1 id="graduation-hero-title">수능 다음의 우리.</h1>
      <div className={`afterglow-day ${remaining === 0 ? "is-graduated" : ""}`} role="timer" aria-live="off" aria-label={remaining === 0 ? "졸업일이 되었어요" : `졸업까지 한국 날짜 기준 ${calendarDays}일`}>
        {remaining === 0 ? <strong>새로운 시작</strong> : <><span className="afterglow-day-prefix">D<span>−</span></span><strong><AnimatedDay value={calendarDays} /></strong></>}
      </div>
      <div className="afterglow-clock" role="timer" aria-live="off" aria-label={`실제 남은 시간 ${parts.map((part, index) => `${part}${units[index]}`).join(" ")}`}>
        <span className="afterglow-clock-label">실제 남은 시간</span>
        <div className="afterglow-clock-parts" aria-hidden="true">{parts.map((part, index) => <span key={units[index]}><b>{pad(part)}</b><small>{units[index]}</small></span>)}</div>
      </div>
      <div className="afterglow-actions">
        <InteractiveButton className="afterglow-explore" onClick={onExplore}>혜택 {available}개 둘러보기</InteractiveButton>
        <button className="afterglow-share" type="button" onClick={onShare} aria-label="친구에게 공유"><Share2 size={17} /><span>친구와 공유</span></button>
      </div>
    </div>
    <div className="afterglow-footer">
      <p>1월 8일 00:00 한국 시간 기준<span>졸업식 시각과는 별개예요.</span></p>
      <button className="afterglow-playback" type="button" aria-label={reducedMotion ? "움직임 줄이기 설정 적용 중" : paused ? "배경 애니메이션 재생" : "배경 애니메이션 일시정지"} aria-pressed={frozen} disabled={Boolean(reducedMotion)} onClick={() => setPaused(value => !value)}>
        {frozen ? <Play size={13} /> : <Pause size={13} />}<span>{reducedMotion ? "움직임 줄임" : paused ? "배경 재생" : "배경 멈춤"}</span>
      </button>
    </div>
  </section>;
}
