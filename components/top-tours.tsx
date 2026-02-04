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

export function TopTours() {
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTours();
  }, []);

  const fetchTours = async () => {
    try {
      const response = await fetch("/api/tours?limit=3");
      const result = await response.json();

      if (result.success && Array.isArray(result.data)) {
        setTours(result.data);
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
    <section className="py-10 bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <span className="text-cambodia-500 text-[10px] font-semibold uppercase tracking-wider mb-1 block">
              Adventures
            </span>
            <h2 className="text-xl font-bold text-gray-900">Explore Tours</h2>
            <p className="text-gray-500 text-xs mt-1">
              Discover amazing guided tours across Cambodia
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
          {tours.map((tour) => (
            <TourCard
              key={tour.id}
              id={tour.id}
              title={tour.title}
              location={tour.destinations?.location || "Cambodia"}
              price={parseFloat(tour.price) || 0}
              image={tour.image || "/placeholder.jpg"}
              description={tour.description}
              duration={tour.duration}
              maxGroupSize={tour.maxGroupSize}
              difficulty={tour.difficulty}
              href={`/tours/${tour.id}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
