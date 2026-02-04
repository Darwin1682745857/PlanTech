"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { siteConfig } from "@/lib/site-config";
import {
  PRICE_RANGES,
  PRICE_RANGE_LABELS,
  filterByPriceRange,
  CATEGORIES,
  SORT_OPTIONS,
} from "@/lib/filter-constants";
import {
  FaClock,
  FaStar,
  FaMapMarkerAlt,
  FaFilter,
  FaDollarSign,
  FaSearch,
  FaHeart,
  FaShare,
  FaTimes,
  FaUsers,
  FaCheckCircle,
  FaExternalLinkAlt,
} from "react-icons/fa";
import { getGoogleMapsUrl } from "@/components/google-maps-link";
import { useWishlist } from "@/contexts/wishlist-context";
import { PageSpinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import { generateExcerpt } from "@/lib/blog-content-utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  AdvancedFilter,
  FilterBar,
  FilterState,
} from "@/components/ui/advanced-filter";
import { PromoBanner } from "@/components/promo-banner";
import { SimplePagination } from "@/components/ui/pagination";

interface Experience {
  id: number;
  title: string;
  description: string;
  category: string;
  image: string | null;
  duration: string | null;
  price: number | null;
  rating: number;
  featured: boolean;
  createdAt: string;
  location?: string | null;
  googleMapsUrl?: string | null;
  reviewCount?: number;
}

// Sample experiences data (in case API returns empty)
const sampleExperiences: Experience[] = [
  {
    id: 1,
    title: "Tuk Tuk Temple Tour & Local Markets",
    description:
      "Experience Siem Reap like a local! Ride in a traditional tuk-tuk through ancient temples and vibrant local markets. Visit hidden gems and interact with friendly locals.",
    category: "Cultural",
    image: "/tuk-tuk-cambodia-temple-tour.jpg",
    duration: "4 hours",
    price: 30,
    rating: 4.8,
    featured: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    title: "Khmer Cooking Class Experience",
    description:
      "Learn to cook authentic Khmer cuisine from expert local chefs. Visit local markets, select fresh ingredients, and prepare traditional dishes like Fish Amok and Lok Lak.",
    category: "Culinary",
    image: "/khmer-cooking-class-cambodia.jpg",
    duration: "5 hours",
    price: 38,
    rating: 4.9,
    featured: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 3,
    title: "Bamboo Train & Countryside Adventure",
    description:
      "Ride the famous Bamboo Train through the Cambodian countryside. Experience rural life, rice paddies, and local villages on this unique journey in Battambang.",
    category: "Adventure",
    image: "/bamboo-train-battambang-cambodia.jpg",
    duration: "3 hours",
    price: 32,
    rating: 4.7,
    featured: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 4,
    title: "Mekong River Sunset Cruise",
    description:
      "Enjoy a romantic sunset cruise on the Mekong River. Watch the sun set over Phnom Penh while enjoying drinks and traditional music on a traditional boat.",
    category: "Relaxation",
    image: "/mekong-river-sunset-cruise-cambodia.jpg",
    duration: "2 hours",
    price: 42,
    rating: 4.8,
    featured: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 5,
    title: "Traditional Apsara Dance Show",
    description:
      "Witness the grace and beauty of classical Khmer dance. Enjoy a traditional Apsara performance with dinner featuring authentic Cambodian cuisine.",
    category: "Cultural",
    image: "/cambodian-culture-traditional-dance.jpg",
    duration: "3 hours",
    price: 45,
    rating: 4.7,
    featured: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 6,
    title: "Angkor Wat Photography Tour",
    description:
      "Capture the perfect shots of Angkor Wat at sunrise and sunset. Professional photography guide included. Learn composition and lighting techniques.",
    category: "Photography",
    image: "/angkor-wat-sunrise-temple.jpg",
    duration: "Full day",
    price: 75,
    rating: 4.9,
    featured: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 7,
    title: "Tonle Sap Floating Village Tour",
    description:
      "Explore the unique floating villages of Tonle Sap Lake. Meet local families, visit floating schools, and learn about life on Southeast Asia's largest lake.",
    category: "Cultural",
    image: "/tonle-sap-floating-village-cambodia.jpg",
    duration: "4 hours",
    price: 40,
    rating: 4.6,
    featured: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 8,
    title: "Cambodian Street Food Tour",
    description:
      "Taste your way through Cambodia! Sample the best street food from local vendors. Try everything from grilled meats to exotic fruits and traditional desserts.",
    category: "Culinary",
    image: "/cambodian-food-amok-cuisine.jpg",
    duration: "3 hours",
    price: 35,
    rating: 4.8,
    featured: false,
    createdAt: new Date().toISOString(),
  },
];

export default function ExperiencesPage() {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [isLoading, setIsLoading] = useState(true);
  const [experiences, setExperiences] =
    useState<Experience[]>(sampleExperiences);
  const [filteredExperiences, setFilteredExperiences] =
    useState<Experience[]>(sampleExperiences);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [priceRange, setPriceRange] = useState("all");
  const [sortBy, setSortBy] = useState("featured");
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedExperience, setSelectedExperience] =
    useState<Experience | null>(null);
  const [showAdvancedFilter, setShowAdvancedFilter] = useState(false);

  // Checkbox filters
  const [showFeatured, setShowFeatured] = useState(false);
  const [showTopRated, setShowTopRated] = useState(false);
  const [showBestValue, setShowBestValue] = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  useEffect(() => {
    // Initial loading
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 800);

    fetchExperiences();

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    filterAndSortExperiences();
  }, [
    searchQuery,
    selectedCategory,
    priceRange,
    sortBy,
    experiences,
    showFeatured,
    showTopRated,
    showBestValue,
  ]);

  const fetchExperiences = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/experiences");
      const data = await response.json();

      if (data.success && data.data.length > 0) {
        setExperiences(data.data);
        setFilteredExperiences(data.data);
      } else {
        // Use sample data if API returns empty
        setExperiences(sampleExperiences);
        setFilteredExperiences(sampleExperiences);
      }
    } catch (error) {
      console.error("Error fetching experiences:", error);
      // Use sample data on error
      setExperiences(sampleExperiences);
      setFilteredExperiences(sampleExperiences);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortExperiences = () => {
    let filtered = [...experiences];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (exp) =>
          exp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          exp.description.toLowerCase().includes(searchQuery.toLowerCase()),
      );
    }

    // Category filter
    if (selectedCategory !== "all") {
      filtered = filtered.filter(
        (exp) => exp.category.toLowerCase() === selectedCategory.toLowerCase(),
      );
    }

    // Price range filter
    if (priceRange !== "all") {
      filtered = filtered.filter((exp) => {
        const price = exp.price || 0;
        return filterByPriceRange.experiences(price, priceRange);
      });
    }

    // Checkbox filters
    if (showFeatured) {
      filtered = filtered.filter((exp) => exp.featured);
    }
    if (showTopRated) {
      filtered = filtered.filter((exp) => exp.rating >= 4.7);
    }
    if (showBestValue) {
      filtered = filtered.filter((exp) => (exp.price || 0) < 40);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "featured":
          return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
        case "price-low":
          return (a.price || 0) - (b.price || 0);
        case "price-high":
          return (b.price || 0) - (a.price || 0);
        case "rating":
          return b.rating - a.rating;
        default:
          return 0;
      }
    });

    setFilteredExperiences(filtered);
  };

  // Pagination calculations
  const totalPages = Math.ceil(filteredExperiences.length / itemsPerPage);
  const paginatedExperiences = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredExperiences.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredExperiences, currentPage, itemsPerPage]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [
    searchQuery,
    selectedCategory,
    priceRange,
    showFeatured,
    showTopRated,
    showBestValue,
    sortBy,
  ]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 300, behavior: "smooth" });
  };

  // Get active filters for display
  const activeFilters = useMemo(() => {
    const filters: { id: string; label: string }[] = [];
    if (selectedCategory !== "all") {
      filters.push({
        id: "category",
        label:
          selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1),
      });
    }
    if (priceRange !== "all") {
      filters.push({
        id: "price",
        label: PRICE_RANGE_LABELS[priceRange] || priceRange,
      });
    }
    if (showFeatured) filters.push({ id: "featured", label: "Featured" });
    if (showTopRated) filters.push({ id: "topRated", label: "Top Rated" });
    if (showBestValue) filters.push({ id: "bestValue", label: "Best Value" });
    return filters;
  }, [selectedCategory, priceRange, showFeatured, showTopRated, showBestValue]);

  const handleRemoveFilter = (id: string) => {
    switch (id) {
      case "category":
        setSelectedCategory("all");
        break;
      case "price":
        setPriceRange("all");
        break;
      case "featured":
        setShowFeatured(false);
        break;
      case "topRated":
        setShowTopRated(false);
        break;
      case "bestValue":
        setShowBestValue(false);
        break;
    }
  };

  const handleClearAllFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setPriceRange("all");
    setShowFeatured(false);
    setShowTopRated(false);
    setShowBestValue(false);
  };

  const handleApplyAdvancedFilters = (filters: FilterState) => {
    setShowFeatured(filters.checkboxes.featured || false);
    setShowTopRated(filters.checkboxes.topRated || false);
    setShowBestValue(filters.checkboxes.bestValue || false);
    setSelectedCategory(filters.selects.category || "all");
    setPriceRange(filters.selects.price || "all");
  };

  const handleViewDetails = (experience: Experience) => {
    setSelectedExperience(experience);
    setShowDetailModal(true);
  };

  if (isLoading) {
    return <PageSpinner />;
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Promotional Banner - Compact Professional Design */}
      <PromoBanner />

      {/* Filters Section - Sticky Professional Style */}
      {siteConfig.features.showFilters && (
        <FilterBar
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search experiences..."
          activeFilters={activeFilters}
          onRemoveFilter={handleRemoveFilter}
          onClearAll={handleClearAllFilters}
          onOpenAdvanced={() => setShowAdvancedFilter(true)}
          quickFilters={[]}
          resultCount={filteredExperiences.length}
          sortOptions={SORT_OPTIONS.experiences}
          sortValue={sortBy}
          onSortChange={setSortBy}
        />
      )}

      {/* Advanced Filter Modal */}
      <AdvancedFilter
        isOpen={showAdvancedFilter}
        onClose={() => setShowAdvancedFilter(false)}
        onApply={handleApplyAdvancedFilters}
        onClear={handleClearAllFilters}
        title="Filter Experiences"
        checkboxFilters={[
          { id: "featured", label: "Featured", checked: showFeatured },
          { id: "topRated", label: "Top Rated", checked: showTopRated },
          { id: "bestValue", label: "Best Value", checked: showBestValue },
        ]}
        selectFilters={[
          {
            id: "category",
            label: "Category",
            value: selectedCategory,
            options: [
              { value: "all", label: "All Categories" },
              ...CATEGORIES.experiences
                .filter((cat) => cat !== "all")
                .map((cat) => ({
                  value: cat,
                  label: cat.charAt(0).toUpperCase() + cat.slice(1),
                })),
            ],
          },
          {
            id: "price",
            label: "Price Range",
            value: priceRange,
            options: PRICE_RANGES.experiences,
          },
        ]}
      />

      {/* Main Content - Aligned with Banner and Filter */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        {loading ? (
          <div className="flex justify-center items-center py-16">
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-cambodia-200 border-t-cambodia-500"></div>
          </div>
        ) : filteredExperiences.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FaSearch className="text-3xl text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              No experiences found
            </h3>
            <p className="text-gray-500 mb-6">
              Try adjusting your filters or search terms
            </p>
            <Button
              onClick={handleClearAllFilters}
              className="bg-cambodia-500 hover:bg-cambodia-600 text-white rounded-xl px-6"
            >
              Clear Filters
            </Button>
          </div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {paginatedExperiences.map((experience, index) => {
                // Determine badge style
                let badge = "";
                let badgeColor = "bg-gradient-to-r from-orange-500 to-red-500";
                if (experience.featured && index === 0) {
                  badge = "Best Seller";
                } else if (experience.featured && index === 1) {
                  badge = "Popular";
                  badgeColor = "bg-gradient-to-r from-purple-500 to-pink-500";
                } else if (experience.featured) {
                  badge = "Featured";
                  badgeColor = "bg-gradient-to-r from-amber-500 to-orange-500";
                } else if (experience.rating >= 4.7) {
                  badge = "Top Rated";
                  badgeColor = "bg-gradient-to-r from-green-500 to-emerald-500";
                }

                return (
                  <Link
                    key={experience.id}
                    href={`/experiences/${experience.id}`}
                    className="bg-white rounded-xl overflow-hidden group border border-gray-200 hover:border-gray-300 transition-colors duration-150 cursor-pointer block"
                  >
                    {/* Image */}
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <Image
                        src={experience.image || "/placeholder.jpg"}
                        alt={experience.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-700"
                      />

                      {/* Top Row - Badge and Wishlist */}
                      <div className="absolute top-3 left-3 right-3 flex justify-between items-start">
                        {badge && (
                          <span
                            className={`${badgeColor} text-white text-xs font-semibold px-3 py-1 rounded-full shadow-sm`}
                          >
                            {badge}
                          </span>
                        )}

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            toggleWishlist({
                              type: "experience",
                              itemId: experience.id,
                              name: experience.title,
                              description: experience.description,
                              image: experience.image || "/placeholder.jpg",
                              price: experience.price || 0,
                              rating: experience.rating,
                              location: experience.category,
                            });
                          }}
                          aria-label={
                            isInWishlist("experience", experience.id)
                              ? "Remove from wishlist"
                              : "Add to wishlist"
                          }
                          className={`w-9 h-9 rounded-full flex items-center justify-center shadow-lg transition-all duration-200 hover:scale-110 ml-auto ${
                            isInWishlist("experience", experience.id)
                              ? "bg-red-500"
                              : "bg-white"
                          }`}
                        >
                          <FaHeart
                            className={`w-4 h-4 transition-colors ${
                              isInWishlist("experience", experience.id)
                                ? "fill-white text-white"
                                : "text-gray-500"
                            }`}
                          />
                        </button>
                      </div>

                      {/* Bottom Row - Duration & Category Tags */}
                      <div className="absolute bottom-3 left-3 flex gap-2">
                        {experience.duration && (
                          <span className="bg-white/95 backdrop-blur-sm text-gray-800 text-xs font-semibold px-3 py-1.5 rounded-full shadow flex items-center gap-1.5">
                            <FaClock className="w-3 h-3 text-cambodia-500" />
                            {experience.duration}
                          </span>
                        )}
                        <span className="bg-white/95 backdrop-blur-sm text-gray-800 text-xs font-semibold px-3 py-1.5 rounded-full shadow capitalize">
                          {experience.category}
                        </span>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-5">
                      {/* Location with Maps Link */}
                      <div className="flex items-center gap-1.5 mb-2">
                        <FaMapMarkerAlt className="w-3.5 h-3.5 text-cambodia-500" />
                        <span className="text-sm text-gray-600 font-medium">
                          {experience.location || experience.category}
                        </span>
                        <a
                          href={
                            getGoogleMapsUrl(
                              null,
                              null,
                              experience.location ||
                                experience.category + ", Cambodia",
                              experience.googleMapsUrl,
                            ) || "#"
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="ml-auto flex items-center gap-1 text-xs text-cambodia-500 hover:text-cambodia-600 hover:underline transition-colors font-medium"
                          title="View on Google Maps"
                        >
                          <FaExternalLinkAlt className="w-2.5 h-2.5" />
                          Maps
                        </a>
                      </div>

                      {/* Title */}
                      <h3 className="font-bold text-gray-900 mb-2 line-clamp-1 group-hover:text-cambodia-600 transition-colors text-lg">
                        {experience.title}
                      </h3>

                      {/* Description */}
                      <p className="text-sm text-gray-500 mb-3 line-clamp-2 leading-relaxed">
                        {generateExcerpt(experience.description || "", 120)}
                      </p>

                      {/* Rating */}
                      {siteConfig.features.showRatings && (
                        <div className="flex items-center gap-2 mb-4">
                          <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                              <FaStar
                                key={i}
                                className={`w-3.5 h-3.5 ${
                                  i < Math.floor(experience.rating || 0)
                                    ? "fill-amber-400 text-amber-400"
                                    : "fill-gray-200 text-gray-200"
                                }`}
                              />
                            ))}
                          </div>
                          <span className="font-semibold text-gray-700 text-sm">
                            {experience.rating.toFixed(1)}
                          </span>
                          <span className="text-xs text-gray-400">
                            ({experience.reviewCount || 0})
                          </span>
                        </div>
                      )}

                      {/* Divider */}
                      <div className="border-t border-gray-100 pt-4">
                        {/* Price & View Button */}
                        <div className="flex items-center justify-between">
                          {siteConfig.features.showPrices && (
                            <div>
                              <span className="text-xs text-gray-400 block">
                                From
                              </span>
                              <div className="flex items-baseline gap-0.5">
                                <span className="text-2xl font-bold text-cambodia-600">
                                  ${experience.price || 0}
                                </span>
                                <span className="text-xs text-gray-400">
                                  /person
                                </span>
                              </div>
                            </div>
                          )}
                          <Button
                            size="sm"
                            className="bg-cambodia-500 hover:bg-cambodia-600 text-white rounded-full px-6 font-semibold shadow-sm"
                          >
                            View
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <SimplePagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                totalItems={filteredExperiences.length}
                itemsPerPage={itemsPerPage}
              />
            )}
          </>
        )}
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedExperience && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-6xl max-h-[90vh] bg-white rounded-2xl shadow-2xl overflow-hidden">
            {/* Close Button */}
            <button
              onClick={() => setShowDetailModal(false)}
              className="absolute top-4 right-4 z-10 w-11 h-11 bg-white/95 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-all hover:scale-110"
              aria-label="Close modal"
            >
              <FaTimes className="w-5 h-5 text-gray-700 font-bold" />
            </button>

            {/* Scrollable Content */}
            <div className="overflow-y-auto max-h-[90vh]">
              {/* Hero Section */}
              <div className="relative h-96 bg-gray-200">
                <img
                  src={selectedExperience.image || "/placeholder.jpg"}
                  alt={selectedExperience.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />

                {/* Hero Content */}
                <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                  <div className="max-w-4xl">
                    <Badge className="mb-4 bg-cambodia-500 text-white border-0 px-4 py-2 text-xs font-bold">
                      {selectedExperience.category}
                    </Badge>
                    <h1 className="text-5xl font-bold mb-4 leading-tight">
                      {selectedExperience.title}
                    </h1>
                    <div className="flex items-center gap-6 text-sm flex-wrap">
                      {selectedExperience.duration && (
                        <div className="flex items-center gap-1">
                          <FaClock className="w-4 h-4" />
                          <span>{selectedExperience.duration}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1">
                        <FaStar className="w-4 h-4 fill-orange-400 text-orange-400" />
                        <span className="font-semibold">
                          {selectedExperience.rating.toFixed(1)}
                        </span>
                        <span className="opacity-80">
                          ({selectedExperience.reviewCount || 0} reviews)
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="absolute top-8 right-8 flex gap-2">
                    <button
                      onClick={() => {
                        if (selectedExperience) {
                          toggleWishlist({
                            type: "experience",
                            itemId: selectedExperience.id,
                            name: selectedExperience.title,
                            description: selectedExperience.description,
                            image:
                              selectedExperience.image || "/placeholder.jpg",
                            price: selectedExperience.price || 0,
                            rating: selectedExperience.rating,
                            location: selectedExperience.category,
                          });
                        }
                      }}
                      className={`w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors ${
                        selectedExperience &&
                        isInWishlist("experience", selectedExperience.id)
                          ? "ring-2 ring-red-500"
                          : ""
                      }`}
                      aria-label="Add to favorites"
                    >
                      <FaHeart
                        className={`w-5 h-5 ${
                          selectedExperience &&
                          isInWishlist("experience", selectedExperience.id)
                            ? "text-red-500"
                            : "text-gray-700"
                        }`}
                      />
                    </button>
                    <button
                      className="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors"
                      aria-label="Share experience"
                    >
                      <FaShare className="w-5 h-5 text-gray-700" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Content Section */}
              <div className="p-8">
                {/* Quick Info Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8 -mt-16 relative z-10">
                  <Card className="bg-white shadow-lg border-0">
                    <CardContent className="p-4 text-center">
                      <div className="text-3xl font-bold text-green-600 mb-1">
                        ${selectedExperience.price || 0}
                      </div>
                      <div className="text-sm text-gray-600">
                        Price per person
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="bg-white shadow-lg border-0">
                    <CardContent className="p-4 text-center">
                      <div className="text-3xl font-bold text-blue-600 mb-1">
                        {selectedExperience.duration || "Flexible"}
                      </div>
                      <div className="text-sm text-gray-600">Duration</div>
                    </CardContent>
                  </Card>
                  <Card className="bg-white shadow-lg border-0">
                    <CardContent className="p-4 text-center">
                      <div className="text-3xl font-bold text-purple-600 mb-1">
                        1-15
                      </div>
                      <div className="text-sm text-gray-600">Group Size</div>
                    </CardContent>
                  </Card>
                  <Card className="bg-white shadow-lg border-0">
                    <CardContent className="p-4 text-center">
                      <div className="text-3xl font-bold text-cambodia-600 mb-1">
                        {selectedExperience.rating.toFixed(1)}
                      </div>
                      <div className="text-sm text-gray-600">Rating</div>
                    </CardContent>
                  </Card>
                </div>

                {/* Tabs */}
                <Tabs defaultValue="overview" className="w-full">
                  <TabsList className="grid w-full grid-cols-4 mb-6">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="includes">What's Included</TabsTrigger>
                    <TabsTrigger value="itinerary">Itinerary</TabsTrigger>
                    <TabsTrigger value="reviews">Reviews</TabsTrigger>
                  </TabsList>

                  {/* Overview Tab */}
                  <TabsContent value="overview" className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold mb-4 text-gray-900">
                        About This Experience
                      </h2>
                      <p className="text-gray-700 leading-relaxed mb-6">
                        {selectedExperience.description}
                      </p>
                      <p className="text-gray-700 leading-relaxed">
                        Immerse yourself in authentic Cambodian culture with
                        this unique experience. Our expert local guides will
                        ensure you get the most out of your adventure, sharing
                        insider knowledge and creating unforgettable memories.
                      </p>
                    </div>

                    <div>
                      <h3 className="text-xl font-bold mb-4 text-gray-900">
                        Highlights
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {[
                          "Expert local guide",
                          "Small group experience",
                          "Authentic cultural immersion",
                          "Flexible cancellation policy",
                          "Photo opportunities",
                          "Family-friendly",
                        ].map((highlight, index) => (
                          <div key={index} className="flex items-start gap-2">
                            <FaCheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                            <span className="text-gray-700">{highlight}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </TabsContent>

                  {/* What's Included Tab */}
                  <TabsContent value="includes" className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold mb-4 text-gray-900">
                        What's Included
                      </h2>
                      <div className="space-y-3">
                        {[
                          "Professional English-speaking guide",
                          "All entrance fees and permits",
                          "Transportation during the experience",
                          "Bottled water and light refreshments",
                          "Travel insurance coverage",
                          "Small group size (max 15 people)",
                        ].map((item, index) => (
                          <div
                            key={index}
                            className="flex items-start gap-3 p-3 bg-green-50 rounded-lg"
                          >
                            <FaCheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                            <span className="text-gray-700 font-medium">
                              {item}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xl font-bold mb-4 text-gray-900">
                        Not Included
                      </h3>
                      <div className="space-y-2">
                        {[
                          "Personal expenses",
                          "Tips and gratuities (optional)",
                          "Additional food and drinks",
                          "Hotel pickup (available for extra fee)",
                        ].map((item, index) => (
                          <div
                            key={index}
                            className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg"
                          >
                            <span className="text-gray-600">{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </TabsContent>

                  {/* Itinerary Tab */}
                  <TabsContent value="itinerary" className="space-y-4">
                    <h2 className="text-2xl font-bold mb-4 text-gray-900">
                      Experience Itinerary
                    </h2>
                    <div className="space-y-6">
                      {[
                        {
                          time: "Start",
                          title: "Meet Your Guide",
                          description:
                            "Meet at the designated meeting point and get introduced to your group and guide.",
                        },
                        {
                          time: "30 min",
                          title: "Introduction & Overview",
                          description:
                            "Learn about the experience and what to expect during your adventure.",
                        },
                        {
                          time: "2 hours",
                          title: "Main Activity",
                          description:
                            "Engage in the main activities with plenty of time for photos and exploration.",
                        },
                        {
                          time: "30 min",
                          title: "Break & Refreshments",
                          description:
                            "Enjoy light refreshments and share experiences with your group.",
                        },
                        {
                          time: "1 hour",
                          title: "Additional Activities",
                          description:
                            "Continue with supplementary activities and cultural experiences.",
                        },
                        {
                          time: "End",
                          title: "Wrap Up",
                          description:
                            "Return to the starting point with time for final questions and farewell.",
                        },
                      ].map((step, index) => (
                        <div key={index} className="flex gap-4">
                          <div className="flex flex-col items-center">
                            <div className="w-10 h-10 bg-cambodia-500 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
                              {index + 1}
                            </div>
                            {index < 5 && (
                              <div className="w-0.5 h-full bg-orange-200 my-2" />
                            )}
                          </div>
                          <div className="flex-1 pb-6">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-bold text-lg text-gray-900">
                                {step.title}
                              </h3>
                              <Badge variant="outline" className="text-xs">
                                {step.time}
                              </Badge>
                            </div>
                            <p className="text-gray-600">{step.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </TabsContent>

                  {/* Reviews Tab */}
                  <TabsContent value="reviews" className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold mb-4 text-gray-900">
                        Guest Reviews
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                        <Card className="border-0 shadow-md">
                          <CardContent className="p-4 text-center">
                            <div className="text-4xl font-bold text-cambodia-600 mb-1">
                              {selectedExperience.rating.toFixed(1)}
                            </div>
                            <div className="flex justify-center gap-1 mb-2">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <FaStar
                                  key={star}
                                  className="w-4 h-4 fill-orange-500 text-orange-500"
                                />
                              ))}
                            </div>
                            <div className="text-sm text-gray-600">
                              Based on {selectedExperience.reviewCount || 0}{" "}
                              reviews
                            </div>
                          </CardContent>
                        </Card>
                        <Card className="border-0 shadow-md">
                          <CardContent className="p-4 text-center">
                            <div className="text-4xl font-bold text-green-600 mb-1">
                              {selectedExperience.reviewCount &&
                              selectedExperience.reviewCount > 0
                                ? "95%"
                                : "N/A"}
                            </div>
                            <div className="text-sm text-gray-600">
                              Recommended by guests
                            </div>
                          </CardContent>
                        </Card>
                        <Card className="border-0 shadow-md">
                          <CardContent className="p-4 text-center">
                            <div className="text-4xl font-bold text-blue-600 mb-1">
                              {selectedExperience.rating.toFixed(1)}
                            </div>
                            <div className="text-sm text-gray-600">
                              Guide rating
                            </div>
                          </CardContent>
                        </Card>
                      </div>

                      {/* Sample Reviews */}
                      <div className="space-y-4">
                        {[
                          {
                            name: "Sarah M.",
                            date: "November 2024",
                            rating: 5,
                            comment:
                              "Amazing experience! Our guide was knowledgeable and friendly. Highly recommend!",
                          },
                          {
                            name: "John D.",
                            date: "October 2024",
                            rating: 5,
                            comment:
                              "Best thing we did in Cambodia. The attention to detail was incredible.",
                          },
                          {
                            name: "Emma L.",
                            date: "October 2024",
                            rating: 4,
                            comment:
                              "Great experience overall. Would have liked a bit more time at each location.",
                          },
                        ].map((review, index) => (
                          <Card key={index} className="border-0 shadow-sm">
                            <CardContent className="p-4">
                              <div className="flex justify-between items-start mb-2">
                                <div>
                                  <h4 className="font-bold text-gray-900">
                                    {review.name}
                                  </h4>
                                  <p className="text-sm text-gray-500">
                                    {review.date}
                                  </p>
                                </div>
                                <div className="flex gap-1">
                                  {[...Array(review.rating)].map((_, i) => (
                                    <FaStar
                                      key={i}
                                      className="w-4 h-4 fill-orange-500 text-orange-500"
                                    />
                                  ))}
                                </div>
                              </div>
                              <p className="text-gray-700">{review.comment}</p>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>

                {/* Book Now Section */}
                <div className="mt-8 p-6 bg-gradient-to-r from-cambodia-50 to-cambodia-100 rounded-xl">
                  <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 mb-1">
                        Ready for an adventure?
                      </h3>
                      <p className="text-gray-600">
                        Book now and create unforgettable memories in Cambodia
                      </p>
                    </div>
                    <Link
                      href={`/experiences/${selectedExperience.id}`}
                      onClick={() => setShowDetailModal(false)}
                    >
                      <Button
                        size="lg"
                        className="bg-cambodia-500 hover:bg-cambodia-600 text-white px-8 font-semibold"
                      >
                        Book Now - ${selectedExperience.price || 0}
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
