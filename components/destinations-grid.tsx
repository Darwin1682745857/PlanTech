"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  MapPin,
  ArrowUpRight,
  Star,
  Clock,
  Users,
  ExternalLink,
} from "lucide-react";
import { useLanguage } from "@/lib/language-context";
import Link from "next/link";
import Image from "next/image";
import { getGoogleMapsUrl } from "@/components/google-maps-link";
import { generateExcerpt } from "@/lib/blog-content-utils";

interface Destination {
  id: string;
  name: string;
  nameKm: string;
  description: string;
  category: string;
  location: string;
  rating: number;
  reviews: number;
  imageUrl: string;
  price: number;
  duration: string;
  featured: boolean;
  latitude?: number | null;
  longitude?: number | null;
  googleMapsUrl?: string | null;
}

export function DestinationsGrid() {
  const { t, language } = useLanguage();
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDestinations();
  }, []);

  const fetchDestinations = async () => {
    try {
      const response = await fetch("/api/destinations");
      if (response.ok) {
        const data = await response.json();
        setDestinations(data.destinations || []);
      }
    } catch (error) {
      console.error("Error fetching destinations:", error);
    } finally {
      setLoading(false);
    }
  };

  // Helper function to get visitor count
  const getVisitorCount = (reviews: number) => {
    if (reviews > 10000) return "2M+";
    if (reviews > 8000) return "1M+";
    if (reviews > 6000) return "800K+";
    if (reviews > 4000) return "500K+";
    if (reviews > 3000) return "400K+";
    return "300K+";
  };

  if (loading) {
    return (
      <section
        className="py-24 lg:py-32 bg-gradient-to-b from-background via-muted/20 to-background"
        id="destinations"
      >
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center">
            <p className="text-muted-foreground">Loading destinations...</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      className="py-24 lg:py-32 bg-gradient-to-b from-background via-muted/20 to-background"
      id="destinations"
    >
      <div className="container mx-auto px-4 lg:px-8">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <Badge
            variant="outline"
            className="mb-4 text-sm font-medium px-4 py-1.5"
          >
            Discover Cambodia
          </Badge>
          <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 text-balance leading-tight">
            {t("destinations.title")}
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground leading-relaxed text-pretty">
            {t("destinations.subtitle")}
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 max-w-7xl mx-auto">
          {destinations.map((destination) => (
            <Link
              key={destination.id}
              href={`/plan?destination=${destination.id}`}
              className="group block"
            >
              <Card className="overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all duration-500 bg-card h-full transform hover:-translate-y-2">
                <div className="relative h-72 overflow-hidden">
                  <Image
                    src={destination.imageUrl || "/placeholder.svg"}
                    alt={
                      language === "km" ? destination.nameKm : destination.name
                    }
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                  />

                  {/* Dark Cover Overlay - Enhanced for better text visibility */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/60 to-black/30 group-hover:from-black/100 group-hover:via-black/70 transition-all duration-500" />

                  {/* Additional overlay for premium look */}
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors duration-500" />

                  {/* Category Badge */}
                  <div className="absolute top-4 left-4">
                    <Badge className="bg-white/95 text-foreground hover:bg-white backdrop-blur-sm shadow-lg font-medium">
                      {destination.category}
                    </Badge>
                  </div>

                  {/* Rating Badge */}
                  <div className="absolute top-4 right-4 flex items-center gap-1 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-full shadow-lg">
                    <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-semibold text-foreground">
                      {destination.rating.toFixed(1)}
                    </span>
                  </div>

                  {/* Content - Enhanced visibility with darker cover */}
                  <div className="absolute bottom-0 left-0 right-0 p-6 text-white z-10">
                    <div className="flex items-center gap-2 text-sm mb-3">
                      <MapPin className="h-4 w-4 text-white/90" />
                      <span className="text-white/95 font-medium">
                        {destination.location}
                      </span>
                      <a
                        href={
                          getGoogleMapsUrl(
                            destination.latitude,
                            destination.longitude,
                            destination.location,
                            destination.googleMapsUrl,
                          ) || "#"
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="ml-auto flex items-center gap-1 text-xs text-white/90 hover:text-white bg-white/20 hover:bg-white/30 backdrop-blur-sm px-2 py-1 rounded-full transition-all"
                        title="View on Google Maps"
                      >
                        <ExternalLink className="w-3 h-3" />
                        Maps
                      </a>
                    </div>

                    <h3 className="font-serif text-3xl font-bold mb-3 text-white group-hover:text-secondary transition-colors drop-shadow-lg">
                      {language === "km"
                        ? destination.nameKm
                        : destination.name}
                    </h3>

                    <p className="text-white/95 text-sm leading-relaxed line-clamp-2 mb-4 drop-shadow-md">
                      {generateExcerpt(destination.description || "", 120)}
                    </p>

                    {/* Stats */}
                    <div className="flex items-center gap-4 text-xs text-white/90 mb-4 font-medium">
                      <div className="flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5" />
                        <span>
                          {getVisitorCount(destination.reviews)} visitors
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Star className="h-3.5 w-3.5" />
                        <span>
                          {destination.reviews.toLocaleString()} reviews
                        </span>
                      </div>
                    </div>

                    {/* Explore Button - Enhanced with better contrast */}
                    <div className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-primary hover:bg-primary/90 px-4 py-2.5 rounded-lg group-hover:gap-3 transition-all shadow-xl">
                      {t("destinations.explore")}
                      <ArrowUpRight className="h-4 w-4" />
                    </div>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>

        {/* View All Button */}
        <div className="text-center mt-12">
          <Link
            href="/destinations"
            className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-all shadow-lg hover:shadow-xl hover:gap-3"
          >
            View All Destinations
            <ArrowUpRight className="h-5 w-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
