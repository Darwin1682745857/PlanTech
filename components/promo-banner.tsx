"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Tag,
  Percent,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface BannerSlide {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  buttonText: string;
  buttonLink: string;
  promoCode?: string;
  discount?: string;
  bgColor?: string;
  active: boolean;
}

// Default promotional banners
const defaultBanners: BannerSlide[] = [
  {
    id: 1,
    title: "Early Bird Special",
    subtitle: "Book Now & Save",
    description:
      "Get 20% off on all temple tours when you book 7 days in advance",
    image: "/angkor-wat-sunrise-temple.jpg",
    buttonText: "Book Now",
    buttonLink: "/tours",
    promoCode: "EARLYBIRD20",
    discount: "20% OFF",
    bgColor: "from-cambodia-600 to-heritage-600",
    active: true,
  },
  {
    id: 2,
    title: "Weekend Getaway",
    subtitle: "Beach Paradise Awaits",
    description:
      "Explore Sihanoukville beaches with exclusive weekend packages",
    image: "/sihanoukville-beach-cambodia.png",
    buttonText: "View Deals",
    buttonLink: "/destinations",
    promoCode: "BEACH25",
    discount: "25% OFF",
    bgColor: "from-temple-600 to-cambodia-600",
    active: true,
  },
  {
    id: 3,
    title: "Cultural Experience",
    subtitle: "Immerse Yourself",
    description: "Free cooking class with every cultural experience booking",
    image: "/phnom-penh-royal-palace.png",
    buttonText: "Explore",
    buttonLink: "/experiences",
    discount: "FREE BONUS",
    bgColor: "from-heritage-600 to-temple-600",
    active: true,
  },
];

interface PromoBannerProps {
  banners?: BannerSlide[];
  autoPlayInterval?: number;
  className?: string;
}

export function PromoBanner({
  banners = defaultBanners,
  autoPlayInterval = 5000,
  className,
}: PromoBannerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [loadedBanners, setLoadedBanners] = useState<BannerSlide[]>(banners);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Filter active banners
  const activeBanners = loadedBanners.filter((b) => b.active);
  const totalBanners = activeBanners.length;

  // Load banners from API
  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const response = await fetch("/api/banners");
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data?.length > 0) {
            setLoadedBanners(data.data);
            setCurrentIndex(0); // Reset to first banner when new banners load
          }
        }
      } catch (error) {
        // Use default banners on error
        console.log("Using default banners");
      }
    };

    fetchBanners();
  }, []);

  // Reset currentIndex if it's out of bounds
  useEffect(() => {
    if (currentIndex >= totalBanners && totalBanners > 0) {
      setCurrentIndex(0);
    }
  }, [currentIndex, totalBanners]);

  // Auto-play functionality
  useEffect(() => {
    // Clear any existing interval
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    // Don't start auto-play if hovered or only 1 banner
    if (isHovered || totalBanners <= 1) {
      return;
    }

    // Start new interval
    intervalRef.current = setInterval(() => {
      setCurrentIndex((prevIndex) => {
        const nextIndex = prevIndex + 1;
        return nextIndex >= totalBanners ? 0 : nextIndex;
      });
    }, autoPlayInterval);

    // Cleanup on unmount or dependency change
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isHovered, totalBanners, autoPlayInterval]);

  // Navigation handlers - directly set index without useCallback to avoid stale closure
  const goToPrevious = () => {
    setCurrentIndex((prevIndex) => {
      const newIndex = prevIndex - 1;
      return newIndex < 0 ? totalBanners - 1 : newIndex;
    });
  };

  const goToNext = () => {
    setCurrentIndex((prevIndex) => {
      const nextIndex = prevIndex + 1;
      return nextIndex >= totalBanners ? 0 : nextIndex;
    });
  };

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  if (totalBanners === 0) return null;

  // Ensure currentIndex is valid
  const safeIndex = currentIndex < totalBanners ? currentIndex : 0;
  const currentBanner = activeBanners[safeIndex];

  return (
    <div
      className={cn("relative overflow-hidden", className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Contained Banner - Aligned with content max-w-7xl */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4">
        <div
          className={cn(
            "relative rounded-2xl text-white py-14 md:py-16 transition-all duration-500 overflow-hidden",
            currentBanner.bgColor || "from-cambodia-500 to-heritage-500",
            "bg-gradient-to-br",
          )}
        >
          {/* Background Image with Overlay */}
          <div className="absolute inset-0 overflow-hidden rounded-2xl">
            <Image
              src={currentBanner.image}
              alt={currentBanner.title}
              fill
              className="object-cover opacity-20"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent" />
          </div>

          {/* Decorative Elements */}
          <div className="absolute top-10 right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
          <div className="absolute bottom-10 left-20 w-24 h-24 bg-white/10 rounded-full blur-xl" />

          <div className="relative z-10 px-6 sm:px-10 lg:px-12">
            <div className="flex flex-col md:flex-row items-center justify-between gap-8">
              {/* Left Content */}
              <div className="flex items-center gap-5 flex-1">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-yellow-300 font-semibold text-sm md:text-base">
                      {currentBanner.subtitle}
                    </span>
                    {currentBanner.discount && (
                      <span className="bg-yellow-400 text-yellow-900 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                        <Percent className="w-3 h-3" />
                        {currentBanner.discount}
                      </span>
                    )}
                  </div>
                  <h2 className="text-3xl sm:text-4xl font-bold">
                    {currentBanner.title}
                  </h2>
                  <p className="text-white/80 text-sm md:text-base mt-2 max-w-lg">
                    {currentBanner.description}
                  </p>
                </div>
              </div>

              {/* Right Content */}
              <div className="flex items-center gap-4 flex-shrink-0">
                {currentBanner.promoCode && (
                  <div className="hidden sm:flex items-center gap-2">
                    <Tag className="w-5 h-5 text-yellow-300" />
                    <span className="text-sm text-white/80">Use code:</span>
                    <span className="font-bold text-yellow-300 text-lg">
                      {currentBanner.promoCode}
                    </span>
                  </div>
                )}
                <Button
                  asChild
                  size="lg"
                  className="bg-white text-gray-900 hover:bg-gray-100 font-semibold rounded-xl px-8 shadow-lg"
                >
                  <Link href={currentBanner.buttonLink}>
                    {currentBanner.buttonText}
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          {/* Navigation Arrows */}
          {totalBanners > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  goToPrevious();
                }}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/20 transition-all cursor-pointer z-10"
                aria-label="Previous slide"
                type="button"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  goToNext();
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/20 transition-all cursor-pointer z-10"
                aria-label="Next slide"
                type="button"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          {/* Dots Indicator */}
          {totalBanners > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
              {activeBanners.map((_, index) => (
                <button
                  key={index}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    goToSlide(index);
                  }}
                  className={cn(
                    "h-2 rounded-full transition-all duration-300 cursor-pointer",
                    index === currentIndex
                      ? "bg-white w-8"
                      : "bg-white/40 hover:bg-white/60 w-2",
                  )}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
