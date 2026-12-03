"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight, ArrowUpRight, Bell, Bookmark, Check, ChevronDown, Clock3,
  Coffee, Copy, ExternalLink, FerrisWheel, Film, MapPin,
  Plane, Search, Share2, ShieldCheck, ShoppingBag, Ticket, Users, X,
  BookOpen, Music2, SlidersHorizontal, Columns3, Link2, Plus, LayoutGrid, List,
} from "lucide-react";
import {
  type Benefit, type Category, type OfferStatus, categories, dataUpdatedAt,
  daysBetween, getOfferStatus, isAvailable, todayKST,
} from "@/lib/benefits";
import {
  type DiscoveryFilters, type QuickFilter, type SortOrder, type StatusFilter,
  defaultFilters, parseDiscoveryUrl, writeDiscoveryUrl, createCollectionUrl, filterBenefits,
} from "@/lib/discovery";
import { GraduationHero } from "@/components/graduation-hero";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { FilterToolbar, type ActiveFilter } from "@/components/ui/filter-toolbar";
import { Spotlight } from "@/components/ui/spotlight";
import { InteractiveButton } from "@/components/ui/interactive-button";
import { NavigationDock } from "@/components/ui/navigation-dock";
import { OfferDialog } from "@/components/offer-dialog";
import { CompareDialog, CompareTray } from "@/components/compare-benefits";
import "@/components/ui/overhaul-primitives.css";

const STORAGE_KEY = "afterbell.saved.v1";
const statusLabels: Record<OfferStatus, string> = { active: "진행 중", ending: "곧 마감", upcoming: "시작 전", expired: "종료", uncertain: "확인 필요" };
const scopeLabels: Record<StatusFilter, string> = { available: "이용 가능", all: "모든 상태", uncertain: "확인 필요", expired: "종료된 혜택" };
const quickLabels: Record<QuickFilter, string> = { all: "전체 보기", ending: "곧 마감", friends: "친구와 함께", saved: "찜한 혜택" };
const categoryIcons = { "전체": Ticket, "놀이공원": FerrisWheel, "영화": Film, "공연·전시": Music2, "외식·카페": Coffee, "여행": Plane, "쇼핑·통신": ShoppingBag, "생활·교육": BookOpen };
const accentNames: Record<string, string> = { "놀이공원": "lilac", "영화": "blue", "공연·전시": "pink", "외식·카페": "peach", "여행": "mint", "쇼핑·통신": "blue", "생활·교육": "lilac" };
const cls = (...values: (string | false | null | undefined)[]) => values.filter(Boolean).join(" ");

function shortDate(value: string | null | undefined) {
  if (!value) return "기간 확인 필요";
  const [year, month, day] = value.split("-");
  return (year === "2026" ? "" : year.slice(2) + ".") + Number(month) + "." + Number(day);
}
function longDate(value: string | null | undefined) { return value ? value.replaceAll("-", ".") : "공식 안내 확인"; }
function deadlineText(offer: Benefit, now: Date) {
  if (!offer.endDate) return "기간 확인 필요";
  const status = getOfferStatus(offer, now);
  if (status === "expired") return shortDate(offer.endDate) + " 종료";
  if (status === "upcoming") return shortDate(offer.startDate) + " 시작";
  const days = daysBetween(todayKST(now), offer.endDate);
  if (days === 0) return "오늘 마감";
  if (days <= 3) return days + "일 후 마감";
  return shortDate(offer.endDate) + "까지";
}

function Brandmark({ compact = false }: { compact?: boolean }) {
  return <a className="brandmark" href="#top" aria-label="After Bell 처음으로">
    <span className="brand-symbol" aria-hidden="true"><Bell size={19} strokeWidth={1.8} /><i /></span>
    <span>After Bell<span className="brand-period">.</span></span>
    {!compact && <span className="brand-korean">우리의 다음 장</span>}
  </a>;
}

function OfferCard({ offer, now, saved, compared, onSave, onCompare, onOpen }: {
  offer: Benefit; now: Date; saved: boolean; compared: boolean;
  onSave: (id: string) => void; onCompare: (id: string) => void; onOpen: (id: string) => void;
}) {
  const status = getOfferStatus(offer, now);
  const Icon = categoryIcons[offer.category];
  return <article className={cls("offer-card", "accent-" + accentNames[offer.category], status === "expired" && "is-expired", compared && "is-compared")}>
    <Spotlight className="offer-spotlight" size={340} />
    <div className="offer-topline">
      <span className="offer-symbol"><Icon size={21} strokeWidth={1.5} /></span>
      <div className="offer-identity"><span className="offer-brand">{offer.brand}</span><span className="offer-category">{offer.category}</span></div>
      <button className={cls("icon-button", "save-button", saved && "is-saved")} aria-label={offer.brand + " " + offer.title + (saved ? " 찜 해제" : " 찜하기")} aria-pressed={saved} onClick={() => onSave(offer.id)}><Bookmark size={19} fill={saved ? "currentColor" : "none"} /></button>
    </div>
    <button className="offer-open" onClick={() => onOpen(offer.id)} aria-label={offer.brand + " " + offer.title + " 혜택 상세 보기"}>
      <div className="offer-title-row"><h3>{offer.title}</h3><ArrowUpRight size={19} /></div>
      <p className={cls("offer-price", offer.priceLabel.length > 15 && "is-long")}>{offer.priceLabel}</p>
      <p className="offer-description">{offer.summary}</p>
      <div className="offer-facts"><span><MapPin size={14} />{offer.location || offer.regions.join(" · ")}</span><span><Users size={14} />{offer.companion}</span></div>
      <span className={"status-pill status-" + status}><i />{statusLabels[status]}</span>
    </button>
    <div className="offer-footer">
      <span className={cls("deadline", status === "ending" && "urgent")}><Clock3 size={14} />{deadlineText(offer, now)}</span>
      <button className={cls("compare-toggle", compared && "is-selected")} aria-pressed={compared} aria-label={offer.brand + " " + offer.title + (compared ? " 비교에서 빼기" : " 비교에 담기")} onClick={() => onCompare(offer.id)}>{compared ? <Check size={14} /> : <Plus size={14} />}비교</button>
      <a href={offer.sourceUrl} target="_blank" rel="noopener noreferrer" className="source-link" aria-label={offer.brand + " " + (offer.sourceType === "official" ? "공식 안내" : "출처 확인") + " 새 창 열기"}>{offer.sourceType === "official" ? <ShieldCheck size={14} /> : <BookOpen size={14} />}<span>{offer.sourceType === "official" ? "공식 안내" : "출처 확인"}</span><ExternalLink size={11} /></a>
    </div>
  </article>;
}

export default function Dashboard({ initialBenefits: offers, initialNow }: { initialBenefits: Benefit[]; initialNow: string }) {
  const [day, setDay] = useState(() => todayKST(initialNow));
  const now = useMemo(() => new Date(day + "T12:00:00+09:00"), [day]);
  const [filters, setFilters] = useState<DiscoveryFilters>({ ...defaultFilters });
  const [sharedIds, setSharedIds] = useState<string[] | null>(null);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [visibleLimit, setVisibleLimit] = useState(12);
  const [toast, setToast] = useState("");
  const [copyFallback, setCopyFallback] = useState<string | null>(null);
  const reducedMotion = useReducedMotion();
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fallbackDialog = useRef<HTMLDialogElement>(null);
  const fallbackInput = useRef<HTMLTextAreaElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const loadMoreButton = useRef<HTMLButtonElement>(null);
  const lastAddedCard = useRef<number | null>(null);
  const sharedListKey = sharedIds === null ? null : sharedIds.join(",");

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 3600);
  }, []);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const syncDay = () => {
      const current = new Date();
      const today = todayKST(current);
      setDay(today);
      clearTimeout(timer);
      timer = setTimeout(syncDay, Date.parse(today + "T00:00:00+09:00") + 86400000 - current.getTime() + 30);
    };
    const onVisible = () => { if (document.visibilityState === "visible") syncDay(); };
    syncDay();
    document.addEventListener("visibilitychange", onVisible);
    return () => { clearTimeout(timer); document.removeEventListener("visibilitychange", onVisible); if (toastTimer.current) clearTimeout(toastTimer.current); };
  }, []);

  useEffect(() => {
    const applyUrl = () => {
      const parsed = parseDiscoveryUrl(new URLSearchParams(window.location.search), offers);
      setFilters(parsed.filters);
      setSharedIds(parsed.sharedIds);
      setSelectedId(parsed.selectedId);
      setCompareOpen(Boolean(window.history.state?.afterBellCompare));
    };
    applyUrl();
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (Array.isArray(stored)) setSavedIds([...new Set(stored.filter((id): id is string => typeof id === "string" && offers.some(offer => offer.id === id)))]);
    } catch { /* Session bookmarks still work when storage is unavailable. */ }
    setReady(true);
    window.addEventListener("popstate", applyUrl);
    return () => window.removeEventListener("popstate", applyUrl);
  }, [offers]);

  useEffect(() => {
    if (ready) window.history.replaceState(window.history.state, "", writeDiscoveryUrl(window.location.href, filters, sharedIds, selectedId));
  }, [filters, sharedIds, selectedId, ready]);

  useEffect(() => { setVisibleLimit(12); }, [filters.query, filters.category, filters.region, filters.quick, filters.sort, filters.status, sharedListKey]);

  useEffect(() => {
    const element = fallbackDialog.current;
    if (copyFallback && element && !element.open) { element.showModal(); fallbackInput.current?.select(); }
    if (!copyFallback && element?.open) element.close();
  }, [copyFallback]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey && !target?.closest("input, textarea, select, [contenteditable=true]") && !selectedId && !copyFallback && !compareOpen) {
        event.preventDefault(); searchInput.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId, copyFallback, compareOpen]);

  const update = <K extends keyof DiscoveryFilters>(key: K, value: DiscoveryFilters[K]) => setFilters(previous => ({ ...previous, [key]: value }));
  const scrollToBenefits = () => document.getElementById("benefits")?.scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth" });
  const resetFilters = () => setFilters({ ...defaultFilters, ...(sharedIds !== null ? { status: "all" as const } : {}) });
  const showExplore = () => { setSharedIds(null); setFilters({ ...defaultFilters }); scrollToBenefits(); };
  const showSaved = () => { setSharedIds(null); setFilters({ ...defaultFilters, quick: "saved", status: "all" }); scrollToBenefits(); };

  const saveIds = (next: string[]) => {
    setSavedIds(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); return true; }
    catch { return false; }
  };
  const toggleSave = (id: string) => {
    const removed = savedIds.includes(id);
    const persisted = saveIds(removed ? savedIds.filter(item => item !== id) : [...savedIds, id]);
    notify(persisted ? removed ? "찜한 혜택에서 뺐어요" : "찜한 혜택에 담았어요" : "변경했어요. 이 브라우저에서는 현재 방문 중에만 찜이 유지돼요.");
  };
  const saveShared = () => {
    const next = [...new Set([...savedIds, ...(sharedIds || [])])];
    const added = next.length - savedIds.length;
    const persisted = saveIds(next);
    notify(persisted ? added ? added + "개 혜택을 내 찜에 담았어요" : "이미 모두 찜한 혜택이에요" : "모음에 담았어요. 이 브라우저에서는 현재 방문 중에만 찜이 유지돼요.");
  };
  const toggleCompare = (id: string) => {
    if (compareIds.includes(id)) { setCompareIds(compareIds.filter(item => item !== id)); return; }
    if (compareIds.length >= 3) { notify("한 번에 3개까지 비교해요. 담은 혜택 하나를 빼 주세요."); return; }
    setCompareIds([...compareIds, id]);
    notify("비교에 담았어요 · " + (compareIds.length + 1) + "/3");
  };

  const openOffer = (id: string) => {
    window.history.pushState({ ...window.history.state, afterBellOffer: true }, "", writeDiscoveryUrl(window.location.href, filters, sharedIds, id));
    setSelectedId(id);
  };
  const closeOffer = () => {
    if (selectedId && window.history.state?.afterBellOffer) window.history.back();
    else setSelectedId(null);
  };
  const openComparison = () => {
    window.history.pushState({ ...window.history.state, afterBellCompare: true }, "", window.location.href);
    setCompareOpen(true);
  };
  const closeComparison = () => {
    if (compareOpen && window.history.state?.afterBellCompare) window.history.back();
    else setCompareOpen(false);
  };

  const copyText = async (text: string, success = "링크를 복사했어요. 친구에게 보내 보세요.") => {
    try { await navigator.clipboard.writeText(text); notify(success); }
    catch { setCopyFallback(text); }
  };
  const shareUrl = async (url: string, title: string, text: string) => {
    if (navigator.share) {
      try { await navigator.share({ title, text, url }); return; }
      catch (error) { if ((error as { name?: string }).name === "AbortError") return; }
    }
    await copyText(url);
  };
  const shareOffer = (offer: Benefit) => {
    const url = new URL(window.location.href); url.search = ""; url.hash = ""; url.searchParams.set("offer", offer.id);
    return shareUrl(url.toString(), offer.brand + " | " + offer.priceLabel, offer.title + "\n" + offer.priceLabel + "\n" + statusLabels[getOfferStatus(offer, now)] + " · " + deadlineText(offer, now));
  };
  const shareCollection = (items: Benefit[]) => {
    if (!items.length) { notify("공유할 혜택을 먼저 골라 주세요"); return; }
    return shareUrl(createCollectionUrl(window.location.href, items.map(item => item.id), offers).toString(), "함께 보고 싶은 혜택 " + items.length + "개", "가격부터 동반 조건까지, After Bell에서 같이 골라 보자.");
  };

  const counts = useMemo(() => ({
    available: offers.filter(offer => isAvailable(offer, now)).length,
    ending: offers.filter(offer => getOfferStatus(offer, now) === "ending").length,
    uncertain: offers.filter(offer => getOfferStatus(offer, now) === "uncertain").length,
    expired: offers.filter(offer => getOfferStatus(offer, now) === "expired").length,
    official: offers.filter(offer => offer.sourceType === "official").length,
  }), [offers, now]);
  const regionOptions = useMemo(() => ["전체 지역", ...[...new Set(offers.flatMap(offer => offer.regions))].sort((a, b) => a.localeCompare(b, "ko"))], [offers]);
  const filteredOffers = useMemo(() => filterBenefits(offers, filters, now, savedIds, sharedIds), [offers, filters, now, savedIds, sharedIds]);
  const categoryPool = useMemo(() => filterBenefits(offers, { ...filters, category: "전체" }, now, savedIds, sharedIds), [offers, filters, now, savedIds, sharedIds]);
  const selectedOffer = offers.find(offer => offer.id === selectedId) || null;
  const comparedOffers = compareIds.map(id => offers.find(offer => offer.id === id)).filter((offer): offer is Benefit => Boolean(offer));
  const filteredCount = filteredOffers.length;
  const featuredOffers = useMemo(() => ["everland", "sehwa", "jejuair-student"].map(id => offers.find(offer => offer.id === id)).filter((offer): offer is Benefit => Boolean(offer && isAvailable(offer, now))), [offers, now]);
  const activeFilters: ActiveFilter[] = [
    ...(filters.query ? [{ id: "query", label: "검색", value: filters.query }] : []),
    ...(filters.category !== "전체" ? [{ id: "category", label: "분야", value: filters.category }] : []),
    ...(filters.region !== "전체 지역" ? [{ id: "region", label: "지역", value: filters.region }] : []),
    ...(filters.quick !== "all" ? [{ id: "quick", label: "보기", value: quickLabels[filters.quick] }] : []),
    ...(filters.status !== (sharedIds !== null ? "all" : "available") ? [{ id: "status", label: "상태", value: scopeLabels[filters.status] }] : []),
    ...(filters.sort !== "recommended" ? [{ id: "sort", label: "정렬", value: filters.sort === "price" ? "이용가 낮은 순" : filters.sort === "deadline" ? "마감 임박 순" : "이름 순" }] : []),
  ];
  const removeFilter = (id: string) => {
    if (id === "status") update("status", sharedIds !== null ? "all" : "available");
    else if (id in defaultFilters) setFilters(previous => ({ ...previous, [id]: defaultFilters[id as keyof DiscoveryFilters] }));
  };
  const shareCurrent = () => {
    if (filters.quick === "saved" || sharedIds !== null) return shareCollection(filteredOffers);
    const url = writeDiscoveryUrl(window.location.href, filters, null, null); url.hash = "";
    return shareUrl(url.toString(), "After Bell | 수험표의 다음 장", "수능은 끝났고, 우리 시간은 시작. 수험표 혜택 함께 챙기자!");
  };
  const copyCurrent = () => copyText(createCollectionUrl(window.location.href, filteredOffers.map(item => item.id), offers).toString(), filteredCount + "개 혜택의 공유 링크를 복사했어요");

  useEffect(() => {
    if (lastAddedCard.current === null) return;
    const firstNew = document.querySelectorAll<HTMLButtonElement>(".offers-grid .offer-open")[lastAddedCard.current];
    firstNew?.focus({ preventScroll: true });
    lastAddedCard.current = null;
  }, [visibleLimit]);

  return <div className={cls("dashboard", compareIds.length > 0 && "has-comparison")} id="top">
    <a className="skip-link" href="#benefits">혜택 목록으로 건너뛰기</a>
    <header className="site-header"><div className="header-content">
      <Brandmark />
      <div className="navigation-position"><NavigationDock label="주요 메뉴" items={[
        { id: "explore", label: "혜택 탐색", icon: <Ticket size={19} />, onClick: showExplore, active: filters.quick !== "saved" },
        { id: "saved", label: "찜한 혜택", icon: <Bookmark size={19} />, onClick: showSaved, active: filters.quick === "saved", badge: savedIds.length },
        { id: "share", label: "공유하기", icon: <Share2 size={19} />, onClick: shareCurrent },
      ]} /></div>
      <button className="header-share" onClick={shareCurrent} aria-label={filters.quick === "saved" || sharedIds !== null ? "현재 목록 공유" : "친구에게 공유"}><span>{filters.quick === "saved" || sharedIds !== null ? "목록 공유" : "친구에게 공유"}</span><ArrowUpRight size={17} /></button>
    </div></header>
    <main>
      <GraduationHero initialNow={initialNow} available={counts.available} onExplore={showExplore} onShare={shareCurrent} />
      <div className="editorial-divider"><span>긴 시험 뒤에, 더 긴 우리의 이야기.</span><span><ShieldCheck size={14} />{longDate(dataUpdatedAt)} 조사</span></div>
      <div className="page-shell">
        {featuredOffers.length > 0 && filters.quick !== "saved" && sharedIds === null && <section className="featured-section" aria-labelledby="featured-title">
          <div className="featured-heading"><h2 id="featured-title">같이 가면 더 좋은 곳.</h2><p>동반 혜택이 있는 곳부터 골랐어요.</p></div>
          <div className="featured-grid">{featuredOffers.map(offer => { const Icon = categoryIcons[offer.category]; return <button key={offer.id} className={"featured-card accent-" + accentNames[offer.category]} onClick={() => openOffer(offer.id)} aria-label={"추천 " + offer.brand + " " + offer.title + " 자세히 보기"}>
            <Spotlight className="featured-spotlight" size={260} />
            <span className="featured-symbol"><Icon size={30} strokeWidth={1.25} /></span>
            <span className="featured-copy"><span>{offer.category}</span><strong>{offer.brand}</strong><span>{offer.priceLabel}</span></span>
            <ArrowUpRight className="featured-arrow" size={20} />
          </button>; })}</div>
        </section>}
        <section className="benefits-section" id="benefits" aria-labelledby="benefits-title">
          <div className="section-heading">
            <div><h2 id="benefits-title">{filters.quick === "saved" ? "마음에 담은 다음 장." : sharedIds !== null ? "친구가 고른 다음 장." : "우리의 다음 약속."}</h2><p>{filters.quick === "saved" ? "이 브라우저에 모아 둔 혜택을 함께 나눠요." : sharedIds !== null ? "같은 목록을 보며, 같이 갈 곳을 골라요." : "수험표가 아직 열어 줄 곳들을 만나 보세요."}</p></div>
            <span className="availability"><i />지금 이용 가능 <strong>{counts.available}</strong></span>
          </div>
          {sharedIds !== null && <div className="shared-collection" role="region" aria-label="공유받은 혜택 모음">
            <span className="shared-collection-icon"><Link2 size={22} /></span><div><strong>공유받은 혜택 {sharedIds.length}개</strong><p>내 찜과 별도로 열리는 친구의 목록이에요.</p></div>
            <div className="shared-collection-actions"><button className="secondary-button" onClick={showExplore}>전체 둘러보기</button><button className="primary-button" onClick={saveShared} disabled={sharedIds.length === 0}><Bookmark size={16} />내 찜에 모두 담기</button></div>
          </div>}
          <div className="discovery-layout">
            <aside className="discovery-sidebar" aria-label="혜택 카테고리 탐색">
              <div className="sidebar-heading">어떤 하루를 보낼까?</div>
              <SegmentedControl label="혜택 카테고리" className="category-segments" value={filters.category} onChange={value => update("category", value as Category)} options={categories.map(value => { const Icon = categoryIcons[value]; return { value, label: value, icon: <Icon size={18} />, count: categoryPool.filter(offer => value === "전체" || offer.category === value).length }; })} />
              <div className="sidebar-note"><ShieldCheck size={21} /><strong>확인하고 담았어요.</strong><p>총 {offers.length}개 조사 자료에서<br />기간과 조건을 구분해 보여줘요.</p><span>{longDate(dataUpdatedAt)} 기준</span></div>
            </aside>
            <div className="discovery-main">
              {/* Search/sort/view composition adapted from 7Ovr Page Header 5 (21st.dev demo 26793, MIT-0). */}
              <div className="directory-toolbar">
                <div className="search-controls">
                  <div className="search-box"><Search size={20} /><input ref={searchInput} type="search" value={filters.query} onChange={event => update("query", event.target.value)} placeholder="브랜드, 혜택, 지역 검색" aria-label="혜택 검색" maxLength={200} autoComplete="off" />{filters.query ? <button onClick={() => update("query", "")} aria-label="검색어 지우기"><X size={17} /></button> : <kbd>/</kbd>}</div>
                  <button className={cls("mobile-filter-button", filtersOpen && "is-active")} aria-label={activeFilters.length > 0 ? `혜택 필터 ${activeFilters.length}개 적용 중` : "혜택 필터"} aria-expanded={filtersOpen} aria-controls="advanced-filters" onClick={() => setFiltersOpen(!filtersOpen)}><SlidersHorizontal size={18} /><span>필터</span>{activeFilters.length > 0 && <b>{activeFilters.length}</b>}</button>
                  <div className="view-switch" role="group" aria-label="목록 보기 방식"><button aria-label="카드로 보기" aria-pressed={view === "grid"} onClick={() => setView("grid")}><LayoutGrid size={17} /></button><button aria-label="리스트로 보기" aria-pressed={view === "list"} onClick={() => setView("list")}><List size={18} /></button></div>
                </div>
                <div className={cls("advanced-filters", filtersOpen && "is-open")} id="advanced-filters">
                  <label className="select-field"><span>지역</span><div className="select-wrapper"><MapPin size={15} /><select value={filters.region} aria-label="지역 선택" onChange={event => update("region", event.target.value)}>{regionOptions.map(item => <option key={item}>{item}</option>)}</select><ChevronDown size={13} /></div></label>
                  <label className="select-field"><span>혜택 상태</span><div className="select-wrapper"><select value={filters.status} aria-label="혜택 상태" onChange={event => update("status", event.target.value as StatusFilter)}><option value="available">이용 가능 {counts.available}</option><option value="all">모든 상태 {offers.length}</option><option value="uncertain">확인 필요 {counts.uncertain}</option><option value="expired">종료 {counts.expired}</option></select><ChevronDown size={13} /></div></label>
                  <label className="select-field"><span>정렬</span><div className="select-wrapper"><select value={filters.sort} aria-label="혜택 정렬" onChange={event => update("sort", event.target.value as SortOrder)}><option value="recommended">추천 순</option><option value="deadline">마감 임박 순</option><option value="price">이용가 낮은 순</option><option value="name">이름 순</option></select><ChevronDown size={13} /></div></label>
                </div>
                <div className="quick-filter-row"><SegmentedControl label="빠른 필터" className="quick-segments" value={filters.quick} onChange={value => { if (value === "saved") showSaved(); else setFilters(previous => ({ ...previous, quick: value as QuickFilter, ...(value === "ending" ? { status: "available" as const } : {}) })); }} options={[{ value: "all", label: "전체 보기" }, { value: "ending", label: "곧 마감", icon: <Clock3 size={15} /> }, { value: "friends", label: "친구와 함께", icon: <Users size={15} /> }, { value: "saved", label: "찜한 혜택", icon: <Bookmark size={15} /> }]} /><span className="compare-hint"><Columns3 size={15} />최대 3개 비교</span></div>
                <FilterToolbar filters={activeFilters} onRemove={removeFilter} onClearAll={resetFilters} focusFallbackRef={searchInput} />
              </div>
              <div className="results-header"><div><p className="results-count" role="status" aria-live="polite" aria-atomic="true"><strong>{filteredCount}</strong>개의 {filters.quick === "saved" ? "찜한 " : ""}혜택<span>{scopeLabels[filters.status]}</span></p><p className="results-guidance">{filters.sort === "price" ? "금액이 확인된 이용권부터, 할인율·쿠폰은 그다음에 보여요." : filters.quick === "saved" ? "링크로 공유하면 친구도 같은 목록을 볼 수 있어요." : filters.status === "available" ? "기간이 확인된 진행 중 혜택이에요." : "확인 필요·종료 여부를 함께 확인해 주세요."}</p></div>{filteredCount > 0 && <button className="copy-saved-button" onClick={copyCurrent} aria-label="이 목록 링크 복사"><Copy size={15} /><span>이 목록 링크 복사</span></button>}</div>
              {filteredCount > 0 ? <><div className={cls("offers-grid", view === "list" && "is-list")}>{filteredOffers.slice(0, visibleLimit).map(offer => <OfferCard key={offer.id} offer={offer} now={now} saved={savedIds.includes(offer.id)} compared={compareIds.includes(offer.id)} onSave={toggleSave} onCompare={toggleCompare} onOpen={openOffer} />)}</div>{filteredCount > visibleLimit && <div className="load-more-wrap"><button ref={loadMoreButton} className="load-more-button" onClick={() => { lastAddedCard.current = visibleLimit; setVisibleLimit(previous => previous + 12); }}>혜택 더 보기<span>{Math.min(12, filteredCount - visibleLimit)}개 더</span><Plus size={17} /></button><p>{Math.min(visibleLimit, filteredCount)} / {filteredCount}개 확인했어요</p></div>}</> : <div className="empty-state"><span>{filters.quick === "saved" ? <Bookmark size={29} /> : <Search size={29} />}</span><h3>{sharedIds !== null && sharedIds.length === 0 ? "이 링크의 혜택을 찾지 못했어요" : filters.quick === "saved" && savedIds.length === 0 ? "마음에 드는 혜택을 담아 봐요" : "이 조건에 맞는 혜택이 없어요"}</h3><p>{sharedIds !== null && sharedIds.length === 0 ? "친구에게 새 링크를 부탁하거나 전체 혜택을 둘러보세요." : filters.quick === "saved" && savedIds.length === 0 ? "카드의 책갈피를 누르면 여기에 모여요." : "필터를 하나씩 지우거나 검색어를 바꿔 보세요."}</p><InteractiveButton onClick={sharedIds?.length === 0 || (filters.quick === "saved" && savedIds.length === 0) ? showExplore : resetFilters}>{sharedIds?.length === 0 || (filters.quick === "saved" && savedIds.length === 0) ? "전체 혜택 둘러보기" : "필터 초기화"}</InteractiveButton></div>}
            </div>
          </div>
        </section>
        <section className="prep-section" aria-labelledby="prep-title"><div className="prep-heading"><span><Ticket size={21} /></span><h2 id="prep-title">떠나기 전,<br />가볍게 체크.</h2></div><div className="prep-item"><Check size={16} /><div><h3>수험표와 신분증</h3><p>원본이 필요한지, 학생증도 가능한지 상세 조건에서 확인해요.</p></div></div><div className="prep-item"><Check size={16} /><div><h3>함께 가는 친구까지</h3><p>동반 인원과 결제 방식을 비교해 보면 약속 잡기가 쉬워져요.</p></div></div><div className="prep-item"><Check size={16} /><div><h3>마지막은 공식 안내</h3><p>예약 기한과 이용 기한, 참여 매장과 잔여석을 확인해요.</p></div></div></section>
        <section className="closing-note"><span className="closing-symbol" aria-hidden="true"><Bell size={30} strokeWidth={1} /></span><h2>좋은 장면은<br />지금부터니까.</h2><p>함께 보낼 하루를, 함께 골라요.</p><InteractiveButton onClick={shareCurrent}>친구에게 After Bell 보내기</InteractiveButton></section>
      </div>
    </main>
    <footer className="site-footer"><div><Brandmark compact /><p>2027학년도 수험생을 위한 작은 안내서.</p></div><div className="footer-right"><a href="https://github.com/hslcrb/afterbell-2027" target="_blank" rel="noopener noreferrer">프로젝트와 조사 기록<ArrowUpRight size={14} /></a><span>총 {offers.length}개 조사 · 공식 출처 {counts.official}개</span><p>{longDate(dataUpdatedAt)} 확인 자료예요. 기간 상태는 한국 날짜에 따라 바뀌어요.</p></div></footer>
    <CompareTray offers={comparedOffers} onRemove={id => setCompareIds(compareIds.filter(value => value !== id))} onClear={() => setCompareIds([])} onOpen={openComparison} />
    <CompareDialog open={compareOpen} offers={comparedOffers} now={now} onClose={closeComparison} onRemove={id => setCompareIds(compareIds.filter(value => value !== id))} onShare={shareCollection} />
    <OfferDialog offer={selectedOffer} now={now} saved={Boolean(selectedOffer && savedIds.includes(selectedOffer.id))} compared={Boolean(selectedOffer && compareIds.includes(selectedOffer.id))} onClose={closeOffer} onSave={toggleSave} onCompare={toggleCompare} onShare={shareOffer} />
    <AnimatePresence>{toast && <motion.div className={cls("toast", compareIds.length > 0 && "above-comparison")} role="status" initial={reducedMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }}><Check size={16} />{toast}</motion.div>}</AnimatePresence>
    <dialog ref={fallbackDialog} className="copy-fallback" aria-labelledby="copy-title" onCancel={() => setCopyFallback(null)} onClose={() => setCopyFallback(null)}><div><button className="icon-button" aria-label="복사 안내 닫기" onClick={() => setCopyFallback(null)}><X size={22} /></button><h2 id="copy-title">이 링크를 복사해 주세요</h2><p>아래 내용을 복사하면 친구도 같은 목록을 볼 수 있어요.</p><textarea ref={fallbackInput} readOnly value={copyFallback || ""} aria-label="공유할 내용" /><button className="primary-button" onClick={() => setCopyFallback(null)}>닫기</button></div></dialog>
  </div>;
}
