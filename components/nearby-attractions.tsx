"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Star, Navigation, ChevronRight, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Attraction {
  id: number;
  name: string;
  description?: string;
  type?: string;
  image?: string;
  rating?: number;
  distance?: number;
  latitude?: number;
  longitude?: number;
}

interface NearbyAttractionsProps {
  currentId: number;
  type: "destination" | "experience" | "tour";
  latitude?: number;
  longitude?: number;
  category?: string;
  limit?: number;
  className?: string;
}

function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function NearbyAttractions({
  currentId,
  type,
  latitude,
  longitude,
  category,
  limit = 4,
  className = "",
}: NearbyAttractionsProps) {
  const [attractions, setAttractions] = useState<Attraction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNearby = async () => {
      try {
        // Fetch nearby items of the same type
        let endpoint = "";
        switch (type) {
          case "destination":
            endpoint = "/api/destinations";
            break;
          case "experience":
            endpoint = "/api/experiences";
            break;
          case "tour":
            endpoint = "/api/tours";
            break;
        }

        const response = await fetch(endpoint);
        const result = await response.json();

        if (result.success && result.data) {
          let items = result.data
            .filter((item: any) => item.id !== currentId)
            .map((item: any) => {
              let distance = undefined;
              const itemLat = item.latitude;
              const itemLon = item.longitude;

              if (latitude && longitude && itemLat && itemLon) {
                distance = calculateDistance(
                  latitude,
                  longitude,
                  itemLat,
                  itemLon,
                );
              }

              return {
                id: item.id,
                name: item.name || item.title,
                description: item.description?.substring(0, 100),
                type: item.category,
                image: item.image,
                rating: item.rating,
                distance,
                latitude: itemLat,
                longitude: itemLon,
              };
            });

          // Sort by distance if coordinates available, otherwise by category match
          if (latitude && longitude) {
            items = items
              .filter((item: Attraction) => item.distance !== undefined)
              .sort(
                (a: Attraction, b: Attraction) =>
                  (a.distance || 0) - (b.distance || 0),
              );
          } else if (category) {
            items = items.sort((a: Attraction, b: Attraction) =>
              a.type === category ? -1 : b.type === category ? 1 : 0,
            );
          }

          setAttractions(items.slice(0, limit));
        }
      } catch (error) {
        console.error("Error fetching nearby attractions:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchNearby();
  }, [currentId, type, latitude, longitude, category, limit]);

  if (loading) {
    return (
      <div
        className={`bg-white rounded-xl border border-gray-200 p-6 ${className}`}
      >
        <div className="flex items-center justify-center gap-2 text-gray-500 py-8">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm">Finding nearby places...</span>
        </div>
      </div>
    );
  }

  if (attractions.length === 0) {
    return null;
  }

  const getLink = (id: number) => {
    switch (type) {
      case "destination":
        return `/destinations/${id}`;
      case "experience":
        return `/experiences/${id}`;
      case "tour":
        return `/tours/${id}`;
      default:
        return "#";
    }
  };

  const getTypeLabel = () => {
    switch (type) {
      case "destination":
        return "Nearby Destinations";
      case "experience":
        return "Similar Experiences";
      case "tour":
        return "Related Tours";
      default:
        return "Nearby";
    }
  };

  return (
    <div
      className={`bg-white rounded-xl border border-gray-200 overflow-hidden ${className}`}
    >
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2">
            <Navigation className="w-4 h-4 text-cambodia-600" />
            {getTypeLabel()}
          </h3>
          <Link
            href={`/${type}s`}
            className="text-sm text-cambodia-600 hover:text-cambodia-700 flex items-center gap-1"
          >
            View all
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <div className="divide-y divide-gray-100">
        {attractions.map((attraction) => (
          <Link
            key={attraction.id}
            href={getLink(attraction.id)}
            className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors"
          >
            <div className="relative w-16 h-16 rounded-full overflow-hidden flex-shrink-0 border-2 border-gray-100">
              {attraction.image ? (
                <Image
                  src={attraction.image}
                  alt={attraction.name}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-cambodia-100 to-teal-100 flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-cambodia-400" />
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-gray-900 truncate">
                {attraction.name}
              </h4>
              <div className="flex items-center gap-3 mt-1">
                {attraction.rating && (
                  <div className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span className="text-xs font-medium text-gray-700">
                      {attraction.rating}
                    </span>
                  </div>
                )}
                {attraction.distance !== undefined && (
                  <span className="text-xs text-gray-500">
                    {attraction.distance < 1
                      ? `${Math.round(attraction.distance * 1000)}m away`
                      : `${attraction.distance.toFixed(1)}km away`}
                  </span>
                )}
              </div>
              {attraction.type && (
                <Badge variant="secondary" className="mt-1.5 text-xs">
                  {attraction.type}
                </Badge>
              )}
            </div>

            <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
          </Link>
        ))}
      </div>
    </div>
  );
}
