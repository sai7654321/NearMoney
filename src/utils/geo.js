export const USER_HUB = {
  name: 'Indiranagar Hub',
  locality: 'Indiranagar, Bengaluru',
  badge: 'Indiranagar Verified',
  lat: 12.9719,
  lng: 77.6412,
};

export const RADIUS_OPTIONS = [
  { value: 500, label: '500 m' },
  { value: 1000, label: '1 km' },
  { value: 2000, label: '2 km' },
];

export function calculateDistanceMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function formatDistance(meters) {
  if (meters < 1000) {
    const rounded = Math.max(50, Math.round(meters / 10) * 10);
    return `${rounded} m away`;
  }
  return `${(meters / 1000).toFixed(1)} km away`;
}

export function formatDistanceShort(meters) {
  if (meters < 1000) {
    const rounded = Math.max(50, Math.round(meters / 10) * 10);
    return `${rounded} m`;
  }
  return `${(meters / 1000).toFixed(1)} km`;
}

export function formatINR(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatRelativeTime(timestamp) {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 45) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  return diffDays === 1 ? 'Yesterday' : `${diffDays}d ago`;
}

export function randomNearbyCoords(
  baseLat,
  baseLng,
  minMeters = 120,
  maxMeters = 420,
  existingPoints = []
) {
  let bestCandidate = null;
  let bestNearestDist = -1;

  for (let attempt = 0; attempt < 30; attempt += 1) {
    const radius = minMeters + Math.random() * (maxMeters - minMeters);
    const angle = Math.random() * Math.PI * 2;
    const dLat = (radius * Math.cos(angle)) / 110600;
    const dLng =
      (radius * Math.sin(angle)) / (111320 * Math.cos((baseLat * Math.PI) / 180));
    const candidate = {
      lat: Number((baseLat + dLat).toFixed(6)),
      lng: Number((baseLng + dLng).toFixed(6)),
    };

    const nearest = existingPoints.length
      ? Math.min(
          ...existingPoints.map((pt) =>
            calculateDistanceMeters(candidate.lat, candidate.lng, pt.lat, pt.lng)
          )
        )
      : Infinity;

    if (nearest >= 140) {
      return candidate;
    }
    if (nearest > bestNearestDist) {
      bestNearestDist = nearest;
      bestCandidate = candidate;
    }
  }

  return bestCandidate || { lat: baseLat + 0.0021, lng: baseLng + 0.001 };
}

export function generateOtp() {
  const code = Math.floor(1000 + Math.random() * 9000);
  return String(code);
}
