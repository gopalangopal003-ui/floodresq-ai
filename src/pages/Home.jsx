import { Link } from "react-router-dom";
import {
  Waves,
  ArrowRight,
  FileEdit,
  BrainCircuit,
  ListChecks,
  HandHeart,
  Siren,
  Users,
  HeartPulse,
  Boxes,
} from "lucide-react";
import { useEffect, useState } from "react";
import StatCard from "../components/StatCard.jsx";
import { fetchEmergencyRequests } from "../services/supabase.js";
import { demoEmergencies } from "../data/demoData.js";

const STEPS = [
  {
    icon: FileEdit,
    title: "Report Emergency",
    text: "A flood victim (or someone helping them) fills a short form describing the situation.",
  },
  {
    icon: BrainCircuit,
    title: "AI Analyzes",
    text: "The description is scanned for urgency signals — injuries, trapped people, rising water, and more.",
  },
  {
    icon: ListChecks,
    title: "Priority Assigned",
    text: "Each report is labeled CRITICAL, HIGH, MEDIUM, or LOW, with a clear reason and resources needed.",
  },
  {
    icon: HandHeart,
    title: "Coordinate Help",
    text: "Responders see the most urgent cases first on a live dashboard and map, and can act immediately.",
  },
];

export default function Home() {
  const [stats, setStats] = useState({ total: 0, critical: 0, people: 0, resources: 0 });

  useEffect(() => {
    async function loadStats() {
      const { data } = await fetchEmergencyRequests();
      const list = data && data.length > 0 ? data : demoEmergencies;

      const critical = list.filter((e) => e.priority === "CRITICAL").length;
      const people = list.reduce((sum, e) => sum + (e.people_count || 0), 0);
      const resources = new Set(list.flatMap((e) => e.required_resources || [])).size;

      setStats({ total: list.length, critical, people, resources });
    }
    loadStats();
  }, []);

  return (
    <div>
      {/* ---------------------------------------------------------------- */}
      {/* Hero                                                              */}
      {/* ---------------------------------------------------------------- */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div className="absolute inset-0 bg-wave-grid bg-[size:36px_36px] opacity-40" />
        <div
          className="absolute -top-24 right-[-10%] h-[420px] w-[420px] rounded-full bg-water-500/20 blur-3xl animate-drift"
          aria-hidden="true"
        />
        <div
          className="absolute bottom-[-15%] left-[-5%] h-[360px] w-[360px] rounded-full bg-critical/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-water-400/30 bg-water-500/10 px-4 py-1.5 text-xs font-medium text-water-300">
              <Waves size={14} /> AI-Powered Flood Emergency Coordination
            </span>

            <h1 className="mt-6 font-display text-5xl font-extrabold tracking-tight sm:text-6xl">
              FloodResQ <span className="text-water-400">AI</span>
            </h1>
            <p className="mt-3 font-display text-lg font-medium text-water-300 sm:text-xl">
              Right Help. Right Place. Right Time.
            </p>
            <p className="mx-auto mt-5 max-w-xl text-navy-300">
              An AI-powered flood emergency coordination platform that identifies critical
              situations and helps prioritize emergency response.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                to="/report"
                className="flex items-center gap-2 rounded-xl bg-critical px-6 py-3 font-semibold text-white shadow-lg shadow-critical/25 transition hover:bg-critical/90"
              >
                <Siren size={18} /> Report Emergency
              </Link>
              <Link
                to="/dashboard"
                className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3 font-semibold text-white transition hover:bg-white/10"
              >
                View Dashboard <ArrowRight size={18} />
              </Link>
            </div>
          </div>

          {/* Statistics */}
          <div className="mx-auto mt-16 grid max-w-4xl grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard icon={Siren} label="Active Emergencies" value={stats.total} accent="water" />
            <StatCard icon={Boxes} label="Critical Cases" value={stats.critical} accent="critical" />
            <StatCard icon={Users} label="People Needing Help" value={stats.people} accent="high" />
            <StatCard icon={HeartPulse} label="Resources Needed" value={stats.resources} accent="low" />
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* How it works                                                      */}
      {/* ---------------------------------------------------------------- */}
      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold text-navy-900">How It Works</h2>
          <p className="mt-2 text-navy-500">
            From a single report to a coordinated response, in four clear steps.
          </p>
        </div>

        <div className="relative mt-14 grid gap-8 md:grid-cols-4">
          <div
            className="absolute left-0 right-0 top-8 hidden h-px bg-navy-900/10 md:block"
            aria-hidden="true"
          />
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <div key={step.title} className="relative flex flex-col items-center text-center">
                <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-water-600 shadow-md ring-1 ring-navy-900/5">
                  <Icon size={26} />
                </div>
                <span className="mt-3 text-xs font-semibold text-water-600">STEP {i + 1}</span>
                <h3 className="mt-1 font-display font-semibold text-navy-900">{step.title}</h3>
                <p className="mt-2 text-sm text-navy-500">{step.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* CTA band                                                          */}
      {/* ---------------------------------------------------------------- */}
      <section className="bg-navy-900">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-5 px-5 py-14 text-center lg:px-8">
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Every minute matters during a flood.
          </h2>
          <p className="max-w-lg text-navy-300">
            Report a situation now, or open the dashboard to see and coordinate active cases.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              to="/report"
              className="rounded-xl bg-critical px-6 py-3 font-semibold text-white transition hover:bg-critical/90"
            >
              Report Emergency
            </Link>
            <Link
              to="/dashboard"
              className="rounded-xl border border-white/15 px-6 py-3 font-semibold text-white transition hover:bg-white/10"
            >
              Open Dashboard
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
