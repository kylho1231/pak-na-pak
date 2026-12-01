import {
  AntiqueBarangaySpot,
  buildGoogleMapsEmbedUrl,
  buildGoogleMapsPinUrl,
  resolveAntiqueAreaName,
} from "@pak-na-pak/shared";
import type { DeliveryLiveLocation } from "@/context/CartContext";

interface SamplePositionResult {
  lat: number;
  lng: number;
  accuracy: number;
}

const REFINE_WINDOW_MS = 1800;
const SKIP_REFINE_ACCURACY_METERS = 120;
const TARGET_HIGH_ACCURACY_METERS = 45;

function toSampleResult(pos: GeolocationPosition): SamplePositionResult {
  return {
    lat: pos.coords.latitude,
    lng: pos.coords.longitude,
    accuracy: Math.max(1, Math.round(pos.coords.accuracy || 9999)),
  };
}

function getSinglePosition(options: PositionOptions): Promise<SamplePositionResult> {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve(toSampleResult(pos)),
      (err) => reject(err),
      options
    );
  });
}

function formatGeolocationError(code?: number): Error {
  if (code === 1) {
    return new Error(
      "Location permission was denied. Allow location access or tap your Antique barangay below to set your pin."
    );
  }
  if (code === 2) {
    return new Error(
      "GPS signal is currently unavailable. Turn on device location or tap your Antique barangay below."
    );
  }
  return new Error(
    "Location request timed out. Try again or tap your Antique barangay below."
  );
}

/**
 * Gets an immediate initial position via getCurrentPosition (preventing browser
 * watchPosition cold-start hangs), falls back to cached/network accuracy if indoor
 * high-accuracy times out, and briefly refines coarse fixes (>120m) via watchPosition.
 */
async function sampleBestPosition(): Promise<SamplePositionResult> {
  if (typeof window === "undefined" || !navigator.geolocation) {
    throw new Error("Geolocation is not supported on this device or browser.");
  }

  let initial: SamplePositionResult;
  try {
    initial = await getSinglePosition({
      enableHighAccuracy: true,
      timeout: 4500,
      maximumAge: 0,
    });
  } catch (err) {
    const geoErr = err as GeolocationPositionError | undefined;
    if (geoErr?.code === 1) {
      throw formatGeolocationError(1);
    }
    try {
      initial = await getSinglePosition({
        enableHighAccuracy: false,
        timeout: 3000,
        maximumAge: 30000,
      });
    } catch (fallbackErr) {
      const fb = fallbackErr as GeolocationPositionError | undefined;
      throw formatGeolocationError(fb?.code ?? geoErr?.code);
    }
  }

  if (
    initial.accuracy <= SKIP_REFINE_ACCURACY_METERS ||
    typeof navigator.geolocation.watchPosition !== "function"
  ) {
    return initial;
  }

  return new Promise((resolve) => {
    let best = initial;
    let settled = false;
    let watchId: number | null = null;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const finish = () => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      if (watchId !== null && typeof navigator.geolocation.clearWatch === "function") {
        navigator.geolocation.clearWatch(watchId);
      }
      resolve(best);
    };

    timer = setTimeout(finish, REFINE_WINDOW_MS);

    try {
      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          const next = toSampleResult(pos);
          if (next.accuracy < best.accuracy) {
            best = next;
          }
          if (best.accuracy <= TARGET_HIGH_ACCURACY_METERS) {
            finish();
          }
        },
        () => finish(),
        {
          enableHighAccuracy: true,
          timeout: REFINE_WINDOW_MS,
          maximumAge: 0,
        }
      );
    } catch {
      finish();
    }
  });
}

export async function reverseGeocodeAntique(
  lat: number,
  lng: number,
  accuracy: number
): Promise<DeliveryLiveLocation> {
  const safeAccuracy = Math.max(1, Math.round(accuracy));
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    const res = await fetch(
      `/api/v1/location/reverse?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}`,
      { signal: controller.signal }
    );
    clearTimeout(timeoutId);
    if (res.ok) {
      const payload = await res.json();
      const data = payload?.data;
      if (data?.addressText) {
        return {
          lat,
          lng,
          accuracy: safeAccuracy,
          addressText: data.addressText,
          mapUrl: data.mapUrl || buildGoogleMapsPinUrl(lat, lng),
          embedUrl: data.embedUrl || buildGoogleMapsEmbedUrl(lat, lng),
          barangayId: data.barangayId,
          source: "gps",
        };
      }
    }
  } catch {
    // Offline fallback uses verified Antique coordinate matching cleanly
  }

  const resolved = resolveAntiqueAreaName(lat, lng, null);
  return {
    lat,
    lng,
    accuracy: safeAccuracy,
    addressText: resolved.addressText,
    mapUrl: buildGoogleMapsPinUrl(lat, lng),
    embedUrl: buildGoogleMapsEmbedUrl(lat, lng),
    barangayId: resolved.barangayId,
    source: "gps",
  };
}

export async function detectBestGpsLocation(): Promise<DeliveryLiveLocation> {
  const sample = await sampleBestPosition();
  return reverseGeocodeAntique(sample.lat, sample.lng, sample.accuracy);
}

export function createManualBarangayPin(spot: AntiqueBarangaySpot): DeliveryLiveLocation {
  return {
    lat: spot.lat,
    lng: spot.lng,
    accuracy: 50,
    addressText: `${spot.name}, ${spot.town}`,
    mapUrl: buildGoogleMapsPinUrl(spot.lat, spot.lng),
    embedUrl: buildGoogleMapsEmbedUrl(spot.lat, spot.lng),
    barangayId: spot.id,
    source: "manual-barangay",
  };
}
