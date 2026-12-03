"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowDown, ArrowDownUp, ArrowRight, Bell, Bookmark, CalendarDays, Check,
  ChevronDown, Clock3, Coffee, Copy, ExternalLink, FerrisWheel, Film, GraduationCap,
  MapPin, Plane, Search, Share2, ShieldCheck, ShoppingBag,
  Sparkles, Ticket, Users, X, BookOpen, Music2, CircleHelp, RotateCcw,
} from "lucide-react";
import {
  type Benefit, type Category, type OfferStatus, categories, dataUpdatedAt,
  daysBetween, getOfferStatus, graduationDate, isAvailable, todayKST,
} from "@/lib/benefits";

type QuickFilter = "all" | "ending" | "friends" | "saved";
type SortOrder = "recommended" | "deadline" | "price" | "name";
const STORAGE_KEY = "afterbell.saved.v1";
const statusLabels: Record<OfferStatus, string> = { active: "진행 중", ending: "곧 마감", upcoming: "시작 전", expired: "종료", uncertain: "확인 필요" };
const categoryIcons = { "전체": Ticket, "놀이공원": FerrisWheel, "영화": Film, "공연·전시": Music2, "외식·카페": Coffee, "여행": Plane, "쇼핑·통신": ShoppingBag, "생활·교육": BookOpen };
const accentNames: Record<string, string> = { "놀이공원": "lilac", "영화": "blue", "공연·전시": "pink", "외식·카페": "peach", "여행": "mint", "쇼핑·통신": "blue", "생활·교육": "lilac" };

function shortDate(value: string | null | undefined) {
  if (!value) return "기간 확인 필요";
  const [year, month, day] = value.split("-");
  return `${year === "2026" ? "" : `${year.slice(2)}.`}${Number(month)}.${Number(day)}`;
}
function longDate(value: string | null | undefined) {
  return value ? value.replaceAll("-", ".") : "공식 안내 확인";
}
function deadlineText(offer: Benefit, now: Date) {
  if (!offer.endDate) return "이용 기간 확인 필요";
  const status = getOfferStatus(offer, now);
  if (status === "expired") return `${shortDate(offer.endDate)} 종료`;
  if (status === "upcoming") return `${shortDate(offer.startDate)} 시작`;
  const days = daysBetween(todayKST(now), offer.endDate);
  if (days === 0) return "오늘 마감";
  if (days <= 3) return `${days}일 후 마감`;
  return `${shortDate(offer.endDate)}까지`;
}
function hasCompanion(offer: Benefit) {
  return !/없음|불가|확인|본인 대상|본인만|본인 한정|당첨자.*1매/.test(offer.companion) && /동반|친구|[1-9]명|[1-9]인|부모님|테이블|인원 제한 없이|포함 [2-9]매/.test(offer.companion);
}
function getCountdown(now: Date) {
  const milliseconds = Math.max(0, new Date(graduationDate).getTime() - now.getTime());
  return {
    calendarDays: Math.max(0, daysBetween(todayKST(now), "2027-01-08")),
    days: Math.floor(milliseconds / 86400000),
    hours: Math.floor(milliseconds / 3600000) % 24,
    minutes: Math.floor(milliseconds / 60000) % 60,
    seconds: Math.floor(milliseconds / 1000) % 60,
    complete: milliseconds === 0,
  };
}
function pad(value: number) { return String(value).padStart(2, "0"); }

function Brandmark({ compact = false }: { compact?: boolean }) {
  return <a className="brandmark" href="#top" aria-label="After Bell 처음으로"><span className="brand-symbol"><Bell size={22} strokeWidth={2.4} /><i /></span><span>After Bell<span className="brand-period">.</span></span>{!compact && <span className="brand-korean">수험표의 다음 장</span>}</a>;
}

function OfferCard({ offer, now, saved, onSave, onOpen }: { offer: Benefit; now: Date; saved: boolean; onSave: (id: string) => void; onOpen: (id: string) => void }) {
  const status = getOfferStatus(offer, now);
  const Icon = categoryIcons[offer.category] || Ticket;
  return <article className={`offer-card accent-${accentNames[offer.category] || "lilac"} ${status === "expired" ? "is-expired" : ""}`}>
    <div className="offer-topline"><span className="offer-symbol"><Icon size={21} strokeWidth={1.7} /></span><span className="offer-brand">{offer.brand}</span><button className={`icon-button save-button ${saved ? "is-saved" : ""}`} type="button" aria-label={`${offer.brand} ${offer.title} ${saved ? "찜 해제" : "찜하기"}`} aria-pressed={saved} onClick={() => onSave(offer.id)}><Bookmark size={19} fill={saved ? "currentColor" : "none"} /></button></div>
    <button type="button" className="offer-open" onClick={() => onOpen(offer.id)} aria-label={`${offer.brand} ${offer.title} 혜택 상세 보기`}>
      <span className="offer-category">{offer.category}<span className={`status-pill status-${status}`}><i />{statusLabels[status]}</span></span>
      <h3>{offer.title}</h3>
      <p className={`offer-price ${offer.priceLabel.length > 15 ? "is-long" : ""}`}>{offer.priceLabel}</p>
      <p className="offer-description">{offer.summary}</p>
      <div className="offer-facts"><span><MapPin size={14} />{offer.location || offer.regions.join(" · ")}</span><span><Users size={14} />{offer.companion}</span></div>
      <span className="card-details-label">조건 자세히 보기 <ArrowRight size={15} /></span>
    </button>
    <div className="offer-ticket-line" aria-hidden="true"><i /><span /><i /></div>
    <div className="offer-footer"><span className={`deadline ${status === "ending" ? "urgent" : ""}`}><Clock3 size={14} />{deadlineText(offer, now)}</span><a href={offer.sourceUrl} target="_blank" rel="noopener noreferrer" className="source-link" aria-label={`${offer.brand} ${offer.sourceType === "official" ? "공식 안내" : offer.sourceType === "news" ? "관련 보도" : "참고 자료"} 새 창 열기`}>{offer.sourceType === "official" ? <ShieldCheck size={13} /> : <BookOpen size={13} />}{offer.sourceType === "official" ? "공식 안내" : offer.sourceType === "news" ? "보도 확인" : "참고 자료"}<ExternalLink size={11} /></a></div>
  </article>;
}

function OfferDialog({ offer, now, saved, onClose, onSave, onShare }: { offer: Benefit | null; now: Date; saved: boolean; onClose: () => void; onSave: (id: string) => void; onShare: (offer: Benefit) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    if (offer && element && !element.open) element.showModal();
    if (!offer && element?.open) element.close();
    if (offer) {
      const before = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => { document.body.style.overflow = before; };
    }
  }, [offer]);
  const status = offer ? getOfferStatus(offer, now) : "active";
  return <dialog ref={dialog} className={`offer-dialog accent-${offer ? accentNames[offer.category] : "lilac"}`} aria-labelledby="offer-dialog-title" onCancel={onClose} onClose={onClose} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    {offer && <div className="dialog-inner">
      <div className="dialog-top"><span className="dialog-category">{offer.category}</span><div><button className={`icon-button ${saved ? "is-saved" : ""}`} aria-label={saved ? "찜 해제" : "이 혜택 찜하기"} aria-pressed={saved} onClick={() => onSave(offer.id)}><Bookmark size={19} fill={saved ? "currentColor" : "none"} /></button><button className="icon-button" onClick={() => onShare(offer)} aria-label="이 혜택 공유하기"><Share2 size={19} /></button><button className="icon-button close-dialog" aria-label="상세 닫기" onClick={onClose}><X size={22} /></button></div></div>
      <span className="dialog-brand">{offer.brand}</span><h2 id="offer-dialog-title">{offer.title}</h2><p className="dialog-price">{offer.priceLabel}</p><p className="dialog-description">{offer.summary}</p>
      <div className="dialog-status"><span className={`status-pill status-${status}`}><i />{statusLabels[status]}</span><span><CalendarDays size={15} />{longDate(offer.startDate)} ~ {longDate(offer.endDate)}</span></div>
      {status === "expired" && <div className="context-note"><Clock3 size={18} /><p>종료된 혜택이에요. 다음 행사의 참고용으로 확인해 주세요.</p></div>}
      {status === "uncertain" && <div className="context-note"><CircleHelp size={18} /><p>날짜나 세부 조건을 다시 확인해야 하는 항목이에요. 이용 전 아래 출처에서 확인해 주세요.</p></div>}
      <dl className="offer-detail-list"><div><dt><GraduationCap size={17} />대상</dt><dd>{offer.eligibility}</dd></div><div><dt><Users size={17} />함께 가면</dt><dd>{offer.companion}</dd></div><div><dt><MapPin size={17} />장소</dt><dd>{offer.location || offer.regions.join(", ")}</dd></div><div><dt><Ticket size={17} />준비물</dt><dd>{offer.documents.length ? offer.documents.join(" / ") : "공식 안내에서 확인"}</dd></div>{offer.bookingUntil && <div><dt><CalendarDays size={17} />예약 기한</dt><dd>{longDate(offer.bookingUntil)}</dd></div>}{offer.travelUntil && <div><dt><Plane size={17} />이용 기한</dt><dd>{longDate(offer.travelUntil)}</dd></div>}</dl>
      <section className="dialog-section"><h3>이렇게 이용해요</h3><p>{offer.howTo}</p></section>
      {offer.conditions.length > 0 && <section className="dialog-section"><h3>놓치면 아쉬운 조건</h3><ul>{offer.conditions.map((condition, index) => <li key={index}>{condition}</li>)}</ul></section>}
      {offer.notes && <p className="offer-note">{offer.notes}</p>}
      <div className="evidence-block"><ShieldCheck size={18} /><div><strong>{offer.verification === "needs-check" ? "세부 조건 확인이 필요해요" : offer.sourceType === "official" ? "공식 출처에서 확인했어요" : offer.sourceType === "news" ? "언론 보도에서 확인했어요" : "참고 자료가 있는 항목이에요"}</strong><p>{offer.sourceName} / {longDate(offer.verifiedAt.slice(0, 10))} 확인</p></div></div>
      {offer.extraSources?.length ? <div className="extra-sources">{offer.extraSources.map(source => <a href={source.url} key={source.url} target="_blank" rel="noopener noreferrer">{source.label}<ExternalLink size={12} /></a>)}</div> : null}
      <div className="dialog-actions"><button className="secondary-button" onClick={() => onShare(offer)}><Share2 size={17} />친구에게 공유</button><a className="primary-button" href={offer.sourceUrl} target="_blank" rel="noopener noreferrer">{offer.sourceType === "official" ? "공식 안내 보기" : "출처에서 확인"}<ExternalLink size={16} /></a></div>
    </div>}
  </dialog>;
}

export default function Dashboard({ initialBenefits, initialNow }: { initialBenefits: Benefit[]; initialNow: string }) {
  const [offers] = useState(initialBenefits);
  const [now, setNow] = useState(() => new Date(initialNow));
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category>("전체");
  const [region, setRegion] = useState("전체 지역");
  const [quick, setQuick] = useState<QuickFilter>("all");
  const [sort, setSort] = useState<SortOrder>("recommended");
  const [includeExpired, setIncludeExpired] = useState(false);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [visibleLimit, setVisibleLimit] = useState(12);
  const [toast, setToast] = useState("");
  const [copyFallback, setCopyFallback] = useState<string | null>(null);
  const reducedMotion = useReducedMotion();
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fallbackInput = useRef<HTMLTextAreaElement>(null);
  const fallbackDialog = useRef<HTMLDialogElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 3200);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => { clearInterval(interval); if (toastTimer.current) clearTimeout(toastTimer.current); };
  }, []);

  useEffect(() => {
    const applyUrl = () => {
      const params = new URLSearchParams(window.location.search);
      setQuery(params.get("q") || "");
      const initialCategory = params.get("category");
      setCategory(categories.includes(initialCategory as Category) ? initialCategory as Category : "전체");
      setRegion(params.get("region") || "전체 지역");
      const initialQuick = params.get("view");
      setQuick(["all", "ending", "friends", "saved"].includes(initialQuick || "") ? initialQuick as QuickFilter : "all");
      const initialSort = params.get("sort");
      setSort(["recommended", "deadline", "price", "name"].includes(initialSort || "") ? initialSort as SortOrder : "recommended");
      setIncludeExpired(params.get("expired") === "1");
      setSelectedId(params.get("offer"));
    };
    applyUrl();
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (Array.isArray(stored)) setSavedIds(stored.filter((id): id is string => typeof id === "string" && initialBenefits.some(offer => offer.id === id)));
    } catch { /* Private browsing can disable storage. The session still works. */ }
    setReady(true);
    window.addEventListener("popstate", applyUrl);
    return () => window.removeEventListener("popstate", applyUrl);
  }, [initialBenefits]);

  useEffect(() => {
    if (!ready) return;
    const url = new URL(window.location.href);
    for (const [key, value] of Object.entries({ q: query, category: category === "전체" ? "" : category, region: region === "전체 지역" ? "" : region, view: quick === "all" ? "" : quick, sort: sort === "recommended" ? "" : sort, expired: includeExpired ? "1" : "", offer: selectedId || "" })) {
      if (value) url.searchParams.set(key, value); else url.searchParams.delete(key);
    }
    window.history.replaceState({}, "", url);
  }, [query, category, region, quick, sort, includeExpired, selectedId, ready]);

  useEffect(() => { setVisibleLimit(12); }, [query, category, region, quick, sort, includeExpired]);
  useEffect(() => {
    if (copyFallback) { fallbackDialog.current?.showModal(); fallbackInput.current?.select(); }
    else if (fallbackDialog.current?.open) fallbackDialog.current.close();
  }, [copyFallback]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey && !target?.matches("input, textarea, select, [contenteditable=true]") && !selectedId && !copyFallback) {
        event.preventDefault(); searchInput.current?.focus();
      }
      if (event.key === "Escape" && copyFallback) setCopyFallback(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId, copyFallback]);

  const toggleSave = useCallback((id: string) => {
    setSavedIds(previous => {
      const removed = previous.includes(id);
      const next = removed ? previous.filter(item => item !== id) : [...previous, id];
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* Memory-only fallback. */ }
      notify(removed ? "찜한 혜택에서 뺐어요" : "찜한 혜택에 담았어요");
      return next;
    });
  }, [notify]);

  const copyText = async (text: string, success = "링크를 복사했어요. 친구에게 보내 보세요.") => {
    try { await navigator.clipboard.writeText(text); notify(success); }
    catch { setCopyFallback(text); }
  };

  const share = async (offer?: Benefit) => {
    const url = new URL(window.location.href);
    if (offer) url.searchParams.set("offer", offer.id); else url.searchParams.delete("offer");
    const title = offer ? `${offer.brand} | ${offer.priceLabel}` : "After Bell | 수험표의 다음 장";
    const text = offer ? `${offer.title}\n${offer.priceLabel}\n${offer.endDate ? `${longDate(offer.endDate)}까지` : "이용 기간은 출처 확인"}` : "수능은 끝났고, 우리 시간은 시작. 수험표 혜택 함께 챙기자!";
    if (navigator.share) {
      try { await navigator.share({ title, text, url: url.toString() }); return; }
      catch (error) { if ((error as { name?: string }).name === "AbortError") return; }
    }
    await copyText(url.toString());
  };

  const shareSaved = async () => {
    const savedOffers = offers.filter(offer => savedIds.includes(offer.id));
    if (!savedOffers.length) { notify("먼저 마음에 드는 혜택을 찜해 주세요"); return; }
    const base = new URL(window.location.href); base.search = ""; base.hash = "";
    const lines = savedOffers.map(offer => `${offer.brand}: ${offer.priceLabel}\n${offer.endDate ? `${longDate(offer.endDate)}까지 · ` : ""}${offer.companion}\n${base.toString()}?offer=${encodeURIComponent(offer.id)}`);
    await copyText(`함께 가고 싶은 수험표 혜택 🎟️\n\n${lines.join("\n\n")}\n\nAfter Bell`, "찜한 혜택 목록을 복사했어요");
  };

  const resetFilters = () => { setQuery(""); setCategory("전체"); setRegion("전체 지역"); setQuick("all"); setSort("recommended"); setIncludeExpired(false); };
  const counts = useMemo(() => ({ available: offers.filter(offer => isAvailable(offer, now)).length, ending: offers.filter(offer => getOfferStatus(offer, now) === "ending").length, official: offers.filter(offer => offer.sourceType === "official").length }), [offers, now]);
  const regionOptions = useMemo(() => ["전체 지역", ...new Set(offers.flatMap(offer => offer.regions))].filter(Boolean), [offers]);
  const filteredOffers = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    const result = offers.filter(offer => {
      const status = getOfferStatus(offer, now);
      if (!includeExpired && status === "expired") return false;
      if (category !== "전체" && offer.category !== category) return false;
      if (region !== "전체 지역" && !offer.regions.includes("전국") && !offer.regions.some(value => value.includes(region)) && !offer.location.includes(region)) return false;
      if (quick === "ending" && status !== "ending") return false;
      if (quick === "friends" && !hasCompanion(offer)) return false;
      if (quick === "saved" && !savedIds.includes(offer.id)) return false;
      return !term || [offer.brand, offer.title, offer.summary, offer.category, offer.location, offer.companion, ...offer.tags, ...offer.regions].some(value => value.toLocaleLowerCase().includes(term));
    });
    return result.sort((a, b) => {
      if (sort === "name") return a.brand.localeCompare(b.brand, "ko");
      if (sort === "price") return (a.price ?? Infinity) - (b.price ?? Infinity) || a.brand.localeCompare(b.brand, "ko");
      if (sort === "deadline") return (a.endDate || "9999").localeCompare(b.endDate || "9999");
      const rank = { ending: 0, active: 1, upcoming: 2, uncertain: 3, expired: 4 };
      return rank[getOfferStatus(a, now)] - rank[getOfferStatus(b, now)] || Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || (a.endDate || "9999").localeCompare(b.endDate || "9999");
    });
  }, [offers, now, query, category, region, quick, savedIds, includeExpired, sort]);
  const countdown = getCountdown(now);
  const selectedOffer = offers.find(offer => offer.id === selectedId) || null;
  const anyFilters = Boolean(query || category !== "전체" || region !== "전체 지역" || quick !== "all" || includeExpired);
  const todayLabel = new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", month: "long", day: "numeric", weekday: "short" }).format(now);

  return <>
    <a className="skip-link" href="#benefits">혜택 목록으로 건너뛰기</a>
    <header className="site-header" id="top"><div className="header-content"><Brandmark /><nav aria-label="주요 메뉴"><a href="#benefits" className="nav-directory">혜택 둘러보기</a><button className={`nav-saved ${quick === "saved" ? "is-active" : ""}`} onClick={() => { setQuick(quick === "saved" ? "all" : "saved"); document.getElementById("benefits")?.scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth" }); }}><Bookmark size={17} />찜한 혜택<span>{savedIds.length}</span></button><button className="header-share" onClick={() => share()} aria-label="친구에게 공유"><Share2 size={16} /><span>친구에게 공유</span></button></nav></div></header>
    <main className="page-shell">
      <motion.section className="graduation-hero" aria-labelledby="countdown-title" initial={reducedMotion ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, ease: [0.2, 0.75, 0.25, 1] }}>
        <div className="countdown-ticket">
          <div className="hero-topline"><span className="class-year"><GraduationCap size={17} />2027년, 우리의 졸업</span><span className="live-label"><i />{todayLabel}</span></div>
          <h1 id="countdown-title">마지막 종이 울리기까지.</h1>
          <div className={`countdown-display ${countdown.complete ? "is-complete" : ""}`} aria-label={countdown.complete ? "졸업일이 되었어요" : `졸업까지 한국 날짜 기준 ${countdown.calendarDays}일`}>
            {countdown.complete ? <span>새로운 시작</span> : <><span className="day-prefix">D<span>−</span></span><strong>{pad(countdown.calendarDays)}</strong><span className="countdown-orbit" aria-hidden="true"><Sparkles size={26} /><i /></span></>}
          </div>
          <div className="hero-bottomline"><div className="live-countdown" aria-label={`실제 남은 시간 ${countdown.days}일 ${countdown.hours}시간 ${countdown.minutes}분 ${countdown.seconds}초`}><span className="time-caption">실제 남은 시간</span><div className="time-parts"><span><b>{pad(countdown.days)}</b><small>일</small></span><span><b>{pad(countdown.hours)}</b><small>시간</small></span><span><b>{pad(countdown.minutes)}</b><small>분</small></span><span><b>{pad(countdown.seconds)}</b><small>초</small></span></div></div><a href="#benefits" className="hero-directory-link">그동안 뭐 할까?<ArrowDown size={19} /></a></div>
        </div>
        <div className="ticket-perforation" aria-hidden="true"><span /><i /><span /></div>
        <aside className="graduation-stub"><div className="stub-top"><span>다음 목적지</span><ArrowRight size={21} /></div><div className="stub-date"><span>2027</span><strong>01.08</strong><span className="stub-weekday">금요일</span></div><div className="stub-art" aria-hidden="true"><svg viewBox="0 0 160 90" fill="none"><path d="M15 36 80 10l65 26-65 26L15 36Z" stroke="currentColor" strokeWidth="2"/><path d="M40 47v24c22 15 58 15 80 0V47M145 36v36" stroke="currentColor" strokeWidth="2"/><circle cx="145" cy="76" r="4" fill="currentColor"/><path d="m75 36 64 1" stroke="currentColor" strokeWidth="2"/></svg></div><div className="stub-message"><p>수능은 끝났고,<br />우리 시간은 시작.</p><span>각자의 다음 장을 향해</span></div><div className="ticket-barcode" aria-hidden="true" /><span className="countdown-note">한국시간 1월 8일 00:00 기준<br />졸업식 시작 시각과는 별개예요.</span></aside>
      </motion.section>
      <div className="welcome-strip"><div><span className="welcome-icon"><Ticket size={20} /></span><p>수험표, 아직 할 일 많잖아.<span>한 장으로 더 많이 누리는 겨울.</span></p></div><span className="checked-date"><ShieldCheck size={15} />{longDate(dataUpdatedAt)} 조사</span></div>
      <section className="benefits-section" id="benefits" aria-labelledby="benefits-title">
        <div className="section-heading"><div><div className="section-kicker">수고한 우리를 위한 혜택</div><h2 id="benefits-title">이제, 어디부터 갈까<span>?</span></h2></div><div className="availability"><span className="available-dot" /><span>지금 이용 가능한 혜택 <strong>{counts.available}</strong>개</span></div></div>
        <div className="directory-controls">
          <div className="category-scroll" role="group" aria-label="혜택 카테고리">{categories.map(item => { const Icon = categoryIcons[item]; const count = offers.filter(offer => (includeExpired || getOfferStatus(offer, now) !== "expired") && (item === "전체" || offer.category === item)).length; return <button key={item} onClick={() => setCategory(item)} className={`category-button ${category === item ? "is-active" : ""}`} aria-pressed={category === item}><Icon size={17} /><span>{item}</span><small>{count}</small></button>; })}</div>
          <div className="search-controls"><label className="search-box"><Search size={20} /><input ref={searchInput} type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="어디 가고 싶어? 브랜드, 혜택, 지역 검색" aria-label="혜택 검색" />{query && <button onClick={() => setQuery("")} type="button" aria-label="검색어 지우기"><X size={17} /></button>}<kbd>/</kbd></label><div className="select-wrapper region-select"><MapPin size={17} /><select aria-label="지역 선택" value={region} onChange={event => setRegion(event.target.value)}>{regionOptions.map(item => <option key={item}>{item}</option>)}</select><ChevronDown size={14} /></div><div className="select-wrapper sort-select"><ArrowDownUp size={17} /><select aria-label="혜택 정렬" value={sort} onChange={event => setSort(event.target.value as SortOrder)}><option value="recommended">추천 순</option><option value="deadline">마감 임박 순</option><option value="price">가격 낮은 순</option><option value="name">이름 순</option></select><ChevronDown size={14} /></div></div>
          <div className="quick-filter-row"><div className="quick-filters" role="group" aria-label="빠른 필터"><button className={quick === "all" ? "is-active" : ""} aria-pressed={quick === "all"} onClick={() => setQuick("all")}>전체 보기</button><button className={quick === "ending" ? "is-active" : ""} aria-pressed={quick === "ending"} onClick={() => setQuick("ending")}><Clock3 size={14} />곧 마감<span className="ending-count">{counts.ending}</span></button><button className={quick === "friends" ? "is-active" : ""} aria-pressed={quick === "friends"} onClick={() => setQuick("friends")}><Users size={14} />친구와 함께</button><button className={quick === "saved" ? "is-active" : ""} aria-pressed={quick === "saved"} onClick={() => setQuick("saved")}><Bookmark size={14} />찜한 혜택</button></div><label className="expired-toggle"><input type="checkbox" checked={includeExpired} onChange={event => setIncludeExpired(event.target.checked)} /><span className="switch-track"><i /></span><span>종료 혜택 포함</span></label></div>
        </div>
        <div className="results-header"><p><strong>{filteredOffers.length}</strong>개의 {quick === "saved" ? "찜한 " : ""}혜택<span>{quick === "saved" ? "찜은 이 브라우저에 저장돼요" : "각 혜택의 준비물과 동반인 조건도 확인해요"}</span></p><div>{anyFilters && <button className="reset-button" onClick={resetFilters}><RotateCcw size={13} />필터 초기화</button>}{quick === "saved" && savedIds.length > 0 && <button className="copy-saved-button" onClick={shareSaved}><Copy size={14} />목록 복사</button>}</div></div>
        {filteredOffers.length > 0 ? <><div className="offers-grid">{filteredOffers.slice(0, visibleLimit).map(offer => <OfferCard key={offer.id} offer={offer} now={now} saved={savedIds.includes(offer.id)} onSave={toggleSave} onOpen={setSelectedId} />)}</div>{filteredOffers.length > visibleLimit && <div className="load-more-wrap"><button className="load-more-button" onClick={() => setVisibleLimit(previous => previous + 12)}>혜택 더 보기<span>{Math.min(12, filteredOffers.length - visibleLimit)}개 더</span><ChevronDown size={17} /></button><p>{visibleLimit} / {filteredOffers.length}</p></div>}</> : <div className="empty-state"><span>{quick === "saved" ? <Bookmark size={30} /> : <Search size={30} />}</span><h3>{quick === "saved" && savedIds.length === 0 ? "마음에 드는 혜택을 모아 봐요" : "이 조건에 맞는 혜택이 없어요"}</h3><p>{quick === "saved" && savedIds.length === 0 ? "카드 오른쪽 위 책갈피를 누르면 여기에 차곡차곡 모여요." : "검색어를 바꾸거나 필터를 조금 풀어 보세요."}</p><button className="secondary-button" onClick={resetFilters}>전체 혜택 보기</button></div>}
      </section>
      <section className="prep-section" aria-labelledby="prep-title"><div className="prep-heading"><Ticket size={24} /><h2 id="prep-title">나가기 전에,<br />이것만 챙겨.</h2></div><div className="prep-item"><span className="prep-check"><Check size={15} /></span><div><h3>수험표와 신분증</h3><p>2027학년도 수험표 원본이 기본이에요. 학생증이나 합격증으로 가능한지는 혜택마다 달라요.</p></div></div><div className="prep-item"><span className="prep-check"><Check size={15} /></span><div><h3>친구의 조건까지</h3><p>동반 할인은 인원과 결제 방식이 정해져 있어요. 같이 갈 친구와 상세 조건을 확인해요.</p></div></div><div className="prep-item"><span className="prep-check"><Check size={15} /></span><div><h3>한 번 더, 공식 안내</h3><p>예약 마감과 이용 마감은 다를 수 있어요. 매장·회차·좌석별 조건도 출처에서 확인해요.</p></div></div></section>
      <section className="closing-note"><div className="closing-bell"><Bell size={21} /></div><p>종이 울린 뒤에도,<br /><strong>좋은 장면은 계속되니까.</strong></p><button onClick={() => share()}>같이 누릴 친구에게 공유<Share2 size={16} /></button></section>
    </main>
    <footer className="site-footer"><div><Brandmark compact /><p>2027학년도 수험생을 위한 작은 안내서.</p></div><div className="footer-right"><a href="https://github.com/hslcrb/afterbell-2027" target="_blank" rel="noopener noreferrer">프로젝트와 조사 기록<ExternalLink size={12} /></a><span>총 {offers.length}개 조사 · 공식 출처 {counts.official}개</span><p>혜택은 {longDate(dataUpdatedAt)} 확인 자료예요.<br />종료 표시는 현재 한국 날짜에 따라 자동으로 바뀌어요.</p></div></footer>
    <div className="mobile-rail"><a href="#benefits"><Ticket size={19} />혜택 탐색</a><button onClick={() => { setQuick("saved"); document.getElementById("benefits")?.scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth" }); }} className={quick === "saved" ? "is-active" : ""}><Bookmark size={19} />찜한 혜택<span>{savedIds.length}</span></button><button onClick={() => share()}><Share2 size={19} />공유하기</button></div>
    <OfferDialog offer={selectedOffer} now={now} saved={Boolean(selectedOffer && savedIds.includes(selectedOffer.id))} onClose={() => setSelectedId(null)} onSave={toggleSave} onShare={share} />
    <AnimatePresence>{toast && <motion.div className="toast" role="status" initial={reducedMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}><Check size={17} />{toast}</motion.div>}</AnimatePresence>
    <dialog ref={fallbackDialog} className="copy-fallback" aria-labelledby="copy-title" onCancel={() => setCopyFallback(null)} onClose={() => setCopyFallback(null)}><div><button className="icon-button" aria-label="복사 안내 닫기" onClick={() => setCopyFallback(null)}><X size={20} /></button><h2 id="copy-title">이 내용을 복사해 주세요</h2><p>브라우저가 자동 복사를 지원하지 않아 직접 복사할 수 있도록 준비했어요.</p><textarea ref={fallbackInput} readOnly value={copyFallback || ""} aria-label="공유할 내용" /><button className="primary-button" onClick={() => setCopyFallback(null)}>닫기</button></div></dialog>
  </>;
}
