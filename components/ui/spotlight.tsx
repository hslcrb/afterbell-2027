"use client";

// Adapted from Spotlight by ibelick / Motion Primitives (MIT, copyright 2024 ibelick).
// https://21st.dev/@ibelick/components/spotlight — retrieved demo 1500.
// Motion imports, named listener cleanup, pointer filtering and reduced motion are adapted.
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useSpring, useTransform } from "motion/react";

export function Spotlight({ className = "", size = 320 }: { className?: string; size?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const reducedMotion = useReducedMotion();
  const mouseX = useSpring(0, { stiffness: 210, damping: 32 });
  const mouseY = useSpring(0, { stiffness: 210, damping: 32 });
  const left = useTransform(mouseX, x => x - size / 2);
  const top = useTransform(mouseY, y => y - size / 2);

  useEffect(() => {
    const parent = ref.current?.parentElement;
    if (!parent || reducedMotion) return;
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const bounds = parent.getBoundingClientRect();
      mouseX.set(event.clientX - bounds.left);
      mouseY.set(event.clientY - bounds.top);
      setHovered(true);
    };
    const leave = () => setHovered(false);
    parent.addEventListener("pointermove", move);
    parent.addEventListener("pointerleave", leave);
    return () => {
      parent.removeEventListener("pointermove", move);
      parent.removeEventListener("pointerleave", leave);
    };
  }, [mouseX, mouseY, reducedMotion]);

  return <motion.div ref={ref} aria-hidden="true" className={`surface-spotlight ${className}`}
    style={{ width: size, height: size, left, top }}
    animate={{ opacity: hovered && !reducedMotion ? 1 : 0 }}
    transition={{ duration: reducedMotion ? 0 : .22 }} />;
}
