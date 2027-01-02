import React from 'react';
import {
  Activity,
  AlertTriangle,
  BatteryCharging,
  CheckCircle2,
  ExternalLink,
  LocateFixed,
  Navigation,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type { UseRiderGpsTrackerResult } from '../hooks/useRiderGpsTracker.ts';

interface RiderTrackingScreenProps {
  riderId: string;
  riderName: string;
  bikeNumber: string;
  tracker: UseRiderGpsTrackerResult;
  lang?: 'en' | 'ar';
}

export function RiderTrackingScreen({
  riderId,
  riderName,
  bikeNumber,
  tracker,
  lang = 'en',
}: RiderTrackingScreenProps) {
  const statusTone =
    tracker.detailedStatus === 'LOCATION_UPDATING'
      ? {
          card: 'bg-[#0F2438] text-white border-emerald-500/40',
          iconWrap: 'bg-emerald-500/20 text-[#16C5AC]',
          dot: 'bg-emerald-400 animate-pulse',
          badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
          isDark: true,
        }
      : tracker.detailedStatus === 'GPS_PERMISSION_REVOKED' || tracker.detailedStatus === 'GPS_DISABLED'
      ? {
          card: 'bg-red-50 text-[#102139] border-red-300',
          iconWrap: 'bg-red-600 text-white',
          dot: 'bg-red-600',
          badge: 'bg-red-100 text-red-800 border-red-200',
          isDark: false,
        }
      : {
          card: 'bg-white text-[#102139] border-amber-300',
          iconWrap: 'bg-amber-100 text-amber-800',
          dot: 'bg-amber-500',
          badge: 'bg-amber-100 text-amber-800 border-amber-200',
          isDark: false,
        };

  const googleMapsUrl =
    tracker.lastPoint && tracker.lastPoint.latitude && tracker.lastPoint.longitude
      ? `https://www.google.com/maps?q=${tracker.lastPoint.latitude},${tracker.lastPoint.longitude}`
      : '';

  return (
    <div className="space-y-3 pb-4">
      {/* Primary Automatic Location Tracking Status Card (No Duty Start / End Buttons) */}
      <div className={`rounded-2xl p-4 border transition-colors ${statusTone.card}`}>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${statusTone.iconWrap}`}>
              <Navigation className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 flex-wrap">
                <span className={`w-2 h-2 rounded-full ${statusTone.dot}`} />
                <span>
                  {lang === 'ar' && tracker.detailedStatus === 'LOCATION_UPDATING'
                    ? 'التتبع التلقائي نشط'
                    : tracker.trackingStatusLabel}
                </span>
              </div>
              <p className={`text-[11px] truncate ${statusTone.isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                Rider <span className="font-mono-num font-semibold">{riderId}</span> ({riderName}) · Bike{' '}
                <span className="font-mono-num font-semibold">{bikeNumber || 'Unassigned'}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void tracker.refreshState()}
            disabled={tracker.loadingState}
            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
              statusTone.isDark ? 'hover:bg-white/10 text-slate-200' : 'hover:bg-slate-100 text-slate-600'
            }`}
            aria-label="Refresh tracking status"
          >
            <RefreshCw className={`w-4 h-4 ${tracker.loadingState ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Simple Automatic Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {tracker.gpsPermission !== 'GRANTED' || tracker.gpsDisabled ? (
            <button
              type="button"
              disabled={tracker.actionPending}
              onClick={() => void tracker.completeOneTimeSetup()}
              data-testid="rider-enable-auto-gps-btn"
              className="w-full h-11 rounded-xl bg-[#16C5AC] hover:bg-[#13b099] text-[#102139] font-extrabold text-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              <LocateFixed className="w-4 h-4" />
              <span>
                {tracker.actionPending
                  ? 'Requesting Permission...'
                  : tracker.gpsPermission === 'DENIED'
                  ? 'Retry Location Permission'
                  : tracker.gpsDisabled
                  ? 'Enable Phone GPS & Retry'
                  : 'Allow Location Permission'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void tracker.captureSingleFix()}
              data-testid="rider-send-gps-btn"
              className="w-full h-11 rounded-xl bg-[#16C5AC] hover:bg-[#13b099] text-[#102139] font-extrabold text-xs flex items-center justify-center gap-2 transition-colors"
            >
              <LocateFixed className="w-4 h-4" />
              <span>Send Instant GPS Fix</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => void tracker.refreshState()}
            disabled={tracker.loadingState}
            className={`w-full h-11 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border transition-colors ${
              statusTone.isDark
                ? 'bg-white/10 hover:bg-white/20 text-white border-white/15'
                : 'bg-[#102139] hover:bg-[#183152] text-white border-[#102139]'
            }`}
          >
            <RefreshCw className={`w-4 h-4 text-[#16C5AC] ${tracker.loadingState ? 'animate-spin' : ''}`} />
            <span>Refresh Status</span>
          </button>
        </div>

        {/* Permission / GPS Disabled Alert Banner */}
        {(tracker.gpsPermission !== 'GRANTED' || tracker.gpsDisabled) && (
          <div
            className={`mt-3 p-3 rounded-xl border text-xs flex items-start justify-between gap-2 ${
              tracker.gpsPermission === 'DENIED' || tracker.gpsDisabled
                ? 'bg-red-500/15 border-red-400/50 text-red-800'
                : 'bg-amber-500/15 border-amber-400/50 text-amber-900'
            }`}
          >
            <div className="flex items-start gap-2 min-w-0">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">
                  {tracker.gpsPermission === 'DENIED'
                    ? 'GPS Permission Revoked'
                    : tracker.gpsDisabled
                    ? 'GPS Disabled / Unavailable'
                    : 'One-Time Location Setup Required'}
                </div>
                <p className="text-[11px] opacity-90 mt-0.5">
                  {tracker.gpsPermission === 'DENIED'
                    ? 'Android Chrome: Address bar lock icon → Permissions → Location → Allow. iPhone Safari: aA → Website Settings → Location → Allow. Phone Settings → Location (Precise) must be ON.'
                    : tracker.gpsDisabled
                    ? 'Turn ON your phone Location / GPS services and mobile data/Wi-Fi to resume automatic updates.'
                    : 'Tap Allow Location Permission above once to open your phone location popup — no daily Duty Start needed.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {tracker.errorMessage && (
          <div className="mt-3 p-2.5 rounded-xl bg-red-500/15 border border-red-400/40 text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
            <span className={statusTone.isDark ? 'text-red-100' : 'text-red-800'}>{tracker.errorMessage}</span>
          </div>
        )}
      </div>

      {/* Real-time Telemetry & Adaptive Sync Status */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display font-bold text-sm text-[#102139] flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-[#16C5AC]" />
            <span>Automatic GPS &amp; Sync Status</span>
          </h3>
          <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${statusTone.badge}`}>
            {tracker.trackingStatusLabel}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/80">
            <span className="text-[11px] text-slate-500 block">Latest GPS Position</span>
            {tracker.lastPoint ? (
              <div className="space-y-0.5">
                <span className="font-mono-num font-bold text-[#102139] block text-[11px]">
                  {tracker.lastPoint.latitude.toFixed(5)}, {tracker.lastPoint.longitude.toFixed(5)}
                </span>
                <span className="text-[10px] text-slate-500 font-mono-num block">
                  {tracker.lastPoint.accuracyM !== null ? `±${tracker.lastPoint.accuracyM}m` : 'Accuracy N/A'}
                  {tracker.lastPoint.source ? ` · ${tracker.lastPoint.source}` : ''}
                </span>
              </div>
            ) : (
              <span className="text-slate-400 font-medium">Location unavailable</span>
            )}
          </div>

          <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/80">
            <span className="text-[11px] text-slate-500 block">Speed &amp; Timestamp</span>
            <span className="font-mono-num font-bold text-[#102139] block">
              {tracker.lastPoint ? `${tracker.lastPoint.speedKmh.toFixed(1)} km/h` : '0.0 km/h'}
            </span>
            <span className="text-[10px] text-slate-500 font-mono-num block truncate">
              {tracker.lastPoint?.timestamp || 'Waiting for update'}
            </span>
          </div>

          <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/80">
            <span className="text-[11px] text-slate-500 block">Internet Connection</span>
            <span
              className={`font-bold inline-flex items-center gap-1 ${
                tracker.isOnline ? 'text-emerald-700' : 'text-red-700'
              }`}
            >
              {tracker.isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              <span>{tracker.isOnline ? 'Online' : 'Offline (Queuing)'}</span>
            </span>
          </div>

          <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/80">
            <span className="text-[11px] text-slate-500 block">Offline Queue</span>
            <div className="flex items-center justify-between gap-1">
              <span className="font-mono-num font-bold text-[#102139]">
                {tracker.pendingOfflineCount} pending
              </span>
              {tracker.pendingOfflineCount > 0 && tracker.isOnline && (
                <button
                  type="button"
                  onClick={() => void tracker.flushOfflineQueue()}
                  className="text-[11px] font-bold text-[#0F766E] hover:underline"
                >
                  Sync Now
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
          <div>
            <div className="font-bold text-[#102139]">Adaptive Battery Target</div>
            <div className="text-[11px] text-slate-500 font-mono-num">
              Moving: ~{tracker.thresholds.movingIntervalSeconds}s · Stationary: ~{tracker.thresholds.stationaryIntervalSeconds}s · Active: {tracker.adaptiveState}
            </div>
          </div>
          <span className="text-[11px] font-mono-num font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-[#102139] shrink-0">
            ~{tracker.activeIntervalSeconds}s
          </span>
        </div>

        {googleMapsUrl && (
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F766E] hover:underline"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open Current Position in Google Maps</span>
          </a>
        )}

        {tracker.lastSyncMessage && (
          <div className="text-[11px] text-slate-600 flex items-center gap-1.5 pt-1 border-t border-slate-100">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="truncate">{tracker.lastSyncMessage}</span>
          </div>
        )}
      </div>

      {/* Battery Mode & Today's Summary */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display font-bold text-sm text-[#102139] flex items-center gap-1.5">
            <BatteryCharging className="w-4 h-4 text-[#16C5AC]" />
            <span>Battery Optimization Mode</span>
          </h3>
          {tracker.wakeLockSupported && (
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
              {tracker.wakeLockActive ? 'Screen Lock Active' : 'Battery-Saver Ready'}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => tracker.setTrackingMode('BALANCED')}
            className={`p-2.5 rounded-xl border text-left transition-colors ${
              tracker.trackingMode === 'BALANCED'
                ? 'bg-[#16C5AC]/15 border-[#16C5AC] text-[#102139]'
                : 'bg-slate-50 border-slate-200 text-slate-600'
            }`}
          >
            <div className="text-xs font-bold">Balanced (Default)</div>
            <div className="text-[10px] text-slate-500 mt-0.5">
              ~{tracker.thresholds.movingIntervalSeconds}s moving / ~{tracker.thresholds.stationaryIntervalSeconds}s idle
            </div>
          </button>
          <button
            type="button"
            onClick={() => tracker.setTrackingMode('HIGH_ACCURACY')}
            className={`p-2.5 rounded-xl border text-left transition-colors ${
              tracker.trackingMode === 'HIGH_ACCURACY'
                ? 'bg-[#16C5AC]/15 border-[#16C5AC] text-[#102139]'
                : 'bg-slate-50 border-slate-200 text-slate-600'
            }`}
          >
            <div className="text-xs font-bold">High Accuracy</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Denser GPS trail when moving</div>
          </button>
        </div>

        {tracker.todayRouteSummary && tracker.todayRouteSummary.pointCount > 0 && (
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center">
            <div className="bg-slate-50 rounded-xl p-2">
              <div className="text-[10px] text-slate-500">Points Today</div>
              <div className="font-mono-num text-xs font-bold text-[#102139]">
                {tracker.todayRouteSummary.pointCount}
              </div>
            </div>
            <div className="bg-slate-50 rounded-xl p-2">
              <div className="text-[10px] text-slate-500">Distance</div>
              <div className="font-mono-num text-xs font-bold text-[#102139]">
                {tracker.todayRouteSummary.totalDistanceKm.toFixed(2)} km
              </div>
            </div>
            <div className="bg-slate-50 rounded-xl p-2">
              <div className="text-[10px] text-slate-500">Max Speed</div>
              <div className="font-mono-num text-xs font-bold text-[#102139]">
                {tracker.todayRouteSummary.maxSpeedKmh.toFixed(1)} km/h
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Honest Android & iPhone Background OS Limitations Notice */}
      <div className="bg-slate-50 rounded-2xl border border-slate-200 p-3.5 flex items-start gap-2.5 text-[11px] text-slate-600 leading-relaxed">
        <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-bold text-[#102139]">Android &amp; iPhone Background Tracking Settings</div>
          <p>
            <strong>Web / PWA:</strong> Keeps tracking automatically while open or resumed, and queues points offline to sync on reconnect. Mobile browsers pause background GPS when force-closed or screen-locked.
          </p>
          <p className="text-slate-500">
            <strong>24/7 Background GPS (Native App):</strong> On Android, set Location to <em>Allow all the time</em> and disable Battery Optimization. On iPhone, set Location to <em>Always</em> with Precise Location ON. Revoking permission or turning off the phone immediately marks location unavailable.
          </p>
        </div>
      </div>
    </div>
  );
}
