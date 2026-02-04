"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { generateExcerpt } from "@/lib/blog-content-utils";
import { FilterBar } from "@/components/ui/advanced-filter";
import {
  ChevronRight,
  MapPin,
  Star,
  Heart,
  ExternalLink,
  ArrowRight,
  Loader2,
} from "lucide-react";

interface Destination {
  id: number;
  name: string;
  slug?: string | null;
  location: string;
  provinceId?: number | null;
  provinceName?: string | null;
  description: string;
  image: string | null;
  rating: number;
  price: number;
  category: string;
  featured?: boolean;
  isActive?: boolean;
  reviewCount?: number;
  latitude?: number | null;
  longitude?: number | null;
  createdAt?: string;
  updatedAt?: string;
}

export function TopDestinations() {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [resultCount, setResultCount] = useState<number | undefined>(undefined);
  const searchController = useRef<AbortController | null>(null);
  const debounceTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    // Initial load: show top 3
    fetchDestinations("", 3);

    // Cleanup on unmount
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      if (searchController.current) searchController.current.abort();
    };
  }, []);

  useEffect(() => {
    // Debounce search for better UX and fewer requests
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = window.setTimeout(() => {
      const limit = searchQuery ? 12 : 3;
      fetchDestinations(searchQuery, limit);
    }, 350);

    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, [searchQuery]);

  const fetchDestinations = async (search = "", limit = 3) => {
    setLoading(true);
    if (searchController.current) {
      searchController.current.abort();
      searchController.current = null;
    }
    const controller = new AbortController();
    searchController.current = controller;

    try {
      const params = new URLSearchParams();
      if (limit) params.set("limit", String(limit));
      if (search) params.set("search", search);

      const response = await fetch(`/api/destinations?${params.toString()}`, {
        signal: controller.signal,
      });
      const result = await response.json();

      if (result.success && Array.isArray(result.data)) {
        setDestinations(result.data);
        setResultCount(result.pagination?.totalCount ?? result.data.length);
      }
    } catch (error: any) {
      if (error.name !== "AbortError")
        console.error("Error fetching destinations:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <section className="py-10 bg-gray-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-cambodia-500" />
          </div>
        </div>
      </section>
    );
  }

  if (destinations.length === 0) return null;

  return (
    <section className="py-10 bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <span className="text-cambodia-500 text-[10px] font-semibold uppercase tracking-wider mb-1 block">
              Destinations
            </span>
            <h2 className="text-xl font-bold text-gray-900">
              Explore Top Destinations
            </h2>
            <p className="text-gray-500 text-xs mt-1">
              Discover Cambodia's most captivating and popular locations
            </p>
          </div>
          <Link href="/destinations">
            <Button
              variant="ghost"
              className="text-cambodia-600 hover:text-cambodia-700 hover:bg-cambodia-50 gap-1.5 font-medium text-sm"
            >
              View All
              <ChevronRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        {/* Filter Bar */}
        {/* <div className="mb-6">
          <FilterBar
            searchValue={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder="Search destinations..."
            quickFilters={[]}
            activeFilters={
              searchQuery
                ? [{ id: "search", label: `Search: "${searchQuery}"` }]
                : []
            }
            onRemoveFilter={(id) => {
              if (id === "search") setSearchQuery("");
            }}
            onClearAll={() => setSearchQuery("")}
            onOpenAdvanced={() => {}}
            resultCount={resultCount}
          />
        </div> */}

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {destinations.map((destination, index) => {
            // Determine badge
            let badge = "";
            let badgeStyle = "";
            if (index === 0) {
              badge = "Best Seller";
              badgeStyle = "bg-gradient-to-r from-amber-500 to-orange-500";
            } else if (index === 1) {
              badge = "Popular";
              badgeStyle = "bg-gradient-to-r from-rose-500 to-pink-500";
            } else if (destination.rating >= 4.7) {
              badge = "Top Rated";
              badgeStyle = "bg-gradient-to-r from-emerald-500 to-teal-500";
            }

            return (
              <Link
                key={destination.id}
                href={`/destinations/${destination.id}`}
                className="block h-full"
              >
                <Card className="overflow-hidden group cursor-pointer hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-gray-200 bg-white rounded-2xl h-full flex flex-col py-0 gap-0">
                  {/* Image Container */}
                  <div className="relative w-full h-48 flex-shrink-0 overflow-hidden bg-gray-100 rounded-t-2xl">
                    <Image
                      src={destination.image || "/placeholder.svg"}
                      alt={destination.name}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-700"
                    />

                    {/* Badge */}
                    {badge && (
                      <div className="absolute top-4 left-4 z-10">
                        <span
                          className={`${badgeStyle} text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-lg`}
                        >
                          {badge}
                        </span>
                      </div>
                    )}

                    {/* Wishlist Button */}
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-lg transition-all duration-200 hover:scale-110 z-10"
                    >
                      <Heart className="w-4 h-4 text-gray-500" />
                    </button>

                    {/* Bottom Pills */}
                    <div className="absolute bottom-3 left-3 right-3 flex gap-2 z-10">
                      <span className="bg-white/95 text-gray-800 text-xs font-medium px-2.5 py-1.5 rounded-lg shadow-sm">
                        {destination.category}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <CardContent className="p-5 flex-1 flex flex-col">
                    {/* Location */}
                    <div className="flex items-center gap-1.5 mb-2">
                      <MapPin className="w-3.5 h-3.5 text-cambodia-500" />
                      <span className="text-sm text-gray-500 font-medium">
                        {destination.location}
                      </span>
                      <a
                        href={`https://www.google.com/maps/search/${encodeURIComponent(
                          destination.name + ", Cambodia",
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="ml-auto flex items-center gap-1 text-xs text-cambodia-500 hover:text-cambodia-600 hover:underline transition-colors"
                      >
                        <ExternalLink className="w-3 h-3" />
                        Maps
                      </a>
                    </div>

                    {/* Title */}
                    <h3 className="font-bold text-base text-gray-900 line-clamp-2 group-hover:text-cambodia-600 transition-colors mb-2 leading-snug">
                      {destination.name}
                    </h3>

                    {/* Description */}
                    <p className="text-sm text-gray-500 mb-3 line-clamp-2 leading-relaxed">
                      {generateExcerpt(destination.description || "", 120)}
                    </p>

                    {/* Meta Row */}
                    <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                      <div className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span className="font-medium text-gray-700">
                          {destination.rating.toFixed(1)}
                        </span>
                        {destination.reviewCount && (
                          <span className="text-gray-400">
                            ({destination.reviewCount})
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Spacer */}
                    <div className="flex-1" />

                    {/* Price & Button Row */}
                    <div className="flex items-end justify-between pt-4 border-t border-gray-100">
                      <div>
                        <span className="text-xs text-gray-400 block">
                          From
                        </span>
                        <div className="flex items-baseline gap-1">
                          <span className="text-2xl font-bold text-gray-900">
                            ${destination.price}
                          </span>
                          <span className="text-xs text-gray-400">/person</span>
                        </div>
                      </div>

                      <Button
                        size="sm"
                        className="bg-cambodia-500 hover:bg-cambodia-600 text-white rounded-xl px-4 h-10 font-medium shadow-sm hover:shadow-md transition-all group/btn"
                      >
                        View Details
                        <ArrowRight className="w-4 h-4 ml-1 group-hover/btn:translate-x-0.5 transition-transform" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
