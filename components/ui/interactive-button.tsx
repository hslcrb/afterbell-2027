"use client";

// Adapted from Interactive Hover Button by Dillion Verma / Magic UI (MIT).
// https://21st.dev/@dillionverma/components/interactive-hover-button — demo 969.
// The original label swap and expanding dot are retained; styles use native CSS.
import { forwardRef, type ButtonHTMLAttributes } from "react";
import { ArrowRight } from "lucide-react";

export const InteractiveButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>(
  function InteractiveButton({ children, className = "", type = "button", ...props }, ref) {
    return <button ref={ref} type={type} className={`interactive-button ${className}`} {...props}>
      <span className="interactive-button-label">{children}</span>
      <span className="interactive-button-reveal" aria-hidden="true"><span>{children}</span><ArrowRight size={18} /></span>
      <span className="interactive-button-dot" aria-hidden="true" />
    </button>;
  }
);
