// A single statistic tile — used on Home (site-wide stats) and Dashboard
// (priority counts). "accent" controls the small color bar + icon tint.

export default function StatCard({ icon: Icon, label, value, accent = "water", className = "" }) {
  const accentMap = {
    water: { bar: "bg-water-500", icon: "text-water-600 bg-water-500/10" },
    critical: { bar: "bg-critical", icon: "text-critical bg-critical/10" },
    high: { bar: "bg-high", icon: "text-high bg-high/10" },
    medium: { bar: "bg-medium", icon: "text-[#8a6d00] bg-medium/10" },
    low: { bar: "bg-low", icon: "text-low bg-low/10" },
    navy: { bar: "bg-navy-700", icon: "text-navy-700 bg-navy-700/10" },
  };
  const a = accentMap[accent] || accentMap.water;

  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-white p-5 shadow-sm ring-1 ring-navy-900/5 ${className}`}
    >
      <span className={`absolute inset-x-0 top-0 h-1 ${a.bar}`} />
      <div className="flex items-center justify-between">
        <div>
          <p className="text-2xl font-display font-bold text-navy-900">{value}</p>
          <p className="mt-1 text-sm text-navy-600">{label}</p>
        </div>
        {Icon && (
          <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${a.icon}`}>
            <Icon size={20} />
          </div>
        )}
      </div>
    </div>
  );
}
