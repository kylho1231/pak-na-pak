export interface AntiqueBarangaySpot {
  id: string;
  name: string;
  town: string;
  lat: number;
  lng: number;
  aliases: string[];
}

export interface OsmNominatimAddress {
  road?: string;
  pedestrian?: string;
  neighbourhood?: string;
  quarter?: string;
  hamlet?: string;
  suburb?: string;
  village?: string;
  town?: string;
  city?: string;
  municipality?: string;
  aeroway?: string;
}

export interface ResolvedAntiqueLocation {
  barangayId?: string;
  barangayName?: string;
  townName: string;
  roadName?: string;
  addressText: string;
}

export interface GpsAccuracyStatus {
  level: "exact" | "good" | "approximate";
  label: string;
  summary: string;
  needsVerify: boolean;
}

/**
 * Verified Barangay centroids in San Jose de Buenavista and Sibalom, Antique
 * used to correct overlapping/coarse OSM Nominatim polygons (for example,
 * OSM tagging coastal Funda-Dalipe & Atabay under "village: Badiang").
 */
export const ANTIQUE_BARANGAYS: AntiqueBarangaySpot[] = [
  {
    id: "funda-dalipe",
    name: "Funda-Dalipe",
    town: "San Jose de Buenavista, Antique",
    lat: 10.7639,
    lng: 121.9312,
    aliases: ["funda-dalipe", "funda", "dalipe", "evelio javier"],
  },
  {
    id: "atabay",
    name: "Atabay",
    town: "San Jose de Buenavista, Antique",
    lat: 10.7566,
    lng: 121.9431,
    aliases: ["atabay"],
  },
  {
    id: "madrangca",
    name: "Madrangca",
    town: "San Jose de Buenavista, Antique",
    lat: 10.7495,
    lng: 121.935,
    aliases: ["madrangca"],
  },
  {
    id: "poblacion",
    name: "Town Proper (Poblacion)",
    town: "San Jose de Buenavista, Antique",
    lat: 10.745,
    lng: 121.9415,
    aliases: ["freedom park", "capitol", "trade hall", "poblacion 1", "poblacion 2", "poblacion 3", "poblacion 4", "poblacion 5", "poblacion 6", "poblacion 7", "poblacion 8"],
  },
  {
    id: "san-angel",
    name: "San Angel",
    town: "San Jose de Buenavista, Antique",
    lat: 10.7366,
    lng: 121.9512,
    aliases: ["san angel"],
  },
  {
    id: "badiang",
    name: "Badiang",
    town: "San Jose de Buenavista, Antique",
    lat: 10.7663,
    lng: 121.9476,
    aliases: ["badiang"],
  },
  {
    id: "cansadan-tubudan",
    name: "Cansadan-Tubudan",
    town: "San Jose de Buenavista, Antique",
    lat: 10.748,
    lng: 121.9575,
    aliases: ["cansadan", "tubudan"],
  },
  {
    id: "maybato-norte",
    name: "Maybato Norte",
    town: "San Jose de Buenavista, Antique",
    lat: 10.7317,
    lng: 121.9575,
    aliases: ["maybato norte", "maybato north"],
  },
  {
    id: "maybato-sur",
    name: "Maybato Sur",
    town: "San Jose de Buenavista, Antique",
    lat: 10.7256,
    lng: 121.96,
    aliases: ["maybato sur", "maybato south"],
  },
  {
    id: "san-fernando",
    name: "San Fernando",
    town: "San Jose de Buenavista, Antique",
    lat: 10.7764,
    lng: 121.9462,
    aliases: ["san fernando"],
  },
  {
    id: "san-pedro",
    name: "San Pedro",
    town: "San Jose de Buenavista, Antique",
    lat: 10.8003,
    lng: 121.9484,
    aliases: ["san pedro"],
  },
  {
    id: "durog",
    name: "Durog",
    town: "San Jose de Buenavista, Antique",
    lat: 10.8167,
    lng: 121.958,
    aliases: ["durog"],
  },
  {
    id: "sibalom-poblacion",
    name: "Sibalom Town Proper",
    town: "Sibalom, Antique",
    lat: 10.7869,
    lng: 122.0164,
    aliases: ["sibalom"],
  },
];

const EARTH_RADIUS_KM = 6371;
const BARANGAY_MATCH_MAX_KM = 3.2;

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function buildGoogleMapsPinUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps?q=${lat.toFixed(6)},${lng.toFixed(6)}`;
}

export function buildGoogleMapsEmbedUrl(lat: number, lng: number): string {
  return `https://maps.google.com/maps?q=${lat.toFixed(6)},${lng.toFixed(6)}&hl=en&z=17&output=embed`;
}

export function detectAntiqueTownFallback(lat: number, lng: number): string {
  if (lng >= 121.995 && lat >= 10.75 && lat <= 10.84) {
    return "Sibalom, Antique";
  }
  if (lat < 10.715) {
    return "Hamtic, Antique";
  }
  if (lat > 10.86) {
    return "Belison / Patnongon, Antique";
  }
  return "San Jose de Buenavista, Antique";
}

export function getGpsAccuracyStatus(accuracyMeters: number): GpsAccuracyStatus {
  const rounded = Math.max(1, Math.round(accuracyMeters));
  if (rounded <= 60) {
    return {
      level: "exact",
      label: `Exact GPS Pin (±${rounded}m)`,
      summary: "High-precision satellite lock verified.",
      needsVerify: false,
    };
  }
  if (rounded <= 180) {
    return {
      level: "good",
      label: `Street-Level Pin (±${rounded}m)`,
      summary: "Good street-level fix. Check the map preview before sending.",
      needsVerify: false,
    };
  }
  return {
    level: "approximate",
    label: `Approximate Wi-Fi / Network Pin (±${rounded}m)`,
    summary:
      "Low-precision network estimate — it can snap to a nearby barangay (e.g. Badiang instead of Funda-Dalipe). Tap your exact barangay below if needed.",
    needsVerify: true,
  };
}

/**
 * Finds the best Antique barangay and readable delivery area string from GPS
 * coordinates and optional Nominatim details, avoiding OSM's coarse Badiang
 * and Maybato North polygon bleed over Funda-Dalipe, Atabay, and Poblacion.
 */
export function resolveAntiqueAreaName(
  lat: number,
  lng: number,
  osmAddress?: OsmNominatimAddress | null
): ResolvedAntiqueLocation {
  const fallbackTown = detectAntiqueTownFallback(lat, lng);
  const roadName = (osmAddress?.road || osmAddress?.pedestrian || "").trim() || undefined;

  let nearest: { spot: AntiqueBarangaySpot; distKm: number } | null = null;
  for (const spot of ANTIQUE_BARANGAYS) {
    const distKm = haversineDistanceKm(lat, lng, spot.lat, spot.lng);
    if (!nearest || distKm < nearest.distKm) {
      nearest = { spot, distKm };
    }
  }

  // Prefer explicit high-specificity OSM signals (quarter/aeroway) ONLY if they map cleanly within ~2.5km
  const fineOsmHint = [
    osmAddress?.aeroway,
    osmAddress?.quarter,
    osmAddress?.neighbourhood,
    osmAddress?.hamlet,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  let matchedSpot: AntiqueBarangaySpot | undefined;
  if (fineOsmHint) {
    const aliasMatch = ANTIQUE_BARANGAYS.find(
      (b) =>
        b.aliases.some((alias) => fineOsmHint.includes(alias)) &&
        haversineDistanceKm(lat, lng, b.lat, b.lng) <= 2.5
    );
    if (aliasMatch) {
      matchedSpot = aliasMatch;
    }
  }

  if (!matchedSpot && nearest && nearest.distKm <= BARANGAY_MATCH_MAX_KM) {
    matchedSpot = nearest.spot;
  }

  if (matchedSpot) {
    const parts = [roadName, matchedSpot.name, matchedSpot.town].filter(Boolean);
    return {
      barangayId: matchedSpot.id,
      barangayName: matchedSpot.name,
      townName: matchedSpot.town,
      roadName,
      addressText: parts.join(", "),
    };
  }

  const osmArea =
    osmAddress?.quarter ||
    osmAddress?.suburb ||
    osmAddress?.village ||
    osmAddress?.neighbourhood;
  const osmTown =
    osmAddress?.town || osmAddress?.city || osmAddress?.municipality || fallbackTown;
  const fallbackParts = [roadName, osmArea, osmTown].filter(Boolean);

  return {
    townName: osmTown,
    roadName,
    addressText:
      fallbackParts.length > 0
        ? fallbackParts.join(", ")
        : `${fallbackTown} (GPS: ${lat.toFixed(5)}, ${lng.toFixed(5)})`,
  };
}
