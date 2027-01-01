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
    tracker.gpsPermission === 'GRANTED'
      ? { label: 'Granted', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' }
      : tracker.gpsPermission === 'DENIED'
      ? { label: 'Blocked / Denied', cls: 'bg-red-100 text-red-800 border-red-200' }
      : tracker.gpsPermission === 'UNSUPPORTED'
      ? { label: 'Unsupported', cls: 'bg-slate-200 text-slate-700 border-slate-300' }
      : { label: 'Prompt / Waiting', cls: 'bg-amber-100 text-amber-800 border-amber-200' };

  const googleMapsUrl =
    tracker.lastPoint && tracker.lastPoint.latitude && tracker.lastPoint.longitude
      ? `https://www.google.com/maps?q=${tracker.lastPoint.latitude},${tracker.lastPoint.longitude}`
      : '';

  return (
    <div className="space-y-3 pb-4">
      {/* Primary Duty & Tracking Control Card */}
      <div
        className={`rounded-2xl p-4 border transition-colors ${
          isOnDuty
            ? 'bg-[#0F2438] text-white border-emerald-500/40'
            : 'bg-white text-[#102139] border-slate-200'
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                isOnDuty ? 'bg-emerald-500/20 text-[#16C5AC]' : 'bg-slate-100 text-[#102139]'
              }`}
            >
              <Navigation className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isOnDuty ? 'bg-emerald-400 animate-pulse' : 'bg-slate-400'
                  }`}
                />
                <span>{isOnDuty ? (lang === 'ar' ? 'في الخدمة · التتبع مفعل' : 'On Duty · Live GPS Active') : (lang === 'ar' ? 'خارج الخدمة' : 'Off Duty · Tracking Stopped')}</span>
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

        {/* Duty Start / End Button */}
        {!isOnDuty ? (
          <button
            type="button"
            disabled={tracker.actionPending}
            onClick={() => void tracker.startDuty()}
            data-testid="rider-start-duty-btn"
            className="w-full h-12 rounded-xl bg-[#16C5AC] hover:bg-[#13b099] text-[#102139] font-extrabold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>
              {tracker.actionPending
                ? 'Starting Duty & Acquiring GPS...'
                : lang === 'ar'
                ? 'بدء الخدمة وتفعيل التتبع المباشر'
                : 'Start Duty & Enable Live Tracking'}
            </span>
          </button>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              disabled={tracker.actionPending}
              onClick={() => void tracker.endDuty()}
              data-testid="rider-end-duty-btn"
              className="w-full h-11 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>{tracker.actionPending ? 'Stopping...' : 'End Duty & Stop Tracking'}</span>
            </button>
            <button
              type="button"
              onClick={() => void tracker.captureSingleFix()}
              className="w-full h-11 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center justify-center gap-2 border border-white/15"
            >
              <LocateFixed className="w-4 h-4 text-[#16C5AC]" />
              <span>Send Instant GPS Fix</span>
            </button>
          </div>
        )}

        {tracker.errorMessage && (
          <div className="mt-3 p-2.5 rounded-xl bg-red-500/15 border border-red-400/40 text-xs text-red-100 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-300 shrink-0 mt-0.5" />
            <span>{tracker.errorMessage}</span>
          </div>
        )}
      </div>

      {/* Real-time Telemetry & Connectivity Status */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-sm text-[#102139] flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-[#16C5AC]" />
            <span>Live Telemetry &amp; Sync Status</span>
          </h3>
          <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${permBadge.cls}`}>
            GPS: {permBadge.label}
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
              <span className="text-slate-400 font-medium">No GPS fix yet</span>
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
              {tracker.wakeLockActive ? 'Screen Wake Lock ON' : 'Wake Lock Ready'}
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
            <div className="text-[10px] text-slate-500 mt-0.5">Updates every 15s or 20m move · Saves battery</div>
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

        {/* Today's Duty Distance */}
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

      {/* Transparent Authorized-Use & Mobile OS Background Notice */}
      <div className="bg-slate-50 rounded-2xl border border-slate-200 p-3.5 flex items-start gap-2.5 text-[11px] text-slate-600 leading-relaxed">
        <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-bold text-[#102139]">Duty-Only Authorized Location Tracking</div>
          <p>
            GPS updates are recorded strictly while your status is <strong>ON_DUTY</strong> for active FLEDX fleet dispatch &amp; safety monitoring. Ending your duty immediately stops location tracking.
          </p>
          <p className="text-slate-500">
            <strong>Android &amp; iPhone tip:</strong> Install this app via <em>Add to Home Screen</em> and keep location set to <em>Allow While Using App</em>; offline GPS points buffer locally and auto-sync when internet reconnects.
          </p>
        </div>
      </div>
    </div>
  );
}
