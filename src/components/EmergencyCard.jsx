import { MapPin, Users, Clock, Phone } from "lucide-react";
import PriorityBadge from "./PriorityBadge.jsx";

const STATUS_OPTIONS = ["Pending", "Assigned", "In Progress", "Resolved"];

function timeAgo(isoString) {
  const diffMs = Date.now() - new Date(isoString).getTime();
  const mins = Math.round(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  return `${Math.round(hrs / 24)} day(s) ago`;
}

export default function EmergencyCard({ emergency, onStatusChange }) {
  const {
    name,
    phone,
    location,
    people_count,
    description,
    priority,
    emergency_type,
    help_required,
    status,
    created_at,
  } = emergency;

  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-navy-900/5 transition hover:shadow-md">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-display font-semibold text-navy-900">{name}</h3>
            <PriorityBadge priority={priority} />
          </div>
          <p className="mt-1 text-sm text-navy-500">{emergency_type}</p>
        </div>

        <select
          value={status}
          onChange={(e) => onStatusChange?.(emergency.id, e.target.value)}
          className="rounded-lg border border-navy-900/10 bg-mist px-2.5 py-1.5 text-xs font-medium text-navy-700 focus:border-water-500"
          aria-label={`Status for ${name}'s report`}
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-navy-700">{description}</p>

      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-navy-500">
        <span className="flex items-center gap-1.5">
          <MapPin size={14} /> {location}
        </span>
        <span className="flex items-center gap-1.5">
          <Users size={14} /> {people_count} people
        </span>
        <span className="flex items-center gap-1.5">
          <Phone size={14} /> {phone}
        </span>
        <span className="flex items-center gap-1.5">
          <Clock size={14} /> {timeAgo(created_at)}
        </span>
      </div>

      {help_required?.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {help_required.map((h) => (
            <span
              key={h}
              className="rounded-full bg-navy-900/5 px-2.5 py-1 text-[11px] font-medium text-navy-700"
            >
              {h}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
