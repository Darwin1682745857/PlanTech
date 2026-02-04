"use client";

import { useState, useEffect } from "react";
import { TourCard } from "./tour-card";
import { Button } from "@/components/ui/button";
import { ChevronRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { generateExcerpt } from "@/lib/blog-content-utils";

interface Destination {
  id: number;
  name: string;
  location: string;
}

interface Experience {
  id: number;
  title: string;
  description: string;
  duration: string;
  price: string;
  maxGroupSize: number | null;
  difficulty: string | null;
  image: string | null;
  featured: boolean;
  destinationId?: number | null;
  destinations?: Destination;
}

export function TopExperiences() {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchExperiences();
  }, []);

  const fetchExperiences = async () => {
    try {
      const response = await fetch("/api/experiences?limit=3");
      const result = await response.json();

      if (result.success && Array.isArray(result.data)) {
        setExperiences(result.data);
      }
    } catch (error) {
      console.error("Error fetching experiences:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <section className="py-16 bg-secondary/20">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </div>
      </section>
    );
  }

  if (experiences.length === 0) return null;

  return (
    <section className="py-10 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <span className="text-cambodia-500 text-[10px] font-semibold uppercase tracking-wider mb-1 block">
              Activities
            </span>
            <h2 className="text-xl font-bold text-gray-900">Top Experiences</h2>
            <p className="text-gray-500 text-xs mt-1">
              Curated activities for unforgettable memories in Cambodia
            </p>
          </div>
          <Link href="/experiences">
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
          {experiences.map((experience) => (
            <TourCard
              key={experience.id}
              id={experience.id}
              title={experience.title}
              location={experience.destinations?.name || "Cambodia"}
              price={parseFloat(experience.price)}
              image={experience.image || "/placeholder.svg"}
              href={`/experiences/${experience.id}`}
              description={experience.description}
              duration={experience.duration}
              maxGroupSize={experience.maxGroupSize}
              difficulty={experience.difficulty}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
