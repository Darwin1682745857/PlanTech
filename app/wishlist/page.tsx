"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Header } from "@/components/header";
import Navbar from "@/components/navbar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  MapPin,
  Star,
  Heart,
  ExternalLink,
  ArrowRight,
  Search,
  Filter,
  SortAsc,
  Loader2,
} from "lucide-react";
import { useWishlist } from "@/contexts/wishlist-context";
import { CATEGORIES, SORT_OPTIONS } from "@/lib/filter-constants";

export default function WishlistPage() {
  const router = useRouter();
  const { wishlist, isLoading, removeFromWishlist } = useWishlist();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("name");

  useEffect(() => {
    const userEmail = localStorage.getItem("userEmail");
    if (!userEmail) {
      // User is not authenticated, redirect to login
      router.push("/user/login");
      return;
    }
    setIsLoggedIn(true);
  }, [router]);

  // Filter and sort wishlist items
  const filteredAndSortedItems = useMemo(() => {
    let filtered = wishlist.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.location?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        selectedCategory === "all" ||
        (item.type === "destination" &&
          (item as any).category?.toLowerCase() ===
            selectedCategory.toLowerCase());

      return matchesSearch && matchesCategory;
    });

    // Sort items
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name);
        case "rating":
          return (b.rating || 0) - (a.rating || 0);
        case "price-low":
          return (a.price || 0) - (b.price || 0);
        case "price-high":
          return (b.price || 0) - (a.price || 0);
        default:
          return 0;
      }
    });

    return filtered;
  }, [wishlist, searchQuery, selectedCategory, sortBy]);

  const handleRemoveFromWishlist = (id: string) => {
    removeFromWishlist(id);
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <Navbar />
        <div className="pt-32 pb-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <div className="text-gray-400 mb-4">
                <Heart className="w-16 h-16 mx-auto" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Authentication Required
              </h3>
              <p className="text-gray-600 mb-6">
                Please log in to access your wishlist
              </p>
              <Link href="/user/login">
                <Button className="bg-cambodia-500 hover:bg-cambodia-600 text-white rounded-xl">
                  Login to Continue
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <Navbar />

      <div className="pt-32 pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Header Section */}
          <div className="text-center mb-8">
            <span className="inline-block bg-cambodia-50 text-cambodia-600 text-sm font-semibold rounded-full px-4 py-2 mb-4">
              Your Collection
            </span>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              My Wishlist
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              {wishlist.length === 0
                ? "Your wishlist is empty. Start exploring and add some amazing destinations!"
                : `You have ${wishlist.length} item${wishlist.length !== 1 ? "s" : ""} in your wishlist`}
            </p>
          </div>

          {/* Filters and Search */}
          {wishlist.length > 0 && (
            <div className="mb-8">
              <div className="rounded-2xl p-6">
                <div className="flex flex-col lg:flex-row gap-4">
                  {/* Search */}
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <Input
                        placeholder="Search your wishlist..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 h-11 rounded-xl border-gray-200 focus:border-cambodia-300 focus:ring-cambodia-300"
                      />
                    </div>
                  </div>

                  {/* Category Filter */}
                  <div className="w-full lg:w-48">
                    <Select
                      value={selectedCategory}
                      onValueChange={setSelectedCategory}
                    >
                      <SelectTrigger className="h-11 rounded-xl border-gray-200">
                        {/* <Filter className="w-4 h-4 mr-2" /> */}
                        <SelectValue placeholder="Category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        {CATEGORIES.destinations.slice(1).map((category) => (
                          <SelectItem key={category} value={category}>
                            {category.charAt(0).toUpperCase() +
                              category.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Sort */}
                  <div className="w-full lg:w-48">
                    <Select value={sortBy} onValueChange={setSortBy}>
                      <SelectTrigger className="h-11 rounded-xl border-gray-200">
                        {/* <SortAsc className="w-4 h-4 mr-2" /> */}
                        <SelectValue placeholder="Sort by" />
                      </SelectTrigger>
                      <SelectContent>
                        {SORT_OPTIONS.destinations.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Results Count */}
                <div className="mt-4 text-sm text-gray-500">
                  Showing {filteredAndSortedItems.length} of {wishlist.length}{" "}
                  items
                </div>
              </div>
            </div>
          )}

          {/* Wishlist Items */}
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-cambodia-500" />
            </div>
          ) : filteredAndSortedItems.length === 0 && wishlist.length > 0 ? (
            <div className="text-center py-20">
              <div className="text-gray-400 mb-4">
                <Search className="w-16 h-16 mx-auto" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                No items found
              </h3>
              <p className="text-gray-600 mb-6">
                Try adjusting your search or filter criteria
              </p>
              <Button
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("all");
                  setSortBy("name");
                }}
                variant="outline"
                className="rounded-xl"
              >
                Clear Filters
              </Button>
            </div>
          ) : filteredAndSortedItems.length === 0 ? (
            <div className="text-center">
              {/* <div className="text-gray-400 mb-4">
                <Heart className="w-16 h-16 mx-auto" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Your wishlist is empty
              </h3> */}
              {/* <p className="text-gray-600 mb-6">
                Start exploring amazing destinations and add them to your
                wishlist
              </p> */}
              <Link href="/destinations">
                <Button className="bg-cambodia-500 hover:bg-cambodia-600 text-white rounded-xl">
                  Explore Destinations
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAndSortedItems.map((item, index) => {
                // Determine badge
                let badge = "";
                let badgeStyle = "";
                if (index === 0 && filteredAndSortedItems.length > 1) {
                  badge = "Top Pick";
                  badgeStyle = "bg-gradient-to-r from-amber-500 to-orange-500";
                } else if (item.rating && item.rating >= 4.7) {
                  badge = "Top Rated";
                  badgeStyle = "bg-gradient-to-r from-emerald-500 to-teal-500";
                }

                return (
                  <Card
                    key={item.id}
                    className="overflow-hidden group cursor-pointer hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-gray-200 bg-white rounded-2xl h-full flex flex-col py-0 gap-0"
                  >
                    {/* Image Container */}
                    <div className="relative w-full h-48 flex-shrink-0 overflow-hidden bg-gray-100 rounded-t-2xl">
                      <Image
                        src={item.image || "/placeholder.svg"}
                        alt={item.name}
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

                      {/* Remove from Wishlist Button */}
                      <button
                        onClick={() => handleRemoveFromWishlist(item.id)}
                        className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-lg transition-all duration-200 hover:scale-110 z-10"
                      >
                        <Heart className="w-4 h-4 text-red-500 fill-red-500" />
                      </button>

                      {/* Type Badge */}
                      <div className="absolute bottom-3 left-3 right-3 flex gap-2 z-10">
                        <span className="bg-white/95 text-gray-800 text-xs font-medium px-2.5 py-1.5 rounded-lg shadow-sm capitalize">
                          {item.type}
                        </span>
                      </div>
                    </div>

                    {/* Content */}
                    <CardContent className="p-5 flex-1 flex flex-col">
                      {/* Location */}
                      {item.location && (
                        <div className="flex items-center gap-1.5 mb-2">
                          <MapPin className="w-3.5 h-3.5 text-cambodia-500" />
                          <span className="text-sm text-gray-500 font-medium">
                            {item.location}
                          </span>
                          <a
                            href={`https://www.google.com/maps/search/${encodeURIComponent(
                              item.name + ", Cambodia",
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
                      )}

                      {/* Title */}
                      <h3 className="font-bold text-base text-gray-900 line-clamp-2 group-hover:text-cambodia-600 transition-colors mb-2 leading-snug">
                        {item.name}
                      </h3>

                      {/* Description */}
                      <p className="text-sm text-gray-500 mb-3 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>

                      {/* Meta Row */}
                      {item.rating && (
                        <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                          <div className="flex items-center gap-1">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                            <span className="font-medium text-gray-700">
                              {item.rating.toFixed(1)}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Spacer */}
                      <div className="flex-1" />

                      {/* Price & Button Row */}
                      <div className="flex items-end justify-between pt-4 border-t border-gray-100">
                        {item.price ? (
                          <div>
                            <span className="text-xs text-gray-400 block">
                              From
                            </span>
                            <div className="flex items-baseline gap-1">
                              <span className="text-2xl font-bold text-gray-900">
                                ${item.price}
                              </span>
                              <span className="text-xs text-gray-400">
                                /person
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div />
                        )}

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
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
