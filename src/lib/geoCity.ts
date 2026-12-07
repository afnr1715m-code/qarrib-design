/** Approximate centers for the cities in MOCK_CITIES — used only to guess the
 * closest city from the browser's geolocation coordinates (no reverse-geocoding
 * API/key in this mock build). */
const SAUDI_CITY_COORDS: Record<string, { lat: number; lng: number }> = {
  "الرياض": { lat: 24.7136, lng: 46.6753 },
  "جدة": { lat: 21.4858, lng: 39.1925 },
  "الدمام": { lat: 26.4207, lng: 50.0888 },
  "الخبر": { lat: 26.2172, lng: 50.1971 },
  "مكة المكرمة": { lat: 21.3891, lng: 39.8579 },
  "المدينة المنورة": { lat: 24.5247, lng: 39.5692 },
  "الطائف": { lat: 21.2703, lng: 40.4158 },
  "أبها": { lat: 18.2164, lng: 42.5053 },
  "الأحساء": { lat: 25.3833, lng: 49.5867 },
  "القصيم": { lat: 26.3267, lng: 43.975 },
  "تبوك": { lat: 28.3838, lng: 36.5550 },
  "حائل": { lat: 27.5219, lng: 41.6907 },
  "نجران": { lat: 17.4933, lng: 44.1277 },
  "جازان": { lat: 16.8894, lng: 42.5706 },
  "ينبع": { lat: 24.0896, lng: 38.0618 },
};

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * sinLng * sinLng;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Nearest known city to a coordinate, restricted to the given city list. */
export function nearestCity(lat: number, lng: number, cities: string[]): string | null {
  let best: string | null = null;
  let bestDist = Infinity;
  for (const city of cities) {
    const coords = SAUDI_CITY_COORDS[city];
    if (!coords) continue;
    const dist = haversineKm({ lat, lng }, coords);
    if (dist < bestDist) {
      bestDist = dist;
      best = city;
    }
  }
  return best;
}

/** Best-effort one-shot geolocation lookup — resolves `null` on denial, timeout, or missing support instead of throwing. */
export function detectCity(cities: string[]): Promise<string | null> {
  return new Promise((resolve) => {
    if (!("geolocation" in navigator)) {
      resolve(null);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve(nearestCity(pos.coords.latitude, pos.coords.longitude, cities)),
      () => resolve(null),
      { timeout: 5000, maximumAge: 1000 * 60 * 60 }
    );
  });
}
