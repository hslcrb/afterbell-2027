"use client";

/**
 * Adapted from Filter Toolbar by Elia Kuratli (@kuratlielia).
 * https://21st.dev/@kuratlielia/components/filter-toolbar
 * Copyright (c) 2026 Elia Kuratli. MIT; see THIRD_PARTY_NOTICES.md.
 * Keeps removable filter chips and focus recovery, with After Bell's own CSS.
 */
import { useLayoutEffect, useRef, type RefObject } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";

export interface ActiveFilter {
  id: string;
  label: string;
  value?: string;
}

interface FilterToolbarProps {
  filters: ActiveFilter[];
  onRemove: (id: string) => void;
  onClearAll: () => void;
  focusFallbackRef?: RefObject<HTMLInputElement | null>;
}

export function FilterToolbar({ filters, onRemove, onClearAll, focusFallbackRef }: FilterToolbarProps) {
  const reducedMotion = useReducedMotion();
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const pendingFocus = useRef<{ id: string | null; index: number } | null>(null);
  const signature = filters.map(filter => filter.id).join("\u0000");

  useLayoutEffect(() => {
    const pending = pendingFocus.current;
    if (!pending || (pending.id !== null && filters.some(filter => filter.id === pending.id))) return;
    pendingFocus.current = null;
    const next = filters[Math.min(pending.index, filters.length - 1)];
    const target = next ? buttons.current.get(next.id) : focusFallbackRef?.current;
    target?.focus({ preventScroll: true });
  }, [signature, filters, focusFallbackRef]);

  if (filters.length === 0) return null;

  return (
    <div className="active-filter-toolbar" role="group" aria-label="적용 중인 필터">
      <AnimatePresence initial={false}>
        {filters.map((filter, index) => (
          <motion.button
            key={filter.id}
            ref={(node) => {
              if (node) buttons.current.set(filter.id, node);
              else buttons.current.delete(filter.id);
            }}
            type="button"
            className="filter-chip"
            aria-label={`${filter.label} ${filter.value || ""} 필터 해제`}
            layout={reducedMotion ? false : "position"}
            initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: reducedMotion ? 1 : 0.96, pointerEvents: "none" }}
            transition={{ duration: reducedMotion ? 0 : 0.16 }}
            onClick={(event) => {
              if (document.activeElement === event.currentTarget) pendingFocus.current = { id: filter.id, index };
              onRemove(filter.id);
            }}
          >
            <span>{filter.label}</span>
            {filter.value && <strong>{filter.value}</strong>}
            <X size={14} aria-hidden="true" />
          </motion.button>
        ))}
      </AnimatePresence>
      <button
        type="button"
        className="filter-clear"
        onClick={() => {
          pendingFocus.current = { id: null, index: 0 };
          onClearAll();
        }}
      >
        모두 초기화
      </button>
    </div>
  );
}
