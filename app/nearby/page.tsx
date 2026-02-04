"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import {
  MapPin,
  Navigation,
  Search,
  ArrowRight,
  Loader2,
  Star,
  X,
  ChevronRight,
  List,
  Compass,
  Castle,
  Waves,
  TreePine,
  Palmtree,
  Utensils,
  Camera,
  ZoomIn,
  ZoomOut,
  LocateFixed,
} from "lucide-react";
import { generateExcerpt } from "@/lib/blog-content-utils";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

type NearbyItem = {
  id: number;
  title: string;
  slug?: string | null;
  description?: string | null;
  image?: string | null;
  rating?: number | null;
  latitude: number;
  longitude: number;
  distance: number;
  category?: string | null;
};

type CategoryFilter = {
  id: string;
  label: string;
  icon: React.ReactNode;
};

const CATEGORIES: CategoryFilter[] = [
  { id: "all", label: "All Places", icon: <Compass className="w-4 h-4" /> },
  { id: "temple", label: "Temples", icon: <Castle className="w-4 h-4" /> },
  { id: "beach", label: "Beaches", icon: <Waves className="w-4 h-4" /> },
  { id: "nature", label: "Nature", icon: <TreePine className="w-4 h-4" /> },
  { id: "culture", label: "Culture", icon: <Palmtree className="w-4 h-4" /> },
  {
    id: "food",
    label: "Food & Dining",
    icon: <Utensils className="w-4 h-4" />,
  },
  { id: "adventure", label: "Adventure", icon: <Camera className="w-4 h-4" /> },
];

export default function NearbyPage() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<NearbyItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<NearbyItem[]>([]);
  const [userPos, setUserPos] = useState<[number, number] | null>(null);
  const [address, setAddress] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [focusedId, setFocusedId] = useState<number | null>(null);
  const [activeCategory, setActiveCategory] = useState("all");
  const [showSidebar, setShowSidebar] = useState(true);
  const [searchFocused, setSearchFocused] = useState(false);

  const mapRef = useRef<HTMLDivElement | null>(null);
  const leafletRef = useRef<any | null>(null);
  const markersRef = useRef<any | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const router = useRouter();
  const searchParams = useSearchParams();

  // Filter items by category
  useEffect(() => {
    if (activeCategory === "all") {
      setFilteredItems(items);
    } else {
      const filtered = items.filter((item) => {
        const cat = (item.category || "").toLowerCase();
        const title = (item.title || "").toLowerCase();
        const desc = (item.description || "").toLowerCase();
        const searchTerm = activeCategory.toLowerCase();
        return (
          cat.includes(searchTerm) ||
          title.includes(searchTerm) ||
          desc.includes(searchTerm)
        );
      });
      setFilteredItems(filtered.length > 0 ? filtered : items);
    }
  }, [items, activeCategory]);

  // Load leaflet assets
  useEffect(() => {
    if (typeof window === "undefined") return;
    const load = async () => {
      if (!document.querySelector('link[href*="leaflet.css"]')) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        document.head.appendChild(link);
      }
      if (!(window as any).L) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
          script.onload = () => resolve();
          script.onerror = reject;
          document.head.appendChild(script);
        });
      }
      setIsLoaded(true);
    };
    load();
  }, []);

  // Parse ?near=lat,lon
  useEffect(() => {
    const val = searchParams.get("near");
    if (val) {
      const parts = val.split(",").map((s) => parseFloat(s));
      if (
        parts.length === 2 &&
        !Number.isNaN(parts[0]) &&
        !Number.isNaN(parts[1])
      ) {
        setUserPos([parts[0], parts[1]]);
      }
    }
  }, [searchParams]);

  // Initialize map
  useEffect(() => {
    if (!isLoaded || !mapRef.current) return;
    const L = (window as any).L;
    if (!L) return;

    if (!leafletRef.current) {
      leafletRef.current = L.map(mapRef.current, {
        center: [12.5657, 104.991],
        zoom: 8,
        zoomControl: false,
        attributionControl: false,
      });

      // Use a cleaner map tile style (CartoDB Voyager)
      L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
        {
          maxZoom: 19,
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        },
      ).addTo(leafletRef.current);

      markersRef.current = L.layerGroup().addTo(leafletRef.current);
    }
  }, [isLoaded]);

  // Keep markers in sync with filtered items
  useEffect(() => {
    const L = (window as any).L;
    const map = leafletRef.current;
    if (!L || !map) return;
    markersRef.current.clearLayers();

    // User location marker with pulsing animation
    if (userPos) {
      const userIcon = L.divIcon({
        className: "user-location-marker",
        html: `
          <div class="relative flex items-center justify-center">
            <div class="absolute w-12 h-12 bg-blue-500/20 rounded-full animate-ping"></div>
            <div class="w-5 h-5 bg-blue-500 rounded-full border-[3px] border-white shadow-lg z-10"></div>
          </div>
        `,
        iconSize: [48, 48],
        iconAnchor: [24, 24],
      });
      L.marker(userPos, { icon: userIcon }).addTo(markersRef.current);
    }

    // Destination markers with numbered badges
    filteredItems.forEach((it, index) => {
      const markerIcon = L.divIcon({
        className: "destination-marker",
        html: `
          <div class="marker-container" data-id="${it.id}">
            <div class="w-8 h-8 bg-cambodia-500 rounded-full shadow-lg flex items-center justify-center text-white font-semibold text-xs hover:scale-110 transition-all cursor-pointer ${focusedId === it.id ? "scale-125 ring-2 ring-cambodia-300 ring-offset-2" : ""}">
              ${index + 1}
            </div>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const m = L.marker([it.latitude, it.longitude], {
        icon: markerIcon,
      }).addTo(markersRef.current);

      // Build professional popup card
      const popup = document.createElement("div");
      popup.className = "nearby-popup-card";
      popup.innerHTML = `
        <div class="w-72 bg-white rounded-2xl overflow-hidden shadow-2xl">
          <div class="relative h-36 bg-gray-100">
            ${it.image ? `<img src="${it.image}" alt="${it.title}" class="w-full h-full object-cover" />` : `<div class="w-full h-full flex items-center justify-center text-4xl font-bold text-gray-300">${it.title?.[0] || "?"}</div>`}
            <div class="absolute top-3 right-3 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-lg shadow-sm">
              <span class="text-xs font-bold text-gray-900">${it.distance.toFixed(1)} km</span>
            </div>
            ${
              it.rating
                ? `<div class="absolute bottom-3 left-3 bg-white/95 backdrop-blur-sm px-2 py-1 rounded-lg shadow-sm flex items-center gap-1">
              <span class="text-amber-400">★</span>
              <span class="text-xs font-bold text-gray-900">${Number(it.rating).toFixed(1)}</span>
            </div>`
                : ""
            }
          </div>
          <div class="p-4">
            <h4 class="font-bold text-gray-900 mb-1 line-clamp-1">${it.title}</h4>
            <p class="text-xs text-gray-500 mb-3 line-clamp-2">${stripHtml(it.description || "").slice(0, 100)}...</p>
            <a href="/destinations/${it.id}" class="block w-full py-2.5 bg-cambodia-500 text-white text-sm font-semibold rounded-xl hover:bg-cambodia-600 transition-colors flex items-center justify-center gap-2">
              View Details
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
            </a>
          </div>
        </div>
      `;

      m.bindPopup(popup, {
        className: "custom-popup",
        maxWidth: 320,
        closeButton: false,
        offset: [0, -10],
      });

      m.on("click", () => {
        setFocusedId(it.id);
      });

      if (focusedId === it.id) {
        setTimeout(() => m.openPopup(), 100);
      }
    });

    // Fit bounds to show all markers
    if (filteredItems.length > 0) {
      try {
        const bounds = filteredItems.map(
          (it) => [it.latitude, it.longitude] as [number, number],
        );
        if (userPos) bounds.push(userPos);
        map.fitBounds(bounds, { padding: [80, 80], maxZoom: 14 });
      } catch (e) {
        map.setView(
          userPos || [filteredItems[0].latitude, filteredItems[0].longitude],
          12,
        );
      }
    }
  }, [filteredItems, userPos, focusedId, isLoaded]);

  // Fetch nearby destinations
  const fetchNearby = useCallback(
    async (lat: number, lon: number, limit = 20, radius = 150) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `/api/destinations/near?lat=${lat}&lon=${lon}&limit=${limit}&radius=${radius}`,
        );
        const json = await res.json();
        if (json?.success && Array.isArray(json.data)) {
          const enriched: NearbyItem[] = json.data.map((d: any) => ({
            id: d.id,
            title: d.title || d.name || "Untitled",
            slug: d.slug || null,
            description: d.description || null,
            image: d.image || null,
            rating: d.rating || null,
            latitude: Number(d.latitude),
            longitude: Number(d.longitude),
            distance: Number(d.distance),
            category: d.category || null,
          }));
          setItems(enriched.sort((a, b) => a.distance - b.distance));
        } else {
          setItems([]);
        }
      } catch (err) {
        console.error(err);
        setError("Could not fetch nearby destinations.");
        setItems([]);
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  // Auto-detect location on mount
  useEffect(() => {
    if (userPos) {
      fetchNearby(userPos[0], userPos[1], 20, 150);
      reverseGeocode(userPos[0], userPos[1]);
      return;
    }

    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        setUserPos([lat, lon]);
        fetchNearby(lat, lon, 20, 150);
        reverseGeocode(lat, lon);
      },
      () => {},
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60_000 },
    );
  }, [userPos, fetchNearby]);

  async function reverseGeocode(lat: number, lon: number) {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=14`,
      );
      const json = await res.json();
      if (json?.display_name) {
        const parts = json.display_name.split(",").slice(0, 3).join(",");
        setAddress(parts);
      }
    } catch {}
  }

  // Strip HTML helper
  function stripHtml(s?: string) {
    if (!s) return "";
    try {
      const d = document.createElement("div");
      d.innerHTML = String(s);
      return (d.textContent || d.innerText || "")
        .replace(/\u00A0/g, " ")
        .trim();
    } catch {
      return String(s)
        .replace(/<[^>]*>/g, "")
        .replace(/&nbsp;/g, " ")
        .trim();
    }
  }

  async function locateUser() {
    setLoading(true);
    setError(null);
    if (!navigator.geolocation) {
      setError("Geolocation not supported.");
      setLoading(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        setUserPos([lat, lon]);
        fetchNearby(lat, lon, 20, 150);
        reverseGeocode(lat, lon);
        leafletRef.current?.setView([lat, lon], 13, { animate: true });
      },
      () => {
        setError("Could not get your location.");
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  async function geocode(q: string) {
    if (!q || q.length < 3) return;
    setLoading(true);
    setError(null);
    try {
      const cache = sessionStorage.getItem("geo:" + q.toLowerCase());
      if (cache) {
        const [lat, lon] = JSON.parse(cache);
        setUserPos([lat, lon]);
        fetchNearby(lat, lon, 20, 150);
        leafletRef.current?.setView([lat, lon], 12, { animate: true });
        return;
      }
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=1`,
      );
      const json = await res.json();
      if (json?.[0]) {
        const lat = parseFloat(json[0].lat);
        const lon = parseFloat(json[0].lon);
        sessionStorage.setItem(
          "geo:" + q.toLowerCase(),
          JSON.stringify([lat, lon]),
        );
        setUserPos([lat, lon]);
        setAddress(json[0].display_name?.split(",").slice(0, 3).join(",") || q);
        fetchNearby(lat, lon, 20, 150);
        leafletRef.current?.setView([lat, lon], 12, { animate: true });
      } else {
        setError("Location not found.");
      }
    } catch {
      setError("Search failed. Try again.");
    } finally {
      setLoading(false);
    }
  }

  const openItem = (it: NearbyItem) => {
    router.push(`/destinations/${it.id}`);
  };

  const handleZoom = (delta: number) => {
    if (leafletRef.current) {
      const currentZoom = leafletRef.current.getZoom();
      leafletRef.current.setZoom(currentZoom + delta, { animate: true });
    }
  };

  return (
    <div className="h-screen w-full relative overflow-hidden bg-gray-100">
      {/* Full Screen Map */}
      <div ref={mapRef} className="absolute inset-0 z-0" />

      {/* Top Search Bar - Floating */}
      <div className="absolute top-4 left-4 right-4 z-20">
        <div className="max-w-4xl mx-auto">
          <div
            className={`bg-white rounded-2xl shadow-lg transition-all duration-300 ${searchFocused ? "ring-2 ring-gray-300" : ""}`}
          >
            {/* Main Search Row */}
            <div className="flex items-center gap-2 p-2">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  ref={searchInputRef}
                  type="text"
                  className="w-full h-12 pl-12 pr-4 bg-gray-50 rounded-xl text-sm focus:outline-none focus:bg-gray-100 transition-colors"
                  placeholder="Search anywhere in Cambodia..."
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") geocode(address);
                  }}
                />
              </div>
              <button
                onClick={() => geocode(address)}
                className="h-12 px-6 bg-cambodia-500 text-white rounded-xl font-semibold text-sm hover:bg-cambodia-600 transition-colors flex items-center gap-2"
              >
                <Search className="w-4 h-4" />
                Search
              </button>
              <button
                onClick={locateUser}
                className="h-12 px-4 bg-white hover:bg-gray-50 rounded-xl font-medium text-sm transition-colors flex items-center gap-2 text-gray-600"
                title="Use my location"
              >
                <LocateFixed className="w-5 h-5" />
              </button>
            </div>

            {/* Category Filter Chips */}
            <div className="px-3 pb-3">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                      activeCategory === cat.id
                        ? "bg-cambodia-500 text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {cat.icon}
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mt-3 bg-red-50 text-red-700 px-4 py-3 rounded-xl flex items-center justify-between">
              <span className="text-sm font-medium">{error}</span>
              <button onClick={() => setError(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Right Side Controls */}
      <div className="absolute top-32 right-4 z-20 flex flex-col gap-2">
        {/* Zoom Controls */}
        <div className="bg-white rounded-xl shadow-md">
          <button
            onClick={() => handleZoom(1)}
            className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 transition-colors"
            title="Zoom in"
          >
            <ZoomIn className="w-4 h-4 text-gray-600" />
          </button>
          <button
            onClick={() => handleZoom(-1)}
            className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 transition-colors"
            title="Zoom out"
          >
            <ZoomOut className="w-4 h-4 text-gray-600" />
          </button>
        </div>

        {/* Toggle Sidebar */}
        <button
          onClick={() => setShowSidebar(!showSidebar)}
          className={`w-10 h-10 rounded-xl shadow-md flex items-center justify-center transition-colors ${
            showSidebar
              ? "bg-cambodia-500 text-white"
              : "bg-white text-gray-600 hover:bg-gray-50"
          }`}
          title="Toggle list"
        >
          <List className="w-4 h-4" />
        </button>

        {/* My Location */}
        <button
          onClick={locateUser}
          className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center hover:bg-gray-50 transition-colors"
          title="My location"
        >
          <LocateFixed className="w-4 h-4 text-gray-600" />
        </button>
      </div>

      {/* Collapsible Sidebar - Results List */}
      <div
        className={`absolute top-32 bottom-6 left-4 z-10 w-96 transition-transform duration-300 ${
          showSidebar ? "translate-x-0" : "-translate-x-[calc(100%+20px)]"
        }`}
      >
        <div className="h-full bg-white rounded-2xl shadow-xl flex flex-col overflow-hidden">
          {/* Sidebar Header */}
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-gray-900">Nearby Places</h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  {loading
                    ? "Searching..."
                    : `${filteredItems.length} destinations found`}
                </p>
              </div>
              <button
                onClick={() => setShowSidebar(false)}
                className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4 text-gray-400" />
              </button>
            </div>
          </div>

          {/* Results List */}
          <div className="flex-1 overflow-hidden">
            {loading && (
              <div className="flex flex-col items-center justify-center py-16">
                <Loader2 className="w-8 h-8 animate-spin text-gray-600 mb-3" />
                <p className="text-sm text-gray-500">
                  Finding nearby places...
                </p>
              </div>
            )}

            {!loading && filteredItems.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <MapPin className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="font-bold text-gray-900 mb-2">
                  No Places Found
                </h3>
                <p className="text-sm text-gray-500 mb-4">
                  Search for a location or use your current position to discover
                  nearby destinations.
                </p>
                <button
                  onClick={locateUser}
                  className="px-4 py-2 bg-cambodia-500 text-white rounded-xl text-sm font-medium hover:bg-cambodia-600 transition-colors"
                >
                  Use My Location
                </button>
              </div>
            )}

            {!loading && filteredItems.length > 0 && (
              <div>
                {filteredItems.slice(0, 6).map((it, index) => (
                  <div
                    key={it.id}
                    className={`p-4 cursor-pointer transition-all hover:bg-gray-50 ${
                      focusedId === it.id ? "bg-cambodia-50" : ""
                    }`}
                    onClick={() => openItem(it)}
                  >
                    <div className="flex gap-4">
                      {/* Number Badge */}
                      <div className="flex-shrink-0 w-7 h-7 bg-cambodia-500 rounded-lg flex items-center justify-center text-white font-semibold text-xs">
                        {index + 1}
                      </div>

                      {/* Image */}
                      <div className="relative w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden bg-gray-100">
                        {it.image ? (
                          <Image
                            src={it.image}
                            alt={it.title}
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xl font-bold text-gray-300">
                            {it.title?.[0]}
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-gray-900 text-sm mb-1 line-clamp-1">
                          {it.title}
                        </h3>
                        <p className="text-xs text-gray-500 mb-2 line-clamp-2">
                          {generateExcerpt(stripHtml(it.description || ""), 80)}
                        </p>
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-medium text-gray-700 bg-gray-100 px-2 py-0.5 rounded-full">
                            {it.distance.toFixed(1)} km
                          </span>
                          {it.rating && (
                            <span className="flex items-center gap-1 text-xs text-gray-600">
                              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                              {Number(it.rating).toFixed(1)}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Arrow */}
                      <Link
                        href={`/destinations/${it.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="flex-shrink-0 w-8 h-8 rounded-lg bg-gray-50 hover:bg-gray-100 flex items-center justify-center transition-colors"
                      >
                        <ArrowRight className="w-4 h-4 text-gray-400" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sidebar Footer */}
          {filteredItems.length > 6 && (
            <div className="p-4">
              <Link
                href={
                  userPos
                    ? `/destinations?near=${userPos[0]},${userPos[1]}`
                    : "/destinations"
                }
                className="block w-full py-3 bg-cambodia-500 text-white text-center text-sm font-semibold rounded-xl hover:bg-cambodia-600 transition-colors"
              >
                View All {filteredItems.length} Destinations
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Toggle Sidebar Button (when closed) - Mobile */}
      {!showSidebar && (
        <button
          onClick={() => setShowSidebar(true)}
          className="absolute bottom-6 left-4 z-20 bg-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <List className="w-5 h-5" />
          <span>{filteredItems.length} Places</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      )}

      {/* Loading Overlay */}
      {loading && !items.length && (
        <div className="absolute inset-0 bg-white/90 backdrop-blur-sm z-30 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="w-10 h-10 animate-spin text-cambodia-500 mx-auto mb-4" />
            <p className="text-gray-600 font-medium">
              Discovering nearby destinations...
            </p>
          </div>
        </div>
      )}

      {/* Custom Styles */}
      <style jsx global>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }

        /* Hide all scrollbars globally on this page */
        .nearby-page-scroll::-webkit-scrollbar {
          width: 0;
          display: none;
        }

        .custom-popup .leaflet-popup-content-wrapper {
          padding: 0;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
        }
        .custom-popup .leaflet-popup-content {
          margin: 0;
          width: auto !important;
        }
        .custom-popup .leaflet-popup-tip-container {
          display: none;
        }

        .user-location-marker,
        .destination-marker {
          background: transparent !important;
          border: none !important;
        }

        .leaflet-container {
          font-family:
            Inter,
            system-ui,
            -apple-system,
            sans-serif;
        }

        /* Hide Leaflet zoom control */
        .leaflet-control-zoom {
          display: none !important;
        }
      `}</style>
    </div>
  );
}
