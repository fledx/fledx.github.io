export interface LocationData {
  latitude: number;
  longitude: number;
  accuracy?: number;
  address?: string;
  timestamp: string;
  googleMapsUrl: string;
  source?: GpsFixSource;
}

export interface LocationResult {
  ok: boolean;
  data?: LocationData;
  error?: string;
}

export type GpsFixSource = 'GPS' | 'NETWORK' | 'CACHED';

export interface GeolocationStageOptions {
  source: GpsFixSource;
  enableHighAccuracy: boolean;
  timeout: number;
  maximumAge: number;
}

export interface ResilientPositionResult {
  pos: GeolocationPosition | null;
  source: GpsFixSource | null;
  errorCode: number | null;
  errorMessage: string;
}

export interface GeolocationLike {
  getCurrentPosition: (
    success: PositionCallback,
    error?: PositionErrorCallback | null,
    options?: PositionOptions
  ) => void;
}

export const RESILIENT_GPS_STAGES: readonly GeolocationStageOptions[] = [
  { source: 'GPS', enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 },
  { source: 'NETWORK', enableHighAccuracy: false, timeout: 15000, maximumAge: 60000 },
  { source: 'CACHED', enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
];

export const RESILIENT_BALANCED_STAGES: readonly GeolocationStageOptions[] = [
  { source: 'NETWORK', enableHighAccuracy: false, timeout: 15000, maximumAge: 60000 },
  { source: 'GPS', enableHighAccuracy: true, timeout: 18000, maximumAge: 15000 },
  { source: 'CACHED', enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
];

export function formatGeolocationError(code: number | null | undefined): string {
  if (code === 1) {
    return 'Location permission denied. Enable Location access in browser/phone Settings.';
  }
  if (code === 2) {
    return 'Device GPS / Location Services appear turned off or unavailable.';
  }
  if (code === 3) {
    return 'GPS fix timed out (indoor or weak signal). Ensure Location & mobile data/Wi-Fi are ON, then retry.';
  }
  return 'Could not obtain a GPS fix yet. Check device Location/GPS and retry.';
}

function singleGetPosition(
  geolocation: GeolocationLike,
  stage: GeolocationStageOptions
): Promise<{ pos: GeolocationPosition | null; errorCode: number | null }> {
  return new Promise((resolve) => {
    try {
      geolocation.getCurrentPosition(
        (pos) => resolve({ pos, errorCode: null }),
        (err) => resolve({ pos: null, errorCode: typeof err?.code === 'number' ? err.code : 2 }),
        {
          enableHighAccuracy: stage.enableHighAccuracy,
          timeout: stage.timeout,
          maximumAge: stage.maximumAge,
        }
      );
    } catch {
      resolve({ pos: null, errorCode: 2 });
    }
  });
}

/**
 * Multi-stage resilient geolocation fetcher:
 * 1) Tries high-accuracy satellite GPS first (or network first when balanced).
 * 2) Automatically falls back to Wi-Fi / cell-tower network location on TIMEOUT (3) or POSITION_UNAVAILABLE (2).
 * 3) Falls back to a recent cached position (up to 5 minutes) if both live fixes time out.
 * Never retries after PERMISSION_DENIED (1).
 */
export async function requestResilientPosition(
  geolocation: GeolocationLike | undefined | null,
  options?: { preferHighAccuracy?: boolean; stages?: readonly GeolocationStageOptions[] }
): Promise<ResilientPositionResult> {
  if (!geolocation || typeof geolocation.getCurrentPosition !== 'function') {
    return {
      pos: null,
      source: null,
      errorCode: 0,
      errorMessage: 'Geolocation is not supported by your device or browser.',
    };
  }

  const stages =
    options?.stages && options.stages.length > 0
      ? options.stages
      : options?.preferHighAccuracy === false
      ? RESILIENT_BALANCED_STAGES
      : RESILIENT_GPS_STAGES;

  let lastErrorCode: number | null = null;
  for (const stage of stages) {
    const res = await singleGetPosition(geolocation, stage);
    if (res.pos) {
      return {
        pos: res.pos,
        source: stage.source,
        errorCode: null,
        errorMessage: '',
      };
    }
    lastErrorCode = res.errorCode;
    // Permission denied must stop immediately — never spam retries.
    if (res.errorCode === 1) {
      return {
        pos: null,
        source: null,
        errorCode: 1,
        errorMessage: formatGeolocationError(1),
      };
    }
  }

  return {
    pos: null,
    source: null,
    errorCode: lastErrorCode,
    errorMessage: formatGeolocationError(lastErrorCode),
  };
}

export async function getCurrentGpsLocation(): Promise<LocationResult> {
  if (typeof window === 'undefined' || !('geolocation' in navigator)) {
    return { ok: false, error: 'Geolocation is not supported by your device or browser.' };
  }

  const result = await requestResilientPosition(navigator.geolocation, { preferHighAccuracy: true });
  if (!result.pos) {
    return { ok: false, error: result.errorMessage || 'Could not retrieve GPS location.' };
  }

  const pos = result.pos;
  const lat = pos.coords.latitude;
  const lng = pos.coords.longitude;
  const accuracy = Math.round(pos.coords.accuracy || 0);
  const timestamp = new Date().toLocaleString('en-US', {
    timeZone: 'Asia/Dubai',
    dateStyle: 'medium',
    timeStyle: 'medium',
  });
  const googleMapsUrl = `https://www.google.com/maps?q=${lat},${lng}`;

  let address = `Coordinates: ${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
      {
        headers: { 'User-Agent': 'FLEDX-Fleet-App/2.4' },
        signal: controller.signal,
      }
    );
    clearTimeout(timer);
    if (res.ok) {
      const json = await res.json();
      if (json.display_name) {
        const parts = String(json.display_name).split(', ');
        address = parts.slice(0, 4).join(', ');
      }
    }
  } catch {
    address = `Dubai Area (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
  }

  return {
    ok: true,
    data: {
      latitude: lat,
      longitude: lng,
      accuracy,
      address,
      timestamp,
      googleMapsUrl,
      source: result.source || 'GPS',
    },
  };
}
