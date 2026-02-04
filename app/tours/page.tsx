"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/lib/site-config";
import { generateExcerpt } from "@/lib/blog-content-utils";
import { useWishlist } from "@/contexts/wishlist-context";
import {
  PRICE_RANGES,
  PRICE_RANGE_LABELS,
  filterByPriceRange,
  DIFFICULTY_LEVELS,
  DURATION_OPTIONS,
  SORT_OPTIONS,
} from "@/lib/filter-constants";
import {
  FaClock,
  FaUsers,
  FaStar,
  FaMapMarkerAlt,
  FaFilter,
  FaDollarSign,
  FaSearch,
  FaHeart,
  FaExternalLinkAlt,
} from "react-icons/fa";
import { getGoogleMapsUrl } from "@/components/google-maps-link";
import { PageSpinner, LoadingSpinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AdvancedFilter,
  FilterBar,
  FilterState,
} from "@/components/ui/advanced-filter";
import { PromoBanner } from "@/components/promo-banner";
import { SimplePagination } from "@/components/ui/pagination";

interface Destination {
  id: number;
  name: string;
  location: string;
  googleMapsUrl?: string | null;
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

// Sample tours data (fallback if database is empty)
const sampleTours: Tour[] = [
  {
    id: 1,
    title: "Angkor Wat Sunrise Tour",
    description:
      "Experience the breathtaking sunrise at Angkor Wat, one of the world's most iconic temples. Explore the ancient Khmer empire's architectural masterpiece with an expert guide.",
    duration: "1 Day",
    price: "45",
    maxGroupSize: 15,
    difficulty: "Easy",
    image: "/angkor-wat-sunrise-temple.jpg",
    featured: true,
    destinations: { id: 1, name: "Siem Reap", location: "Siem Reap, Cambodia" },
  },
  {
    id: 2,
    title: "Phnom Penh City & Culture Tour",
    description:
      "Discover Cambodia's vibrant capital city. Visit the Royal Palace, Silver Pagoda, and learn about the country's history at the Genocide Museum.",
    duration: "1 Day",
    price: "35",
    maxGroupSize: 20,
    difficulty: "Easy",
    image: "/phnom-penh-royal-palace.png",
    featured: true,
    destinations: {
      id: 2,
      name: "Phnom Penh",
      location: "Phnom Penh, Cambodia",
    },
  },
  {
    id: 3,
    title: "Tonle Sap Floating Village Experience",
    description:
      "Explore the unique floating villages of Tonle Sap Lake. Meet local families and witness their fascinating way of life on Southeast Asia's largest freshwater lake.",
    duration: "Half Day",
    price: "40",
    maxGroupSize: 12,
    difficulty: "Easy",
    image: "/tonle-sap-floating-village-cambodia.jpg",
    featured: false,
    destinations: { id: 1, name: "Siem Reap", location: "Siem Reap, Cambodia" },
  },
  {
    id: 4,
    title: "Koh Rong Island Paradise",
    description:
      "Escape to pristine beaches and crystal-clear waters. Enjoy snorkeling, swimming, and relaxing on one of Cambodia's most beautiful islands.",
    duration: "2 Days",
    price: "85",
    maxGroupSize: 10,
    difficulty: "Easy",
    image: "/koh-rong-beach-cambodia-tropical.jpg",
    featured: true,
    destinations: {
      id: 4,
      name: "Sihanoukville",
      location: "Sihanoukville, Cambodia",
    },
  },
  {
    id: 5,
    title: "Battambang Countryside Adventure",
    description:
      "Ride the famous bamboo train, explore ancient temples, and experience rural Cambodian life. Visit local villages and witness traditional crafts.",
    duration: "1 Day",
    price: "50",
    maxGroupSize: 8,
    difficulty: "Moderate",
    image: "/battambang-cambodia-countryside.jpg",
    featured: false,
    destinations: {
      id: 3,
      name: "Battambang",
      location: "Battambang, Cambodia",
    },
  },
  {
    id: 6,
    title: "Angkor Temple Complex Full Day",
    description:
      "Comprehensive tour of Angkor's greatest temples including Angkor Wat, Bayon, Ta Prohm, and Banteay Srei. Perfect for first-time visitors.",
    duration: "1 Day",
    price: "60",
    maxGroupSize: 15,
    difficulty: "Moderate",
    image: "/angkor-temple-cambodia-ancient.jpg",
    featured: true,
    destinations: { id: 1, name: "Siem Reap", location: "Siem Reap, Cambodia" },
  },
  {
    id: 7,
    title: "Mekong River Cruise & Dolphin Watching",
    description:
      "Cruise along the mighty Mekong River to spot rare Irrawaddy dolphins. Enjoy scenic views and visit riverside villages along the way.",
    duration: "Half Day",
    price: "55",
    maxGroupSize: 12,
    difficulty: "Easy",
    image: "/mekong-river-sunset-cruise-cambodia.jpg",
    featured: false,
    destinations: { id: 5, name: "Kratie", location: "Kratie, Cambodia" },
  },
  {
    id: 8,
    title: "Cardamom Mountains Trekking",
    description:
      "Adventure through Cambodia's largest national park. Encounter wildlife, visit waterfalls, and camp in the jungle with experienced guides.",
    duration: "3 Days",
    price: "180",
    maxGroupSize: 8,
    difficulty: "Challenging",
    image: "/cambodia-beach-tropical-paradise.jpg",
    featured: false,
    destinations: { id: 6, name: "Koh Kong", location: "Koh Kong, Cambodia" },
  },
  {
    id: 9,
    title: "Siem Reap Food & Market Tour",
    description:
      "Taste your way through Siem Reap's best street food and markets. Sample authentic Khmer dishes and learn about local ingredients.",
    duration: "Half Day",
    price: "30",
    maxGroupSize: 10,
    difficulty: "Easy",
    image: "/cambodian-food-amok-cuisine.jpg",
    featured: false,
    destinations: { id: 1, name: "Siem Reap", location: "Siem Reap, Cambodia" },
  },
  {
    id: 10,
    title: "Kampot Pepper Farm & Bokor Mountain",
    description:
      "Visit famous pepper plantations and explore the abandoned French hill station on Bokor Mountain. Includes lunch with local pepper-infused dishes.",
    duration: "1 Day",
    price: "65",
    maxGroupSize: 12,
    difficulty: "Moderate",
    image: "/sihanoukville-beach-cambodia.png",
    featured: false,
    destinations: { id: 7, name: "Kampot", location: "Kampot, Cambodia" },
  },
];

export default function ToursPage() {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [tours, setTours] = useState<Tour[]>(sampleTours);
  const [filteredTours, setFilteredTours] = useState<Tour[]>(sampleTours);
  const [loading, setLoading] = useState(false);
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("all");
  const [selectedDuration, setSelectedDuration] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [priceRange, setPriceRange] = useState("all");
  const [sortBy, setSortBy] = useState("featured");
  const [showAdvancedFilter, setShowAdvancedFilter] = useState(false);

  // Checkbox filters state
  const [showFeatured, setShowFeatured] = useState(false);
  const [showPopular, setShowPopular] = useState(false);
  const [showBestValue, setShowBestValue] = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  useEffect(() => {
    fetchTours();
  }, []);

  useEffect(() => {
    filterAndSortTours();
  }, [
    tours,
    selectedDifficulty,
    selectedDuration,
    searchQuery,
    priceRange,
    sortBy,
    showFeatured,
    showPopular,
    showBestValue,
  ]);

  const fetchTours = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/tours");
      const result = await response.json();

      // Handle API response format: { success: true, data: [...] }
      if (
        result.success &&
        Array.isArray(result.data) &&
        result.data.length > 0
      ) {
        setTours(result.data);
        setFilteredTours(result.data);
      } else {
        // Fallback to sample data only if database is empty
        console.log("No tours found in database, using sample data");
        setTours(sampleTours);
        setFilteredTours(sampleTours);
      }
    } catch (error) {
      console.error("Error fetching tours:", error);
      setTours(sampleTours);
      setFilteredTours(sampleTours);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortTours = () => {
    let filtered = [...tours];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (tour) =>
          tour.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          tour.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          tour.destinations.name
            .toLowerCase()
            .includes(searchQuery.toLowerCase()),
      );
    }

    // Difficulty filter
    if (selectedDifficulty !== "all") {
      filtered = filtered.filter(
        (tour) =>
          tour.difficulty?.toLowerCase() === selectedDifficulty.toLowerCase(),
      );
    }

    // Duration filter
    if (selectedDuration !== "all") {
      filtered = filtered.filter((tour) => {
        const duration = tour.duration.toLowerCase();
        if (selectedDuration === "half-day") return duration.includes("half");
        if (selectedDuration === "1-day") return duration.includes("1 day");
        if (selectedDuration === "2-3-days")
          return duration.includes("2") || duration.includes("3");
        if (selectedDuration === "multi-day")
          return !duration.includes("half") && !duration.includes("1 day");
        return true;
      });
    }

    // Price range filter
    if (priceRange !== "all") {
      filtered = filtered.filter((tour) => {
        const price = parseFloat(tour.price);
        return filterByPriceRange.tours(price, priceRange);
      });
    }

    // Checkbox filters
    if (showFeatured) {
      filtered = filtered.filter((tour) => tour.featured);
    }
    if (showPopular) {
      // Consider tours with higher price as popular (or you can add a popular field)
      filtered = filtered.filter((tour) => parseFloat(tour.price) >= 50);
    }
    if (showBestValue) {
      // Consider tours under $50 as best value
      filtered = filtered.filter((tour) => parseFloat(tour.price) < 50);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "featured":
          return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
        case "price-low":
          return parseFloat(a.price) - parseFloat(b.price);
        case "price-high":
          return parseFloat(b.price) - parseFloat(a.price);
        case "duration":
          return a.duration.localeCompare(b.duration);
        default:
          return 0;
      }
    });

    setFilteredTours(filtered);
  };

  // Pagination calculations
  const totalPages = Math.ceil(filteredTours.length / itemsPerPage);
  const paginatedTours = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredTours.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredTours, currentPage, itemsPerPage]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [
    searchQuery,
    selectedDifficulty,
    selectedDuration,
    priceRange,
    showFeatured,
    showPopular,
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
    if (selectedDifficulty !== "all") {
      filters.push({
        id: "difficulty",
        label:
          selectedDifficulty.charAt(0).toUpperCase() +
          selectedDifficulty.slice(1),
      });
    }
    if (selectedDuration !== "all") {
      const durationLabel = DURATION_OPTIONS.find(
        (opt) => opt.value === selectedDuration,
      )?.label;
      filters.push({
        id: "duration",
        label: durationLabel || selectedDuration,
      });
    }
    if (priceRange !== "all") {
      filters.push({
        id: "price",
        label: PRICE_RANGE_LABELS[priceRange] || priceRange,
      });
    }
    if (showFeatured) filters.push({ id: "featured", label: "Featured" });
    if (showPopular) filters.push({ id: "popular", label: "Popular" });
    if (showBestValue) filters.push({ id: "bestValue", label: "Best Value" });
    return filters;
  }, [
    selectedDifficulty,
    selectedDuration,
    priceRange,
    showFeatured,
    showPopular,
    showBestValue,
  ]);

  const handleRemoveFilter = (id: string) => {
    switch (id) {
      case "difficulty":
        setSelectedDifficulty("all");
        break;
      case "duration":
        setSelectedDuration("all");
        break;
      case "price":
        setPriceRange("all");
        break;
      case "featured":
        setShowFeatured(false);
        break;
      case "popular":
        setShowPopular(false);
        break;
      case "bestValue":
        setShowBestValue(false);
        break;
    }
  };

  const handleClearAllFilters = () => {
    setSearchQuery("");
    setSelectedDifficulty("all");
    setSelectedDuration("all");
    setPriceRange("all");
    setShowFeatured(false);
    setShowPopular(false);
    setShowBestValue(false);
  };

  const handleApplyAdvancedFilters = (filters: FilterState) => {
    // Apply checkbox filters
    setShowFeatured(filters.checkboxes.featured || false);
    setShowPopular(filters.checkboxes.popular || false);
    setShowBestValue(filters.checkboxes.bestValue || false);

    // Apply select filters
    setSelectedDifficulty(filters.selects.difficulty || "all");
    setSelectedDuration(filters.selects.duration || "all");
    setPriceRange(filters.selects.price || "all");
  };

  if (loading) {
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
          searchPlaceholder="Search tours..."
          activeFilters={activeFilters}
          onRemoveFilter={handleRemoveFilter}
          onClearAll={handleClearAllFilters}
          onOpenAdvanced={() => setShowAdvancedFilter(true)}
          quickFilters={[]}
          resultCount={filteredTours.length}
          sortOptions={SORT_OPTIONS.tours}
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
        title="Filter Tours"
        checkboxFilters={[
          { id: "featured", label: "Featured", checked: showFeatured },
          { id: "popular", label: "Popular", checked: showPopular },
          { id: "bestValue", label: "Best Value", checked: showBestValue },
        ]}
        selectFilters={[
          {
            id: "difficulty",
            label: "Difficulty Level",
            value: selectedDifficulty,
            options: DIFFICULTY_LEVELS,
          },
          {
            id: "duration",
            label: "Duration",
            value: selectedDuration,
            options: DURATION_OPTIONS,
          },
          {
            id: "price",
            label: "Price Range",
            value: priceRange,
            options: PRICE_RANGES.tours,
          },
        ]}
      />

      {/* Main Content - Aligned with Banner and Filter */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        {filteredTours.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FaMapMarkerAlt className="text-3xl text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              No tours found
            </h3>
            <p className="text-gray-500 mb-6 max-w-md mx-auto">
              Try adjusting your filters or search terms to discover more
              adventures
            </p>
            <Button
              onClick={handleClearAllFilters}
              className="bg-cambodia-500 hover:bg-cambodia-600 px-6 rounded-xl font-medium"
            >
              Clear All Filters
            </Button>
          </div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {paginatedTours.map((tour, index) => {
                // Determine badge
                let badge = "";
                let badgeColor = "bg-cambodia-500";
                if (tour.featured) {
                  if (index === 0) {
                    badge = "Best Seller";
                    badgeColor = "bg-gradient-to-r from-orange-500 to-red-500";
                  } else if (index === 3) {
                    badge = "Popular";
                    badgeColor = "bg-gradient-to-r from-purple-500 to-pink-500";
                  } else {
                    badge = "Featured";
                    badgeColor =
                      "bg-gradient-to-r from-cambodia-500 to-heritage-500";
                  }
                }

                return (
                  <Link
                    key={tour.id}
                    href={`/tours/${tour.id}`}
                    className="bg-white rounded-xl overflow-hidden group border border-gray-200 hover:border-gray-300 transition-colors duration-150 block"
                  >
                    {/* Image */}
                    <div className="relative aspect-[4/3] overflow-hidden">
                      {tour.image ? (
                        <img
                          src={tour.image}
                          alt={tour.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-cambodia-400 to-cambodia-600 flex items-center justify-center">
                          <FaMapMarkerAlt className="text-5xl text-white/50" />
                        </div>
                      )}

                      {/* Top Badges Row */}
                      <div className="absolute top-3 left-3 right-3 flex justify-between items-start">
                        {/* Featured Badge */}
                        {badge && (
                          <span
                            className={`${badgeColor} text-white text-xs font-semibold px-3 py-1 rounded-full shadow-sm`}
                          >
                            {badge}
                          </span>
                        )}

                        {/* Wishlist Button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWishlist({
                              type: "tour",
                              itemId: tour.id,
                              name: tour.title,
                              description: tour.description,
                              image: tour.image || "/placeholder.jpg",
                              price: parseFloat(tour.price),
                              rating: 4.8,
                              location: tour.destinations?.name || "Cambodia",
                            });
                          }}
                          aria-label={
                            isInWishlist("tour", tour.id)
                              ? "Remove from wishlist"
                              : "Add to wishlist"
                          }
                          className={`w-9 h-9 rounded-full flex items-center justify-center shadow-lg transition-all duration-200 hover:scale-110 ml-auto ${
                            isInWishlist("tour", tour.id)
                              ? "bg-red-500"
                              : "bg-white"
                          }`}
                        >
                          <FaHeart
                            className={`w-4 h-4 transition-colors ${
                              isInWishlist("tour", tour.id)
                                ? "fill-white text-white"
                                : "text-gray-500"
                            }`}
                          />
                        </button>
                      </div>

                      {/* Bottom Info Overlay */}
                      <div className="absolute bottom-0 left-0 right-0 p-3">
                        <div className="flex gap-2">
                          {/* Duration Pill */}
                          <span className="bg-white text-gray-800 text-xs font-semibold px-3 py-1.5 rounded-lg shadow">
                            <FaClock className="inline w-3 h-3 mr-1 text-temple-500" />
                            {tour.duration}
                          </span>
                          {/* Difficulty Pill */}
                          {tour.difficulty && (
                            <span className="bg-white text-gray-800 text-xs font-semibold px-3 py-1.5 rounded-lg shadow">
                              {tour.difficulty}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-5">
                      {/* Location */}
                      <div className="flex items-center gap-1.5 text-cambodia-600 mb-2">
                        <FaMapMarkerAlt className="w-3.5 h-3.5" />
                        <span className="text-sm font-medium">
                          {tour.destinations.name}
                        </span>
                        <a
                          href={
                            getGoogleMapsUrl(
                              null,
                              null,
                              tour.destinations.location ||
                                tour.destinations.name,
                              tour.destinations.googleMapsUrl,
                            ) || "#"
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="ml-auto flex items-center gap-1 text-xs text-cambodia-500 hover:text-cambodia-600 hover:underline transition-colors"
                          title="View on Google Maps"
                        >
                          <FaExternalLinkAlt className="w-2.5 h-2.5" />
                          Maps
                        </a>
                      </div>

                      {/* Title */}
                      <h3 className="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-cambodia-600 transition-colors leading-snug">
                        {tour.title}
                      </h3>

                      {/* Description */}
                      <p className="text-sm text-gray-500 mb-4 line-clamp-2">
                        {generateExcerpt(tour.description || "", 120)}
                      </p>

                      {/* Group Size */}
                      {tour.maxGroupSize && (
                        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                          <FaUsers className="w-4 h-4 text-heritage-500" />
                          <span>Max {tour.maxGroupSize} people</span>
                        </div>
                      )}

                      {/* Divider */}
                      <div className="border-t border-gray-100 pt-4">
                        <div className="flex items-end justify-between">
                          {/* Price */}
                          {siteConfig.features.showPrices && (
                            <div>
                              <span className="text-xs text-gray-400 font-medium">
                                From
                              </span>
                              <div className="text-2xl font-bold text-cambodia-600">
                                ${tour.price}
                                <span className="text-sm font-normal text-gray-400 ml-1">
                                  /person
                                </span>
                              </div>
                            </div>
                          )}

                          {/* View Button */}
                          <Button
                            size="sm"
                            className="bg-cambodia-500 hover:bg-cambodia-600 text-white rounded-xl px-5 font-semibold shadow-lg shadow-cambodia-500/20 hover:shadow-cambodia-500/40 transition-all pointer-events-none"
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
                totalItems={filteredTours.length}
                itemsPerPage={itemsPerPage}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
