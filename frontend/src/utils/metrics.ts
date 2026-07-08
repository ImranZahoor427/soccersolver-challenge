/** Stable colour per metric category, shared by charts, bars and legends. */
export const CATEGORY_COLORS: Record<string, string> = {
  Attacking: "#ef4444",
  Creativity: "#f59e0b",
  Passing: "#3b82f6",
  Defending: "#22c55e",
  Duels: "#a855f7",
  Possession: "#06b6d4",
};

export const FALLBACK_COLOR = "#64748b";

export function categoryColor(category: string): string {
  return CATEGORY_COLORS[category] ?? FALLBACK_COLOR;
}
