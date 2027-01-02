import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Layers,
  Maximize2,
  Minimize2,
  Minus,
  Navigation,
  Plus,
  Crosshair,
} from 'lucide-react';
import { getSecureFileUrl } from '../services/fledxClient.ts';
import type { StoppedLocation, TrackingClassification } from '../utils/riderTracking.ts';

export interface LeafletLiveRider {
  Rider_ID: string;
  Rider_Name: string;
  Bike_Number: string;
  ProfilePhotoFileID?: string;
  Latitude: number | null;
  Longitude: number | null;
  Speed: number;
  Accuracy_M?: number | null;
  Location_Timestamp?: string;
  classification: TrackingClassification;
}

export interface LeafletRoutePoint {
  lat: number;
  lng: number;
  ts: string;
  speed: number;
  accuracy?: number | null;
}

interface AdminLeafletMapProps {
  mode: 'LIVE' | 'ROUTE';
  riders?: LeafletLiveRider[];
  focusedRiderId?: string;
  focusTrigger?: number;
  onSelectRider?: (riderId: string) => void;
  routePoints?: LeafletRoutePoint[];
  stops?: StoppedLocation[];
  playbackIndex?: number;
  onFitAll?: () => void;
}

const DUBAI_DEFAULT: [number, number] = [25.2048, 55.2708];

function escapeHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getRingHex(color: 'GREEN' | 'YELLOW' | 'RED'): string {
  if (color === 'GREEN') return '#10B981';
  if (color === 'YELLOW') return '#F59E0B';
  return '#DC2626';
}

function buildRiderMarkerHtml(rider: LeafletLiveRider, isSelected: boolean): string {
  const ring = getRingHex(rider.classification.color);
  const name = escapeHtml(rider.Rider_Name || rider.Rider_ID);
  const id = escapeHtml(rider.Rider_ID);
  const bike = escapeHtml(rider.Bike_Number || 'No Bike');
  const statusLabel = escapeHtml(rider.classification.label || '');
  const initials = escapeHtml((rider.Rider_Name || rider.Rider_ID).slice(0, 2).toUpperCase());
  const photoUrl = rider.ProfilePhotoFileID
    ? escapeHtml(getSecureFileUrl(rider.ProfilePhotoFileID, 'admin'))
    : '';
  const speedText = rider.Speed > 0 ? `${rider.Speed.toFixed(0)} km/h` : statusLabel;

  const avatarInner = photoUrl
    ? `<img src="${photoUrl}" alt="${name}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" /><span style="display:none;width:100%;height:100%;align-items:center;justify-content:center;background:#102139;color:#fff;font-size:10px;font-weight:700;">${initials}</span>`
    : `<span style="display:flex;width:100%;height:100%;align-items:center;justify-content:center;background:#102139;color:#fff;font-size:10px;font-weight:700;">${initials}</span>`;

  return `
    <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%) scale(${isSelected ? 1.08 : 1});transition:transform 0.2s ease;cursor:pointer;font-family:Inter,system-ui,sans-serif;">
      <div style="display:flex;align-items:center;gap:6px;background:#ffffff;border:2.5px solid ${ring};border-radius:999px;padding:2px 10px 2px 2px;box-shadow:0 6px 16px rgba(15,23,42,0.22);white-space:nowrap;">
        <div style="position:relative;width:30px;height:30px;border-radius:999px;overflow:hidden;flex-shrink:0;background:#e2e8f0;">
          ${avatarInner}
          <span style="position:absolute;right:0;bottom:0;width:9px;height:9px;border-radius:999px;background:${ring};border:1.5px solid #fff;"></span>
        </div>
        <div style="line-height:1.15;max-width:138px;overflow:hidden;">
          <div style="font-size:10px;font-weight:800;color:#102139;overflow:hidden;text-overflow:ellipsis;">${name}</div>
          <div style="font-size:9px;font-weight:700;color:#475569;overflow:hidden;text-overflow:ellipsis;">#${id} · ${bike}</div>
          <div style="font-size:9px;font-weight:600;color:${ring};overflow:hidden;text-overflow:ellipsis;">${speedText}</div>
        </div>
      </div>
      <div style="width:9px;height:9px;background:#fff;border-right:2px solid ${ring};border-bottom:2px solid ${ring};transform:rotate(45deg);margin-top:-5px;"></div>
    </div>
  `;
}

export function AdminLeafletMap({
  mode,
  riders = [],
  focusedRiderId = '',
  focusTrigger = 0,
  onSelectRider,
  routePoints = [],
  stops = [],
  playbackIndex = 0,
  onFitAll,
}: AdminLeafletMapProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const roadLayerRef = useRef<L.TileLayer | null>(null);
  const satLayerRef = useRef<L.TileLayer | null>(null);
  const satLabelsRef = useRef<L.TileLayer | null>(null);

  const liveMarkersRef = useRef<Map<string, L.Marker>>(new Map());
  const routeGroupRef = useRef<L.LayerGroup | null>(null);
  const playbackMarkerRef = useRef<L.Marker | null>(null);

  const hasInitializedBoundsRef = useRef(false);
  const lastTriggerRef = useRef(0);
  const onSelectRef = useRef(onSelectRider);
  onSelectRef.current = onSelectRider;

  const [mapStyle, setMapStyle] = useState<'road' | 'satellite'>('road');
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapElRef.current || mapRef.current) return;

    const map = L.map(mapElRef.current, {
      center: DUBAI_DEFAULT,
      zoom: 12,
      zoomControl: false,
      attributionControl: true,
    });

    const roadLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    });

    const satLayer = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        maxZoom: 19,
        attribution: 'Tiles &copy; Esri',
      }
    );

    const satLabels = L.tileLayer(
      'https://{s}.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}{r}.png',
      {
        maxZoom: 19,
        subdomains: 'abcd',
        attribution: '&copy; CARTO',
      }
    );

    roadLayer.addTo(map);

    mapRef.current = map;
    roadLayerRef.current = roadLayer;
    satLayerRef.current = satLayer;
    satLabelsRef.current = satLabels;
    routeGroupRef.current = L.layerGroup().addTo(map);

    const resizeTimer = window.setTimeout(() => map.invalidateSize(), 150);

    return () => {
      window.clearTimeout(resizeTimer);
      liveMarkersRef.current.clear();
      playbackMarkerRef.current = null;
      routeGroupRef.current = null;
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Switch Road / Satellite layers
  useEffect(() => {
    const map = mapRef.current;
    const road = roadLayerRef.current;
    const sat = satLayerRef.current;
    const labels = satLabelsRef.current;
    if (!map || !road || !sat || !labels) return;

    if (mapStyle === 'satellite') {
      if (map.hasLayer(road)) map.removeLayer(road);
      if (!map.hasLayer(sat)) sat.addTo(map);
      if (!map.hasLayer(labels)) labels.addTo(map);
    } else {
      if (map.hasLayer(sat)) map.removeLayer(sat);
      if (map.hasLayer(labels)) map.removeLayer(labels);
      if (!map.hasLayer(road)) road.addTo(map);
    }
  }, [mapStyle]);

  // Listen to browser fullscreen exit
  useEffect(() => {
    const onFsChange = () => {
      const fs = document.fullscreenElement === wrapRef.current;
      setIsFullscreen(fs);
      window.setTimeout(() => mapRef.current?.invalidateSize(), 120);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // LIVE markers update (smooth CSS transition without inventing coordinates)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (mode !== 'LIVE') {
      for (const m of liveMarkersRef.current.values()) m.remove();
      liveMarkersRef.current.clear();
      return;
    }

    const activeIds = new Set<string>();
    const validRiders = riders.filter((r) => r.Latitude !== null && r.Longitude !== null);

    for (const r of validRiders) {
      activeIds.add(r.Rider_ID);
      const pos: [number, number] = [r.Latitude!, r.Longitude!];
      const html = buildRiderMarkerHtml(r, focusedRiderId === r.Rider_ID);
      const icon = L.divIcon({
        html,
        className: 'fledx-leaflet-pin',
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const existing = liveMarkersRef.current.get(r.Rider_ID);
      if (existing) {
        existing.setLatLng(pos);
        existing.setIcon(icon);
        existing.setZIndexOffset(focusedRiderId === r.Rider_ID ? 1000 : 100);
      } else {
        const marker = L.marker(pos, {
          icon,
          zIndexOffset: focusedRiderId === r.Rider_ID ? 1000 : 100,
        }).addTo(map);
        marker.on('click', () => onSelectRef.current?.(r.Rider_ID));
        liveMarkersRef.current.set(r.Rider_ID, marker);
      }
    }

    for (const [id, marker] of liveMarkersRef.current.entries()) {
      if (!activeIds.has(id)) {
        marker.remove();
        liveMarkersRef.current.delete(id);
      }
    }

    // Only auto-fit on first coordinates or explicit focusTrigger (preserves admin zoom/pan during polling!)
    const isExplicit = focusTrigger !== lastTriggerRef.current;
    if (!isExplicit && hasInitializedBoundsRef.current) return;
    if (validRiders.length === 0) return;
    lastTriggerRef.current = focusTrigger;

    if (focusedRiderId) {
      const target = validRiders.find((r) => r.Rider_ID === focusedRiderId);
      if (target) {
        map.setView([target.Latitude!, target.Longitude!], Math.max(map.getZoom(), 15), {
          animate: true,
        });
        hasInitializedBoundsRef.current = true;
        return;
      }
    }

    if (validRiders.length === 1) {
      map.setView([validRiders[0].Latitude!, validRiders[0].Longitude!], 14, { animate: true });
    } else {
      const bounds = L.latLngBounds(validRiders.map((r) => [r.Latitude!, r.Longitude!] as [number, number]));
      map.fitBounds(bounds, { padding: [56, 56], maxZoom: 16 });
    }
    hasInitializedBoundsRef.current = true;
  }, [focusTrigger, focusedRiderId, mode, riders]);

  // ROUTE polyline + Start A + End B + Stopped Location pins
  useEffect(() => {
    const map = mapRef.current;
    const group = routeGroupRef.current;
    if (!map || !group) return;
    group.clearLayers();
    if (playbackMarkerRef.current) {
      playbackMarkerRef.current.remove();
      playbackMarkerRef.current = null;
    }

    if (mode !== 'ROUTE' || routePoints.length === 0) return;

    const latlngs: [number, number][] = routePoints.map((p) => [p.lat, p.lng]);

    if (latlngs.length >= 2) {
      L.polyline(latlngs, {
        color: '#0F766E',
        weight: 5,
        opacity: 0.9,
        lineJoin: 'round',
      }).addTo(group);
    }

    const startIcon = L.divIcon({
      className: 'fledx-leaflet-pin',
      iconSize: [28, 28],
      iconAnchor: [14, 14],
      html: `<div style="width:28px;height:28px;border-radius:999px;background:#059669;color:#fff;font-weight:800;font-size:12px;display:flex;align-items:center;justify-content:center;border:2.5px solid #fff;box-shadow:0 4px 10px rgba(0,0,0,0.25);">A</div>`,
    });
    L.marker(latlngs[0], { icon: startIcon })
      .bindPopup(
        `<strong>Start Location (A)</strong><br/>${escapeHtml(routePoints[0].ts)}<br/>${routePoints[0].lat.toFixed(5)}, ${routePoints[0].lng.toFixed(5)}`
      )
      .addTo(group);

    if (latlngs.length > 1) {
      const lastPt = routePoints[routePoints.length - 1];
      const endIcon = L.divIcon({
        className: 'fledx-leaflet-pin',
        iconSize: [28, 28],
        iconAnchor: [14, 14],
        html: `<div style="width:28px;height:28px;border-radius:999px;background:#DC2626;color:#fff;font-weight:800;font-size:12px;display:flex;align-items:center;justify-content:center;border:2.5px solid #fff;box-shadow:0 4px 10px rgba(0,0,0,0.25);">B</div>`,
      });
      L.marker(latlngs[latlngs.length - 1], { icon: endIcon })
        .bindPopup(
          `<strong>End Location (B)</strong><br/>${escapeHtml(lastPt.ts)}<br/>${lastPt.lat.toFixed(5)}, ${lastPt.lng.toFixed(5)}`
        )
        .addTo(group);
    }

    // Stopped Location pins
    stops.forEach((st, idx) => {
      const stopIcon = L.divIcon({
        className: 'fledx-leaflet-pin',
        iconSize: [24, 24],
        iconAnchor: [12, 12],
        html: `<div style="width:24px;height:24px;border-radius:999px;background:#F59E0B;color:#102139;font-weight:800;font-size:10px;display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:0 3px 8px rgba(0,0,0,0.28);">S${idx + 1}</div>`,
      });
      L.marker([st.latitude, st.longitude], { icon: stopIcon })
        .bindPopup(
          `<strong>Stop #${idx + 1} (${st.durationMinutes.toFixed(1)} min)</strong><br/>Start: ${escapeHtml(st.startTime)}<br/>End: ${escapeHtml(st.endTime)}<br/>Coords: ${st.latitude.toFixed(5)}, ${st.longitude.toFixed(5)}${st.avgAccuracyM !== null ? `<br/>Avg Accuracy: ±${st.avgAccuracyM}m` : ''}`
        )
        .addTo(group);
    });

    const bounds = L.latLngBounds(latlngs);
    map.fitBounds(bounds, { padding: [52, 52], maxZoom: 16 });
  }, [mode, routePoints, stops]);

  // Playback marker position
  useEffect(() => {
    const map = mapRef.current;
    if (!map || mode !== 'ROUTE' || routePoints.length === 0) {
      if (playbackMarkerRef.current) {
        playbackMarkerRef.current.remove();
        playbackMarkerRef.current = null;
      }
      return;
    }

    const pt = routePoints[Math.min(playbackIndex, routePoints.length - 1)];
    if (!playbackMarkerRef.current) {
      const bikeIcon = L.divIcon({
        className: 'fledx-leaflet-pin',
        iconSize: [34, 34],
        iconAnchor: [17, 17],
        html: `<div style="width:34px;height:34px;border-radius:999px;background:#16C5AC;color:#102139;display:flex;align-items:center;justify-content:center;border:3px solid #fff;box-shadow:0 6px 14px rgba(0,0,0,0.3);font-weight:900;font-size:11px;">GPS</div>`,
      });
      playbackMarkerRef.current = L.marker([pt.lat, pt.lng], {
        icon: bikeIcon,
        zIndexOffset: 2000,
      }).addTo(map);
    } else {
      playbackMarkerRef.current.setLatLng([pt.lat, pt.lng]);
    }
  }, [mode, playbackIndex, routePoints]);

  const toggleFullscreen = async () => {
    if (!wrapRef.current) return;
    try {
      if (document.fullscreenElement === wrapRef.current) {
        await document.exitFullscreen();
      } else {
        await wrapRef.current.requestFullscreen();
      }
    } catch {
      setIsFullscreen((v) => !v);
      window.setTimeout(() => mapRef.current?.invalidateSize(), 120);
    }
  };

  const handleFitBounds = () => {
    const map = mapRef.current;
    if (!map) return;
    if (mode === 'ROUTE' && routePoints.length > 0) {
      map.fitBounds(L.latLngBounds(routePoints.map((p) => [p.lat, p.lng] as [number, number])), {
        padding: [52, 52],
        maxZoom: 16,
      });
      return;
    }
    const valid = riders.filter((r) => r.Latitude !== null && r.Longitude !== null);
    if (valid.length === 1) {
      map.setView([valid[0].Latitude!, valid[0].Longitude!], 14, { animate: true });
    } else if (valid.length > 1) {
      map.fitBounds(L.latLngBounds(valid.map((r) => [r.Latitude!, r.Longitude!] as [number, number])), {
        padding: [56, 56],
        maxZoom: 16,
      });
    } else {
      map.setView(DUBAI_DEFAULT, 12, { animate: true });
    }
    onFitAll?.();
  };

  const livePinCount = riders.filter((r) => r.Latitude !== null && r.Longitude !== null).length;

  return (
    <div
      ref={wrapRef}
      data-testid="admin-leaflet-map"
      className={`relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 ${
        isFullscreen ? 'h-screen rounded-none' : 'h-[480px]'
      }`}
    >
      <style>{`
        .fledx-leaflet-pin { background: transparent !important; border: none !important; }
        .leaflet-marker-icon { transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1); }
      `}</style>
      <div ref={mapElRef} className="w-full h-full z-0" />

      {/* Top Overlay: View Switcher & Pin Count */}
      <div className="absolute top-3 left-3 right-3 z-[400] flex items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto inline-flex items-center rounded-xl bg-white/95 backdrop-blur border border-slate-200 shadow-md p-1 gap-1">
          <Layers className="w-3.5 h-3.5 text-[#0F766E] ml-1.5" />
          <button
            type="button"
            data-testid="map-view-road-btn"
            onClick={() => setMapStyle('road')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
              mapStyle === 'road'
                ? 'bg-[#102139] text-white'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            Road Map
          </button>
          <button
            type="button"
            data-testid="map-view-satellite-btn"
            onClick={() => setMapStyle('satellite')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
              mapStyle === 'satellite'
                ? 'bg-[#102139] text-white'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            Satellite
          </button>
        </div>

        <div className="bg-white/95 backdrop-blur border border-slate-200 shadow-md rounded-xl px-2.5 py-1.5 text-[11px] font-mono-num font-bold text-[#102139] flex items-center gap-1.5">
          <Navigation className="w-3.5 h-3.5 text-[#0F766E]" />
          <span>
            {mode === 'LIVE'
              ? `${livePinCount} live GPS pin${livePinCount === 1 ? '' : 's'}`
              : `${routePoints.length} pt · ${stops.length} stop${stops.length === 1 ? '' : 's'}`}
          </span>
        </div>
      </div>

      {/* Right Map Controls: Zoom +/-, Fit All, Fullscreen */}
      <div className="absolute right-3 bottom-7 z-[400] flex flex-col gap-1.5">
        <button
          type="button"
          onClick={() => mapRef.current?.zoomIn()}
          aria-label="Zoom in"
          className="w-9 h-9 rounded-xl bg-white/95 border border-slate-200 shadow-md flex items-center justify-center text-[#102139] hover:bg-slate-50"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => mapRef.current?.zoomOut()}
          aria-label="Zoom out"
          className="w-9 h-9 rounded-xl bg-white/95 border border-slate-200 shadow-md flex items-center justify-center text-[#102139] hover:bg-slate-50"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleFitBounds}
          aria-label="Fit all riders"
          title="Fit all GPS markers"
          className="w-9 h-9 rounded-xl bg-white/95 border border-slate-200 shadow-md flex items-center justify-center text-[#0F766E] hover:bg-slate-50"
        >
          <Crosshair className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => void toggleFullscreen()}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen map'}
          title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen map'}
          className="w-9 h-9 rounded-xl bg-white/95 border border-slate-200 shadow-md flex items-center justify-center text-[#102139] hover:bg-slate-50"
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </div>

      {/* Honest Empty-Coordinate Notice Overlay */}
      {mode === 'LIVE' && livePinCount === 0 && (
        <div className="pointer-events-none absolute bottom-4 left-3 z-[400] max-w-xs bg-[#102139]/90 text-white rounded-xl px-3 py-2 text-[11px] shadow-lg">
          No real rider GPS coordinates received yet. Riders appear on the map automatically once they complete one-time location setup.
        </div>
      )}
    </div>
  );
}
