// A small lookup table so that when a user types a well-known Kerala place
// name into the "Location" field, we can plot it on the map automatically.
// This is intentionally simple (no external geocoding API) to keep the
// project dependency-free and working offline.

export const KERALA_LOCATIONS = {
  thrissur: { lat: 10.5276, lng: 76.2144 },
  kochi: { lat: 9.9312, lng: 76.2673 },
  ernakulam: { lat: 9.9816, lng: 76.2999 },
  alappuzha: { lat: 9.4981, lng: 76.3388 },
  alleppey: { lat: 9.4981, lng: 76.3388 },
  kottayam: { lat: 9.5916, lng: 76.5222 },
  kollam: { lat: 8.8932, lng: 76.6141 },
  thiruvananthapuram: { lat: 8.5241, lng: 76.9366 },
  trivandrum: { lat: 8.5241, lng: 76.9366 },
  kozhikode: { lat: 11.2588, lng: 75.7804 },
  calicut: { lat: 11.2588, lng: 75.7804 },
  malappuram: { lat: 11.0731, lng: 76.0741 },
  palakkad: { lat: 10.7867, lng: 76.6548 },
  wayanad: { lat: 11.6854, lng: 76.132 },
  idukki: { lat: 9.8497, lng: 76.9681 },
  kannur: { lat: 11.8745, lng: 75.3704 },
  kasaragod: { lat: 12.4996, lng: 74.9869 },
  pathanamthitta: { lat: 9.2648, lng: 76.7871 },
};

/**
 * Look up approximate coordinates for a free-text location string by
 * matching known Kerala place names. Returns { lat, lng } or null.
 */
export function guessCoordinates(locationText) {
  if (!locationText) return null;
  const normalized = locationText.toLowerCase();
  const match = Object.keys(KERALA_LOCATIONS).find((key) => normalized.includes(key));
  return match ? KERALA_LOCATIONS[match] : null;
}
