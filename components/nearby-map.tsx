"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import {
  MapPin,
  Search,
  Navigation,
  ExternalLink,
  Maximize2,
  Minimize2,
  ChevronRight,
  Heart as HeartIcon,
} from "lucide-react";
import Link from "next/link";
import { useWishlist } from "@/contexts/wishlist-context";
import { useToast } from "@/hooks/use-toast";

type Destination = {
  id: string | number;
  title: string;
  latitude?: number | null;
  longitude?: number | null;
  href?: string;
  excerpt?: string;
  image?: string | null; // main thumbnail/image URL
  rating?: number | null; // numeric rating
  reviewsCount?: number | null; // number of reviews
  category?: string | null;
};

function haversineDistance(
  [lat1, lon1]: [number, number],
  [lat2, lon2]: [number, number],
) {
  const R = 6371; // km
  const toRad = (v: number) => (v * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Basic HTML escape to avoid rendering 'undefined' and to reduce XSS risk when
// creating popup HTML from remote data.
function escapeHtml(str: string) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Sanitize and normalize text from remote sources by decoding HTML entities
// and stripping any tags. Uses the browser DOM when available for correct
// entity decoding and tag removal. Falls back to simple replacements where
// DOM is not present (e.g., SSR safety).
function sanitizeText(input?: string) {
  if (!input) return "";
  const s = String(input);
  if (typeof document !== "undefined") {
    const div = document.createElement("div");
    div.innerHTML = s; // decodes entities and keeps text nodes
    return div.textContent || div.innerText || "";
  }
  // Fallback: strip tags and common entities
  return s
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

export default function NearbyMap({ className = "" }: { className?: string }) {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<any | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userPos, setUserPos] = useState<[number, number] | null>(null);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [nearest, setNearest] = useState<
    Array<Destination & { distance: number }>
  >([]);
  const [address, setAddress] = useState("");
  const [userAddress, setUserAddress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Reverse geocode coordinates to a human readable address (Nominatim)
  async function reverseGeocode(lat: number, lon: number) {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${encodeURIComponent(
          lat,
        )}&lon=${encodeURIComponent(lon)}&zoom=14&addressdetails=0`,
      );
      const json = await res.json();
      if (json && json.display_name) {
        const display = String(json.display_name);
        setUserAddress(display);
      } else {
        setUserAddress(`${lat.toFixed(4)}, ${lon.toFixed(4)}`);
      }
    } catch (e) {
      setUserAddress(`${lat.toFixed(4)}, ${lon.toFixed(4)}`);
    }
  }

  // UI / behavior states
  const [expanded, setExpanded] = useState(false);
  const [searching, setSearching] = useState(false);

  // Wishlist context & toast
  const { toggleWishlist, isInWishlist, refreshWishlist } = useWishlist();
  const { toast } = useToast();

  // Debounce and cache refs
  const debounceRef = useRef<number | null>(null);
  const GEO_CACHE_PREFIX = "geocode:";

  const toggleExpand = useCallback(() => {
    setExpanded((v) => !v);
  }, []);

  // Load Leaflet assets (same approach as other components)
  useEffect(() => {
    if (typeof window === "undefined") return;

    const loadAssets = async () => {
      if (!document.querySelector('link[href*="leaflet.css"]')) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        link.integrity = "sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=";
        link.crossOrigin = "";
        document.head.appendChild(link);
      }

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

    loadAssets();
  }, []);

  // Fetch destinations once
  useEffect(() => {
    let mounted = true;
    const fetchDestinations = async () => {
      try {
        const res = await fetch(`/api/destinations?limit=500`);
        const json = await res.json();
        if (mounted && json && Array.isArray(json.data)) {
          const normalized = json.data
            .map((d: any) => {
              const lat = d.latitude == null ? null : Number(d.latitude);
              const lon = d.longitude == null ? null : Number(d.longitude);
              if (lat == null || isNaN(lat) || lon == null || isNaN(lon))
                return null;

              // Try several common field names for images/ratings/category to be resilient
              const image = d.image || d.photo || d.thumbnail || null;
              const rating = d.rating ?? d.avgRating ?? null;
              const reviewsCount = d.reviewsCount ?? d.reviewCount ?? null;
              const category = d.category || d.type || null;

              return {
                id:
                  d.id ??
                  d._id ??
                  `${d.title ?? "dest"}:${Math.random().toString(36).slice(2, 8)}`,
                title: d.title || d.name || "Untitled destination",
                latitude: lat,
                longitude: lon,
                href: d.href || (d.id ? `/destinations/${d.id}` : "#"),
                excerpt: d.excerpt || d.description || "",
                image,
                rating,
                reviewsCount,
                category,
              };
            })
            .filter(Boolean) as Destination[];

          setDestinations(normalized);
        }
      } catch (e) {
        // silent
      }
    };
    fetchDestinations();
    return () => {
      mounted = false;
    };
  }, []);

  // Initialize map when assets are ready and map container exists
  useEffect(() => {
    if (!isLoaded || !mapRef.current) return;
    const L = (window as any).L;
    if (!L) return;

    // create map if not exists
    if (!leafletMapRef.current) {
      leafletMapRef.current = L.map(mapRef.current, {
        center: [12.5657, 104.991], // default to Cambodia center
        zoom: 6,
        zoomControl: false,
        attributionControl: false,
        scrollWheelZoom: false,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
      }).addTo(leafletMapRef.current);
    }

    // Keep interactions in sync with expanded state
    try {
      if (expanded) {
        leafletMapRef.current.scrollWheelZoom.enable();
        // Ensure we don't accidentally add multiple zoom controls. Remove any existing one first.
        try {
          if (
            leafletMapRef.current.zoomControl &&
            leafletMapRef.current.zoomControl.remove
          ) {
            leafletMapRef.current.zoomControl.remove();
          }
        } catch (e) {}
        // Always (re)create a single zoom control in the desired position.
        L.control.zoom({ position: "topright" }).addTo(leafletMapRef.current);
      } else {
        leafletMapRef.current.scrollWheelZoom.disable();
        // Remove any zoom control when collapsed.
        try {
          if (
            leafletMapRef.current.zoomControl &&
            leafletMapRef.current.zoomControl.remove
          ) {
            leafletMapRef.current.zoomControl.remove();
          }
        } catch (e) {}
      }
    } catch (e) {
      // ignore
    }

    // Repaint map after container transition
    setTimeout(() => {
      try {
        leafletMapRef.current.invalidateSize();
      } catch (e) {}
    }, 250);

    return () => {
      // don't remove to keep state if unmounted; let GC handle it
    };
  }, [isLoaded, expanded]);

  // Update markers when userPos or destinations change
  useEffect(() => {
    const L = (window as any).L;
    const map = leafletMapRef.current;
    if (!L || !map) return;

    // Inject custom CSS to override Leaflet popup background only once
    try {
      if (!document.getElementById("nearby-popup-styles")) {
        const style = document.createElement("style");
        style.id = "nearby-popup-styles";
        style.textContent = `
          .leaflet-popup.nearby-popup .leaflet-popup-content-wrapper {
            background: transparent !important;
            padding: 0 !important;
            box-shadow: none !important;
            border: none !important;
            border-radius: 12px !important;
          }
          .leaflet-popup.nearby-popup .leaflet-popup-tip,
          .leaflet-popup.nearby-popup .leaflet-popup-tip-container {
            display: none !important;
          }
          .leaflet-popup.nearby-popup .leaflet-popup-content {
            margin: 0 !important;
            padding: 0 !important;
            background: transparent !important;
          }
        `;
        document.head.appendChild(style);
      }
    } catch (e) {
      // ignore if DOM not available
    }

    // remove existing markers layer if any
    const existing = (map as any)._nearbyLayer as any;
    if (existing) {
      existing.clearLayers();
      map.removeLayer(existing);
      (map as any)._nearbyLayer = null;
    }

    if (!userPos || destinations.length === 0) {
      setNearest([]);
      return;
    }

    const layer = L.layerGroup();

    // Small inline lightbox for popup images (self-cleaning)
    const openLightbox = (imgUrl: string | null, caption?: string) => {
      if (!imgUrl) return;
      try {
        const overlay = document.createElement("div");
        overlay.style.position = "fixed";
        overlay.style.inset = "0";
        overlay.style.display = "flex";
        overlay.style.alignItems = "center";
        overlay.style.justifyContent = "center";
        overlay.style.background = "rgba(0,0,0,0.85)";
        overlay.style.zIndex = "99999";
        overlay.style.padding = "20px";

        const img = document.createElement("img");
        img.src = imgUrl;
        img.alt = caption || "Photo";
        img.style.maxWidth = "96%";
        img.style.maxHeight = "86%";
        img.style.objectFit = "contain";
        img.style.borderRadius = "8px";
        img.style.boxShadow = "0 25px 60px rgba(0,0,0,0.6)";
        img.addEventListener("click", (e) => e.stopPropagation());

        const closeBtn = document.createElement("button");
        closeBtn.type = "button";
        closeBtn.innerHTML = "×";
        closeBtn.title = "Close";
        closeBtn.style.position = "absolute";
        closeBtn.style.top = "18px";
        closeBtn.style.right = "18px";
        closeBtn.style.width = "40px";
        closeBtn.style.height = "40px";
        closeBtn.style.borderRadius = "999px";
        closeBtn.style.background = "rgba(255,255,255,0.95)";
        closeBtn.style.border = "none";
        closeBtn.style.fontSize = "20px";
        closeBtn.style.cursor = "pointer";
        closeBtn.style.boxShadow = "0 6px 18px rgba(0,0,0,0.2)";

        const remove = () => {
          try {
            if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
            document.removeEventListener("keydown", keyHandler);
          } catch (e) {}
        };

        const keyHandler = (ev: KeyboardEvent) => {
          if (ev.key === "Escape") remove();
        };

        overlay.addEventListener("click", remove);
        closeBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          remove();
        });

        overlay.appendChild(img);
        overlay.appendChild(closeBtn);
        document.body.appendChild(overlay);
        document.addEventListener("keydown", keyHandler);
      } catch (err) {
        // no-op
      }
    };

    // compute distances
    const computed = destinations
      .map((d: any) => {
        const dist = haversineDistance(userPos, [d.latitude, d.longitude]);
        return { ...d, distance: dist };
      })
      .sort((a: any, b: any) => a.distance - b.distance)
      .slice(0, 8);

    setNearest(computed);

    // add marker for user
    const userIcon = L.divIcon({
      className: "",
      html: `<div style=\"width:18px;height:18px;background:#fff;border-radius:50%;border:3px solid #D4491A;box-shadow:0 2px 6px rgba(0,0,0,0.12)\"></div>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    });

    // Build a rich popup for the user marker that includes the resolved address when available
    try {
      const userPopup = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = "You are here";
      title.style.display = "block";
      title.style.marginBottom = "4px";
      userPopup.appendChild(title);
      const addrEl = document.createElement("div");
      addrEl.style.fontSize = "12px";
      addrEl.style.color = "#6b7280";
      addrEl.textContent =
        userAddress || `${userPos[0].toFixed(4)}, ${userPos[1].toFixed(4)}`;
      userPopup.appendChild(addrEl);

      L.marker(userPos, { icon: userIcon })
        .addTo(layer)
        .bindPopup(userPopup as any, {
          className: "nearby-popup user-popup",
          maxWidth: 260,
        });
    } catch (e) {
      L.marker(userPos, { icon: userIcon })
        .addTo(layer)
        .bindPopup("You are here");
    }

    computed.forEach((d: any) => {
      const markerIcon = L.divIcon({
        className: "",
        html: `<div style=\"background:linear-gradient(135deg,#D4491A 0%,#B73E15 100%);width:28px;height:28px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);display:flex;align-items:center;justify-content:center;border:2px solid white;box-shadow:0 3px 10px rgba(0,0,0,0.1)\"><svg style=\"transform:rotate(45deg);width:12px;height:12px;\" viewBox=\"0 0 24 24\" fill=\"white\"><path d=\"M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z\"></path></svg></div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 28],
      });

      const marker = L.marker([d.latitude, d.longitude], {
        icon: markerIcon,
      }).addTo(layer);
      try {
        const titleText = sanitizeText(
          String(d.title || "Untitled destination"),
        );
        const rawExcerpt = d.excerpt ? String(d.excerpt) : "";
        // Strip tags and normalize whitespace
        const strip = (s: string) => {
          if (!s) return "";
          try {
            const div = document.createElement("div");
            div.innerHTML = s;
            return (div.textContent || div.innerText || "")
              .replace(/\u00A0/g, " ")
              .trim();
          } catch (e) {
            return s
              .replace(/<[^>]*>/g, "")
              .replace(/&nbsp;/g, " ")
              .trim();
          }
        };
        let excerptText = strip(rawExcerpt);
        // Trim excerpt to a sensible length and add ellipsis if needed
        if (excerptText.length > 100)
          excerptText = excerptText.substring(0, 100).trim() + "...";
        const href = d.href || `/destinations/${d.id}`;

        // Build a compact card-styled popup (mirrors TopDestinations card)
        const container = document.createElement("div");
        container.style.minWidth = "220px";
        container.style.maxWidth = "320px";
        container.style.borderRadius = "10px";
        container.style.overflow = "hidden";
        container.style.boxShadow = "0 10px 30px rgba(15,23,42,0.12)";
        container.style.background = "#fff";
        container.style.fontFamily =
          "Inter, system-ui, -apple-system, 'Segoe UI', Roboto";

        // Image area
        const imgArea = document.createElement("div");
        imgArea.style.position = "relative";
        imgArea.style.width = "100%";
        imgArea.style.height = "86px";
        imgArea.style.overflow = "hidden";
        imgArea.style.background = "#f3f4f6";

        if (d.image) {
          const img = document.createElement("img");
          img.src = d.image;
          img.alt = titleText;
          img.loading = "lazy";
          img.style.width = "100%";
          img.style.height = "100%";
          img.style.objectFit = "cover";
          img.style.display = "block";
          img.addEventListener("click", (ev) => {
            ev.stopPropagation();
            openLightbox(d.image, titleText);
          });
          imgArea.appendChild(img);
        } else {
          const ph = document.createElement("div");
          ph.style.width = "100%";
          ph.style.height = "100%";
          ph.style.display = "flex";
          ph.style.alignItems = "center";
          ph.style.justifyContent = "center";
          ph.style.color = "#9CA3AF";
          ph.style.fontSize = "22px";
          ph.textContent = titleText.slice(0, 1).toUpperCase();
          imgArea.appendChild(ph);
        }

        // Category pill (bottom-left)
        if (d.category) {
          const pill = document.createElement("span");
          pill.textContent = sanitizeText(String(d.category));
          pill.style.position = "absolute";
          pill.style.left = "10px";
          pill.style.bottom = "8px";
          pill.style.background = "rgba(255,255,255,0.95)";
          pill.style.color = "#111827";
          pill.style.padding = "6px 8px";
          pill.style.borderRadius = "999px";
          pill.style.fontSize = "11px";
          pill.style.boxShadow = "0 2px 8px rgba(0,0,0,0.06)";
          imgArea.appendChild(pill);
        }

        // Overlay actions (chevron + wishlist)
        const actionWrap = document.createElement("div");
        actionWrap.style.position = "absolute";
        actionWrap.style.top = "8px";
        actionWrap.style.right = "8px";
        actionWrap.style.display = "flex";
        actionWrap.style.gap = "8px";

        const viewA = document.createElement("a");
        viewA.href = encodeURI(href);
        viewA.title = "Open details";
        viewA.setAttribute("aria-label", "Open details");
        viewA.style.width = "36px";
        viewA.style.height = "36px";
        viewA.style.borderRadius = "10px";
        viewA.style.background = "rgba(255,255,255,0.95)";
        viewA.style.display = "inline-flex";
        viewA.style.alignItems = "center";
        viewA.style.justifyContent = "center";
        viewA.style.boxShadow = "0 2px 8px rgba(0,0,0,0.06)";
        viewA.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 6l6 6-6 6" stroke="#0369a1" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

        // Open the in-page modal instead of doing a full navigation to keep UX consistent
        viewA.addEventListener("click", (ev) => {
          try {
            ev.preventDefault();
            ev.stopPropagation();
            window.dispatchEvent(
              new CustomEvent("openDestinationModal", {
                detail: { id: Number(d.id) },
              }),
            );
          } catch (e) {}
        });

        const wishBtn = document.createElement("button");
        wishBtn.type = "button";
        wishBtn.title = "Add to wishlist";
        wishBtn.setAttribute("aria-label", "Add to wishlist");
        wishBtn.style.width = "36px";
        wishBtn.style.height = "36px";
        wishBtn.style.borderRadius = "10px";
        wishBtn.style.background = "rgba(255,255,255,0.95)";
        wishBtn.style.boxShadow = "0 2px 8px rgba(0,0,0,0.06)";
        wishBtn.style.border = "none";
        wishBtn.style.display = "inline-flex";
        wishBtn.style.alignItems = "center";
        wishBtn.style.justifyContent = "center";
        wishBtn.style.cursor = "pointer";

        const setHeart = (on: boolean) => {
          if (on)
            wishBtn.innerHTML = `<svg width=18 height=18 viewBox='0 0 24 24' fill='none' xmlns='http://www.w3.org/2000/svg'><path d='M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z' fill='#ef4444'/></svg>`;
          else
            wishBtn.innerHTML = `<svg width=18 height=18 viewBox='0 0 24 24' fill='none' xmlns='http://www.w3.org/2000/svg'><path d='M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z' stroke='#ef4444' stroke-width='1.4' fill='none'/></svg>`;
        };

        // Initialize wish state
        try {
          const init = isInWishlist
            ? isInWishlist("destination", Number(d.id))
            : (() => {
                const stored = localStorage.getItem("wishlist");
                const arr = stored ? JSON.parse(stored) : [];
                return arr.some(
                  (it: any) =>
                    it.type === "destination" &&
                    Number(it.itemId) === Number(d.id),
                );
              })();
          setHeart(init);
          const onWishlistChange = () => {
            try {
              const now = isInWishlist
                ? isInWishlist("destination", Number(d.id))
                : (() => {
                    const stored = localStorage.getItem("wishlist");
                    const arr = stored ? JSON.parse(stored) : [];
                    return arr.some(
                      (it: any) =>
                        it.type === "destination" &&
                        Number(it.itemId) === Number(d.id),
                    );
                  })();
              setHeart(Boolean(now));
            } catch (e) {}
          };
          window.addEventListener("wishlistChange", onWishlistChange);
          marker.on("remove", () =>
            window.removeEventListener("wishlistChange", onWishlistChange),
          );
        } catch (e) {}

        wishBtn.addEventListener("click", async (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          const userEmail = localStorage.getItem("userEmail");
          if (!userEmail) {
            window.location.href = `/user/login?redirect=${encodeURIComponent(window.location.pathname)}`;
            return;
          }
          wishBtn.disabled = true;
          wishBtn.style.opacity = "0.6";
          try {
            const added = toggleWishlist({
              type: "destination",
              itemId: Number(d.id),
              name: titleText,
              description: excerptText,
              image: d.image || "",
            });
            setHeart(Boolean(added));
            await new Promise((res) => setTimeout(res, 200));
            refreshWishlist();
          } catch (err) {
            toast({ title: "Error updating wishlist", variant: "destructive" });
          } finally {
            wishBtn.disabled = false;
            wishBtn.style.opacity = "1";
          }
        });

        actionWrap.appendChild(viewA);
        actionWrap.appendChild(wishBtn);
        imgArea.appendChild(actionWrap);
        container.appendChild(imgArea);

        // Body
        const body = document.createElement("div");
        body.style.padding = "10px";

        const titleEl = document.createElement("div");
        titleEl.textContent = titleText;
        titleEl.style.fontWeight = "700";
        titleEl.style.fontSize = "14px";
        titleEl.style.color = "#111827";
        titleEl.style.marginBottom = "6px";
        titleEl.style.overflow = "hidden";
        titleEl.style.textOverflow = "ellipsis";
        titleEl.style.whiteSpace = "nowrap";
        body.appendChild(titleEl);

        // rating row
        if (d.rating) {
          const rRow = document.createElement("div");
          rRow.style.display = "flex";
          rRow.style.alignItems = "center";
          rRow.style.gap = "8px";
          rRow.style.marginBottom = "6px";
          const score = document.createElement("span");
          score.textContent = String(Number(d.rating).toFixed(1));
          score.style.fontWeight = "700";
          score.style.color = "#b45309";
          rRow.appendChild(score);
          const stars = document.createElement("div");
          stars.style.display = "flex";
          stars.style.gap = "2px";
          const rounded = Math.round(Number(d.rating));
          for (let i = 0; i < 5; i++) {
            const s = document.createElement("span");
            s.textContent = i < rounded ? "★" : "☆";
            s.style.color = i < rounded ? "#fbbf24" : "#e5e7eb";
            s.style.fontSize = "12px";
            stars.appendChild(s);
          }
          rRow.appendChild(stars);
          if (d.reviewsCount) {
            const rc = document.createElement("span");
            rc.textContent = `(${d.reviewsCount})`;
            rc.style.color = "#6b7280";
            rc.style.fontSize = "12px";
            rRow.appendChild(rc);
          }
          body.appendChild(rRow);
        }

        if (excerptText) {
          const p = document.createElement("div");
          p.textContent = excerptText;
          p.style.fontSize = "12px";
          p.style.color = "#6b7280";
          p.style.lineHeight = "1.2";
          p.style.overflow = "hidden";
          p.style.textOverflow = "ellipsis";
          p.style.display = "-webkit-box";
          (p.style as any).webkitLineClamp = 2;
          (p.style as any).webkitBoxOrient = "vertical";
          body.appendChild(p);
        }

        const footer = document.createElement("div");
        footer.style.marginTop = "8px";
        footer.style.textAlign = "right";
        const openLink = document.createElement("a");
        openLink.href = encodeURI(href);
        openLink.textContent = "Open →";
        openLink.style.color = "#f56d12";
        openLink.style.fontWeight = "600";
        openLink.style.fontSize = "12px";
        openLink.setAttribute("aria-label", "Open details");
        openLink.addEventListener("click", (ev) => {
          try {
            ev.preventDefault();
            ev.stopPropagation();
            window.dispatchEvent(
              new CustomEvent("openDestinationModal", {
                detail: { id: Number(d.id) },
              }),
            );
          } catch (e) {}
        });
        footer.appendChild(openLink);
        body.appendChild(footer);

        container.appendChild(body);

        marker.bindPopup(container as any, {
          className: "nearby-popup",
          maxWidth: 340,
        });
      } catch (e) {
        marker.bindPopup("Destination");
      }
    });

    layer.addTo(map);
    (map as any)._nearbyLayer = layer;

    // fit bounds to include user and markers
    const coords = computed.map(
      (d: any) => [d.latitude, d.longitude] as [number, number],
    );
    coords.push(userPos);
    try {
      const bounds = L.latLngBounds(coords);
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 13 });
    } catch {}
  }, [userPos, destinations, isLoaded]);

  async function locateUser() {
    setError(null);
    setLoading(true);
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        setUserPos([lat, lon]);
        // Attempt to resolve to a human readable address
        reverseGeocode(lat, lon);
        setError(null);
        setLoading(false);
      },
      (err) => {
        // Provide actionable, user-friendly error messages
        if (err && typeof err.code === "number") {
          switch (err.code) {
            case 1:
              setError(
                "Location permission denied. Click 'Use my location' and allow location access, or search an address.",
              );
              break;
            case 2:
              setError(
                "Unable to determine your location. Try again or search an address.",
              );
              break;
            case 3:
              setError("Location request timed out. Try again.");
              break;
            default:
              setError("Unable to retrieve your location.");
              break;
          }
        } else {
          setError("Unable to retrieve your location.");
        }
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  async function geocodeAddress(q: string) {
    setError(null);
    setSearching(true);

    const cacheKey = GEO_CACHE_PREFIX + q.toLowerCase();
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
      try {
        const [lat, lon] = JSON.parse(cached) as [number, number];
        setUserPos([lat, lon]);
        setSearching(false);
        return;
      } catch (e) {
        // fallthrough to fetch
      }
    }

    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=1`,
      );
      const json = await res.json();
      if (json && json[0]) {
        const lat = parseFloat(json[0].lat);
        const lon = parseFloat(json[0].lon);
        setUserPos([lat, lon]);
        try {
          sessionStorage.setItem(cacheKey, JSON.stringify([lat, lon]));
        } catch (e) {}
      } else {
        setError("Location not found. Try a more specific address.");
      }
    } catch (e) {
      setError("Geocoding failed. Try again later.");
    }
    setSearching(false);
  }

  // Debounced auto-search when user pauses typing (but only for longer queries)
  useEffect(() => {
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    if (!address || address.length < 4) return;
    debounceRef.current = window.setTimeout(() => {
      geocodeAddress(address);
    }, 700);

    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, [address]);

  return (
    <section
      className={`mt-4 ${className}`}
      aria-label="Nearby destinations map"
    >
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-sm p-3 relative">
          {/* Prominent full-map button in top-right for quick access (keeps coords in query when available) */}
          <div className="absolute top-3 right-3 flex items-center gap-2">
            {/* Expand/Collapse inline map */}
            <button
              onClick={toggleExpand}
              aria-pressed={expanded}
              title={expanded ? "Collapse map" : "Expand map"}
              className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border rounded-lg text-sm shadow-sm hover:shadow-md"
            >
              {expanded ? (
                <Minimize2 className="w-4 h-4 text-gray-700" />
              ) : (
                <Maximize2 className="w-4 h-4 text-gray-700" />
              )}
              <span className="text-sm hidden sm:inline">
                {expanded ? "Collapse" : "Expand"}
              </span>
            </button>

            {/* Use my location (moved here so controls are grouped) */}
            <button
              onClick={locateUser}
              disabled={loading}
              title={loading ? "Locating..." : "Use my location"}
              aria-label="Use my location"
              className={`inline-flex items-center gap-2 px-3 py-1.5 bg-white border rounded-lg text-sm shadow-sm hover:shadow-md ${loading ? "opacity-70 cursor-wait" : ""}`}
            >
              <Navigation className="w-4 h-4 text-gray-700" />
              <span className="text-sm hidden sm:inline">
                {loading ? "Locating..." : "Use my location"}
              </span>
            </button>

            {/* Open full nearby page (preserve coords if available) */}
            <Link
              href={
                userPos ? `/nearby?near=${userPos[0]},${userPos[1]}` : `/nearby`
              }
              className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border rounded-lg text-sm shadow-sm hover:shadow-md"
              aria-label="Open full map"
              title="Open full map"
            >
              <ExternalLink className="w-4 h-4 text-gray-700" />
              <span className="text-sm hidden sm:inline">Full map</span>
            </Link>
          </div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-cambodia-600" />
              <div>
                <p className="text-sm font-medium">Nearby destinations</p>
                <p className="text-xs text-gray-500">
                  Find what's close to you
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Controls grouped in the top-right cluster now */}
            </div>
          </div>

          <div className="flex gap-3">
            <div className="flex-1">
              <div
                className={`w-full rounded-lg overflow-hidden transition-[height] duration-300 ease-in-out shadow ${expanded ? "h-72 md:h-[55vh]" : "h-32 md:h-44"}`}
              >
                {/* ensure the map sits in a low z-index stacking context so the suggestions popup can overlay correctly */}
                <div
                  ref={mapRef}
                  className="w-full h-full bg-gray-100 relative z-0"
                  style={{ zIndex: 0 }}
                />
              </div>

              <div className="mt-3 flex gap-2 items-center">
                <input
                  aria-label="Search address"
                  placeholder="Enter a city or address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") geocodeAddress(address);
                  }}
                  className="flex-1 rounded-lg border px-3 py-2 text-sm"
                />
                <button
                  onClick={() => geocodeAddress(address)}
                  className="inline-flex items-center gap-2 px-3 py-2 bg-cambodia-600 text-white rounded-lg text-sm"
                  aria-label="Search address"
                >
                  <Search className="w-4 h-4" />
                  <span className="hidden md:inline">
                    {searching ? "Searching..." : "Search"}
                  </span>
                </button>
              </div>

              <div className="mt-3">
                {error ? (
                  <div className="text-xs text-red-600">{error}</div>
                ) : userAddress ? (
                  <div className="text-xs text-gray-700">
                    You're here:{" "}
                    <span className="font-medium">{userAddress}</span>
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {/* Compact nearby results (keeps component narrow and consistent with search) */}
            <div className="mt-1">
              {loading && (
                <div className="text-sm text-gray-500">Finding nearby...</div>
              )}

              {!loading && nearest.length === 0 && (
                <div className="text-xs text-gray-400">
                  No nearby destinations yet. Use "Use my location" or search an
                  address.
                </div>
              )}

              {!loading && nearest.length > 0 && (
                <div className="mt-2 flex gap-3 overflow-x-auto py-2">
                  {nearest.slice(0, 6).map((n) => (
                    <a
                      key={n.id}
                      href={n.href || "#"}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        try {
                          window.dispatchEvent(
                            new CustomEvent("openDestinationModal", {
                              detail: { id: Number(n.id) },
                            }),
                          );
                        } catch (err) {}
                      }}
                      className="min-w-[140px] bg-gray-50 rounded-lg p-2 text-sm hover:shadow hover:border hover:border-gray-200"
                    >
                      <div className="font-medium text-gray-900 truncate">
                        {n.title}
                      </div>
                      <div className="text-xs text-gray-500">
                        {n.distance.toFixed(1)} km
                      </div>
                    </a>
                  ))}
                </div>
              )}

              {nearest.length > 0 && (
                <div className="mt-3 text-right">
                  <a
                    href={
                      userPos
                        ? `/nearby?near=${userPos[0]},${userPos[1]}`
                        : "/nearby"
                    }
                    className="text-xs text-cambodia-600 font-semibold"
                  >
                    View all nearby →
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-3 text-xs text-gray-400"></div>
      </div>
    </section>
  );
}
