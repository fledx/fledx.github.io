/// <reference types="google.maps" />
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  Map as GoogleMap,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bike,
  CheckCircle2,
  Clock,
  Crosshair,
  Download,
  ExternalLink,
  FileCheck2,
  FileText,
  Filter,
  Gauge,
  HardHat,
  History,
  Layers,
  Loader2,
  MapPin,
  Navigation,
  Package,
  Pause,
  Phone,
  Play,
  RefreshCw,
  RotateCcw,
  Route,
  Search,
  Settings,
  ShieldAlert,
  Smartphone,
  Users,
  X,
} from 'lucide-react';
import { callFledxApi, downloadSecureFile, getSecureFileUrl } from '../services/fledxClient.ts';
import SecureFileImage from './SecureFileImage.tsx';
import StatusBadge from './StatusBadge.tsx';
import {
  DEFAULT_TRACKING_THRESHOLDS,
  filterLiveRiders,
  formatDubaiDateKey,
  type LiveTrackingFilterMode,
  type RouteSummary,
  type StoppedLocation,
  type TrackingClassification,
  type TrackingThresholds,
} from '../utils/riderTracking.ts';
import { AdminLeafletMap } from './AdminLeafletMap.tsx';

const MAPS_API_KEY = String(import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();
const DEFAULT_CENTER = { lat: 25.2048, lng: 55.2708 }; // Dubai Fleet Hub

interface LiveRiderRow {
  Rider_ID: string;
  Rider_Name: string;
  Approval_Status?: string;
  Account_Status?: string;
  Bike_ID: string;
  Bike_Number: string;
  Bike_Brand?: string;
  Mobile_Number: string;
  Company_Number?: string;
  Personal_Number?: string;
  ProfilePhotoFileID?: string;
  Profile_Photo_URL?: string;
  Latitude: number | null;
  Longitude: number | null;
  Accuracy_M?: number | null;
  Speed: number;
  Heading?: number | null;
  Duty_Status: string;
  Duty_Started_At?: string;
  Location_Timestamp?: string;
  Last_Heartbeat?: string;
  Last_Seen?: string;
  GPS_Permission_Status?: string;
  Push_Token_Status?: string;
  Device_Platform?: string;
  Offline_Queue_Count?: number;
  Open_Alerts_Count?: number;
  classification: TrackingClassification;
}

interface LiveTrackingSummary {
  totalRiders: number;
  onDutyCount: number;
  onlineGreenCount: number;
  delayedYellowCount: number;
  offlineRedCount: number;
  maybeUninstalledCount: number;
  withCoordinatesCount: number;
  openAlertsCount: number;
}

interface HistoryPointRow {
  History_ID: string;
  Rider_ID: string;
  Bike_Number: string;
  Latitude: number | string;
  Longitude: number | string;
  Accuracy_M?: number | string | null;
  Speed: number | string;
  Location_Timestamp: string;
  Date_Key?: string;
  Point_Type?: string;
}

interface TrackingAlertRow {
  Alert_ID: string;
  Alert_Type: string;
  Severity: string;
  Rider_ID: string;
  Rider_Name: string;
  Bike_Number: string;
  Message: string;
  Alert_Status: string;
  Acknowledged_By?: string;
  Acknowledged_At?: string;
  Resolved_At?: string;
  Created_At?: string;
}

interface TrackerProfileData {
  rider: Record<string, any>;
  assignedBike: Record<string, any> | null;
  liveLocation: Record<string, any> | null;
  deviceStatus: Record<string, any> | null;
  classification: TrackingClassification;
  equipment: {
    helmet: Record<string, any> | null;
    box: Record<string, any> | null;
    sim: Record<string, any> | null;
    allAssigned: Array<Record<string, any>>;
  };
  permits: {
    riderPermit: Record<string, any> | null;
    bikePermit: Record<string, any> | null;
  };
  documents: {
    riderDocuments: Array<Record<string, any>>;
    legacyRiderDocs: Array<Record<string, any>>;
    bikeDocuments: Array<Record<string, any>>;
  };
  alerts: TrackingAlertRow[];
  todayRouteSummary: RouteSummary;
}

function getStatusAccent(color: 'GREEN' | 'YELLOW' | 'RED') {
  if (color === 'GREEN') {
    return {
      ring: 'ring-emerald-500 border-emerald-500',
      dot: 'bg-emerald-500',
      badge: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      hex: '#10B981',
    };
  }
  if (color === 'YELLOW') {
    return {
      ring: 'ring-amber-500 border-amber-500',
      dot: 'bg-amber-500',
      badge: 'bg-amber-100 text-amber-900 border-amber-300',
      hex: '#F59E0B',
    };
  }
  return {
    ring: 'ring-red-600 border-red-600',
    dot: 'bg-red-600',
    badge: 'bg-red-100 text-red-800 border-red-300',
    hex: '#DC2626',
  };
}

function FleetCameraController({
  riders,
  focusedRiderId,
  focusTrigger,
}: {
  riders: LiveRiderRow[];
  focusedRiderId: string;
  focusTrigger: number;
}) {
  const map = useMap();
  const coreLib = useMapsLibrary('core');
  const hasInitializedRef = useRef(false);
  const lastTriggerRef = useRef(0);
  const ridersRef = useRef(riders);
  ridersRef.current = riders;

  useEffect(() => {
    if (!map) return;
    const isExplicitTrigger = focusTrigger !== lastTriggerRef.current;
    const valid = ridersRef.current.filter((r) => r.Latitude !== null && r.Longitude !== null);

    // Only move camera on initial coordinate load or explicit admin action (dropdown select / Fit All / Center button).
    // Background polling updates markers smoothly without resetting admin's manual zoom or pan.
    if (!isExplicitTrigger && hasInitializedRef.current) return;
    if (valid.length === 0 && !focusedRiderId) return;

    lastTriggerRef.current = focusTrigger;

    if (focusedRiderId) {
      const target = valid.find((r) => r.Rider_ID === focusedRiderId);
      if (target && target.Latitude !== null && target.Longitude !== null) {
        map.panTo({ lat: target.Latitude, lng: target.Longitude });
        const curZoom = map.getZoom() ?? 11;
        if (curZoom < 14) map.setZoom(14);
        hasInitializedRef.current = true;
        return;
      }
    }

    if (valid.length === 1) {
      map.panTo({ lat: valid[0].Latitude!, lng: valid[0].Longitude! });
      map.setZoom(13);
      hasInitializedRef.current = true;
    } else if (valid.length > 1 && coreLib) {
      const bounds = new coreLib.LatLngBounds();
      for (const r of valid) {
        bounds.extend({ lat: r.Latitude!, lng: r.Longitude! });
      }
      map.fitBounds(bounds, 56);
      hasInitializedRef.current = true;
    }
  }, [coreLib, focusTrigger, focusedRiderId, map, riders.length]);

  return null;
}

function RoutePolylineOverlay({
  points,
}: {
  points: Array<{ lat: number; lng: number }>;
}) {
  const map = useMap();
  const mapsLib = useMapsLibrary('maps');
  const coreLib = useMapsLibrary('core');
  const polylineRef = useRef<google.maps.Polyline | null>(null);

  useEffect(() => {
    if (!map || !mapsLib) return;
    if (polylineRef.current) {
      polylineRef.current.setMap(null);
      polylineRef.current = null;
    }
    if (points.length < 2) return;

    const poly = new mapsLib.Polyline({
      path: points,
      geodesic: true,
      strokeColor: '#0F766E',
      strokeOpacity: 0.92,
      strokeWeight: 4,
    });
    poly.setMap(map);
    polylineRef.current = poly;

    if (coreLib) {
      const bounds = new coreLib.LatLngBounds();
      for (const pt of points) bounds.extend(pt);
      map.fitBounds(bounds, 48);
    }

    return () => {
      if (polylineRef.current) {
        polylineRef.current.setMap(null);
        polylineRef.current = null;
      }
    };
  }, [coreLib, map, mapsLib, points]);

  return null;
}

function RiderPinBadge({
  rider,
  isSelected,
}: {
  rider: LiveRiderRow;
  isSelected: boolean;
}) {
  const accent = getStatusAccent(rider.classification.color);
  return (
    <div
      title={`${rider.Rider_Name} (#${rider.Rider_ID}) · Bike: ${rider.Bike_Number || 'Unassigned'} · ${rider.classification.label}`}
      className={`group flex flex-col items-center cursor-pointer transition-transform ${
        isSelected ? 'scale-110 z-20' : 'hover:scale-105'
      }`}
    >
      <div
        className={`flex items-center gap-1.5 rounded-full bg-white pl-1 pr-2.5 py-0.5 shadow-lg border-2 ${accent.ring}`}
      >
        <div className="relative w-8 h-8 rounded-full overflow-hidden bg-slate-100 shrink-0">
          {rider.ProfilePhotoFileID ? (
            <SecureFileImage
              fileId={rider.ProfilePhotoFileID}
              scope="admin"
              fallbackSrc="/assets/images/rider_avatar_default_1794775314769.jpg"
              alt={rider.Rider_Name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-[#102139] text-white text-[10px] font-bold flex items-center justify-center">
              {rider.Rider_Name.slice(0, 2).toUpperCase()}
            </div>
          )}
          <span
            className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border border-white ${accent.dot}`}
          />
        </div>
        <div className="leading-tight pr-0.5 max-w-[140px]">
          <div className="text-[10px] font-extrabold text-[#102139] truncate">
            {rider.Rider_Name}
          </div>
          <div className="text-[9px] font-bold text-slate-700 font-mono-num whitespace-nowrap truncate">
            {rider.Rider_ID} {rider.Bike_Number ? `· ${rider.Bike_Number}` : ''}
          </div>
          <div className="text-[9px] text-slate-500 font-medium whitespace-nowrap">
            {rider.Speed > 0
              ? `${rider.Speed.toFixed(0)} km/h`
              : rider.Duty_Status === 'ON_DUTY'
              ? 'On Duty'
              : 'Off Duty'}{' '}
            · {rider.classification.color === 'GREEN' ? 'Live' : rider.classification.color === 'YELLOW' ? 'Delayed' : 'Offline'}
          </div>
        </div>
      </div>
      <div className="w-2 h-2 rotate-45 -mt-1 bg-white border-r border-b border-slate-400" />
    </div>
  );
}

class MapsProviderErrorBoundary extends React.Component<
  { fallback: React.ReactNode; onCaughtError?: () => void; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; onCaughtError?: () => void; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(): void {
    this.props.onCaughtError?.();
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function FallbackRadarCanvas({
  mode,
  riders,
  focusedRiderId,
  onSelectRider,
  routePoints,
  playbackIndex,
  bannerReason,
}: {
  mode: 'LIVE' | 'ROUTE';
  riders: LiveRiderRow[];
  focusedRiderId: string;
  onSelectRider: (riderId: string) => void;
  routePoints: Array<{ lat: number; lng: number; ts: string; speed: number }>;
  playbackIndex: number;
  bannerReason: string;
}) {
  const coords = useMemo(() => {
    if (mode === 'ROUTE') {
      return routePoints.map((p) => ({ lat: p.lat, lng: p.lng }));
    }
    return riders
      .filter((r) => r.Latitude !== null && r.Longitude !== null)
      .map((r) => ({ lat: r.Latitude!, lng: r.Longitude! }));
  }, [mode, riders, routePoints]);

  const bounds = useMemo(() => {
    if (coords.length === 0) {
      return { minLat: 25.12, maxLat: 25.29, minLng: 55.18, maxLng: 55.38 };
    }
    let minLat = coords[0].lat;
    let maxLat = coords[0].lat;
    let minLng = coords[0].lng;
    let maxLng = coords[0].lng;
    for (const c of coords) {
      if (c.lat < minLat) minLat = c.lat;
      if (c.lat > maxLat) maxLat = c.lat;
      if (c.lng < minLng) minLng = c.lng;
      if (c.lng > maxLng) maxLng = c.lng;
    }
    const latPad = Math.max(0.01, (maxLat - minLat) * 0.2);
    const lngPad = Math.max(0.01, (maxLng - minLng) * 0.2);
    return {
      minLat: minLat - latPad,
      maxLat: maxLat + latPad,
      minLng: minLng - lngPad,
      maxLng: maxLng + lngPad,
    };
  }, [coords]);

  const toPct = (lat: number, lng: number) => {
    const x = ((lng - bounds.minLng) / Math.max(0.0001, bounds.maxLng - bounds.minLng)) * 84 + 8;
    const y = (1 - (lat - bounds.minLat) / Math.max(0.0001, bounds.maxLat - bounds.minLat)) * 80 + 10;
    return { x, y };
  };

  return (
    <div className="relative w-full h-[460px] rounded-2xl overflow-hidden border border-slate-200 bg-[#0D1E30]">
      {/* Top Status Strip */}
      <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2 pointer-events-none">
        <div className="bg-slate-900/90 text-slate-100 border border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] flex items-center gap-2">
          <Navigation className="w-3.5 h-3.5 text-[#16C5AC]" />
          <span>{bannerReason}</span>
        </div>
        <div className="bg-slate-900/90 text-slate-200 border border-slate-700 rounded-lg px-2.5 py-1 text-[10px] font-mono-num">
          {mode === 'LIVE' ? `${coords.length} GPS pins` : `${routePoints.length} trail pts`}
        </div>
      </div>

      {/* Precision Geo Grid */}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        {[20, 40, 60, 80].map((v) => (
          <React.Fragment key={v}>
            <line x1={v} y1={0} x2={v} y2={100} stroke="rgba(148,163,184,0.12)" strokeWidth="0.3" />
            <line x1={0} y1={v} x2={100} y2={v} stroke="rgba(148,163,184,0.12)" strokeWidth="0.3" />
          </React.Fragment>
        ))}

        {mode === 'ROUTE' && routePoints.length >= 2 && (
          <polyline
            fill="none"
            stroke="#16C5AC"
            strokeWidth="0.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={routePoints
              .map((p) => {
                const { x, y } = toPct(p.lat, p.lng);
                return `${x},${y}`;
              })
              .join(' ')}
          />
        )}
      </svg>

      {mode === 'LIVE' &&
        riders
          .filter((r) => r.Latitude !== null && r.Longitude !== null)
          .map((r) => {
            const pos = toPct(r.Latitude!, r.Longitude!);
            return (
              <button
                key={r.Rider_ID}
                type="button"
                onClick={() => onSelectRider(r.Rider_ID)}
                style={{ left: `${pos.x}%`, top: `${pos.y}%`, transform: 'translate(-50%, -100%)' }}
                className="absolute z-10 text-left focus:outline-none"
              >
                <RiderPinBadge rider={r} isSelected={focusedRiderId === r.Rider_ID} />
              </button>
            );
          })}

      {mode === 'LIVE' && coords.length === 0 && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-300 text-xs gap-2">
          <MapPin className="w-7 h-7 text-[#16C5AC]" />
          <span>No live GPS coordinates broadcast yet. Riders appear as soon as Duty Start sends GPS.</span>
        </div>
      )}

      {mode === 'ROUTE' && routePoints.length > 0 && (
        <>
          {(() => {
            const start = toPct(routePoints[0].lat, routePoints[0].lng);
            const end = toPct(routePoints[routePoints.length - 1].lat, routePoints[routePoints.length - 1].lng);
            const cur = toPct(
              routePoints[Math.min(playbackIndex, routePoints.length - 1)].lat,
              routePoints[Math.min(playbackIndex, routePoints.length - 1)].lng
            );
            return (
              <>
                <div
                  style={{ left: `${start.x}%`, top: `${start.y}%`, transform: 'translate(-50%, -50%)' }}
                  className="absolute z-10 w-6 h-6 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white shadow"
                >
                  A
                </div>
                <div
                  style={{ left: `${end.x}%`, top: `${end.y}%`, transform: 'translate(-50%, -50%)' }}
                  className="absolute z-10 w-6 h-6 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white shadow"
                >
                  B
                </div>
                <div
                  style={{ left: `${cur.x}%`, top: `${cur.y}%`, transform: 'translate(-50%, -50%)' }}
                  className="absolute z-20 w-8 h-8 rounded-full bg-[#16C5AC] text-[#102139] text-[10px] font-extrabold flex items-center justify-center border-2 border-white shadow-lg"
                >
                  <Bike className="w-4 h-4" />
                </div>
              </>
            );
          })()}
        </>
      )}
    </div>
  );
}

export function AdminLiveTrackingTab({
  realtimeVersion,
  onOpenFullRiderProfile,
}: {
  realtimeVersion?: number;
  onOpenFullRiderProfile?: (riderId: string) => void;
}) {
  const [subTab, setSubTab] = useState<'live' | 'history' | 'alerts'>('live');
  const [allRiders, setAllRiders] = useState<LiveRiderRow[]>([]);
  const [summary, setSummary] = useState<LiveTrackingSummary>({
    totalRiders: 0,
    onDutyCount: 0,
    onlineGreenCount: 0,
    delayedYellowCount: 0,
    offlineRedCount: 0,
    maybeUninstalledCount: 0,
    withCoordinatesCount: 0,
    openAlertsCount: 0,
  });
  const [thresholds, setThresholds] = useState<Required<TrackingThresholds>>({
    ...DEFAULT_TRACKING_THRESHOLDS,
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<LiveTrackingFilterMode>('ALL');
  const [focusedRiderId, setFocusedRiderId] = useState('');
  const [focusTrigger, setFocusTrigger] = useState(0);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [loadingLive, setLoadingLive] = useState(false);
  const [liveError, setLiveError] = useState('');
  const [generatedAt, setGeneratedAt] = useState('');

  // Optional Google Maps engine toggle (only available when API key is configured)
  const [mapsUnavailable, setMapsUnavailable] = useState<boolean>(() => !MAPS_API_KEY);
  const [useGoogleMaps, setUseGoogleMaps] = useState<boolean>(false);

  // Full Tracker Profile Modal
  const [profileRiderId, setProfileRiderId] = useState<string | null>(null);
  const [profileData, setProfileData] = useState<TrackerProfileData | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [profileError, setProfileError] = useState('');

  // Route History & Playback (paginated + date range + stops)
  const [historyQuery, setHistoryQuery] = useState('');
  const [historyDate, setHistoryDate] = useState<string>(() => formatDubaiDateKey());
  const [historyStartDate, setHistoryStartDate] = useState<string>('');
  const [historyEndDate, setHistoryEndDate] = useState<string>('');
  const [historyPoints, setHistoryPoints] = useState<HistoryPointRow[]>([]);
  const [historyStops, setHistoryStops] = useState<StoppedLocation[]>([]);
  const [historySummary, setHistorySummary] = useState<RouteSummary | null>(null);
  const [historyMeta, setHistoryMeta] = useState<{ riderId: string; riderName: string; bikeNumber: string } | null>(null);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyPageSize, setHistoryPageSize] = useState(100);
  const [historyPagination, setHistoryPagination] = useState({
    page: 1,
    pageSize: 100,
    totalPoints: 0,
    totalPages: 1,
    hasMore: false,
  });
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState('');
  const [playbackIdx, setPlaybackIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<1 | 2 | 5>(1);

  // Alerts & Retention / Interval Settings
  const [alerts, setAlerts] = useState<TrackingAlertRow[]>([]);
  const [loadingAlerts, setLoadingAlerts] = useState(false);
  const [policyForm, setPolicyForm] = useState<Required<TrackingThresholds>>({
    ...DEFAULT_TRACKING_THRESHOLDS,
  });
  const [policyFeedback, setPolicyFeedback] = useState('');
  const [savingPolicy, setSavingPolicy] = useState(false);
  const liveInFlightRef = useRef(false);

  // Instant client-side search & status filtering across full registered fleet snapshot
  const riders = useMemo(
    () => filterLiveRiders(allRiders, searchQuery, filterMode),
    [allRiders, searchQuery, filterMode]
  );

  useEffect(() => {
    const onQuota = () => setMapsUnavailable(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  const loadLiveTracking = useCallback(async (forceFresh = true) => {
    if (liveInFlightRef.current) return;
    liveInFlightRef.current = true;
    setLoadingLive(true);
    setLiveError('');
    try {
      const res = await callFledxApi<{
        riders?: LiveRiderRow[];
        summary?: LiveTrackingSummary;
        thresholds?: TrackingThresholds;
        generatedAt?: string;
      }>(
        'adminGetLiveRiderTracking',
        {},
        'admin',
        { bypassCache: forceFresh }
      );
      if (res.success && res.data) {
        setAllRiders(Array.isArray(res.data.riders) ? res.data.riders : []);
        if (res.data.summary) setSummary(res.data.summary);
        if (res.data.thresholds) {
          const merged = { ...DEFAULT_TRACKING_THRESHOLDS, ...res.data.thresholds };
          setThresholds(merged);
          setPolicyForm(merged);
        }
        if (res.data.generatedAt) setGeneratedAt(res.data.generatedAt);
      } else {
        setLiveError(res.message || 'Unable to load live rider tracking data.');
      }
    } catch (e) {
      setLiveError(e instanceof Error ? e.message : 'Network error loading live tracking map.');
    } finally {
      liveInFlightRef.current = false;
      setLoadingLive(false);
    }
  }, []);

  const loadAlerts = useCallback(async () => {
    setLoadingAlerts(true);
    try {
      const res = await callFledxApi<{
        alerts?: TrackingAlertRow[];
        thresholds?: TrackingThresholds;
      }>('adminGetTrackingAlerts', {}, 'admin', { bypassCache: true });
      if (res.success && res.data) {
        setAlerts(Array.isArray(res.data.alerts) ? res.data.alerts : []);
        if (res.data.thresholds) {
          const merged = { ...DEFAULT_TRACKING_THRESHOLDS, ...res.data.thresholds };
          setThresholds(merged);
          setPolicyForm(merged);
        }
      }
    } finally {
      setLoadingAlerts(false);
    }
  }, []);

  const openRiderProfile = useCallback(async (riderId: string) => {
    setProfileRiderId(riderId);
    setLoadingProfile(true);
    setProfileError('');
    try {
      const res = await callFledxApi<TrackerProfileData>(
        'adminGetRiderTrackerProfile',
        { riderId },
        'admin',
        { bypassCache: true }
      );
      if (res.success && res.data) {
        setProfileData(res.data);
      } else {
        setProfileError(res.message || 'Failed to load rider tracker profile.');
      }
    } catch (e) {
      setProfileError(e instanceof Error ? e.message : 'Unable to load profile.');
    } finally {
      setLoadingProfile(false);
    }
  }, []);

  const loadRouteHistory = useCallback(
    async (
      explicitQuery?: string,
      explicitDate?: string,
      explicitPage = 1,
      explicitPageSize?: number,
      explicitRange?: { startDate?: string; endDate?: string }
    ) => {
      const q = String(explicitQuery ?? historyQuery).trim();
      const sDate = explicitRange ? explicitRange.startDate || '' : historyStartDate;
      const eDate = explicitRange ? explicitRange.endDate || '' : historyEndDate;
      const dt = sDate || eDate ? '' : String(explicitDate ?? historyDate).trim();
      const pg = Math.max(1, Math.round(explicitPage));
      const ps = explicitPageSize ?? historyPageSize;
      if (!q) {
        setHistoryError('Enter a Rider ID (e.g. 1001) or Bike Number to load route history.');
        return;
      }
      setLoadingHistory(true);
      setHistoryError('');
      setIsPlaying(false);
      setPlaybackIdx(0);
      try {
        const looksLikeBike = q.includes('-') || /[A-Za-z].*\d/.test(q);
        const res = await callFledxApi<{
          riderId?: string;
          riderName?: string;
          bikeNumber?: string;
          points?: HistoryPointRow[];
          stops?: StoppedLocation[];
          pagination?: {
            page: number;
            pageSize: number;
            totalPoints: number;
            totalPages: number;
            hasMore: boolean;
          };
          summary?: RouteSummary;
        }>(
          'adminGetRiderLocationHistory',
          {
            ...(looksLikeBike ? { bikeNumber: q, riderId: q } : { riderId: q }),
            ...(dt ? { dateKey: dt } : {}),
            ...(sDate ? { startDate: sDate } : {}),
            ...(eDate ? { endDate: eDate } : {}),
            page: pg,
            pageSize: ps,
          },
          'admin',
          { bypassCache: true }
        );
        if (res.success && res.data) {
          const pts = Array.isArray(res.data.points) ? res.data.points : [];
          setHistoryPoints(pts);
          setHistoryStops(Array.isArray(res.data.stops) ? res.data.stops : []);
          setHistorySummary(res.data.summary || null);
          setHistoryMeta({
            riderId: res.data.riderId || q,
            riderName: res.data.riderName || '',
            bikeNumber: res.data.bikeNumber || '',
          });
          const pInfo = res.data.pagination || {
            page: pg,
            pageSize: ps,
            totalPoints: pts.length,
            totalPages: 1,
            hasMore: false,
          };
          setHistoryPage(pInfo.page);
          setHistoryPageSize(pInfo.pageSize);
          setHistoryPagination(pInfo);
        } else {
          setHistoryError(res.message || 'No history found.');
        }
      } catch (e) {
        setHistoryError(e instanceof Error ? e.message : 'Unable to load route history.');
      } finally {
        setLoadingHistory(false);
      }
    },
    [historyDate, historyEndDate, historyPageSize, historyQuery, historyStartDate]
  );

  // Initial & reactive loads (only reloads when realtimeVersion ticks)
  useEffect(() => {
    void loadLiveTracking(true);
  }, [loadLiveTracking, realtimeVersion]);

  useEffect(() => {
    if (subTab === 'alerts') void loadAlerts();
  }, [loadAlerts, subTab, realtimeVersion]);

  // Efficient auto-refresh every 15s only when live tab is active and browser tab is visible
  useEffect(() => {
    if (!autoRefresh || subTab !== 'live') return;
    const t = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      void loadLiveTracking(true);
    }, 15_000);
    return () => window.clearInterval(t);
  }, [autoRefresh, loadLiveTracking, subTab]);

  // Normalized playback points
  const normalizedRoutePoints = useMemo(() => {
    return historyPoints
      .map((p) => ({
        lat: Number(p.Latitude),
        lng: Number(p.Longitude),
        ts: String(p.Location_Timestamp || ''),
        speed: Number(p.Speed || 0),
        accuracy: p.Accuracy_M !== undefined && p.Accuracy_M !== null && p.Accuracy_M !== '' ? Number(p.Accuracy_M) : null,
      }))
      .filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng) && (Math.abs(p.lat) > 0.00001 || Math.abs(p.lng) > 0.00001));
  }, [historyPoints]);

  // Animation loop for route playback
  useEffect(() => {
    if (!isPlaying || normalizedRoutePoints.length <= 1) return;
    const intervalMs = playbackSpeed === 5 ? 180 : playbackSpeed === 2 ? 420 : 850;
    const timer = window.setInterval(() => {
      setPlaybackIdx((prev) => {
        if (prev >= normalizedRoutePoints.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, normalizedRoutePoints.length, playbackSpeed]);

  const handleAckAlert = async (alertId: string, status: 'ACKNOWLEDGED' | 'RESOLVED') => {
    const res = await callFledxApi('adminAcknowledgeTrackingAlert', { alertId, status }, 'admin');
    if (res.success) {
      await Promise.all([loadAlerts(), loadLiveTracking()]);
    }
  };

  const handleRunSweep = async () => {
    setSavingPolicy(true);
    setPolicyFeedback('');
    try {
      const res = await callFledxApi<{ alertsCreated?: number; prunedHistoryCount?: number }>(
        'adminRunTrackingHealthSweep',
        {},
        'admin'
      );
      if (res.success) {
        setPolicyFeedback(
          `Health sweep complete (${res.data?.alertsCreated ?? 0} new alert(s), ${res.data?.prunedHistoryCount ?? 0} expired point(s) pruned).`
        );
        await Promise.all([loadAlerts(), loadLiveTracking()]);
      }
    } finally {
      setSavingPolicy(false);
    }
  };

  const handleSavePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPolicy(true);
    setPolicyFeedback('');
    try {
      const res = await callFledxApi<{ prunedCount?: number }>(
        'adminUpdateTrackingRetentionPolicy',
        policyForm,
        'admin'
      );
      if (res.success) {
        setPolicyFeedback(`Policy saved (${res.data?.prunedCount ?? 0} expired history point(s) cleaned).`);
        await Promise.all([loadAlerts(), loadLiveTracking()]);
      } else {
        setPolicyFeedback(res.message || 'Failed to save policy.');
      }
    } finally {
      setSavingPolicy(false);
    }
  };

  const currentPlaybackPoint =
    normalizedRoutePoints.length > 0
      ? normalizedRoutePoints[Math.min(playbackIdx, normalizedRoutePoints.length - 1)]
      : null;

  return (
    <div className="space-y-5">
      {/* Header & Sub-Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#102139] flex items-center gap-2">
            <Navigation className="w-6 h-6 text-[#16C5AC]" />
            <span>Live Rider GPS Tracking &amp; Fleet Intelligence</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time duty locations, green/yellow/red health status, route playback, and uninstall/GPS alerts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'live', label: 'Live Fleet Map', icon: MapPin },
              { id: 'history', label: 'Route History & Playback', icon: Route },
              {
                id: 'alerts',
                label:
                  summary.openAlertsCount > 0
                    ? `Alerts & Policy (${summary.openAlertsCount})`
                    : 'Alerts & Policy',
                icon: AlertTriangle,
              },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`h-9 px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-colors ${
                subTab === t.id
                  ? 'bg-[#102139] text-white border-[#102139]'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <t.icon className="w-3.5 h-3.5 text-[#16C5AC]" />
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Registered Fleet', value: summary.totalRiders, tone: 'text-[#102139] bg-white border-slate-200' },
          { label: 'Location Updating', value: summary.onlineGreenCount, tone: 'text-emerald-900 bg-emerald-50 border-emerald-200' },
          { label: 'Location Delayed', value: summary.delayedYellowCount, tone: 'text-amber-900 bg-amber-50 border-amber-200' },
          { label: 'Last Known / Unreachable', value: summary.offlineRedCount, tone: 'text-red-900 bg-red-50 border-red-200' },
          { label: 'Setup Required', value: allRiders.filter((r) => r.classification.detailedStatus === 'TRACKING_SETUP_REQUIRED').length, tone: 'text-slate-900 bg-slate-50 border-slate-300' },
          { label: 'Open Alerts', value: summary.openAlertsCount, tone: 'text-rose-900 bg-rose-50 border-rose-200' },
        ].map((k) => (
          <div key={k.label} className={`rounded-2xl border px-3.5 py-2.5 ${k.tone}`}>
            <div className="text-[11px] font-semibold opacity-80">{k.label}</div>
            <div className="font-mono-num text-xl font-extrabold mt-0.5">{k.value}</div>
          </div>
        ))}
      </div>

      {/* SUB-TAB 1: LIVE FLEET MAP */}
      {subTab === 'live' && (
        <div className="space-y-4">
          {/* Controls Bar */}
          <div className="bg-white rounded-2xl border border-slate-200 p-3.5 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              <div className="relative flex-1 min-w-[220px] max-w-sm">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Rider Name, ID, Bike # or Mobile..."
                  className="w-full h-9 pl-9 pr-3 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#16C5AC]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1">
                {(
                  [
                    { id: 'ALL', label: 'All' },
                    { id: 'ONLINE', label: 'Updating' },
                    { id: 'DELAYED', label: 'Delayed' },
                    { id: 'OFFLINE', label: 'Last Known' },
                    { id: 'PERMISSION_REVOKED', label: 'Permission / GPS Off' },
                    { id: 'SETUP_REQUIRED', label: 'Setup Required' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilterMode(f.id)}
                    className={`h-8 px-2.5 rounded-lg text-[11px] font-bold border transition-colors ${
                      filterMode === f.id
                        ? 'bg-[#102139] text-white border-[#102139]'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={focusedRiderId}
                onChange={(e) => {
                  setFocusedRiderId(e.target.value);
                  setFocusTrigger((n) => n + 1);
                }}
                aria-label="Track individual rider"
                className="h-9 px-2.5 rounded-xl border border-slate-200 text-xs bg-white text-[#102139]"
              >
                <option value="">Fit All Riders ({summary.withCoordinatesCount})</option>
                {allRiders.map((r) => (
                  <option key={r.Rider_ID} value={r.Rider_ID}>
                    {r.Rider_ID} · {r.Rider_Name} ({r.Bike_Number || 'No Bike'})
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setAutoRefresh((v) => !v)}
                className={`h-9 px-3 rounded-xl text-xs font-bold border ${
                  autoRefresh
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-slate-50 text-slate-600 border-slate-200'
                }`}
              >
                Auto 15s: {autoRefresh ? 'ON' : 'OFF'}
              </button>

              <button
                type="button"
                onClick={() => void loadLiveTracking(true)}
                disabled={loadingLive}
                className="h-9 px-3 rounded-xl bg-[#16C5AC] hover:bg-[#13b099] text-[#102139] text-xs font-bold flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingLive ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {liveError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{liveError}</span>
              </div>
              <button
                type="button"
                onClick={() => void loadLiveTracking(true)}
                className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-[11px] font-bold shrink-0"
              >
                Retry
              </button>
            </div>
          )}

          {/* Map + Fleet List Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-8 space-y-2">
              {(() => {
                const leafletLive = (
                  <AdminLeafletMap
                    mode="LIVE"
                    riders={riders}
                    focusedRiderId={focusedRiderId}
                    focusTrigger={focusTrigger}
                    onSelectRider={(id) => void openRiderProfile(id)}
                    onFitAll={() => {
                      setFocusedRiderId('');
                      setFocusTrigger((n) => n + 1);
                    }}
                  />
                );
                if (!useGoogleMaps || mapsUnavailable || !MAPS_API_KEY) return leafletLive;
                return (
                  <MapsProviderErrorBoundary fallback={leafletLive} onCaughtError={() => setMapsUnavailable(true)}>
                    <div className="w-full h-[480px] rounded-2xl overflow-hidden border border-slate-200 shadow-xs bg-slate-100">
                      <APIProvider
                        apiKey={MAPS_API_KEY}
                        onError={() => setMapsUnavailable(true)}
                      >
                        <GoogleMap
                          defaultCenter={DEFAULT_CENTER}
                          defaultZoom={11}
                          mapId="DEMO_MAP_ID"
                          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                          gestureHandling="greedy"
                          className="w-full h-full"
                        >
                          <FleetCameraController
                            riders={riders}
                            focusedRiderId={focusedRiderId}
                            focusTrigger={focusTrigger}
                          />
                          {riders
                            .filter((r) => r.Latitude !== null && r.Longitude !== null)
                            .map((r) => (
                              <AdvancedMarker
                                key={r.Rider_ID}
                                position={{ lat: r.Latitude!, lng: r.Longitude! }}
                                onClick={() => void openRiderProfile(r.Rider_ID)}
                              >
                                <RiderPinBadge rider={r} isSelected={focusedRiderId === r.Rider_ID} />
                              </AdvancedMarker>
                            ))}
                        </GoogleMap>
                      </APIProvider>
                    </div>
                  </MapsProviderErrorBoundary>
                );
              })()}

              {MAPS_API_KEY && !mapsUnavailable && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setUseGoogleMaps((v) => !v)}
                    className="text-[11px] font-bold text-[#0F766E] hover:underline"
                  >
                    Switch map engine: {useGoogleMaps ? 'Use OpenStreetMap / Satellite' : 'Use Google Maps'}
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 px-1">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    Green: Online &amp; Live GPS
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    Yellow: Delayed / Permission Denied
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-600" />
                    Red: Offline / Unreachable
                  </span>
                </div>
                {generatedAt && (
                  <span className="font-mono-num">Snapshot: {generatedAt}</span>
                )}
              </div>
            </div>

            {/* Right Rider List Panel */}
            <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 flex flex-col max-h-[500px]">
              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                <h2 className="font-display font-bold text-sm text-[#102139] flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#16C5AC]" />
                  <span>Tracked Riders ({riders.length})</span>
                </h2>
                <span className="text-[11px] text-slate-500">Click rider for profile</span>
              </div>

              <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
                {riders.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500">
                    No riders match the selected search or status filter.
                  </div>
                ) : (
                  riders.map((r) => {
                    const acc = getStatusAccent(r.classification.color);
                    return (
                      <div
                        key={r.Rider_ID}
                        className={`p-3 hover:bg-slate-50 transition-colors ${
                          focusedRiderId === r.Rider_ID ? 'bg-teal-50/60' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => void openRiderProfile(r.Rider_ID)}
                            className="flex items-start gap-2.5 text-left min-w-0 flex-1"
                          >
                            <div className={`relative w-10 h-10 rounded-full overflow-hidden border-2 shrink-0 ${acc.ring}`}>
                              {r.ProfilePhotoFileID ? (
                                <SecureFileImage
                                  fileId={r.ProfilePhotoFileID}
                                  scope="admin"
                                  fallbackSrc="/assets/images/rider_avatar_default_1794775314769.jpg"
                                  alt={r.Rider_Name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full bg-[#102139] text-white text-xs font-bold flex items-center justify-center">
                                  {r.Rider_Name.slice(0, 2).toUpperCase()}
                                </div>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-bold text-[#102139] truncate">{r.Rider_Name}</span>
                                <span className="font-mono-num text-[10px] font-bold text-slate-500">
                                  #{r.Rider_ID}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-600 font-mono-num truncate">
                                Bike: {r.Bike_Number || 'Unassigned'} · {r.Mobile_Number || 'No Mobile'}
                              </div>
                              <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${acc.badge}`}>
                                  {r.classification.label}
                                </span>
                                {r.Approval_Status && r.Approval_Status !== 'APPROVED' && (
                                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded border bg-slate-100 text-slate-700 border-slate-300">
                                    {r.Approval_Status}
                                  </span>
                                )}
                                <span className="text-[10px] font-mono-num text-slate-600">
                                  {r.Duty_Status}
                                </span>
                                {r.Speed > 0 && (
                                  <span className="text-[10px] font-mono-num font-bold text-[#0F766E]">
                                    {r.Speed.toFixed(1)} km/h
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] text-slate-400 font-mono-num mt-0.5 truncate">
                                GPS: {r.Location_Timestamp || 'Unavailable'} · Last Seen: {r.Last_Seen || r.Last_Heartbeat || 'Never'}
                              </div>
                            </div>
                          </button>

                          <div className="flex flex-col gap-1 shrink-0">
                            {r.Latitude !== null && r.Longitude !== null && (
                              <button
                                type="button"
                                onClick={() => {
                                  setFocusedRiderId(r.Rider_ID);
                                  setFocusTrigger((n) => n + 1);
                                }}
                                title="Center on map"
                                className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-100 text-[#102139]"
                              >
                                <Crosshair className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setHistoryQuery(r.Rider_ID);
                                setSubTab('history');
                                void loadRouteHistory(r.Rider_ID, historyDate);
                              }}
                              title="Route history"
                              className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-100 text-[#0F766E]"
                            >
                              <History className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: ROUTE HISTORY & PLAYBACK */}
      {subTab === 'history' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col gap-3">
            <div className="flex flex-col lg:flex-row lg:items-end gap-3">
              <div className="flex-1 min-w-[200px]">
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Rider ID or Bike Number
                </label>
                <input
                  type="text"
                  value={historyQuery}
                  onChange={(e) => setHistoryQuery(e.target.value)}
                  placeholder="e.g. 1001 or DXB-55412"
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs font-mono-num"
                />
              </div>

              <div className="w-full sm:w-40">
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Single Date</label>
                <input
                  type="date"
                  value={historyDate}
                  onChange={(e) => {
                    setHistoryDate(e.target.value);
                    setHistoryStartDate('');
                    setHistoryEndDate('');
                  }}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs font-mono-num"
                />
              </div>

              <div className="w-full sm:w-40">
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Range From</label>
                <input
                  type="date"
                  value={historyStartDate}
                  onChange={(e) => setHistoryStartDate(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs font-mono-num"
                />
              </div>

              <div className="w-full sm:w-40">
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Range To</label>
                <input
                  type="date"
                  value={historyEndDate}
                  onChange={(e) => setHistoryEndDate(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs font-mono-num"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const today = formatDubaiDateKey();
                    setHistoryDate(today);
                    setHistoryStartDate('');
                    setHistoryEndDate('');
                    void loadRouteHistory(historyQuery, today, 1, historyPageSize, { startDate: '', endDate: '' });
                  }}
                  className="h-10 px-3 rounded-xl border border-slate-200 text-xs font-bold text-[#102139] hover:bg-slate-50"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const yest = formatDubaiDateKey(Date.now() - 86_400_000);
                    setHistoryDate(yest);
                    setHistoryStartDate('');
                    setHistoryEndDate('');
                    void loadRouteHistory(historyQuery, yest, 1, historyPageSize, { startDate: '', endDate: '' });
                  }}
                  className="h-10 px-3 rounded-xl border border-slate-200 text-xs font-bold text-[#102139] hover:bg-slate-50"
                >
                  Yesterday
                </button>
                <button
                  type="button"
                  disabled={loadingHistory}
                  onClick={() => void loadRouteHistory()}
                  className="h-10 px-4 rounded-xl bg-[#102139] text-white text-xs font-bold flex items-center gap-1.5 hover:bg-[#1a3354] disabled:opacity-60"
                >
                  {loadingHistory ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                  <span>Load Route</span>
                </button>
              </div>
            </div>
          </div>

          {historyError && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              {historyError}
            </div>
          )}

          {historySummary && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {[
                { label: 'Rider / Bike', value: `${historyMeta?.riderId || '-'} · ${historyMeta?.bikeNumber || '-'}` },
                { label: 'Distance', value: `${historySummary.totalDistanceKm.toFixed(2)} km` },
                { label: 'Duration / Stops', value: `${historySummary.durationMinutes.toFixed(1)} min · ${historyStops.length} stop${historyStops.length === 1 ? '' : 's'}` },
                { label: 'Max / Avg Speed', value: `${historySummary.maxSpeedKmh.toFixed(1)} / ${historySummary.avgSpeedKmh.toFixed(1)} km/h` },
                {
                  label: 'Starting Location',
                  value: historySummary.startPoint
                    ? `${historySummary.startPoint.latitude.toFixed(4)}, ${historySummary.startPoint.longitude.toFixed(4)}`
                    : 'N/A',
                },
                {
                  label: 'Ending Location',
                  value: historySummary.endPoint
                    ? `${historySummary.endPoint.latitude.toFixed(4)}, ${historySummary.endPoint.longitude.toFixed(4)}`
                    : 'N/A',
                },
              ].map((s) => (
                <div key={s.label} className="bg-white rounded-2xl border border-slate-200 p-3">
                  <div className="text-[11px] text-slate-500">{s.label}</div>
                  <div className="font-mono-num text-xs font-extrabold text-[#102139] mt-0.5 truncate">{s.value}</div>
                </div>
              ))}
            </div>
          )}

          <div className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-3">
            <AdminLeafletMap
              mode="ROUTE"
              routePoints={normalizedRoutePoints}
              stops={historyStops}
              playbackIndex={playbackIdx}
            />

            {/* Playback Timeline Scrubber */}
            <div className="bg-slate-50 rounded-xl border border-slate-200 p-3 flex flex-col md:flex-row md:items-center gap-3">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={normalizedRoutePoints.length <= 1}
                  onClick={() => {
                    if (playbackIdx >= normalizedRoutePoints.length - 1) setPlaybackIdx(0);
                    setIsPlaying((p) => !p);
                  }}
                  className="h-9 px-3 rounded-lg bg-[#102139] text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-40"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isPlaying ? 'Pause' : 'Play Route'}</span>
                </button>
                <button
                  type="button"
                  disabled={normalizedRoutePoints.length === 0}
                  onClick={() => {
                    setIsPlaying(false);
                    setPlaybackIdx(0);
                  }}
                  className="h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-700"
                  aria-label="Reset playback"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                {([1, 2, 5] as const).map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => setPlaybackSpeed(spd)}
                    className={`h-9 px-2.5 rounded-lg text-xs font-mono-num font-bold border ${
                      playbackSpeed === spd
                        ? 'bg-[#16C5AC]/20 border-[#16C5AC] text-[#102139]'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>

              <div className="flex-1 flex items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={Math.max(0, normalizedRoutePoints.length - 1)}
                  value={Math.min(playbackIdx, Math.max(0, normalizedRoutePoints.length - 1))}
                  onChange={(e) => {
                    setIsPlaying(false);
                    setPlaybackIdx(Number(e.target.value));
                  }}
                  disabled={normalizedRoutePoints.length <= 1}
                  className="w-full accent-[#16C5AC]"
                />
                <span className="font-mono-num text-[11px] font-bold text-slate-600 whitespace-nowrap">
                  {normalizedRoutePoints.length > 0 ? `${playbackIdx + 1}/${normalizedRoutePoints.length}` : '0/0'}
                </span>
              </div>

              {currentPlaybackPoint && (
                <div className="text-[11px] font-mono-num text-slate-700 bg-white px-2.5 py-1.5 rounded-lg border border-slate-200 whitespace-nowrap">
                  {currentPlaybackPoint.ts} · {currentPlaybackPoint.speed.toFixed(1)} km/h
                </div>
              )}
            </div>

            {/* Paginated History Controls */}
            {historyPagination.totalPoints > 0 && (
              <div className="bg-slate-50 rounded-xl border border-slate-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="text-slate-600 font-mono-num">
                  Showing <span className="font-bold text-[#102139]">{historyPoints.length}</span> of{' '}
                  <span className="font-bold text-[#102139]">{historyPagination.totalPoints}</span> recorded GPS points · Page{' '}
                  <span className="font-bold text-[#102139]">{historyPagination.page}</span> / {historyPagination.totalPages}
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={historyPageSize}
                    onChange={(e) => {
                      const nextSize = Number(e.target.value);
                      setHistoryPageSize(nextSize);
                      void loadRouteHistory(historyQuery, historyDate, 1, nextSize);
                    }}
                    aria-label="History points per page"
                    className="h-8 px-2 rounded-lg border border-slate-300 bg-white text-[11px] font-mono-num"
                  >
                    <option value={50}>50 / page</option>
                    <option value={100}>100 / page</option>
                    <option value={250}>250 / page</option>
                  </select>
                  <button
                    type="button"
                    disabled={loadingHistory || historyPage <= 1}
                    onClick={() => void loadRouteHistory(historyQuery, historyDate, historyPage - 1, historyPageSize)}
                    className="h-8 px-3 rounded-lg border border-slate-300 bg-white text-[#102139] font-bold text-[11px] disabled:opacity-40"
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={loadingHistory || !historyPagination.hasMore}
                    onClick={() => void loadRouteHistory(historyQuery, historyDate, historyPage + 1, historyPageSize)}
                    className="h-8 px-3 rounded-lg border border-slate-300 bg-white text-[#102139] font-bold text-[11px] disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}

            {/* Stopped Locations Table */}
            <div className="border-t border-slate-100 pt-3 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-sm text-[#102139] flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-amber-500" />
                  <span>Detected Stopped Locations ({historyStops.length})</span>
                </h3>
                <span className="text-[11px] text-slate-500 font-mono-num">
                  Rule: ≤{thresholds.stopRadiusMeters}m for ≥{thresholds.minStopMinutes} min · Acc ≤{thresholds.maxAccuracyMeters}m
                </span>
              </div>
              {historyStops.length === 0 ? (
                <p className="text-xs text-slate-500 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-200">
                  No stops met the configured radius and duration threshold for this route.
                </p>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                      <tr>
                        <th className="py-2 px-3">Stop</th>
                        <th className="py-2 px-3">Coordinates</th>
                        <th className="py-2 px-3">Start Time</th>
                        <th className="py-2 px-3">End Time</th>
                        <th className="py-2 px-3">Duration</th>
                        <th className="py-2 px-3">Avg Accuracy</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono-num">
                      {historyStops.map((st, idx) => (
                        <tr key={`${st.startTime}-${idx}`} className="hover:bg-slate-50">
                          <td className="py-2 px-3 font-bold text-amber-700">S{idx + 1}</td>
                          <td className="py-2 px-3">
                            <a
                              href={`https://www.google.com/maps?q=${st.latitude},${st.longitude}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#0F766E] hover:underline font-bold inline-flex items-center gap-1"
                            >
                              <span>
                                {st.latitude.toFixed(5)}, {st.longitude.toFixed(5)}
                              </span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </td>
                          <td className="py-2 px-3">{st.startTime}</td>
                          <td className="py-2 px-3">{st.endTime}</td>
                          <td className="py-2 px-3 font-bold text-[#102139]">{st.durationMinutes.toFixed(1)} min</td>
                          <td className="py-2 px-3">{st.avgAccuracyM !== null ? `±${st.avgAccuracyM}m` : 'N/A'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: TRACKING ALERTS & RETENTION POLICY */}
      {subTab === 'alerts' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <form
            onSubmit={handleSavePolicy}
            className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 space-y-3 h-fit"
          >
            <h2 className="font-display font-bold text-sm text-[#102139] flex items-center gap-1.5">
              <Settings className="w-4 h-4 text-[#16C5AC]" />
              <span>Retention &amp; Health Thresholds</span>
            </h2>
            <p className="text-[11px] text-slate-500">
              Location points older than the retention window are pruned cleanly without losing current live coordinates.
            </p>

            <div>
              <label className="block text-xs font-semibold text-[#102139] mb-1">
                Location History Retention (Days)
              </label>
              <input
                type="number"
                min={1}
                max={365}
                value={policyForm.retentionDays}
                onChange={(e) => setPolicyForm({ ...policyForm, retentionDays: Number(e.target.value) })}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs font-mono-num"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#102139] mb-1">
                Yellow Delayed Threshold (Seconds without GPS)
              </label>
              <input
                type="number"
                min={30}
                max={3600}
                value={policyForm.delayedGpsSeconds}
                onChange={(e) => setPolicyForm({ ...policyForm, delayedGpsSeconds: Number(e.target.value) })}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs font-mono-num"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#102139] mb-1">
                Red Offline Timeout (Seconds without Heartbeat)
              </label>
              <input
                type="number"
                min={60}
                max={7200}
                value={policyForm.offlineHeartbeatSeconds}
                onChange={(e) => setPolicyForm({ ...policyForm, offlineHeartbeatSeconds: Number(e.target.value) })}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs font-mono-num"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100">
              <div>
                <label className="block text-[11px] font-semibold text-[#102139] mb-1">
                  Moving Interval (s)
                </label>
                <input
                  type="number"
                  min={10}
                  max={120}
                  value={policyForm.movingIntervalSeconds}
                  onChange={(e) => setPolicyForm({ ...policyForm, movingIntervalSeconds: Number(e.target.value) })}
                  className="w-full h-9 px-2.5 rounded-xl border border-slate-200 text-xs font-mono-num"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#102139] mb-1">
                  Stationary Interval (s)
                </label>
                <input
                  type="number"
                  min={30}
                  max={600}
                  value={policyForm.stationaryIntervalSeconds}
                  onChange={(e) => setPolicyForm({ ...policyForm, stationaryIntervalSeconds: Number(e.target.value) })}
                  className="w-full h-9 px-2.5 rounded-xl border border-slate-200 text-xs font-mono-num"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#102139] mb-1">
                  Stop Radius (m)
                </label>
                <input
                  type="number"
                  min={10}
                  max={250}
                  value={policyForm.stopRadiusMeters}
                  onChange={(e) => setPolicyForm({ ...policyForm, stopRadiusMeters: Number(e.target.value) })}
                  className="w-full h-9 px-2.5 rounded-xl border border-slate-200 text-xs font-mono-num"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#102139] mb-1">
                  Min Stop (min)
                </label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={policyForm.minStopMinutes}
                  onChange={(e) => setPolicyForm({ ...policyForm, minStopMinutes: Number(e.target.value) })}
                  className="w-full h-9 px-2.5 rounded-xl border border-slate-200 text-xs font-mono-num"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-[11px] font-semibold text-[#102139] mb-1">
                  Max GPS Accuracy for Stop Detection (m)
                </label>
                <input
                  type="number"
                  min={10}
                  max={500}
                  value={policyForm.maxAccuracyMeters}
                  onChange={(e) => setPolicyForm({ ...policyForm, maxAccuracyMeters: Number(e.target.value) })}
                  className="w-full h-9 px-2.5 rounded-xl border border-slate-200 text-xs font-mono-num"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="submit"
                disabled={savingPolicy}
                className="flex-1 h-10 rounded-xl bg-[#102139] text-white text-xs font-bold hover:bg-[#1a3354] disabled:opacity-50"
              >
                {savingPolicy ? 'Saving...' : 'Save Policy & Prune'}
              </button>
              <button
                type="button"
                disabled={savingPolicy}
                onClick={() => void handleRunSweep()}
                className="h-10 px-3 rounded-xl border border-slate-300 text-xs font-bold text-[#102139] hover:bg-slate-50"
              >
                Run Health Sweep
              </button>
            </div>

            {policyFeedback && (
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-900">
                {policyFeedback}
              </div>
            )}
          </form>

          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-display font-bold text-sm text-[#102139] flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-red-600" />
                <span>Tracking, Offline &amp; Uninstall Signals ({alerts.length})</span>
              </h2>
              <button
                type="button"
                onClick={() => void loadAlerts()}
                className="text-xs font-bold text-[#0F766E] hover:underline flex items-center gap-1"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingAlerts ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-2.5 px-3">Rider</th>
                    <th className="py-2.5 px-3">Type</th>
                    <th className="py-2.5 px-3">Details</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {alerts.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-500">
                        No GPS or connectivity alerts recorded.
                      </td>
                    </tr>
                  ) : (
                    alerts.map((a) => (
                      <tr key={a.Alert_ID} className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => void openRiderProfile(a.Rider_ID)}
                            className="font-bold text-[#102139] hover:underline text-left"
                          >
                            {a.Rider_Name || a.Rider_ID}
                            <span className="block font-mono-num text-[10px] text-slate-500">
                              #{a.Rider_ID} {a.Bike_Number ? `· ${a.Bike_Number}` : ''}
                            </span>
                          </button>
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="font-mono-num font-bold text-[11px] text-[#102139]">
                            {a.Alert_Type}
                          </span>
                          <span className="block text-[10px] text-slate-500">{a.Severity}</span>
                        </td>
                        <td className="py-2.5 px-3 max-w-xs text-slate-700">
                          <div>{a.Message}</div>
                          <div className="text-[10px] font-mono-num text-slate-400 mt-0.5">{a.Created_At}</div>
                        </td>
                        <td className="py-2.5 px-3">
                          <StatusBadge status={a.Alert_Status} size="xs" />
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          {a.Alert_Status !== 'RESOLVED' && (
                            <div className="flex items-center gap-1.5">
                              {a.Alert_Status === 'OPEN' && (
                                <button
                                  type="button"
                                  onClick={() => void handleAckAlert(a.Alert_ID, 'ACKNOWLEDGED')}
                                  className="px-2 py-1 rounded bg-amber-100 text-amber-900 font-bold text-[10px]"
                                >
                                  Ack
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => void handleAckAlert(a.Alert_ID, 'RESOLVED')}
                                className="px-2 py-1 rounded bg-emerald-100 text-emerald-900 font-bold text-[10px]"
                              >
                                Resolve
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* COMPLETE RIDER TRACKER PROFILE MODAL */}
      {profileRiderId && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex justify-end"
          onClick={() => setProfileRiderId(null)}
        >
          <div
            className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#102139] text-white px-5 py-4 flex items-center justify-between shrink-0">
              <div className="min-w-0">
                <div className="text-[11px] font-mono-num text-[#16C5AC] font-bold">
                  COMPLETE RIDER TRACKER PROFILE · #{profileRiderId}
                </div>
                <h2 className="font-display font-bold text-lg truncate">
                  {profileData?.rider?.FullName || 'Loading Rider...'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setProfileRiderId(null)}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200"
                aria-label="Close profile"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {loadingProfile ? (
                <div className="py-16 flex flex-col items-center justify-center gap-2 text-xs text-slate-500">
                  <Loader2 className="w-6 h-6 animate-spin text-[#16C5AC]" />
                  <span>Loading complete rider telemetry, equipment &amp; permits...</span>
                </div>
              ) : profileError ? (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
                  {profileError}
                </div>
              ) : profileData ? (
                <>
                  {/* Identity & Live Health Header */}
                  <div className="flex items-start gap-4 bg-slate-50 rounded-2xl p-4 border border-slate-200">
                    <SecureFileImage
                      fileId={profileData.rider.ProfilePhotoFileID}
                      scope="admin"
                      fallbackSrc="/assets/images/rider_avatar_default_1794775314769.jpg"
                      alt={String(profileData.rider.FullName)}
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-[#16C5AC] shrink-0 bg-white"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                            getStatusAccent(profileData.classification.color).badge
                          }`}
                        >
                          {profileData.classification.label}
                        </span>
                        <StatusBadge status={String(profileData.liveLocation?.Duty_Status || 'OFF_DUTY')} size="xs" />
                      </div>
                      <p className="text-xs text-slate-600">{profileData.classification.statusReason}</p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            const rid = String(profileData.rider.RiderID || profileRiderId);
                            setProfileRiderId(null);
                            setHistoryQuery(rid);
                            setSubTab('history');
                            void loadRouteHistory(rid, historyDate);
                          }}
                          className="h-8 px-3 rounded-lg bg-[#102139] text-white text-[11px] font-bold inline-flex items-center gap-1.5"
                        >
                          <Route className="w-3.5 h-3.5 text-[#16C5AC]" />
                          <span>Open Route History</span>
                        </button>
                        {onOpenFullRiderProfile && (
                          <button
                            type="button"
                            onClick={() => {
                              const rid = String(profileData.rider.RiderID || profileRiderId);
                              setProfileRiderId(null);
                              onOpenFullRiderProfile(rid);
                            }}
                            className="h-8 px-3 rounded-lg bg-[#16C5AC] text-[#102139] text-[11px] font-bold inline-flex items-center gap-1.5 hover:bg-[#13b099]"
                          >
                            <ArrowRight className="w-3.5 h-3.5" />
                            <span>Open Complete Rider Profile</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Live GPS & Heartbeat Telemetry */}
                  <div className="rounded-2xl border border-slate-200 p-4 space-y-2.5">
                    <h3 className="font-display font-bold text-sm text-[#102139]">
                      Live GPS &amp; App Heartbeat
                    </h3>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-slate-50 p-2.5 rounded-xl">
                        <span className="text-[11px] text-slate-500 block">Current GPS Coordinates</span>
                        <span className="font-mono-num font-bold text-[#102139]">
                          {profileData.liveLocation?.Latitude
                            ? `${Number(profileData.liveLocation.Latitude).toFixed(5)}, ${Number(
                                profileData.liveLocation.Longitude
                              ).toFixed(5)}`
                            : 'No coordinates'}
                        </span>
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-xl">
                        <span className="text-[11px] text-slate-500 block">Current Speed</span>
                        <span className="font-mono-num font-bold text-[#102139]">
                          {Number(profileData.liveLocation?.Speed || 0).toFixed(1)} km/h
                        </span>
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-xl">
                        <span className="text-[11px] text-slate-500 block">Last GPS Update</span>
                        <span className="font-mono-num text-[#102139]">
                          {String(profileData.liveLocation?.Location_Timestamp || profileData.deviceStatus?.Last_GPS_Update || 'N/A')}
                        </span>
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-xl">
                        <span className="text-[11px] text-slate-500 block">Last App Heartbeat</span>
                        <span className="font-mono-num text-[#102139]">
                          {String(profileData.deviceStatus?.Last_Heartbeat || profileData.liveLocation?.Last_Heartbeat || 'N/A')}
                        </span>
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-xl">
                        <span className="text-[11px] text-slate-500 block">GPS Permission / Platform</span>
                        <span className="font-semibold text-[#102139]">
                          {String(profileData.deviceStatus?.GPS_Permission_Status || 'UNKNOWN')} ·{' '}
                          {String(profileData.deviceStatus?.Device_Platform || 'Web')}
                        </span>
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-xl">
                        <span className="text-[11px] text-slate-500 block">Registration Date</span>
                        <span className="font-mono-num font-semibold text-[#102139]">
                          {String(profileData.rider.RegistrationDate || profileData.rider.CreatedAt || 'N/A')}
                        </span>
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-xl">
                        <span className="text-[11px] text-slate-500 block">Push Token Status</span>
                        <span className="font-semibold text-[#102139]">
                          {String(profileData.deviceStatus?.Push_Token_Status || 'UNKNOWN')}
                        </span>
                      </div>
                    </div>
                    {profileData.liveLocation?.Latitude && (
                      <a
                        href={`https://www.google.com/maps?q=${profileData.liveLocation.Latitude},${profileData.liveLocation.Longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F766E] hover:underline"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open Coordinates in Google Maps</span>
                      </a>
                    )}
                  </div>

                  {/* Numbers, SIM, Helmet & Box Details */}
                  <div className="rounded-2xl border border-slate-200 p-4 space-y-2.5">
                    <h3 className="font-display font-bold text-sm text-[#102139]">
                      Numbers, SIM, Helmet &amp; Box Details
                    </h3>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-slate-50 p-2.5 rounded-xl">
                        <span className="text-[11px] text-slate-500 block">Company Number</span>
                        <span className="font-mono-num font-bold text-[#102139]">
                          {profileData.rider.Company_Number || profileData.rider.Mobile || 'Not Set'}
                        </span>
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-xl">
                        <span className="text-[11px] text-slate-500 block">Personal Number</span>
                        <span className="font-mono-num font-bold text-[#102139]">
                          {profileData.rider.Personal_Number || 'Not Set'}
                        </span>
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-xl">
                        <span className="text-[11px] text-slate-500 block">SIM Type &amp; Assignment</span>
                        <span className="font-semibold text-[#102139]">
                          {profileData.rider.SIM_Type || profileData.equipment.sim?.Brand || 'N/A'}
                          {profileData.equipment.sim?.Equipment_ID ? ` (${profileData.equipment.sim.Equipment_ID})` : ''}
                        </span>
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-xl">
                        <span className="text-[11px] text-slate-500 block">Helmet Details</span>
                        <span className="font-semibold text-[#102139]">
                          {profileData.equipment.helmet?.Brand || profileData.rider.Helmet_Brand || 'N/A'}
                          {profileData.equipment.helmet?.Equipment_ID ? ` (${profileData.equipment.helmet.Equipment_ID})` : ''}
                        </span>
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-xl col-span-2">
                        <span className="text-[11px] text-slate-500 block">Box Details</span>
                        <span className="font-semibold text-[#102139]">
                          {profileData.equipment.box?.Brand || profileData.rider.Box_Brand || 'N/A'}
                          {profileData.equipment.box?.Equipment_ID ? ` (${profileData.equipment.box.Equipment_ID})` : ''}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Assigned Bike, Permits & Documents */}
                  <div className="rounded-2xl border border-slate-200 p-4 space-y-3">
                    <h3 className="font-display font-bold text-sm text-[#102139]">
                      Assigned Bike, Rider Permit, Bike Permit &amp; Documents
                    </h3>
                    {profileData.assignedBike ? (
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 text-xs flex items-center justify-between gap-2">
                        <div>
                          <div className="font-bold text-[#102139]">
                            {profileData.assignedBike.BikeBrand} {profileData.assignedBike.BikeModel} ·{' '}
                            <span className="font-mono-num">{profileData.assignedBike.RegistrationNumber}</span>
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono-num">
                            Odometer: {profileData.assignedBike.CurrentKM} KM · Mulkiya Exp:{' '}
                            {profileData.assignedBike.MulkiyaExpiry || 'Not Set'}
                          </div>
                        </div>
                        {profileData.assignedBike.MulkiyaFileID && (
                          <a
                            href={getSecureFileUrl(String(profileData.assignedBike.MulkiyaFileID), 'admin')}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] font-bold text-[#0F766E] hover:underline shrink-0"
                          >
                            View Mulkiya
                          </a>
                        )}
                      </div>
                    ) : (
                      <div className="text-xs text-slate-500">No active bike assigned.</div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="text-[11px] font-bold text-slate-600">Rider Permit</div>
                        {profileData.permits.riderPermit ? (
                          <div className="mt-1 space-y-1">
                            <div className="font-mono-num font-bold text-[#102139]">
                              {profileData.permits.riderPermit.Permit_Number || profileData.permits.riderPermit.Document_ID}
                            </div>
                            <div className="text-[11px] text-slate-500 font-mono-num">
                              Exp: {profileData.permits.riderPermit.Expiry_Date || 'N/A'}
                            </div>
                            {(profileData.permits.riderPermit.File_ID || profileData.permits.riderPermit.Drive_File_ID) && (
                              <button
                                type="button"
                                onClick={() =>
                                  void downloadSecureFile(
                                    String(profileData.permits.riderPermit!.Drive_File_ID || profileData.permits.riderPermit!.File_ID),
                                    'admin',
                                    `Rider_Permit_${profileData.rider.RiderID}`
                                  )
                                }
                                className="text-[11px] font-bold text-[#0F766E] hover:underline inline-flex items-center gap-1"
                              >
                                <Download className="w-3 h-3" />
                                <span>Download Permit</span>
                              </button>
                            )}
                          </div>
                        ) : (
                          <div className="text-[11px] text-slate-400 mt-1">No Rider Permit uploaded</div>
                        )}
                      </div>

                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                        <div className="text-[11px] font-bold text-slate-600">Bike Permit</div>
                        {profileData.permits.bikePermit ? (
                          <div className="mt-1 space-y-1">
                            <div className="font-mono-num font-bold text-[#102139]">
                              {profileData.permits.bikePermit.Document_Number || profileData.permits.bikePermit.Document_ID}
                            </div>
                            <div className="text-[11px] text-slate-500 font-mono-num">
                              Exp: {profileData.permits.bikePermit.Expiry_Date || 'N/A'}
                            </div>
                            {(profileData.permits.bikePermit.File_ID || profileData.permits.bikePermit.Drive_File_ID) && (
                              <button
                                type="button"
                                onClick={() =>
                                  void downloadSecureFile(
                                    String(profileData.permits.bikePermit!.Drive_File_ID || profileData.permits.bikePermit!.File_ID),
                                    'admin',
                                    `Bike_Permit_${profileData.assignedBike?.RegistrationNumber || profileData.rider.RiderID}`
                                  )
                                }
                                className="text-[11px] font-bold text-[#0F766E] hover:underline inline-flex items-center gap-1"
                              >
                                <Download className="w-3 h-3" />
                                <span>Download Permit</span>
                              </button>
                            )}
                          </div>
                        ) : (
                          <div className="text-[11px] text-slate-400 mt-1">No Bike Permit uploaded</div>
                        )}
                      </div>
                    </div>

                    {/* All Active Rider & Bike Documents */}
                    {(profileData.documents.riderDocuments.length > 0 ||
                      profileData.documents.legacyRiderDocs.length > 0 ||
                      profileData.documents.bikeDocuments.length > 0) && (
                      <div className="space-y-1.5 pt-1">
                        <div className="text-[11px] font-bold text-slate-600">Linked Documents</div>
                        <div className="flex flex-wrap gap-1.5">
                          {[
                            ...profileData.documents.riderDocuments.map((d) => ({
                              id: String(d.Document_ID),
                              label: String(d.Document_Category),
                              fileId: String(d.Drive_File_ID || d.File_ID || ''),
                            })),
                            ...profileData.documents.legacyRiderDocs.map((d) => ({
                              id: String(d.DocumentID),
                              label: String(d.DocumentType),
                              fileId: String(d.DriveFileID || d.File_ID || ''),
                            })),
                            ...profileData.documents.bikeDocuments.map((d) => ({
                              id: String(d.Document_ID),
                              label: `Bike: ${String(d.Document_Category)}`,
                              fileId: String(d.Drive_File_ID || d.File_ID || ''),
                            })),
                          ].map((doc) => (
                            <span
                              key={doc.id}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 text-[11px] text-[#102139]"
                            >
                              <FileText className="w-3 h-3 text-[#0F766E]" />
                              <span>{doc.label.replace(/_/g, ' ')}</span>
                              {doc.fileId && (
                                <a
                                  href={getSecureFileUrl(doc.fileId, 'admin')}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="font-bold text-[#0F766E] hover:underline ml-0.5"
                                >
                                  View
                                </a>
                              )}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
