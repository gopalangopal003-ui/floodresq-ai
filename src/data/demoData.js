// Sample emergencies used for the "Load Demo Emergencies" button and for
// local/offline mode when Supabase isn't configured. Coordinates are real
// locations around Kerala so the map looks realistic.

function minutesAgo(mins) {
  return new Date(Date.now() - mins * 60 * 1000).toISOString();
}

export const demoEmergencies = [
  {
    id: "demo-1",
    name: "Ravi Menon",
    phone: "9876543210",
    location: "Thrissur",
    latitude: 10.5276,
    longitude: 76.2144,
    people_count: 4,
    description:
      "Water has entered our house. My elderly father is sick and needs urgent medicine.",
    help_required: ["Rescue", "Medical", "Medicine"],
    priority: "CRITICAL",
    emergency_type: "Medical + Rescue",
    ai_reason:
      "A sick elderly person is trapped in a flooded building and requires immediate assistance.",
    required_resources: ["Rescue team", "Medical assistance", "Medicine"],
    status: "Pending",
    created_at: minutesAgo(12),
  },
  {
    id: "demo-2",
    name: "Anjali Pillai",
    phone: "9847012345",
    location: "Kochi",
    latitude: 9.9312,
    longitude: 76.2673,
    people_count: 6,
    description: "Our family is trapped on the first floor and water level is rising.",
    help_required: ["Rescue"],
    priority: "CRITICAL",
    emergency_type: "Rescue",
    ai_reason: "The family is trapped with rapidly rising water levels, an immediate life risk.",
    required_resources: ["Rescue team", "Boat"],
    status: "Assigned",
    created_at: minutesAgo(28),
  },
  {
    id: "demo-3",
    name: "Suresh Kumar",
    phone: "9744098765",
    location: "Alappuzha",
    latitude: 9.4981,
    longitude: 76.3388,
    people_count: 10,
    description: "We need drinking water and food supplies.",
    help_required: ["Food", "Water"],
    priority: "HIGH",
    emergency_type: "Food + Water",
    ai_reason:
      "A group of 10 people is without essential supplies. Not immediately life-threatening, but urgent.",
    required_resources: ["Food supplies", "Drinking water"],
    status: "In Progress",
    created_at: minutesAgo(55),
  },
  {
    id: "demo-4",
    name: "Meera Nair",
    phone: "9633001122",
    location: "Ernakulam",
    latitude: 10.0, // will be replaced below with a more accurate coordinate
    longitude: 76.2999,
    people_count: 3,
    description: "Flood water is around our house but we are safe for now.",
    help_required: ["Water"],
    priority: "MEDIUM",
    emergency_type: "Flood Assistance",
    ai_reason: "The reporters are currently safe; situation should be monitored, not urgent rescue.",
    required_resources: ["Monitoring", "Drinking water"],
    status: "Pending",
    created_at: minutesAgo(90),
  },
];

// Fix Ernakulam's coordinate to its real value (kept the placeholder above
// readable/explicit for beginners rather than a "magic number").
demoEmergencies[3].latitude = 9.9816;
demoEmergencies[3].longitude = 76.2999;
