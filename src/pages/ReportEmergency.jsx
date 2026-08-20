import { useState } from "react";
import {
  Siren,
  User,
  Phone,
  MapPin,
  Users,
  FileText,
  Stethoscope,
  Loader2,
  RefreshCcw,
  Sparkles,
  Ambulance,
  LifeBuoy,
  UtensilsCrossed,
  Droplets,
  Pill,
} from "lucide-react";
import PriorityBadge from "../components/PriorityBadge.jsx";
import { analyzeEmergency } from "../services/aiAnalyzer.js";
import { createEmergencyRequest } from "../services/supabase.js";
import { guessCoordinates } from "../data/keralaLocations.js";
import { useToast } from "../context/ToastContext.jsx";

const HELP_OPTIONS = [
  { value: "Rescue", icon: LifeBuoy },
  { value: "Medical", icon: Ambulance },
  { value: "Food", icon: UtensilsCrossed },
  { value: "Water", icon: Droplets },
  { value: "Medicine", icon: Pill },
];

const RESOURCE_ICONS = {
  Rescue: LifeBuoy,
  Medical: Ambulance,
  Medicine: Pill,
  Food: UtensilsCrossed,
  Water: Droplets,
};

function resourceIconFor(label) {
  const key = Object.keys(RESOURCE_ICONS).find((k) => label.toLowerCase().includes(k.toLowerCase()));
  return RESOURCE_ICONS[key] || Sparkles;
}

const EMPTY_FORM = {
  name: "",
  phone: "",
  location: "",
  peopleCount: "",
  description: "",
  helpRequired: [],
};

const EMPTY_ERRORS = {};

export default function ReportEmergency() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState(EMPTY_ERRORS);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [saveWarning, setSaveWarning] = useState(null);
  const { showToast } = useToast();

  function updateField(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: null }));
  }

  function toggleHelp(value) {
    setForm((f) => {
      const has = f.helpRequired.includes(value);
      return {
        ...f,
        helpRequired: has ? f.helpRequired.filter((h) => h !== value) : [...f.helpRequired, value],
      };
    });
  }

  function validate() {
    const next = {};
    if (!form.name.trim()) next.name = "Please enter your full name.";
    if (!form.phone.trim()) {
      next.phone = "Please enter a phone number.";
    } else if (!/^[+]?[\d\s-]{7,15}$/.test(form.phone.trim())) {
      next.phone = "Please enter a valid phone number (7-15 digits).";
    }
    if (!form.location.trim()) next.location = "Please enter the location.";
    if (!form.peopleCount || Number(form.peopleCount) < 1) {
      next.peopleCount = "Please enter how many people are affected.";
    }
    if (!form.description.trim() || form.description.trim().length < 10) {
      next.description = "Please describe the emergency in at least a sentence or two.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setResult(null);
    setSaveWarning(null);

    if (!validate()) {
      showToast("Please fix the highlighted fields before submitting.", "error");
      return;
    }

    setLoading(true);
    try {
      // Step 1 & 2: analyze description -> structured priority result
      const analysis = await analyzeEmergency(
        form.description,
        form.helpRequired,
        Number(form.peopleCount)
      );

      // Step 3: save to Supabase (or gracefully skip if not configured)
      const coords = guessCoordinates(form.location);
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        location: form.location.trim(),
        latitude: coords?.lat ?? null,
        longitude: coords?.lng ?? null,
        people_count: Number(form.peopleCount),
        description: form.description.trim(),
        help_required: form.helpRequired,
        priority: analysis.priority,
        emergency_type: analysis.emergency_type,
        ai_reason: analysis.reason,
        required_resources: analysis.required_resources,
        status: "Pending",
      };

      const { error } = await createEmergencyRequest(payload);
      if (error === "offline") {
        setSaveWarning(
          "Running in demo mode: Supabase isn't configured, so this report was analyzed but not saved to a server. Add your Supabase keys to .env to enable saving."
        );
      } else if (error) {
        setSaveWarning(error);
      } else {
        showToast("Emergency report submitted and saved successfully.", "success");
      }

      // Step 4: show result
      setResult(analysis);
    } catch (err) {
      console.error("Unexpected error while submitting report:", err);
      showToast("Something went wrong while analyzing your report. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setForm(EMPTY_FORM);
    setErrors(EMPTY_ERRORS);
    setResult(null);
    setSaveWarning(null);
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-12 lg:px-8">
      <div className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-critical/10 px-4 py-1.5 text-xs font-semibold text-critical">
          <Siren size={14} /> Emergency Report
        </span>
        <h1 className="mt-4 font-display text-3xl font-bold text-navy-900 sm:text-4xl">
          Report a Flood Emergency
        </h1>
        <p className="mt-2 text-navy-500">
          Fill in as much detail as you can. Our AI will assess urgency immediately.
        </p>
      </div>

      {!result && (
        <form onSubmit={handleSubmit} className="mt-10 space-y-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-navy-900/5 sm:p-8">
          <div className="grid gap-6 sm:grid-cols-2">
            <Field
              label="Full Name"
              icon={User}
              error={errors.name}
              input={
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  placeholder="e.g. Ravi Menon"
                  className={inputClass(errors.name)}
                />
              }
            />
            <Field
              label="Phone Number"
              icon={Phone}
              error={errors.phone}
              input={
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                  placeholder="e.g. 9876543210"
                  className={inputClass(errors.phone)}
                />
              }
            />
            <Field
              label="Location"
              icon={MapPin}
              error={errors.location}
              input={
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => updateField("location", e.target.value)}
                  placeholder="e.g. Thrissur, Kerala"
                  className={inputClass(errors.location)}
                />
              }
            />
            <Field
              label="Number of People"
              icon={Users}
              error={errors.peopleCount}
              input={
                <input
                  type="number"
                  min="1"
                  value={form.peopleCount}
                  onChange={(e) => updateField("peopleCount", e.target.value)}
                  placeholder="e.g. 4"
                  className={inputClass(errors.peopleCount)}
                />
              }
            />
          </div>

          <Field
            label="Emergency Description"
            icon={FileText}
            error={errors.description}
            input={
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Water has entered our house. My elderly father is sick and needs medicine. We are trapped on the first floor."
                className={inputClass(errors.description)}
              />
            }
          />

          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-navy-700">
              <Stethoscope size={16} className="text-water-600" /> Help Required
            </label>
            <div className="flex flex-wrap gap-2">
              {HELP_OPTIONS.map(({ value, icon: Icon }) => {
                const active = form.helpRequired.includes(value);
                return (
                  <button
                    type="button"
                    key={value}
                    onClick={() => toggleHelp(value)}
                    className={`flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition ${
                      active
                        ? "border-water-500 bg-water-500/10 text-water-700"
                        : "border-navy-900/10 text-navy-500 hover:border-water-400"
                    }`}
                  >
                    <Icon size={15} /> {value}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-critical py-3.5 font-semibold text-white shadow-lg shadow-critical/25 transition hover:bg-critical/90 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" /> Analyzing Emergency...
              </>
            ) : (
              <>
                <Sparkles size={18} /> Analyze Emergency
              </>
            )}
          </button>
        </form>
      )}

      {result && (
        <div className="mt-10 space-y-5 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-navy-900/5 sm:p-8">
          {saveWarning && (
            <div className="rounded-xl border border-medium/40 bg-medium/10 px-4 py-3 text-sm text-[#7a6100]">
              {saveWarning}
            </div>
          )}

          <div className="flex flex-col items-center gap-3 text-center">
            <PriorityBadge priority={result.priority} size="lg" />
            <h2 className="font-display text-2xl font-bold text-navy-900">
              {result.priority === "CRITICAL" && "🚨 "}
              Report Analyzed
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <ResultBlock label="Emergency Type" value={result.emergency_type} />
            <ResultBlock
              label="Analysis Source"
              value={result.source === "ai" ? "AI model" : "Rule-based (offline) analyzer"}
            />
          </div>

          <ResultBlock label="Reason" value={result.reason} />

          <div>
            <p className="mb-2 text-sm font-semibold text-navy-700">Required Resources</p>
            <div className="flex flex-wrap gap-2">
              {result.required_resources.map((r) => {
                const Icon = resourceIconFor(r);
                return (
                  <span
                    key={r}
                    className="flex items-center gap-1.5 rounded-full bg-water-500/10 px-3 py-1.5 text-sm font-medium text-water-700"
                  >
                    <Icon size={14} /> {r}
                  </span>
                );
              })}
            </div>
          </div>

          <button
            onClick={handleReset}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-navy-900/10 py-3 font-semibold text-navy-700 transition hover:bg-navy-900/5"
          >
            <RefreshCcw size={16} /> Submit Another Report
          </button>
        </div>
      )}
    </div>
  );
}

function Field({ label, icon: Icon, input, error }) {
  return (
    <div>
      <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-navy-700">
        <Icon size={16} className="text-water-600" /> {label}
      </label>
      {input}
      {error && <p className="mt-1.5 text-xs font-medium text-critical">{error}</p>}
    </div>
  );
}

function ResultBlock({ label, value }) {
  return (
    <div className="rounded-xl bg-mist p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-navy-400">{label}</p>
      <p className="mt-1 text-sm text-navy-800">{value}</p>
    </div>
  );
}

function inputClass(error) {
  return `w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-navy-900 outline-none transition placeholder:text-navy-300 focus:border-water-500 ${
    error ? "border-critical/60" : "border-navy-900/10"
  }`;
}
