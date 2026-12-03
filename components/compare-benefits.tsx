"use client";

import { forwardRef, useEffect, useRef, type CSSProperties, type HTMLAttributes, type ThHTMLAttributes, type TdHTMLAttributes } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Columns3, ExternalLink, Share2, X } from "lucide-react";
import { type Benefit, type OfferStatus, getOfferStatus } from "@/lib/benefits";
import "./compare-benefits.css";

/**
 * Table primitives adapted from Origin UI Table (21st.dev demo 95).
 * https://21st.dev/@originui/components/table
 * Copyright (c) 2025 Origin UI. MIT; see THIRD_PARTY_NOTICES.md.
 * Plain CSS replaces utility classes; the named scroll region remains outside.
 */
const Table = forwardRef<HTMLTableElement, HTMLAttributes<HTMLTableElement>>(({ className, ...props }, ref) => <table ref={ref} className={["comparison-table", className].filter(Boolean).join(" ")} {...props} />);
Table.displayName = "Table";
const TableHeader = forwardRef<HTMLTableSectionElement, HTMLAttributes<HTMLTableSectionElement>>((props, ref) => <thead ref={ref} {...props} />);
TableHeader.displayName = "TableHeader";
const TableBody = forwardRef<HTMLTableSectionElement, HTMLAttributes<HTMLTableSectionElement>>((props, ref) => <tbody ref={ref} {...props} />);
TableBody.displayName = "TableBody";
const TableRow = forwardRef<HTMLTableRowElement, HTMLAttributes<HTMLTableRowElement>>((props, ref) => <tr ref={ref} {...props} />);
TableRow.displayName = "TableRow";
const TableHead = forwardRef<HTMLTableCellElement, ThHTMLAttributes<HTMLTableCellElement>>((props, ref) => <th ref={ref} {...props} />);
TableHead.displayName = "TableHead";
const TableCell = forwardRef<HTMLTableCellElement, TdHTMLAttributes<HTMLTableCellElement>>((props, ref) => <td ref={ref} {...props} />);
TableCell.displayName = "TableCell";


const statusNames: Record<OfferStatus, string> = {
  active: "진행 중",
  ending: "곧 마감",
  upcoming: "시작 전",
  expired: "종료",
  uncertain: "확인 필요",
};

function formatDate(value: string | null | undefined) {
  return value ? value.replaceAll("-", ".") : "기간 확인 필요";
}

export function CompareTray({
  offers,
  onRemove,
  onClear,
  onOpen,
}: {
  offers: Benefit[];
  onRemove: (id: string) => void;
  onClear: () => void;
  onOpen: () => void;
}) {
  const reducedMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {offers.length > 0 && (
        <motion.aside
          key="compare-tray"
          className="compare-dock"
          aria-label="비교할 혜택"
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reducedMotion ? 0 : 12 }}
          transition={{ duration: reducedMotion ? 0 : 0.2, ease: "easeOut" }}
        >
          <div className="compare-dock-main">
            <div className="compare-dock-heading">
              <Columns3 size={19} aria-hidden="true" />
              <strong>비교할 혜택</strong>
              <span className="compare-dock-count" aria-label={`${offers.length}개 선택, 최대 3개`}>{offers.length} / 3</span>
            </div>
            <div className="compare-dock-actions">
              <button type="button" className="compare-dock-clear" onClick={onClear}>비우기</button>
              <button type="button" className="compare-dock-open" onClick={onOpen} disabled={offers.length < 2}>
                혜택 비교<ArrowRight size={17} aria-hidden="true" />
              </button>
            </div>
          </div>
          <div className="compare-dock-items" aria-label="비교에 담은 혜택">
            {offers.map(offer => (
              <button
                type="button"
                key={offer.id}
                className="compare-dock-chip"
                onClick={() => onRemove(offer.id)}
                aria-label={`${offer.brand} ${offer.title} 비교에서 빼기`}
                title={`${offer.brand} · ${offer.title}`}
              >
                <span>{offer.brand}</span><X size={15} aria-hidden="true" />
              </button>
            ))}
          </div>
          {offers.length === 1 && <p className="compare-dock-helper">하나 더 담으면 비교할 수 있어요.</p>}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

export function CompareDialog({
  open,
  offers,
  now,
  onClose,
  onRemove,
  onShare,
}: {
  open: boolean;
  offers: Benefit[];
  now: Date;
  onClose: () => void;
  onRemove: (id: string) => void;
  onShare: (offers: Benefit[]) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const removeButtons = useRef(new Map<string, HTMLButtonElement>());
  const pendingFocus = useRef<string | null>(null);
  const hasOffers = offers.length > 0;

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && hasOffers && !element.open) {
      element.showModal();
      closeButton.current?.focus({ preventScroll: true });
    } else if ((!open || !hasOffers) && element.open) {
      element.close();
    }
    if (open && !hasOffers) onClose();
  }, [open, hasOffers, onClose]);

  useEffect(() => {
    if (!open || !hasOffers) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [open, hasOffers]);

  useEffect(() => {
    if (!pendingFocus.current || !open) return;
    const target = removeButtons.current.get(pendingFocus.current) || closeButton.current;
    target?.focus({ preventScroll: true });
    pendingFocus.current = null;
  }, [offers, open]);

  const removeOffer = (id: string) => {
    const index = offers.findIndex(offer => offer.id === id);
    pendingFocus.current = (offers[index + 1] || offers[index - 1])?.id || "close";
    onRemove(id);
  };

  return (
    <dialog
      ref={dialog}
      className="comparison-dialog"
      aria-labelledby="comparison-title"
      aria-describedby="comparison-description"
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClose={() => { if (open) onClose(); }}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="comparison-dialog-content">
        <header className="comparison-header">
          <div>
            <span className="comparison-title-icon"><Columns3 size={18} aria-hidden="true" />함께 고르기</span>
            <h2 id="comparison-title">혜택 비교</h2>
            <p id="comparison-description">{offers.length > 1 ? "가격부터 준비물까지, 같이 갈 곳을 골라봐요." : "혜택이 하나 남았어요. 다른 혜택을 더 담아 비교해 보세요."}</p>
          </div>
          <button ref={closeButton} type="button" className="comparison-close" onClick={onClose} aria-label="비교 닫기"><X size={22} aria-hidden="true" /></button>
        </header>
        <p id="comparison-scroll-hint" className="comparison-scroll-hint">표를 좌우로 밀어 나머지 혜택도 확인해요.<ArrowRight size={15} aria-hidden="true" /></p>
        <div className="comparison-table-region" role="region" aria-label="선택한 혜택 비교표" aria-describedby="comparison-scroll-hint" tabIndex={0}>
          <Table style={{ "--comparison-columns": Math.max(1, offers.length) } as CSSProperties}>
            <caption className="comparison-sr-only">선택한 혜택의 내용, 동반 조건, 마감일, 지역, 준비물과 상태 비교</caption>
            <TableHeader>
              <TableRow>
                <TableHead scope="col" className="comparison-corner">비교 항목</TableHead>
                {offers.map(offer => (
                  <TableHead scope="col" key={offer.id}>
                    <div className="comparison-offer-heading">
                      <div><span className="comparison-brand">{offer.brand}</span><strong>{offer.title}</strong></div>
                      <button
                        ref={element => { if (element) removeButtons.current.set(offer.id, element); else removeButtons.current.delete(offer.id); }}
                        type="button"
                        className="comparison-remove"
                        onClick={() => removeOffer(offer.id)}
                        aria-label={`${offer.brand} ${offer.title} 비교에서 빼기`}
                      ><X size={17} aria-hidden="true" /></button>
                    </div>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableHead scope="row">혜택</TableHead>
                {offers.map(offer => <TableCell key={offer.id}><strong className="comparison-benefit">{offer.priceLabel}</strong>{offer.summary !== offer.priceLabel && <p className="comparison-secondary">{offer.summary}</p>}</TableCell>)}
              </TableRow>
              <TableRow><TableHead scope="row">동반 조건</TableHead>{offers.map(offer => <TableCell key={offer.id}>{offer.companion}</TableCell>)}</TableRow>
              <TableRow>
                <TableHead scope="row">마감일</TableHead>
                {offers.map(offer => <TableCell key={offer.id}><span>{offer.bookingUntil ? `예약 ${formatDate(offer.bookingUntil)}` : formatDate(offer.endDate)}</span>{offer.travelUntil && <p className="comparison-secondary">이용 {formatDate(offer.travelUntil)}까지</p>}</TableCell>)}
              </TableRow>
              <TableRow><TableHead scope="row">지역</TableHead>{offers.map(offer => <TableCell key={offer.id}>{offer.location || offer.regions.join(", ")}</TableCell>)}</TableRow>
              <TableRow><TableHead scope="row">준비물</TableHead>{offers.map(offer => <TableCell key={offer.id}>{offer.documents.length ? <ul className="comparison-documents">{offer.documents.map((document, index) => <li key={index}>{document}</li>)}</ul> : "공식 안내에서 확인"}</TableCell>)}</TableRow>
              <TableRow>
                <TableHead scope="row">상태</TableHead>
                {offers.map(offer => { const status = getOfferStatus(offer, now); return <TableCell key={offer.id}><span className={`comparison-status comparison-status-${status}`}><i aria-hidden="true" />{statusNames[status]}</span>{status === "uncertain" && <p className="comparison-secondary">날짜나 조건을 출처에서 확인해 주세요.</p>}{status === "expired" && <p className="comparison-secondary">종료된 행사예요.</p>}</TableCell>; })}
              </TableRow>
              <TableRow>
                <TableHead scope="row">출처</TableHead>
                {offers.map(offer => <TableCell key={offer.id}><a className="comparison-source" href={offer.sourceUrl} target="_blank" rel="noopener noreferrer" aria-label={`${offer.brand} ${offer.sourceType === "official" ? "공식 안내" : "출처"} 새 창 열기`}>{offer.sourceType === "official" ? "공식 안내" : offer.sourceType === "news" ? "관련 보도" : "참고 자료"}<ExternalLink size={15} aria-hidden="true" /></a><p className="comparison-verified">{formatDate(offer.verifiedAt.slice(0, 10))} 확인</p></TableCell>)}
              </TableRow>
            </TableBody>
          </Table>
        </div>
        <footer className="comparison-footer">
          <p>세부 이용 조건은 각 혜택의 상세 안내에서 확인해요.</p>
          <button type="button" onClick={() => onShare(offers)} disabled={!hasOffers}><Share2 size={18} aria-hidden="true" />비교 목록 공유</button>
        </footer>
      </div>
    </dialog>
  );
}
