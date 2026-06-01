export const LEVEL_CONFIG: Record<string, { label: string; color: string; bg: string; border: string; gradient: string; icon: string }> = {
  federal:  { label: "Federal",  color: "#dc3545", bg: "rgba(220,53,69,0.12)",   border: "rgba(220,53,69,0.35)",   gradient: "linear-gradient(90deg,#b91c1c,#dc3545)",   icon: "🏛️" },
  state:    { label: "State",    color: "#0d6efd", bg: "rgba(13,110,253,0.12)",  border: "rgba(13,110,253,0.35)",  gradient: "linear-gradient(90deg,#1d4ed8,#3b82f6)",   icon: "⭐" },
  county:   { label: "County",   color: "#7c3aed", bg: "rgba(124,58,237,0.12)", border: "rgba(124,58,237,0.35)", gradient: "linear-gradient(90deg,#6d28d9,#8b5cf6)",   icon: "🏢" },
  city:     { label: "City",     color: "#16a34a", bg: "rgba(22,163,74,0.12)",  border: "rgba(22,163,74,0.35)",  gradient: "linear-gradient(90deg,#15803d,#22c55e)",   icon: "🏙️" },
  district: { label: "District", color: "#ea580c", bg: "rgba(234,88,12,0.12)",  border: "rgba(234,88,12,0.35)",  gradient: "linear-gradient(90deg,#c2410c,#f97316)",   icon: "📋" },
};
