import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Crosshair } from 'lucide-react';
import { USER_HUB } from '../utils/geo';

function createPinIcon(request, isActive, isMatching) {
  const isCash = request.type === 'need_cash';
  const classes = [
    'nm-pin',
    isCash ? 'nm-pin-cash' : 'nm-pin-upi',
    isActive ? 'nm-pin-active' : '',
    !isMatching && !isActive && !request.isMine ? 'nm-pin-muted' : '',
    request.isMine ? 'nm-pin-mine' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const formatted = Number(request.amount).toLocaleString('en-IN');
  const mineDot = request.isMine
    ? '<span style="width:6px;height:6px;border-radius:9999px;background:#FDE68A;display:inline-block;"></span>'
    : '';

  return L.divIcon({
    className: 'nm-marker-wrapper',
    html: `<div class="${classes}">${mineDot}<span>₹${formatted}</span></div>`,
    iconSize: [74, 34],
    iconAnchor: [37, 34],
  });
}

function getZoomForRadius(radius) {
  if (radius <= 500) return 15;
  if (radius <= 1000) return 14.5;
  return 13.7;
}

export default function MapView({
  requests,
  mode,
  radius,
  selectedId,
  onSelectPin,
  showAllPins,
  className = '',
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersLayerRef = useRef(null);
  const radiusCircleRef = useRef(null);
  const markerMapRef = useRef(new Map());

  const desiredPeerType = mode === 'need_cash' ? 'need_upi' : 'need_cash';

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [USER_HUB.lat, USER_HUB.lng],
      zoom: getZoomForRadius(radius),
      zoomControl: false,
      attributionControl: true,
      scrollWheelZoom: true,
    });

    // Free OpenStreetMap tiles (no API key required)
    const primaryTiles = L.tileLayer(
      'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }
    );

    primaryTiles.addTo(map);

    L.control.zoom({ position: 'topright' }).addTo(map);

    // User location pin
    const userIcon = L.divIcon({
      className: 'nm-marker-wrapper',
      html: '<div class="nm-user-pulse" title="Your current location"></div>',
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    });
    L.marker([USER_HUB.lat, USER_HUB.lng], {
      icon: userIcon,
      interactive: false,
      zIndexOffset: 500,
    }).addTo(map);

    // Radius circle
    const circle = L.circle([USER_HUB.lat, USER_HUB.lng], {
      radius,
      color: mode === 'need_cash' ? '#2563EB' : '#10B981',
      weight: 1.5,
      dashArray: '6 6',
      fillColor: mode === 'need_cash' ? '#2563EB' : '#10B981',
      fillOpacity: 0.06,
      interactive: false,
    }).addTo(map);
    radiusCircleRef.current = circle;

    const markersLayer = L.layerGroup().addTo(map);
    markersLayerRef.current = markersLayer;
    mapRef.current = map;

    // Ensure crisp tiles after layout transitions/resizes
    const observer = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });
    observer.observe(containerRef.current);

    return () => {
      observer.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update radius ring & view zoom when radius or mode changes
  useEffect(() => {
    const map = mapRef.current;
    const circle = radiusCircleRef.current;
    if (!map || !circle) return;

    const accent = mode === 'need_cash' ? '#2563EB' : '#10B981';
    circle.setRadius(radius);
    circle.setStyle({ color: accent, fillColor: accent });

    map.setView([USER_HUB.lat, USER_HUB.lng], getZoomForRadius(radius), {
      animate: true,
      duration: 0.35,
    });
  }, [radius, mode]);

  // Render request markers
  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;

    layer.clearLayers();
    markerMapRef.current.clear();

    requests.forEach((req) => {
      const isMatching = showAllPins || req.type === desiredPeerType;
      const isActive = req.id === selectedId;

      const marker = L.marker([req.lat, req.lng], {
        icon: createPinIcon(req, isActive, isMatching),
        zIndexOffset: isActive ? 1000 : isMatching ? 300 : 100,
      });

      marker.on('click', () => {
        onSelectPin(req.id);
      });

      marker.addTo(layer);
      markerMapRef.current.set(req.id, marker);
    });
  }, [requests, selectedId, desiredPeerType, showAllPins, onSelectPin]);

  // Smoothly pan to selected pin when user clicks a card or pin
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedId) return;
    const target = requests.find((r) => r.id === selectedId);
    if (!target) return;
    map.panTo([target.lat, target.lng], { animate: true, duration: 0.35 });
  }, [selectedId, requests]);

  const handleRecenter = () => {
    if (!mapRef.current) return;
    mapRef.current.setView([USER_HUB.lat, USER_HUB.lng], getZoomForRadius(radius), {
      animate: true,
      duration: 0.35,
    });
  };

  return (
    <div
      className={`relative isolate z-0 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#EEF2F6] shadow-sm ${className}`}
    >
      <div
        ref={containerRef}
        className="h-full w-full"
        aria-label="Nearby cash and UPI requests map"
      />

      {/* Compact Top-Left Locality Pill */}
      <div className="pointer-events-none absolute left-3 top-3 z-[400] flex max-w-[calc(100%-64px)] items-center gap-2 rounded-full border border-[#E2E8F0] bg-white/95 px-2.5 py-1.5 text-[11px] font-semibold text-[#0F172A] shadow-sm backdrop-blur sm:px-3 sm:text-xs">
        <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
        <span className="truncate">{USER_HUB.locality}</span>
      </div>

      {/* Bottom-Left Compact Legend (zero overlap with pins/controls) */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-[400] flex flex-wrap items-center gap-3 rounded-xl border border-[#E2E8F0] bg-white/95 px-3 py-2 text-[11px] font-medium text-slate-600 shadow-sm backdrop-blur">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" />
          Needs Cash
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" />
          Needs UPI
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border-2 border-white bg-[#0F172A] ring-1 ring-blue-400" />
          You
        </span>
      </div>

      {/* Recenter Button (placed cleanly above bottom-right attribution) */}
      <button
        type="button"
        onClick={handleRecenter}
        title="Recenter on your location"
        aria-label="Recenter map on your location"
        className="absolute bottom-8 right-3 z-[400] flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#0F172A] shadow-sm transition hover:bg-slate-50 active:scale-95"
      >
        <Crosshair className="h-4 w-4" />
      </button>
    </div>
  );
}
