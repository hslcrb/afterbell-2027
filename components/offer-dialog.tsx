"use client";

/**
 * Native edge-sheet composition adapted from Dialog by ebnsina / Sina UI.
 * https://21st.dev/@ebnsina/components/dialog (demo 43876)
 * Copyright (c) 2026 ebnsina. MIT; see THIRD_PARTY_NOTICES.md.
 * Keeps the project's history callbacks and benefit data; no new UI runtime.
 */
import { useEffect, useRef } from "react";
import {
  ArrowUpRight, Bookmark, CalendarDays, Check, CircleHelp, Clock3,
  Columns3, ExternalLink, GraduationCap, MapPin, Plane, Share2,
  ShieldCheck, Ticket, Users, X,
} from "lucide-react";
import { type Benefit, type OfferStatus, getOfferStatus } from "@/lib/benefits";
import "./offer-dialog.css";

const statusLabels: Record<OfferStatus, string> = {
  active: "진행 중", ending: "곧 마감", upcoming: "시작 전", expired: "종료", uncertain: "확인 필요",
};
const date = (value: string | null | undefined) => value ? value.replaceAll("-", ".") : "공식 안내 확인";

export interface OfferDialogProps {
  offer: Benefit | null;
  now: Date;
  saved: boolean;
  compared: boolean;
  onClose: () => void;
  onSave: (id: string) => void;
  onCompare: (id: string) => void;
  onShare: (offer: Benefit) => void;
}

export function OfferDialog({ offer, now, saved, compared, onClose, onSave, onCompare, onShare }: OfferDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const scrollArea = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const pressedBackdrop = useRef(false);
  const offerId = offer?.id;

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (offerId) {
      if (!element.open) element.showModal();
      if (scrollArea.current) scrollArea.current.scrollTop = 0;
      title.current?.focus({ preventScroll: true });
    } else if (element.open) element.close();
  }, [offerId]);

  useEffect(() => {
    if (!offerId) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [offerId]);

  const status = offer ? getOfferStatus(offer, now) : "active";

  return <dialog
    ref={dialog}
    className="benefit-sheet"
    tabIndex={-1}
    aria-labelledby="benefit-sheet-title"
    onCancel={event => { event.preventDefault(); onClose(); }}
    onClose={() => { if (offer) onClose(); }}
    onPointerDown={event => { pressedBackdrop.current = event.target === dialog.current; }}
    onClick={event => {
      if (pressedBackdrop.current && event.target === dialog.current) onClose();
      pressedBackdrop.current = false;
    }}
  >
    {offer && <div className="benefit-sheet-layout">
      <div className="benefit-sheet-grabber" aria-hidden="true" />
      <header className="benefit-sheet-toolbar">
        <span className="benefit-sheet-category"><Ticket size={16} />{offer.category}</span>
        <div className="benefit-sheet-tools">
          <button type="button" className={saved ? "is-saved" : ""} aria-label={saved ? "찜 해제" : "이 혜택 찜하기"} aria-pressed={saved} onClick={() => onSave(offer.id)}><Bookmark size={20} fill={saved ? "currentColor" : "none"} /></button>
          <button type="button" aria-label="이 혜택 공유하기" onClick={() => onShare(offer)}><Share2 size={19} /></button>
          <button type="button" className="benefit-sheet-close" aria-label="상세 닫기" onClick={onClose}><X size={22} /></button>
        </div>
      </header>
      <div ref={scrollArea} className="benefit-sheet-scroll">
        <div className="benefit-sheet-intro">
          <p className="benefit-sheet-brand">{offer.brand}</p>
          <h2 ref={title} id="benefit-sheet-title" tabIndex={-1}>{offer.title}</h2>
          <div className="benefit-sheet-price-block">
            <p className={`benefit-sheet-price${offer.priceLabel.length > 15 ? " is-long" : ""}`}>{offer.priceLabel}</p>
            <p className="benefit-sheet-summary">{offer.summary}</p>
          </div>
          <div className="benefit-sheet-period">
            <span className={`benefit-sheet-status benefit-sheet-status-${status}`}><i aria-hidden="true" />{statusLabels[status]}</span>
            <span><CalendarDays size={15} />{offer.startDate ? date(offer.startDate) + " ~ " : ""}{date(offer.endDate)}</span>
          </div>
        </div>

        {status === "expired" && <div className="benefit-sheet-context"><Clock3 size={20} /><p>종료된 혜택이에요. 다음 행사의 참고용으로 확인해 주세요.</p></div>}
        {status === "uncertain" && <div className="benefit-sheet-context"><CircleHelp size={20} /><p>날짜나 조건을 다시 확인해야 해요. 이용 전 아래 출처에서 확인해 주세요.</p></div>}

        <dl className="benefit-sheet-facts">
          <div><dt><GraduationCap size={17} />대상</dt><dd>{offer.eligibility}</dd></div>
          <div><dt><Users size={17} />함께 가면</dt><dd>{offer.companion}</dd></div>
          <div><dt><MapPin size={17} />장소</dt><dd>{offer.location || offer.regions.join(", ")}</dd></div>
          <div><dt><Ticket size={17} />준비물</dt><dd>{offer.documents.length ? offer.documents.join(" / ") : "공식 안내에서 확인"}</dd></div>
          {offer.bookingUntil && <div><dt><CalendarDays size={17} />예약 기한</dt><dd>{date(offer.bookingUntil)}</dd></div>}
          {offer.travelUntil && <div><dt><Plane size={17} />이용 기한</dt><dd>{date(offer.travelUntil)}</dd></div>}
        </dl>

        <section className="benefit-sheet-section"><h3>이렇게 이용해요</h3><p>{offer.howTo}</p></section>
        {offer.conditions.length > 0 && <section className="benefit-sheet-section"><h3>놓치면 아쉬운 조건</h3><ul>{offer.conditions.map((condition, index) => <li key={index}>{condition}</li>)}</ul></section>}
        {offer.notes && <p className="benefit-sheet-note">{offer.notes}</p>}

        <div className="benefit-sheet-evidence">
          <ShieldCheck size={21} />
          <div><strong>{offer.verification === "needs-check" ? "세부 조건 확인이 필요해요" : offer.sourceType === "official" ? "공식 출처에서 확인했어요" : offer.sourceType === "news" ? "언론 보도에서 확인했어요" : "참고 자료가 있는 항목이에요"}</strong><p>{offer.sourceName}</p><span>{date(offer.verifiedAt)} 확인</span></div>
        </div>
        {!!offer.extraSources?.length && <div className="benefit-sheet-sources">{offer.extraSources.map(source => <a href={source.url} key={source.url} target="_blank" rel="noopener noreferrer">{source.label}<ExternalLink size={14} /></a>)}</div>}
      </div>
      <footer className="benefit-sheet-actions">
        <button type="button" className={compared ? "is-compared" : ""} aria-pressed={compared} onClick={() => onCompare(offer.id)}>{compared ? <Check size={18} /> : <Columns3 size={18} />}{compared ? "비교에 담았어요" : "비교에 담기"}</button>
        <a href={offer.sourceUrl} target="_blank" rel="noopener noreferrer">{offer.sourceType === "official" ? "공식 안내 보기" : "출처에서 확인"}<ArrowUpRight size={20} /></a>
      </footer>
    </div>}
  </dialog>;
}
