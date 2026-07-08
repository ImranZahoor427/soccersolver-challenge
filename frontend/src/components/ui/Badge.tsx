import type { ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;
  color?: string;
  className?: string;
}

/** Small pill label. Pass a hex `color` to tint it by metric category. */
export function Badge({ children, color, className = "" }: BadgeProps) {
  const style = color
    ? { backgroundColor: `${color}22`, color, borderColor: `${color}55` }
    : undefined;
  return (
    <span
      style={style}
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium
        ${color ? "" : "border-white/10 bg-white/5 text-slate-300"} ${className}`}
    >
      {children}
    </span>
  );
}
