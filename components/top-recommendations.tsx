"use client";

import { useState, useEffect } from "react";
import { TourCard } from "./tour-card";
import { Button } from "@/components/ui/button";
import { ChevronRight, Loader2 } from "lucide-react";
import Link from "next/link";

interface Destination {
  id: number;
  name: string;
  location: string;
}

interface Tour {
  id: number;
  title: string;
  description: string;
  duration: string;
  price: string;
  maxGroupSize: number | null;
  difficulty: string | null;
  image: string | null;
  featured: boolean;
  destinations: Destination;
}

export function TopRecommendations() {
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTours();
  }, []);

  const fetchTours = async () => {
    try {
      // Fetch featured tours with limit from API
      const response = await fetch("/api/tours?limit=3&featured=true");
      const result = await response.json();

      if (result.success && Array.isArray(result.data)) {
        // Already limited by API, but filter featured as fallback
        const featuredTours = result.data
          .filter((tour: Tour) => tour.featured)
          .slice(0, 3);
        setTours(featuredTours);
      }
    } catch (error) {
      console.error("Error fetching tours:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </div>
      </section>
    );
  }

  if (tours.length === 0) return null;

  return (
    <section className="py-10 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Top Recommendations
            </h2>
            <p className="text-gray-500 text-xs mt-1">
              Handpicked tours that showcase the best of Cambodia
            </p>
          </div>
          <Link href="/tours">
            <Button
              variant="ghost"
              className="text-cambodia-600 hover:text-cambodia-700 hover:bg-cambodia-50 gap-1.5 font-medium"
            >
              View All
              <ChevronRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {tours.map((tour, index) => {
            let badge = "";
            if (index === 0) badge = "Best Seller";
            else if (index === 1) badge = "Popular";
            else if (tour.featured) badge = "Featured";

            return (
              <TourCard
                key={tour.id}
                id={tour.id}
                title={tour.title}
                location={tour.destinations.name}
                price={parseFloat(tour.price)}
                image={tour.image || "/placeholder.svg"}
                badge={badge}
                href={`/tours/${tour.id}`}
                description={tour.description}
                duration={tour.duration}
                maxGroupSize={tour.maxGroupSize}
                difficulty={tour.difficulty}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
