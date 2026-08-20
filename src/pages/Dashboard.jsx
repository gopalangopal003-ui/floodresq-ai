import { useEffect, useMemo, useState } from "react";
import {
  Siren,
  AlertOctagon,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  Search,
  Map as MapIcon,
  List,
  Sparkles,
  Loader2,
  Inbox,
} from "lucide-react";
import StatCard from "../components/StatCard.jsx";
import EmergencyCard from "../components/EmergencyCard.jsx";
import MapView from "../components/MapView.jsx";
import ErrorBoundary from "../components/ErrorBoundary.jsx";
import { fetchEmergencyRequests, updateEmergencyStatus } from "../services/supabase.js";
import { demoEmergencies } from "../data/demoData.js";
import { useToast } from "../context/ToastContext.jsx";

const FILTERS = ["All", "Critical", "High", "Medium", "Low"];
const PRIORITY_ORDER = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };

export default function Dashboard() {
  const [emergencies, setEmergencies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [view, setView] = useState("list"); // "list" | "map"
  const { showToast } = useToast();

  useEffect(() => {
    loadRequests();
  }, []);

  async function loadRequests() {
    setLoading(true);
    setLoadError(null);
    const { data, error } = await fetchEmergencyRequests();

    if (error === "offline") {
      // Supabase not configured — show demo data so the dashboard is never empty.
      setEmergencies(demoEmergencies);
    } else if (error) {
      setLoadError(error);
      setEmergencies(demoEmergencies);
    } else {
      setEmergencies(data || []);
    }
    setLoading(false);
  }

  function loadDemoData() {
    setEmergencies((prev) => {
      const existingIds = new Set(prev.map((e) => e.id));
      const newOnes = demoEmergencies.filter((e) => !existingIds.has(e.id));
      return [...newOnes, ...prev];
    });
    showToast("Demo emergencies loaded.", "success");
  }

  async function handleStatusChange(id, status) {
    // Optimistic UI update — feels instant even if the network call is slow.
    setEmergencies((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));

    if (typeof id === "string" && id.startsWith("demo-")) return; // demo data has no backend row

    const { error } = await updateEmergencyStatus(id, status);
    if (error && error !== "offline") {
      showToast(error, "error");
    }
  }

  const filtered = useMemo(() => {
    let list = [...emergencies];

    if (filter !== "All") {
      list = list.filter((e) => e.priority?.toLowerCase() === filter.toLowerCase());
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (e) => e.location?.toLowerCase().includes(q) || e.name?.toLowerCase().includes(q)
      );
    }

    list.sort((a, b) => (PRIORITY_ORDER[a.priority] ?? 9) - (PRIORITY_ORDER[b.priority] ?? 9));
    return list;
  }, [emergencies, filter, search]);

  const counts = useMemo(
    () => ({
      total: emergencies.length,
      critical: emergencies.filter((e) => e.priority === "CRITICAL").length,
      high: emergencies.filter((e) => e.priority === "HIGH").length,
      medium: emergencies.filter((e) => e.priority === "MEDIUM").length,
      low: emergencies.filter((e) => e.priority === "LOW").length,
    }),
    [emergencies]
  );

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-navy-900">Emergency Dashboard</h1>
          <p className="mt-1 text-navy-500">Live overview of all reported flood emergencies.</p>
        </div>
        <button
          onClick={loadDemoData}
          className="flex items-center gap-2 self-start rounded-xl border border-water-500/40 bg-water-500/10 px-4 py-2.5 text-sm font-semibold text-water-700 transition hover:bg-water-500/20"
        >
          <Sparkles size={16} /> Load Demo Emergencies
        </button>
      </div>

      {loadError && (
        <div className="mt-5 rounded-xl border border-medium/40 bg-medium/10 px-4 py-3 text-sm text-[#7a6100]">
          {loadError}
        </div>
      )}

      {/* Stats */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard icon={Inbox} label="Total Requests" value={counts.total} accent="navy" />
        <StatCard icon={AlertOctagon} label="Critical" value={counts.critical} accent="critical" />
        <StatCard icon={AlertTriangle} label="High" value={counts.high} accent="high" />
        <StatCard icon={AlertCircle} label="Medium" value={counts.medium} accent="medium" />
        <StatCard icon={CheckCircle2} label="Low" value={counts.low} accent="low" />
      </div>

      {/* Controls */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                filter === f
                  ? "bg-navy-900 text-white"
                  : "bg-white text-navy-600 ring-1 ring-navy-900/10 hover:bg-navy-900/5"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-navy-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or location"
              className="w-full rounded-xl border border-navy-900/10 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-water-500 sm:w-64"
            />
          </div>

          <div className="flex rounded-xl bg-white p-1 ring-1 ring-navy-900/10">
            <button
              onClick={() => setView("list")}
              aria-label="List view"
              className={`rounded-lg p-2 ${view === "list" ? "bg-navy-900 text-white" : "text-navy-500"}`}
            >
              <List size={16} />
            </button>
            <button
              onClick={() => setView("map")}
              aria-label="Map view"
              className={`rounded-lg p-2 ${view === "map" ? "bg-navy-900 text-white" : "text-navy-500"}`}
            >
              <MapIcon size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mt-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-white py-20 text-navy-400 ring-1 ring-navy-900/5">
            <Loader2 size={28} className="animate-spin" />
            <p className="text-sm">Loading emergency requests...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-white py-20 text-navy-400 ring-1 ring-navy-900/5">
            <Siren size={28} />
            <p className="text-sm">No emergencies match your current filters.</p>
          </div>
        ) : view === "list" ? (
          <div className="grid gap-4 md:grid-cols-2">
            {filtered.map((e) => (
              <EmergencyCard key={e.id} emergency={e} onStatusChange={handleStatusChange} />
            ))}
          </div>
        ) : (
          <ErrorBoundary>
            <MapView emergencies={filtered} height="560px" />
          </ErrorBoundary>
        )}
      </div>
    </div>
  );
}
