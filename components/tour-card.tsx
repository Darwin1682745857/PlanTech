"use client";

import { Card, CardContent } from "@/components/ui/card";
import { generateExcerpt, renderBlogContent } from "@/lib/blog-content-utils";
import { Badge } from "@/components/ui/badge";
import {
  MapPin,
  Star,
  Heart,
  Clock,
  Users,
  ArrowRight,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getGoogleMapsUrl } from "@/components/google-maps-link";
import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useWishlist } from "@/hooks/use-wishlist";
import { useToast } from "@/hooks/use-toast";

interface TourCardProps {
  id?: number;
  title: string;
  location: string;
  rating?: number;
  reviews?: number;
  price: number;
  image: string;
  badge?: string;
  href?: string;
  description?: string;
  duration?: string;
  maxGroupSize?: number | null;
  difficulty?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  googleMapsUrl?: string | null;
}

export function TourCard({
  id,
  title,
  location,
  rating,
  reviews,
  price,
  image,
  badge,
  href,
  description,
  duration,
  maxGroupSize,
  difficulty,
  latitude,
  longitude,
  googleMapsUrl,
}: TourCardProps) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { toast } = useToast();
  const [isToggling, setIsToggling] = useState(false);

  // Memoize the wishlist check to avoid unnecessary re-renders
  const isWishlisted = useMemo(() => {
    return id ? isInWishlist(id, "tour") : false;
  }, [id, isInWishlist]);

  const handleWishlistClick = useCallback(
    async (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();

      if (!id || isToggling) return;

      setIsToggling(true);

      // Small delay for visual feedback
      await new Promise((resolve) => setTimeout(resolve, 100));

      const added = toggleWishlist({
        type: "tour",
        itemId: id,
        name: title,
        description: description || `${location} • ${reviews || 0} reviews`,
        image,
        price,
        rating,
        location,
      });

      toast({
        title: added ? "Added to wishlist" : "Removed from wishlist",
        description: added
          ? `${title} has been added to your wishlist`
          : `${title} has been removed from your wishlist`,
      });

      setIsToggling(false);
    },
    [
      id,
      isToggling,
      toggleWishlist,
      title,
      description,
      location,
      reviews,
      image,
      price,
      rating,
      toast,
    ],
  );

  // Badge colors based on type
  const getBadgeStyle = useCallback(() => {
    if (badge === "Best Seller")
      return "bg-gradient-to-r from-amber-500 to-orange-500";
    if (badge === "Popular")
      return "bg-gradient-to-r from-rose-500 to-pink-500";
    return "bg-gradient-to-r from-emerald-500 to-teal-500";
  }, [badge]);

  const cardContent = (
    <Card className="overflow-hidden group cursor-pointer hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-gray-200 bg-white rounded-2xl h-full flex flex-col py-0 gap-0">
      {/* Image Container */}
      <div className="relative w-full h-48 flex-shrink-0 overflow-hidden bg-gray-100 rounded-t-2xl">
        <Image
          src={image || "/placeholder.svg"}
          alt={title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
          className="object-cover group-hover:scale-105 transition-transform duration-700"
          priority={false}
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = "/placeholder.svg";
          }}
        />

        {/* Top Row - Badge & Wishlist */}
        <div className="absolute top-4 left-4 right-4 flex justify-between items-start z-10">
          {badge && (
            <span
              className={`${getBadgeStyle()} text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-lg`}
            >
              {badge}
            </span>
          )}
          <button
            onClick={handleWishlistClick}
            disabled={isToggling}
            aria-label={
              isWishlisted ? "Remove from wishlist" : "Add to wishlist"
            }
            className={`w-9 h-9 rounded-full flex items-center justify-center shadow-lg transition-all duration-200 hover:scale-110 ${
              isWishlisted ? "bg-red-500" : "bg-white"
            } ${!badge ? "ml-auto" : ""} ${isToggling ? "opacity-70" : ""}`}
          >
            {isToggling ? (
              <Loader2 className="w-4 h-4 animate-spin text-gray-500" />
            ) : (
              <Heart
                className={`w-4 h-4 transition-colors ${
                  isWishlisted ? "fill-white text-white" : "text-gray-500"
                }`}
              />
            )}
          </button>
        </div>

        {/* Bottom Pills */}
        <div className="absolute bottom-3 left-3 right-3 flex gap-2 z-10">
          {duration && (
            <span className="bg-white/95 text-gray-800 text-xs font-medium px-2.5 py-1.5 rounded-lg shadow-sm flex items-center gap-1.5">
              <Clock className="w-3 h-3 text-gray-500" />
              {duration}
            </span>
          )}
          {difficulty && (
            <span className="bg-white/95 text-gray-800 text-xs font-medium px-2.5 py-1.5 rounded-lg shadow-sm">
              {difficulty}
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <CardContent className="p-5 flex-1 flex flex-col">
        {/* Location */}
        <div className="flex items-center gap-1.5 mb-2">
          <MapPin className="w-3.5 h-3.5 text-cambodia-500" />
          <span className="text-sm text-gray-500 font-medium">{location}</span>
          {((latitude && longitude) || location || googleMapsUrl) && (
            <a
              href={
                getGoogleMapsUrl(
                  latitude,
                  longitude,
                  location,
                  googleMapsUrl,
                ) || "#"
              }
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="ml-auto flex items-center gap-1 text-xs text-cambodia-500 hover:text-cambodia-600 hover:underline transition-colors"
              title="View on Google Maps"
            >
              <ExternalLink className="w-3 h-3" />
              Maps
            </a>
          )}
        </div>

        {/* Title */}
        <h3 className="font-bold text-base text-gray-900 line-clamp-2 group-hover:text-cambodia-600 transition-colors mb-2 leading-snug">
          {title}
        </h3>

        {/* Description */}
        {description && (
          <p className="text-sm text-gray-500 mb-3 line-clamp-2 leading-relaxed">
            {generateExcerpt(description, 140)}
          </p>
        )}

        {/* Meta Row */}
        <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
          {maxGroupSize && (
            <div className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-gray-400" />
              <span>Max {maxGroupSize}</span>
            </div>
          )}
          {rating && reviews && (
            <div className="flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span className="font-medium text-gray-700">{rating}</span>
              <span className="text-gray-400">({reviews})</span>
            </div>
          )}
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Price & Button Row */}
        <div className="flex items-end justify-between pt-4 border-t border-gray-100">
          <div>
            <span className="text-xs text-gray-400 block">From</span>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold text-gray-900">${price}</span>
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
  );

  // If href is provided, wrap the card in a Link
  if (href) {
    return (
      <Link href={href} className="block h-full">
        {cardContent}
      </Link>
    );
  }

  return cardContent;
}
