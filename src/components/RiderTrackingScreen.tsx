import React from 'react';
import {
  Activity,
  AlertTriangle,
  BatteryCharging,
  CheckCircle2,
  ExternalLink,
  LocateFixed,
  Navigation,
  Play,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Square,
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
  const isOnDuty = tracker.dutyStatus === 'ON_DUTY';
  const permBadge =
    tracker.gpsPermission === 'GRANTED' && tracker.locationSharingEnabled
      ? { label: 'Granted · Live', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' }
      : tracker.gpsPermission === 'DENIED'
      ? { label: 'Unavailable (Denied)', cls: 'bg-red-100 text-red-800 border-red-200' }
      : tracker.gpsPermission === 'UNSUPPORTED'
      ? { label: 'Unavailable (Unsupported)', cls: 'bg-slate-200 text-slate-700 border-slate-300' }
      : !tracker.locationSharingEnabled
      ? { label: 'Paused by Rider', cls: 'bg-slate-200 text-slate-700 border-slate-300' }
      : { label: 'Permission Needed', cls: 'bg-amber-100 text-amber-800 border-amber-200' };

  const googleMapsUrl =
    tracker.lastPoint && tracker.lastPoint.latitude && tracker.lastPoint.longitude
      ? `https://www.google.com/maps?q=${tracker.lastPoint.latitude},${tracker.lastPoint.longitude}`
      : '';

  return (
    <div className="space-y-3 pb-4">
      {/* Primary Duty & Location Control Card */}
      <div
        className={`rounded-2xl p-4 border transition-colors ${
          isOnDuty
            ? 'bg-[#0F2438] text-white border-emerald-500/40'
            : tracker.isTrackingActive
            ? 'bg-white text-[#102139] border-emerald-300'
            : 'bg-white text-[#102139] border-slate-200'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                isOnDuty
                  ? 'bg-emerald-500/20 text-[#16C5AC]'
                  : tracker.isTrackingActive
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-slate-100 text-[#102139]'
              }`}
            >
              <Navigation className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 flex-wrap">
                <span
                  className={`w-2 h-2 rounded-full ${
                    tracker.isTrackingActive
                      ? 'bg-emerald-400 animate-pulse'
                      : tracker.gpsPermission === 'DENIED'
                      ? 'bg-red-500'
                      : 'bg-amber-400'
                  }`}
                />
                <span>
                  {isOnDuty
                    ? lang === 'ar'
                      ? 'في الخدمة · الموقع مفعل'
                      : 'Duty ON · Live GPS Active'
                    : tracker.isTrackingActive
                    ? lang === 'ar'
                      ? 'خارج الخدمة · التتبع مستمر'
                      : 'Duty OFF · Location Sharing Active'
                    : 'Duty OFF · Location Unavailable'}
                </span>
              </div>
              <p className={`text-[11px] truncate ${isOnDuty ? 'text-slate-300' : 'text-slate-500'}`}>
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
              isOnDuty ? 'hover:bg-white/10 text-slate-200' : 'hover:bg-slate-100 text-slate-600'
            }`}
            aria-label="Refresh tracking status"
          >
            <RefreshCw className={`w-4 h-4 ${tracker.loadingState ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Duty Start / End Controls (Independent of GPS permission) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {!isOnDuty ? (
            <button
              type="button"
              disabled={tracker.actionPending}
              onClick={() => void tracker.startDuty()}
              data-testid="rider-start-duty-btn"
              className="w-full h-11 rounded-xl bg-[#16C5AC] hover:bg-[#13b099] text-[#102139] font-extrabold text-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>
                {tracker.actionPending
                  ? 'Starting Duty...'
                  : lang === 'ar'
                  ? 'بدء الخدمة'
                  : 'Start Duty Shift'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              disabled={tracker.actionPending}
              onClick={() => void tracker.endDuty()}
              data-testid="rider-end-duty-btn"
              className="w-full h-11 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>{tracker.actionPending ? 'Ending Duty...' : 'End Duty Shift'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() =>
              void (tracker.gpsPermission === 'GRANTED' && tracker.locationSharingEnabled
                ? tracker.captureSingleFix()
                : tracker.requestLocationPermission())
            }
            data-testid="rider-send-gps-btn"
            className={`w-full h-11 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border transition-colors ${
              isOnDuty
                ? 'bg-white/10 hover:bg-white/20 text-white border-white/15'
                : 'bg-[#102139] hover:bg-[#183152] text-white border-[#102139]'
            }`}
          >
            <LocateFixed className="w-4 h-4 text-[#16C5AC]" />
            <span>
              {tracker.gpsPermission === 'GRANTED'
                ? 'Send Instant GPS Fix'
                : 'Allow & Enable GPS'}
            </span>
          </button>
        </div>

        {/* Location Permission Alert Banner if Denied / Prompt */}
        {tracker.gpsPermission !== 'GRANTED' && (
          <div
            className={`mt-3 p-3 rounded-xl border text-xs flex items-start justify-between gap-2 ${
              tracker.gpsPermission === 'DENIED'
                ? 'bg-red-500/15 border-red-400/50 text-red-700'
                : 'bg-amber-500/15 border-amber-400/50 text-amber-800'
            } ${isOnDuty ? '!text-white' : ''}`}
          >
            <div className="flex items-start gap-2 min-w-0">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">
                  {tracker.gpsPermission === 'DENIED'
                    ? 'Location Update Unavailable (Permission Revoked)'
                    : 'Location Permission Setup Required'}
                </div>
                <p className="text-[11px] opacity-90 mt-0.5">
                  {tracker.gpsPermission === 'DENIED'
                    ? 'GPS access is blocked in your browser or phone settings. Open browser site settings -> Location -> Allow, then tap Retry.'
                    : 'Allow Location permission so fleet dispatch can track your live GPS even when your duty status switches ON or OFF.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void tracker.requestLocationPermission()}
              className="px-2.5 py-1.5 rounded-lg bg-[#16C5AC] text-[#102139] font-bold text-[11px] shrink-0"
            >
              Enable GPS
            </button>
          </div>
        )}

        {tracker.errorMessage && (
          <div className="mt-3 p-2.5 rounded-xl bg-red-500/15 border border-red-400/40 text-xs text-red-700 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span className={isOnDuty ? 'text-red-100' : 'text-red-700'}>{tracker.errorMessage}</span>
          </div>
        )}
      </div>

      {/* Real-time Telemetry & Connectivity Status */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display font-bold text-sm text-[#102139] flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-[#16C5AC]" />
            <span>Live Telemetry &amp; Sync Status</span>
          </h3>
          <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${permBadge.cls}`}>
            {permBadge.label}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/80">
            <span className="text-[11px] text-slate-500 block">Current GPS Location</span>
            {tracker.lastPoint ? (
              <div className="space-y-0.5">
                <span className="font-mono-num font-bold text-[#102139] block text-[11px]">
                  {tracker.lastPoint.latitude.toFixed(5)}, {tracker.lastPoint.longitude.toFixed(5)}
                </span>
                <span className="text-[10px] text-slate-500 font-mono-num block">
                  {tracker.lastPoint.accuracyM !== null ? `±${tracker.lastPoint.accuracyM}m` : 'Accuracy N/A'}
                </span>
              </div>
            ) : (
              <span className="text-slate-400 font-medium">Location unavailable</span>
            )}
          </div>

          <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/80">
            <span className="text-[11px] text-slate-500 block">Speed &amp; Last Update</span>
            <span className="font-mono-num font-bold text-[#102139] block">
              {tracker.lastPoint ? `${tracker.lastPoint.speedKmh.toFixed(1)} km/h` : '0.0 km/h'}
            </span>
            <span className="text-[10px] text-slate-500 font-mono-num block truncate">
              {tracker.lastPoint?.timestamp || 'Waiting for update'}
            </span>
          </div>

          <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/80">
            <span className="text-[11px] text-slate-500 block">Internet Status</span>
            <span
              className={`font-bold inline-flex items-center gap-1 ${
                tracker.isOnline ? 'text-emerald-700' : 'text-red-700'
              }`}
            >
              {tracker.isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              <span>{tracker.isOnline ? 'Online & Connected' : 'Offline (Buffering)'}</span>
            </span>
          </div>

          <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/80">
            <span className="text-[11px] text-slate-500 block">Pending Offline Points</span>
            <div className="flex items-center justify-between gap-1">
              <span className="font-mono-num font-bold text-[#102139]">
                {tracker.pendingOfflineCount} queued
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

        {/* Independent Location Sharing Toggle */}
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
          <div>
            <div className="font-bold text-[#102139]">Continuous Location Sharing (Duty ON &amp; OFF)</div>
            <div className="text-[11px] text-slate-500">
              {tracker.locationSharingEnabled
                ? 'Active whenever browser/OS location permission is Granted.'
                : 'Paused manually — toggle ON to resume location sharing.'}
            </div>
          </div>
          <button
            type="button"
            onClick={() => tracker.setLocationSharingEnabled(!tracker.locationSharingEnabled)}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold shrink-0 border transition-colors ${
              tracker.locationSharingEnabled
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-slate-100 text-slate-700 border-slate-300'
            }`}
          >
            {tracker.locationSharingEnabled ? 'Enabled' : 'Paused'}
          </button>
        </div>

        {googleMapsUrl && (
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F766E] hover:underline"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View My Current Position on Google Maps</span>
          </a>
        )}

        {tracker.lastSyncMessage && (
          <div className="text-[11px] text-slate-600 flex items-center gap-1.5 pt-1 border-t border-slate-100">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="truncate">{tracker.lastSyncMessage}</span>
          </div>
        )}
      </div>

      {/* Battery-Friendly Mode & Background Capability */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display font-bold text-sm text-[#102139] flex items-center gap-1.5">
            <BatteryCharging className="w-4 h-4 text-[#16C5AC]" />
            <span>Battery &amp; Background Tracking Mode</span>
          </h3>
          {tracker.wakeLockSupported && (
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
              {tracker.wakeLockActive ? 'Screen Wake Lock ON' : 'Battery-Saver Ready'}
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
            <div className="text-xs font-bold">Balanced (Recommended)</div>
            <div className="text-[10px] text-slate-500 mt-0.5">15s ON Duty / 35s OFF Duty · Saves battery</div>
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
            <div className="text-xs font-bold">High Accuracy GPS</div>
            <div className="text-[10px] text-slate-500 mt-0.5">10s / 12m updates · Dense route trail</div>
          </button>
        </div>

        {/* Today's Distance */}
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

      {/* Transparent Authorized-Use & Android / iPhone Background Limitations Notice */}
      <div className="bg-slate-50 rounded-2xl border border-slate-200 p-3.5 flex items-start gap-2.5 text-[11px] text-slate-600 leading-relaxed">
        <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-bold text-[#102139]">Transparent Fleet Location &amp; Permission Notice</div>
          <p>
            With your explicit location permission, FLEDX updates your GPS coordinates across both <strong>ON_DUTY</strong> and <strong>OFF_DUTY</strong> states for dispatch &amp; bike safety. Revoking GPS permission, closing/force-stopping the app, or turning off the phone immediately shows location as <em>Unavailable</em>.
          </p>
          <p className="text-slate-500">
            <strong>Android &amp; iPhone OS limits:</strong> Install FLEDX via <em>Add to Home Screen</em> and keep Location enabled. Mobile browsers pause background GPS when force-closed; queued offline points automatically upload once the app reopens or internet reconnects.
          </p>
        </div>
      </div>
    </div>
  );
}
