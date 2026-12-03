"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowRight, GraduationCap, Sparkles } from "lucide-react";
import { daysBetween, graduationDate, todayKST } from "@/lib/benefits";

const pad = (value: number) => String(value).padStart(2, "0");

/** The only second-by-second state in the app lives inside this ticket. */
export function GraduationTicket({ initialNow, available, onExplore }: { initialNow: string; available: number; onExplore: () => void }) {
  const [now, setNow] = useState(() => new Date(initialNow));
  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  const remaining = Math.max(0, new Date(graduationDate).getTime() - now.getTime());
  const calendarDays = Math.max(0, daysBetween(todayKST(now), "2027-01-08"));
  const parts = [Math.floor(remaining / 86400000), Math.floor(remaining / 3600000) % 24, Math.floor(remaining / 60000) % 60, Math.floor(remaining / 1000) % 60];
  const labels = ["일", "시간", "분", "초"];
  const today = new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", month: "long", day: "numeric", weekday: "short" }).format(now);

  return <section className="graduation-hero" aria-labelledby="countdown-title">
    <div className="countdown-ticket">
      <div className="hero-topline"><span className="class-year"><GraduationCap size={17} />2027년, 우리의 졸업</span><span className="live-label"><i />{today}</span></div>
      <h1 id="countdown-title">마지막 종이 울리기까지.</h1>
      <div className={`countdown-display ${remaining === 0 ? "is-complete" : ""}`} aria-label={remaining === 0 ? "졸업일이 되었어요" : `졸업까지 한국 날짜 기준 ${calendarDays}일`}>
        {remaining === 0 ? <span>새로운 시작</span> : <><span className="day-prefix">D<span>−</span></span><strong>{pad(calendarDays)}</strong><span className="countdown-orbit" aria-hidden="true"><Sparkles size={26} /><i /></span></>}
      </div>
      <div className="hero-bottomline">
        <div className="live-countdown" aria-label={`실제 남은 시간 ${parts.map((part, index) => `${part}${labels[index]}`).join(" ")}`}>
          <span className="time-caption">실제 남은 시간</span>
          <div className="time-parts">{parts.map((part, index) => <span key={labels[index]}><b>{pad(part)}</b><small>{labels[index]}</small></span>)}</div>
        </div>
        <button className="hero-directory-link" onClick={onExplore}>혜택 {available}개 둘러보기<ArrowDown size={19} /></button>
      </div>
    </div>
    <div className="ticket-perforation" aria-hidden="true"><span /><i /><span /></div>
    <aside className="graduation-stub">
      <div className="stub-top"><span>다음 목적지</span><ArrowRight size={21} /></div>
      <div className="stub-date"><span>2027</span><strong>01.08</strong><span className="stub-weekday">금요일</span></div>
      <div className="stub-art" aria-hidden="true"><svg viewBox="0 0 160 90" fill="none"><path d="M15 36 80 10l65 26-65 26L15 36Z" stroke="currentColor" strokeWidth="2"/><path d="M40 47v24c22 15 58 15 80 0V47M145 36v36" stroke="currentColor" strokeWidth="2"/><circle cx="145" cy="76" r="4" fill="currentColor"/><path d="m75 36 64 1" stroke="currentColor" strokeWidth="2"/></svg></div>
      <div className="stub-message"><p>수능은 끝났고,<br />우리 시간은 시작.</p><span>각자의 다음 장을 향해</span></div>
      <div className="ticket-barcode" aria-hidden="true" />
      <span className="countdown-note">1월 8일 00:00 KST 기준<br />졸업식 시각과는 별개예요.</span>
    </aside>
  </section>;
}
