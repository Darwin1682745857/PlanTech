"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { generateExcerpt } from "@/lib/blog-content-utils";
import dynamic from "next/dynamic";

// Dynamically import NearbyMap to keep hero bundle small and avoid SSR issues
const NearbyMap = dynamic(() => import("@/components/nearby-map"), {
  ssr: false,
});

export function HeroSection() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const debounceRef = useRef<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!query) {
      setSuggestions([]);
      setActiveIndex(-1);
      return;
    }

    debounceRef.current = window.setTimeout(async () => {
      // Cancel previous request
      if (abortRef.current) abortRef.current.abort();
      abortRef.current = new AbortController();
      try {
        const params = new URLSearchParams({ search: query, limit: "5" });
        const res = await fetch(`/api/search?${params.toString()}`, {
          signal: abortRef.current.signal,
        });
        const data = await res.json();
        if (data && data.success && Array.isArray(data.data)) {
          setSuggestions(
            data.data.map((d: any) => ({
              id: `${d.type}-${d.id}`,
              type: d.type,
              name: d.title,
              // Use generateExcerpt for concise descriptions
              description: generateExcerpt(d.excerpt || d.summary || "", 80),
              href: d.href,
            })),
          );
          setActiveIndex(-1);
        }
      } catch (e) {
        if ((e as any).name !== "AbortError") {
          console.error("Suggestion fetch failed", e);
        }
      }
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  const onSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    // Navigate to destinations page with search query
    const target = `/destinations?search=${encodeURIComponent(query || "")}`;
    router.push(target);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) =>
        i === -1 ? 0 : Math.min(i + 1, suggestions.length - 1),
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (e.key === "Enter") {
      if (activeIndex >= 0 && suggestions[activeIndex]) {
        router.push(suggestions[activeIndex].href);
      } else {
        onSubmit();
      }
    } else if (e.key === "Escape") {
      setSuggestions([]);
      setActiveIndex(-1);
    }
  };

  return (
    <section className="relative min-h-[720px] flex items-start justify-center overflow-visible">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url('/angkor-wat-temple-cambodia-sunrise-golden-hour.jpg')`,
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-black/60 backdrop-blur-sm" />
      </div>

      <div className="relative z-10 container mx-auto px-4 text-center pt-24 lg:pt-28">
        <h1 className="text-3xl md:text-4xl lg:text-4xl font-bold text-white mb-2 leading-tight max-w-3xl mx-auto text-balance">
          Discover Cambodia's Hidden Treasures
        </h1>
        <p className="text-base md:text-lg text-white/90 mb-6 max-w-2xl mx-auto text-balance">
          Ancient temples, pristine beaches, and unforgettable adventures await
        </p>

        <form
          onSubmit={onSubmit}
          className="relative max-w-2xl mx-auto"
          role="search"
          aria-label="Search destinations"
        >
          <div className="bg-white rounded-full p-1.5 shadow-lg flex items-center gap-2 ring-1 ring-transparent focus-within:ring-primary/40 transition-all">
            <Search className="w-4 h-4 text-muted-foreground ml-3" />
            <label htmlFor="hero-search" className="sr-only">
              Search destinations, tours, or experiences
            </label>
            <Input
              id="hero-search"
              placeholder="Search destinations, tours, or experiences..."
              aria-label="Search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onKeyDown}
              className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-sm md:text-base px-4 py-3"
              autoComplete="off"
              role="combobox"
              aria-expanded={suggestions.length > 0}
              aria-controls="search-suggestions"
              aria-activedescendant={
                activeIndex >= 0 && suggestions[activeIndex]
                  ? `suggestion-${suggestions[activeIndex].id}`
                  : undefined
              }
            />
            <Button
              type="submit"
              className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 px-6 py-2 text-sm md:text-base shadow-sm"
            >
              Search
            </Button>
          </div>

          {/* Suggestions Dropdown */}
          {suggestions.length > 0 && (
            <ul
              id="search-suggestions"
              role="listbox"
              className="absolute left-0 right-0 mt-2 bg-white rounded-lg shadow-lg text-left z-[9999] max-h-56 md:max-h-72 overflow-auto ring-1 ring-black/5"
              aria-label="Search suggestions"
            >
              {suggestions.map((s, idx) => (
                <li
                  id={`suggestion-${s.id}`}
                  key={s.id}
                  role="option"
                  aria-selected={activeIndex === idx}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseLeave={() => setActiveIndex(-1)}
                  onClick={() => router.push(s.href)}
                  className={`px-4 py-3 cursor-pointer hover:bg-gray-50 focus:bg-gray-50 ${activeIndex === idx ? "bg-gray-50" : ""}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="font-medium text-gray-900 truncate">
                      {s.name}
                    </div>
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full capitalize">
                      {s.type}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {s.description}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </form>

        {/* Nearby map - dynamically loaded to keep performance optimal */}
        <div className="mt-6">
          <NearbyMap />
        </div>
      </div>
    </section>
  );
}
