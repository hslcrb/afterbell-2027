"use client";

// Adapted from Dock by ibelick / Motion Primitives (MIT, copyright 2024 ibelick).
// https://21st.dev/@ibelick/components/dock — retrieved demo 990.
// Pointer-distance magnification, springs and labels are retained. Native buttons
// replace role=button divs; the shelf stays 56px high with a touch-friendly caption.
import { useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, type MotionValue, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";

export type NavigationDockItem = {
  id: string;
  label: string;
  icon: ReactNode;
  onClick: () => void;
  active?: boolean;
  badge?: number;
};

function DockItem({ item, mouseX }: { item: NavigationDockItem; mouseX: MotionValue<number> }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [hovered, setHovered] = useState(false);
  const reducedMotion = useReducedMotion();
  const distance = useTransform(mouseX, value => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return value - bounds.x - bounds.width / 2;
  });
  const widthTransform = useTransform(distance, [-120, 0, 120], [44, 62, 44]);
  const width = useSpring(widthTransform, { mass: .1, stiffness: 170, damping: 18 });
  const iconWidth = useTransform(width, value => value / 2);

  return <motion.button ref={ref} type="button" className={`navigation-dock-item ${item.active ? "is-active" : ""}`}
    style={{ width: reducedMotion ? 44 : width }}
    aria-label={item.label + (item.badge !== undefined ? ` ${item.badge}` : "")}
    aria-pressed={item.active} onClick={item.onClick}
    onPointerEnter={event => { if (event.pointerType === "mouse") setHovered(true); }}
    onPointerLeave={() => setHovered(false)} onFocus={() => setHovered(true)} onBlur={() => setHovered(false)}>
    <motion.span className="navigation-dock-icon" style={{ width: reducedMotion ? 22 : iconWidth }} aria-hidden="true">{item.icon}</motion.span>
    {item.badge !== undefined && item.badge > 0 && <span className="navigation-dock-badge" aria-hidden="true">{item.badge > 99 ? "99+" : item.badge}</span>}
    <span className="navigation-dock-caption" aria-hidden="true">{item.label}</span>
    <AnimatePresence>
      {hovered && <motion.span className="navigation-dock-tooltip" aria-hidden="true"
        initial={{ opacity: 0, y: reducedMotion ? 0 : 4 }} animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: reducedMotion ? 0 : 4 }} transition={{ duration: reducedMotion ? 0 : .15 }}>{item.label}</motion.span>}
    </AnimatePresence>
  </motion.button>;
}

export function NavigationDock({ items, label = "주요 메뉴", className = "" }: {
  items: NavigationDockItem[]; label?: string; className?: string;
}) {
  const mouseX = useMotionValue(Infinity);
  const reducedMotion = useReducedMotion();
  return <motion.nav className={`navigation-dock ${className}`} aria-label={label}
    onPointerMove={event => { if (event.pointerType === "mouse" && !reducedMotion) mouseX.set(event.clientX); }}
    onPointerLeave={() => mouseX.set(Infinity)}>
    {items.map(item => <DockItem key={item.id} item={item} mouseX={mouseX} />)}
  </motion.nav>;
}
