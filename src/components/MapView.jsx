import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import { MapPin } from "lucide-react";
import PriorityBadge from "./PriorityBadge.jsx";

// Marker colors follow the same priority language used everywhere else.
const MARKER_COLORS = {
  CRITICAL: "#E63946",
  HIGH: "#F4874B",
  MEDIUM: "#F0C929",
  LOW: "#3BB273",
};

// Default center: roughly the middle of Kerala, so the demo data is visible
// on load without the user needing to pan/zoom.
const DEFAULT_CENTER = [10.15, 76.35];
const DEFAULT_ZOOM = 9;

export default function MapView({ emergencies = [], height = "480px" }) {
  const validPoints = emergencies.filter((e) => e.latitude && e.longitude);

  if (validPoints.length === 0) {
    return (
      <div
        style={{ height }}
        className="flex flex-col items-center justify-center gap-2 rounded-2xl bg-navy-900/5 text-navy-500"
      >
        <MapPin size={28} />
        <p className="text-sm">No location data to show on the map yet.</p>
      </div>
    );
  }

  return (
    <div style={{ height }} className="overflow-hidden rounded-2xl ring-1 ring-navy-900/10">
      <MapContainer
        center={DEFAULT_CENTER}
        zoom={DEFAULT_ZOOM}
        scrollWheelZoom
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {validPoints.map((e) => (
          <CircleMarker
            key={e.id}
            center={[e.latitude, e.longitude]}
            radius={11}
            pathOptions={{
              color: "#ffffff",
              weight: 2,
              fillColor: MARKER_COLORS[e.priority] || MARKER_COLORS.LOW,
              fillOpacity: 0.9,
            }}
          >
            <Popup>
              <div className="min-w-[180px] space-y-1.5">
                <PriorityBadge priority={e.priority} />
                <p className="font-display font-semibold text-navy-900">{e.location}</p>
                <p className="text-xs text-navy-600">{e.emergency_type}</p>
                <p className="text-xs text-navy-500">{e.people_count} people affected</p>
                {e.help_required?.length > 0 && (
                  <p className="text-xs text-navy-500">Needs: {e.help_required.join(", ")}</p>
                )}
                <p className="text-xs font-medium text-water-600">Status: {e.status}</p>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
