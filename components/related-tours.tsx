"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Star, ArrowRight, MapPin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface RelatedItem {
  id: number;
  title: string;
  image?: string;
  price?: number;
  rating?: number;
  category?: string;
  location?: string;
  duration?: string;
}

interface RelatedToursProps {
  currentId: number;
  type: "destination" | "experience" | "tour";
  category?: string;
  limit?: number;
  className?: string;
}

export function RelatedTours({
  currentId,
  type,
  category,
  limit = 4,
  className = "",
}: RelatedToursProps) {
  const [items, setItems] = useState<RelatedItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRelated = async () => {
      try {
        const endpoint = type === "destination" 
          ? "/api/destinations"
          : type === "experience" 
            ? "/api/experiences" 
            : "/api/tours";
        
        const res = await fetch(endpoint);
        if (!res.ok) throw new Error("Failed to fetch");
        
        const data = await res.json();
        const allItems = data.data || data || [];
        
        // Filter out current item and prioritize same category
        let filtered = allItems.filter((item: RelatedItem) => item.id !== currentId);
        
        if (category) {
          // Sort by matching category first
          filtered.sort((a: RelatedItem, b: RelatedItem) => {
            const aMatch = a.category?.toLowerCase() === category.toLowerCase() ? 1 : 0;
            const bMatch = b.category?.toLowerCase() === category.toLowerCase() ? 1 : 0;
            return bMatch - aMatch;
          });
        }
        
        setItems(filtered.slice(0, limit));
      } catch (error) {
        console.error("Error fetching related items:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRelated();
  }, [currentId, type, category, limit]);

  if (loading) {
    return (
      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 ${className}`}>
        {Array.from({ length: limit }).map((_, i) => (
          <Card key={i} className="overflow-hidden animate-pulse">
            <div className="aspect-[4/3] bg-gray-200" />
            <CardContent className="p-4">
              <div className="h-4 bg-gray-200 rounded mb-2" />
              <div className="h-3 bg-gray-200 rounded w-3/4" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return null;
  }

  const getHref = (id: number) => {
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

  const getTitle = () => {
    switch (type) {
      case "destination":
        return "Similar Destinations";
      case "experience":
        return "Similar Experiences";
      case "tour":
        return "Similar Tours";
      default:
        return "You May Also Like";
    }
  };

  return (
    <div className={className}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-semibold text-gray-900">{getTitle()}</h3>
        <Link
          href={`/${type}s`}
          className="text-sm text-cambodia-600 hover:text-cambodia-700 flex items-center gap-1"
        >
          View All
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {items.map((item) => (
          <Link key={item.id} href={getHref(item.id)}>
            <Card className="overflow-hidden group hover:shadow-lg transition-all duration-300">
              <div className="relative aspect-[4/3] overflow-hidden">
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-cambodia-100 to-teal-100 flex items-center justify-center">
                    <span className="text-cambodia-600 font-medium">{item.title.charAt(0)}</span>
                  </div>
                )}
                {item.category && (
                  <Badge className="absolute top-2 left-2 bg-white/90 text-gray-700 hover:bg-white">
                    {item.category}
                  </Badge>
                )}
              </div>
              <CardContent className="p-4">
                <h4 className="font-semibold text-gray-900 line-clamp-2 mb-2 group-hover:text-cambodia-600 transition-colors">
                  {item.title}
                </h4>
                
                <div className="flex items-center justify-between text-sm">
                  {item.location && (
                    <div className="flex items-center gap-1 text-gray-500">
                      <MapPin className="w-3.5 h-3.5" />
                      <span className="truncate max-w-[100px]">{item.location}</span>
                    </div>
                  )}
                  
                  {item.rating && (
                    <div className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span className="text-gray-700 font-medium">{item.rating}</span>
                    </div>
                  )}
                </div>
                
                {item.price && (
                  <div className="mt-2 pt-2 border-t border-gray-100">
                    <span className="text-cambodia-600 font-semibold">
                      From ${item.price}
                    </span>
                    {item.duration && (
                      <span className="text-gray-400 text-xs ml-1">/ {item.duration}</span>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
