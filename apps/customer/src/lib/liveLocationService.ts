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

const GPS_SAMPLE_WINDOW_MS = 2200;
const TARGET_HIGH_ACCURACY_METERS = 45;

/**
 * Samples browser geolocation using watchPosition for up to ~2.2 seconds so an
 * initial coarse Wi-Fi / ISP fix can refine into an actual GPS lock before settling.
 */
function sampleBestPosition(): Promise<SamplePositionResult> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      reject(new Error("Geolocation is not supported on this device or browser."));
      return;
    }

    let settled = false;
    let bestReading: SamplePositionResult | null = null;
    let watchId: number | null = null;
    let refineTimer: ReturnType<typeof setTimeout> | null = null;
    let hardTimer: ReturnType<typeof setTimeout> | null = null;

    const cleanup = () => {
      if (watchId !== null && typeof navigator.geolocation.clearWatch === "function") {
        navigator.geolocation.clearWatch(watchId);
      }
      if (refineTimer) clearTimeout(refineTimer);
      if (hardTimer) clearTimeout(hardTimer);
    };

    const finishWith = (reading: SamplePositionResult) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(reading);
    };

    const finishWithError = (code?: number) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (code === 1) {
        reject(
          new Error(
            "Location permission was denied. Allow location access or tap your Antique barangay below to set your pin."
          )
        );
      } else if (code === 2) {
        reject(
          new Error(
            "GPS signal is currently unavailable. Turn on device location or tap your Antique barangay below."
          )
        );
      } else {
        reject(
          new Error(
            "Location request timed out. Try again or tap your Antique barangay below."
          )
        );
      }
    };

    const handleCoords = (pos: GeolocationPosition) => {
      const candidate: SamplePositionResult = {
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        accuracy: Math.max(1, Math.round(pos.coords.accuracy || 9999)),
      };

      if (!bestReading || candidate.accuracy < bestReading.accuracy) {
        bestReading = candidate;
      }

      if (bestReading.accuracy <= TARGET_HIGH_ACCURACY_METERS) {
        finishWith(bestReading);
        return;
      }

      if (!refineTimer) {
        refineTimer = setTimeout(() => {
          if (bestReading) {
            finishWith(bestReading);
          }
        }, GPS_SAMPLE_WINDOW_MS);
      }
    };

    const geoOptions: PositionOptions = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    };

    if (typeof navigator.geolocation.watchPosition === "function") {
      watchId = navigator.geolocation.watchPosition(
        handleCoords,
        (err) => {
          if (bestReading) {
            finishWith(bestReading);
          } else {
            finishWithError(err.code);
          }
        },
        geoOptions
      );

      hardTimer = setTimeout(() => {
        if (bestReading) {
          finishWith(bestReading);
        } else {
          navigator.geolocation.getCurrentPosition(
            handleCoords,
            (err) => finishWithError(err.code),
            geoOptions
          );
        }
      }, 3000);
    } else {
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          finishWith({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: Math.max(1, Math.round(pos.coords.accuracy || 9999)),
          }),
        (err) => finishWithError(err.code),
        geoOptions
      );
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
