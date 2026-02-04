"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { MapPin, Navigation, Maximize2, Minus, Plus } from "lucide-react";

interface LocationMapProps {
  latitude: number;
  longitude: number;
  name: string;
  location?: string;
  className?: string;
  showControls?: boolean;
}

export function LocationMap({
  latitude,
  longitude,
  name,
  location,
  className = "",
  showControls = true,
}: LocationMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isMapReady, setIsMapReady] = useState(false);

  // Load Leaflet library
  useEffect(() => {
    if (typeof window === "undefined") return;

    const loadLeaflet = async () => {
      // Load CSS if not already loaded
      if (!document.querySelector('link[href*="leaflet.css"]')) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        link.integrity = "sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=";
        link.crossOrigin = "";
        document.head.appendChild(link);
      }

      // Load JS if not already loaded
      if (!(window as any).L) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
          script.integrity =
            "sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=";
          script.crossOrigin = "";
          script.onload = () => resolve();
          script.onerror = reject;
          document.head.appendChild(script);
        });
      }

      setIsLoaded(true);
    };

    loadLeaflet();
  }, []);

  // Initialize map
  useEffect(() => {
    if (!isLoaded || !mapContainerRef.current || mapInstanceRef.current) return;

    const L = (window as any).L;
    if (!L) return;

    // Create map instance
    const map = L.map(mapContainerRef.current, {
      center: [latitude, longitude],
      zoom: 13,
      zoomControl: false,
      attributionControl: false,
      scrollWheelZoom: false, // Disable scroll zoom to prevent page scroll issues
      dragging: true,
      tap: true,
    });

    // Add tile layer
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
    }).addTo(map);

    // Custom marker
    const customIcon = L.divIcon({
      html: `
        <div class="map-marker-icon">
          <div style="
            background: linear-gradient(135deg, #D4491A 0%, #B73E15 100%);
            width: 36px;
            height: 36px;
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 3px 10px rgba(212, 73, 26, 0.4);
            border: 2px solid white;
          ">
            <svg style="transform: rotate(45deg); width: 18px; height: 18px;" viewBox="0 0 24 24" fill="white" stroke="white" stroke-width="1">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
              <circle cx="12" cy="10" r="3" fill="#D4491A"></circle>
            </svg>
          </div>
        </div>
      `,
      className: "",
      iconSize: [36, 36],
      iconAnchor: [18, 36],
      popupAnchor: [0, -36],
    });

    // Add marker
    const marker = L.marker([latitude, longitude], { icon: customIcon }).addTo(
      map,
    );

    // Enhanced popup content with better styling
    const popupContent = `
      <div style="
        text-align: center; 
        padding: 8px 12px; 
        min-width: 150px;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      ">
        <div style="
          font-size: 14px; 
          font-weight: 600; 
          color: #111827; 
          margin-bottom: 4px;
          line-height: 1.4;
        ">${name}</div>
        ${
          location
            ? `<div style="
                font-size: 12px; 
                color: #6b7280;
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 4px;
              ">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#D4491A" stroke-width="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
                ${location}
              </div>`
            : ""
        }
      </div>
    `;

    marker.bindPopup(popupContent, {
      closeButton: false,
      offset: [0, -5],
      className: "custom-leaflet-popup",
    });

    marker.openPopup();
    mapInstanceRef.current = map;
    setIsMapReady(true);

    // Invalidate size after mount to fix rendering
    setTimeout(() => {
      map.invalidateSize();
    }, 100);

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [isLoaded, latitude, longitude, name, location]);

  const handleZoomIn = useCallback(() => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.zoomIn();
    }
  }, []);

  const handleZoomOut = useCallback(() => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.zoomOut();
    }
  }, []);

  const handleRecenter = useCallback(() => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([latitude, longitude], 13);
    }
  }, [latitude, longitude]);

  const openInMaps = useCallback(() => {
    window.open(
      `https://www.google.com/maps?q=${latitude},${longitude}`,
      "_blank",
    );
  }, [latitude, longitude]);

  if (!latitude || !longitude) {
    return (
      <div
        className={`bg-gray-50 flex items-center justify-center ${className}`}
      >
        <div className="text-center text-gray-400">
          <MapPin className="w-10 h-10 mx-auto mb-2 opacity-50" />
          <p className="text-sm font-medium">Location not available</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`} style={{ isolation: "isolate" }}>
      {/* Decorative border glow */}
      <div
        className="absolute inset-0 bg-gradient-to-br from-cambodia-100 to-teal-50 rounded-lg"
        style={{ zIndex: -1 }}
      />

      {/* Map Container */}
      <div
        ref={mapContainerRef}
        className="w-full h-full rounded-lg"
        style={{ position: "relative", zIndex: 0 }}
      />

      {/* Loading Overlay */}
      {!isMapReady && (
        <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center z-10 rounded-lg">
          <div className="text-center">
            <div className="w-12 h-12 border-3 border-cambodia-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm text-gray-600 font-medium">
              Loading interactive map...
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Powered by OpenStreetMap
            </p>
          </div>
        </div>
      )}

      {/* Controls */}
      {showControls && isMapReady && (
        <>
          {/* Zoom Controls - Top Right with enhanced styling */}
          <div
            className="absolute top-4 right-4 flex flex-col gap-2"
            style={{ zIndex: 10 }}
          >
            <button
              onClick={handleZoomIn}
              className="w-10 h-10 bg-white rounded-xl shadow-lg flex items-center justify-center hover:bg-cambodia-50 hover:scale-110 transition-all border-2 border-gray-100 hover:border-cambodia-200"
              aria-label="Zoom in"
            >
              <Plus className="w-5 h-5 text-gray-700" />
            </button>
            <button
              onClick={handleZoomOut}
              className="w-10 h-10 bg-white rounded-xl shadow-lg flex items-center justify-center hover:bg-cambodia-50 hover:scale-110 transition-all border-2 border-gray-100 hover:border-cambodia-200"
              aria-label="Zoom out"
            >
              <Minus className="w-5 h-5 text-gray-700" />
            </button>
          </div>

          {/* Bottom Controls - Enhanced styling */}
          <div
            className="absolute bottom-4 left-4 right-4 flex items-center justify-between"
            style={{ zIndex: 10 }}
          >
            <button
              onClick={handleRecenter}
              className="flex items-center gap-2 px-4 py-2.5 bg-white rounded-xl shadow-lg text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:scale-105 transition-all border-2 border-gray-100 hover:border-gray-200"
            >
              <Navigation className="w-4 h-4" />
              Recenter
            </button>
            <button
              onClick={openInMaps}
              className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-cambodia-600 to-cambodia-700 rounded-xl shadow-lg text-sm font-semibold text-white hover:from-cambodia-700 hover:to-cambodia-800 hover:scale-105 transition-all hover:shadow-xl"
            >
              <Maximize2 className="w-4 h-4" />
              Open in Maps
            </button>
          </div>
        </>
      )}

      {/* Attribution */}
      <div
        className="absolute bottom-0 right-0 text-[10px] text-gray-500 bg-white/95 px-2 py-1 rounded-tl-lg font-medium"
        style={{ zIndex: 10 }}
      >
        © OpenStreetMap
      </div>
    </div>
  );
}
