"use client";

import { useState, useEffect } from "react";
import { HeroSection } from "@/components/hero-section";
import { TopRecommendations } from "@/components/top-recommendations";
import { TopExperiences } from "@/components/top-experiences";
import { TopDestinations } from "@/components/top-destinations";
import { TopTours } from "@/components/top-tours";
import { ExperienceCategories } from "@/components/experience-categories";
import { BlogSection } from "@/components/blog-section";
import { Footer } from "@/components/footer";
import { PageSpinner } from "@/components/ui/spinner";
import TawkChat from "@/components/tawk-chat";

export default function Home() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <PageSpinner />;
  }

  return (
    <main className="min-h-screen">
      <HeroSection />
      <TopRecommendations />
      <TopTours />
      <TopExperiences />
      <TopDestinations />
      <ExperienceCategories />
      <BlogSection />
      <Footer />
      <TawkChat />
    </main>
  );
}
