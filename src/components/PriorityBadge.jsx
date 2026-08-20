import { AlertOctagon, AlertTriangle, AlertCircle, CheckCircle2 } from "lucide-react";

// Central place that defines what each priority level looks like.
// Reused by the report result, dashboard cards/table, and map popups so the
// color language stays consistent everywhere.
export const PRIORITY_STYLES = {
  CRITICAL: {
    bg: "bg-critical/10",
    text: "text-critical",
    ring: "ring-critical/30",
    dot: "bg-critical",
    icon: AlertOctagon,
    label: "Critical",
  },
  HIGH: {
    bg: "bg-high/10",
    text: "text-high",
    ring: "ring-high/30",
    dot: "bg-high",
    icon: AlertTriangle,
    label: "High",
  },
  MEDIUM: {
    bg: "bg-medium/10",
    text: "text-[#8a6d00]",
    ring: "ring-medium/40",
    dot: "bg-medium",
    icon: AlertCircle,
    label: "Medium",
  },
  LOW: {
    bg: "bg-low/10",
    text: "text-low",
    ring: "ring-low/30",
    dot: "bg-low",
    icon: CheckCircle2,
    label: "Low",
  },
};

export default function PriorityBadge({ priority, size = "md" }) {
  const style = PRIORITY_STYLES[priority] || PRIORITY_STYLES.LOW;
  const Icon = style.icon;
  const sizeClasses = size === "lg" ? "text-sm px-3.5 py-1.5 gap-2" : "text-xs px-2.5 py-1 gap-1.5";

  return (
    <span
      className={`inline-flex items-center rounded-full font-semibold ring-1 ${style.bg} ${style.text} ${style.ring} ${sizeClasses}`}
    >
      <Icon size={size === "lg" ? 16 : 13} />
      {style.label}
    </span>
  );
}
