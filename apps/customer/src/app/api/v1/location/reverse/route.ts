import { NextRequest, NextResponse } from "next/server";
import {
  buildGoogleMapsEmbedUrl,
  buildGoogleMapsPinUrl,
  OsmNominatimAddress,
  ResolvedAntiqueLocation,
  resolveAntiqueAreaName,
} from "@pak-na-pak/shared";
import type { ApiResponse } from "@/types";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const latRaw = searchParams.get("lat");
    const lngRaw = searchParams.get("lng");

    const lat = latRaw !== null ? Number(latRaw) : NaN;
    const lng = lngRaw !== null ? Number(lngRaw) : NaN;

    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      const invalidPayload: ApiResponse<null> = {
        success: false,
        data: null,
        error: {
          code: "INVALID_COORDINATES",
          message: "Provide valid finite latitude (-90..90) and longitude (-180..180) query parameters.",
        },
        meta: { timestamp: new Date().toISOString() },
      };
      return NextResponse.json(invalidPayload, { status: 400 });
    }

    let osmAddress: OsmNominatimAddress | null = null;
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3200);
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
        {
          signal: controller.signal,
          headers: {
            "User-Agent": "PakNaPak-Antique-Storefront/1.0 (https://pak-na-pak.vercel.app)",
            "Accept-Language": "en",
          },
          cache: "no-store",
        }
      );
      clearTimeout(timeoutId);
      if (res.ok) {
        const osmJson = await res.json();
        osmAddress = osmJson?.address || null;
      }
    } catch {
      // Fall back gracefully to verified Antique coordinate resolution
    }

    const resolved = resolveAntiqueAreaName(lat, lng, osmAddress);
    const payload: ApiResponse<
      ResolvedAntiqueLocation & {
        lat: number;
        lng: number;
        mapUrl: string;
        embedUrl: string;
      }
    > = {
      success: true,
      data: {
        ...resolved,
        lat,
        lng,
        mapUrl: buildGoogleMapsPinUrl(lat, lng),
        embedUrl: buildGoogleMapsEmbedUrl(lat, lng),
      },
      error: null,
      meta: { timestamp: new Date().toISOString() },
    };

    return NextResponse.json(payload, { status: 200 });
  } catch {
    const errorResponse: ApiResponse<null> = {
      success: false,
      data: null,
      error: {
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to resolve Antique delivery coordinates",
      },
      meta: { timestamp: new Date().toISOString() },
    };
    return NextResponse.json(errorResponse, { status: 500 });
  }
}
