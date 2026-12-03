"use client";

/**
 * Adapted from Segmented Tabs by Micka Touillaud (@micka_design).
 * https://21st.dev/@micka_design/components/tabs-base
 * Copyright (c) 2026 Micka Touillaud. MIT; see THIRD_PARTY_NOTICES.md.
 * The After Bell version uses native filter buttons, plain CSS and motion/react.
 */
import { useId, useRef, type KeyboardEvent, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

export interface SegmentOption {
  value: string;
  label: string;
  icon?: ReactNode;
  count?: number;
}

interface SegmentedControlProps {
  value: string;
  options: SegmentOption[];
  onChange: (value: string) => void;
  label: string;
  className?: string;
}

export function SegmentedControl({ value, options, onChange, label, className }: SegmentedControlProps) {
  const id = useId();
  const reducedMotion = useReducedMotion();
  const container = useRef<HTMLDivElement>(null);
  const buttons = useRef(new Map<string, HTMLButtonElement>());

  function reveal(button: HTMLButtonElement) {
    const rail = container.current;
    if (!rail || rail.scrollWidth <= rail.clientWidth) return;
    const railBounds = rail.getBoundingClientRect();
    const buttonBounds = button.getBoundingClientRect();
    const leftEdge = railBounds.left + rail.clientLeft;
    const rightEdge = leftEdge + rail.clientWidth;
    const delta = buttonBounds.left < leftEdge
      ? buttonBounds.left - leftEdge
      : buttonBounds.right > rightEdge
        ? buttonBounds.right - rightEdge
        : 0;
    if (delta === 0) return;
    // Scroll this rail only. Element.scrollIntoView could also move the page.
    rail.scrollTo({
      left: Math.max(0, Math.min(rail.scrollLeft + delta, rail.scrollWidth - rail.clientWidth)),
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }

  function select(option: SegmentOption, button: HTMLButtonElement, focus = false) {
    if (focus) button.focus({ preventScroll: true });
    onChange(option.value);
    reveal(button);
  }

  function handleKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index;
    if ((event.key === "ArrowRight" || event.key === "ArrowDown")) next = (index + 1) % options.length;
    else if ((event.key === "ArrowLeft" || event.key === "ArrowUp")) next = (index - 1 + options.length) % options.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = options.length - 1;
    else return;
    event.preventDefault();
    const option = options[next];
    const button = option && buttons.current.get(option.value);
    if (option && button) select(option, button, true);
  }

  return (
    <div ref={container} role="group" aria-label={label} className={["segmented-control", className].filter(Boolean).join(" ")}>
      {options.map((option, index) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            ref={(node) => {
              if (node) buttons.current.set(option.value, node);
              else buttons.current.delete(option.value);
            }}
            type="button"
            aria-pressed={active}
            className={`segment-button${active ? " is-active" : ""}`}
            onClick={(event) => select(option, event.currentTarget)}
            onKeyDown={(event) => handleKey(event, index)}
          >
            {active && (
              <motion.span
                aria-hidden="true"
                className="segment-indicator"
                layoutId={reducedMotion ? undefined : `${id}-selected`}
                initial={false}
                transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 480, damping: 38, mass: 0.6 }}
              />
            )}
            <span className="segment-content">
              {option.icon && <span className="segment-icon" aria-hidden="true">{option.icon}</span>}
              <span>{option.label}</span>
              {option.count !== undefined && <span className="segment-count">{option.count}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
