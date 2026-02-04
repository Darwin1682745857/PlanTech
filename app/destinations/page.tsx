"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/lib/site-config";
import {
  FaMapMarkerAlt,
  FaStar,
  FaSearch,
  FaFilter,
  FaDollarSign,
  FaUsers,
  FaCalendar,
  FaPhone,
  FaEnvelope,
  FaHeart,
  FaShare,
  FaTimes,
  FaExternalLinkAlt,
  FaClock,
} from "react-icons/fa";
import { getGoogleMapsUrl } from "@/components/google-maps-link";
import { PageSpinner, LoadingSpinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sidebar, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { useWishlist } from "@/contexts/wishlist-context";
import { Badge } from "@/components/ui/badge";
import {
  AdvancedFilter,
  FilterBar,
  FilterState,
} from "@/components/ui/advanced-filter";
import { PromoBanner } from "@/components/promo-banner";
import { SimplePagination } from "@/components/ui/pagination";
import {
  PRICE_RANGES,
  PRICE_RANGE_LABELS,
  filterByPriceRange,
  SORT_OPTIONS,
  formatCategoryLabel,
} from "@/lib/filter-constants";
import { generateExcerpt, renderBlogContent } from "@/lib/blog-content-utils";

interface Destination {
  id: number;
  name: string;
  slug?: string | null;
  description: string;
  location: string;
  provinceId?: number | null;
  provinceName?: string | null;
  image: string | null;
  rating: number | null;
  price: number | null;
  category: string;
  featured?: boolean;
  isActive?: boolean;
  reviewCount?: number;
  latitude?: number | null;
  longitude?: number | null;
  googleMapsUrl?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export default function DestinationsPage() {
  const { toast } = useToast();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [filteredDestinations, setFilteredDestinations] = useState<
    Destination[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedPriceRange, setSelectedPriceRange] = useState<string>("all");
  const [selectedLocation, setSelectedLocation] = useState<string>("all");
  const [showFilters, setShowFilters] = useState(false);
  const [showAdvancedFilter, setShowAdvancedFilter] = useState(false);
  const [sortBy, setSortBy] = useState("featured");

  // Checkbox filters
  const [showPopular, setShowPopular] = useState(false);
  const [showHighRated, setShowHighRated] = useState(false);
  const [showBudgetFriendly, setShowBudgetFriendly] = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const itemsPerPage = 12;

  // Booking modal states
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedDestination, setSelectedDestination] =
    useState<Destination | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");
  const [guests, setGuests] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  // Auto-fill form with user profile data when booking modal opens
  useEffect(() => {
    if (showBookingModal) {
      const userEmail = localStorage.getItem("userEmail");
      const userName = localStorage.getItem("userName");
      const userPhone = localStorage.getItem("userPhone");

      if (userEmail && !email) {
        setEmail(userEmail);
      }
      if (userName && !firstName) {
        const nameParts = userName.split(" ");
        setFirstName(nameParts[0] || "");
        setLastName(nameParts.slice(1).join(" ") || "");
      }
      if (userPhone && !phone) {
        setPhone(userPhone);
      }
    }
  }, [showBookingModal]);

  const searchParams = useSearchParams();

  useEffect(() => {
    // If the URL contains a search param (e.g., from hero), initialize search and fetch server-side
    const q = searchParams.get("search") || "";
    // Flag this as an initial server fetch so we avoid noisy toasts if it fails briefly
    initialLoadRef.current = true;
    if (q) {
      setSearchQuery(q);
      fetchDestinations(1, false, q);
    } else {
      fetchDestinations();
    }
  }, [searchParams]);

  const searchDebounceRef = useRef<number | null>(null);
  // Abort controller for fetch requests to avoid race conditions
  const fetchControllerRef = useRef<AbortController | null>(null);
  // Simple in-memory cache for recent queries to improve repeat performance
  const cacheRef = useRef<
    Map<string, { data: Destination[]; pagination?: any; ts: number }>
  >(new Map());
  // Router for updating URL params without reloading
  const router = useRouter();
  // Debounced URL update ref
  const urlUpdateTimeoutRef = useRef<number | null>(null);
  // Track initial load to avoid noisy toasts on first background fetch
  const initialLoadRef = useRef(true);

  // Track persistent search errors (display inline banner + retry) instead of clearing results
  const [searchError, setSearchError] = useState<string | null>(null);

  useEffect(() => {
    filterDestinations();
  }, [
    destinations,
    searchQuery,
    selectedCategory,
    selectedPriceRange,
    selectedLocation,
    showPopular,
    showHighRated,
    showBudgetFriendly,
    sortBy,
  ]);

  // When searchQuery changes, perform a debounced server search to get fresh results and update URL (debounced)
  useEffect(() => {
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);

    // Debounce URL update to avoid polluting history
    if (urlUpdateTimeoutRef.current)
      window.clearTimeout(urlUpdateTimeoutRef.current);
    urlUpdateTimeoutRef.current = window.setTimeout(() => {
      const params = new URLSearchParams(Array.from(searchParams.entries()));
      if (searchQuery) params.set("search", searchQuery);
      else params.delete("search");
      router.replace(`/destinations?${params.toString()}`);
    }, 500);

    // If empty search, load initial list (no search param)
    if (!searchQuery) {
      searchDebounceRef.current = window.setTimeout(() => {
        fetchDestinations(1, false, "");
      }, 300);
      return;
    }

    // Debounced server search
    searchDebounceRef.current = window.setTimeout(() => {
      fetchDestinations(1, false, searchQuery);
    }, 500); // Increased debounce for smoother UX

    return () => {
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
      if (urlUpdateTimeoutRef.current)
        window.clearTimeout(urlUpdateTimeoutRef.current);
    };
  }, [searchQuery]);

  const fetchDestinations = async (
    page = 1,
    append = false,
    search = "",
    attempt = 1,
  ) => {
    try {
      if (append) setLoadingMore(true);
      else if (!destinations.length) setLoading(true); // Only show loading on initial load

      // Build query params for server-side filtering (include client-side filter state)
      const params = new URLSearchParams({
        page: page.toString(),
        limit: itemsPerPage.toString(),
      });

      if (search) params.set("search", search);
      if (selectedCategory && selectedCategory !== "all")
        params.set("category", selectedCategory);
      if (selectedLocation && selectedLocation !== "all")
        params.set("location", selectedLocation);

      // Map price range to min/max
      const priceMap: Record<string, { min?: number; max?: number }> = {
        budget: { max: 99.99 },
        moderate: { min: 100, max: 299.99 },
        luxury: { min: 300 },
      };

      if (selectedPriceRange && selectedPriceRange !== "all") {
        const p = priceMap[selectedPriceRange];
        if (p?.min !== undefined) params.set("minPrice", String(p.min));
        if (p?.max !== undefined) params.set("maxPrice", String(p.max));
      }

      // Checkbox-driven filters
      if (showPopular) params.set("minPrice", "100");
      if (showHighRated) params.set("minRating", "4.5");
      if (showBudgetFriendly) params.set("maxPrice", "99.99");

      // Sorting
      if (sortBy) params.set("sortBy", sortBy);

      const cacheKey = JSON.stringify({
        page,
        search,
        category: selectedCategory,
        location: selectedLocation,
        price: selectedPriceRange,
        showPopular,
        showHighRated,
        showBudgetFriendly,
        sortBy,
      });
      // Use cache for repeat queries within 60s when not appending
      const cached = cacheRef.current.get(cacheKey);
      if (cached && !append && Date.now() - cached.ts < 60_000) {
        setDestinations(cached.data);
        setFilteredDestinations(cached.data);
        if (cached.pagination) {
          setTotalPages(cached.pagination.totalPages);
          setTotalCount(cached.pagination.totalCount);
          setHasMore(cached.pagination.hasMore);
          setCurrentPage(cached.pagination.page);
        }
        return;
      }

      // Abort previous fetch if any
      if (fetchControllerRef.current) {
        fetchControllerRef.current.abort();
        fetchControllerRef.current = null;
      }
      const controller = new AbortController();
      fetchControllerRef.current = controller;

      const response = await fetch(`/api/destinations?${params.toString()}`, {
        signal: controller.signal,
      });

      // Try to parse JSON even on non-200 for better error messages
      let result: any;
      try {
        result = await response.json();
      } catch (parseErr) {
        throw new Error(`Invalid JSON response (status ${response.status})`);
      }

      if (!response.ok) {
        const message =
          result?.error || `Server responded with status ${response.status}`;
        throw new Error(message);
      }

      // Handle the API response format
      if (result.success && Array.isArray(result.data)) {
        if (append) {
          setDestinations((prev) => [...prev, ...result.data]);
          setFilteredDestinations((prev) => [...prev, ...result.data]);
        } else {
          setDestinations(result.data);
          setFilteredDestinations(result.data);
        }

        if (result.pagination) {
          setTotalPages(result.pagination.totalPages);
          setTotalCount(result.pagination.totalCount);
          setHasMore(result.pagination.hasMore);
          setCurrentPage(result.pagination.page);
        }

        // Cache response for subsequent similar queries
        cacheRef.current.set(cacheKey, {
          data: result.data,
          pagination: result.pagination,
          ts: Date.now(),
        });
        // Clear any previous persistent error
        if (searchError) setSearchError(null);
      } else if (Array.isArray(result)) {
        if (append) {
          setDestinations((prev) => [...prev, ...result]);
          setFilteredDestinations((prev) => [...prev, ...result]);
        } else {
          setDestinations(result);
          setFilteredDestinations(result);
        }
        cacheRef.current.set(cacheKey, { data: result, ts: Date.now() });
        if (searchError) setSearchError(null);
      } else {
        console.warn("No destinations data found:", result);
        if (!append) {
          setDestinations([]);
          setFilteredDestinations([]);
        }
      }
    } catch (error: any) {
      if (error?.name === "AbortError") {
        // Fetch was aborted - ignore
        return;
      }

      console.error("Error fetching destinations:", error);

      // Retry on transient errors (up to 2 more attempts)
      if (attempt < 3) {
        const delay = attempt === 1 ? 200 : 500;
        await new Promise((res) => setTimeout(res, delay));
        return fetchDestinations(page, append, search, attempt + 1);
      }

      // Notify the user on failures (non-abort) unless this is the initial background load
      try {
        if (initialLoadRef.current && !search) {
          console.warn(
            "Suppressing initial load toast: ",
            error?.message || error,
          );
        } else {
          toast({
            title: "Search failed",
            description:
              error?.message || "Could not fetch results. Please try again.",
            variant: "destructive",
          });
        }
      } catch {}

      // If this is the final failure after retries, surface a persistent banner and keep previous results
      if (!initialLoadRef.current) {
        setSearchError(
          error?.message || "Could not fetch results. Please try again.",
        );
      }
    } finally {
      setLoading(false);
      setLoadingMore(false);
      // Clear controller after completion
      fetchControllerRef.current = null;
      // Mark initial load as completed so we don't suppress further toasts
      if (initialLoadRef.current) initialLoadRef.current = false;
    }
  };

  // Load more destinations
  const loadMore = () => {
    if (hasMore && !loadingMore) {
      fetchDestinations(currentPage + 1, true);
    }
  };

  const filterDestinations = () => {
    // When search or filters are active we rely on server-side results (already filtered)
    const hasServerFilters = Boolean(
      searchQuery ||
      selectedCategory !== "all" ||
      selectedPriceRange !== "all" ||
      selectedLocation !== "all" ||
      showPopular ||
      showHighRated ||
      showBudgetFriendly,
    );

    if (!Array.isArray(destinations) || destinations.length === 0) {
      setFilteredDestinations([]);
      return;
    }

    if (hasServerFilters) {
      // Server returned already filtered results. Apply light sorting only client-side.
      const sorted = [...destinations];
      sorted.sort((a, b) => {
        switch (sortBy) {
          case "price-low":
            return (a.price || 0) - (b.price || 0);
          case "price-high":
            return (b.price || 0) - (a.price || 0);
          case "rating":
            return (b.rating || 0) - (a.rating || 0);
          case "name":
            return a.name.localeCompare(b.name);
          default:
            return 0; // keep server order (which respects featured/createdAt ordering)
        }
      });
      setFilteredDestinations(sorted);
      return;
    }

    // Otherwise do client-side filtering for quick browsing
    let filtered = [...destinations];

    // Local search filtering
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (dest) =>
          dest.name.toLowerCase().includes(q) ||
          dest.description.toLowerCase().includes(q) ||
          dest.location.toLowerCase().includes(q),
      );
    }

    // Location, category, price-range, checkboxes same as before
    if (selectedLocation !== "all") {
      filtered = filtered.filter(
        (dest) =>
          dest.location &&
          dest.location.toLowerCase() === selectedLocation.toLowerCase(),
      );
    }

    if (selectedCategory !== "all") {
      filtered = filtered.filter(
        (dest) =>
          dest.category.toLowerCase() === selectedCategory.toLowerCase(),
      );
    }

    if (selectedPriceRange !== "all" && filtered.length > 0) {
      filtered = filtered.filter((dest) => {
        const price = dest.price ? Number(dest.price) : 0;
        return filterByPriceRange.destinations(price, selectedPriceRange);
      });
    }

    if (showPopular) {
      filtered = filtered.filter((dest) => (dest.price || 0) >= 100);
    }
    if (showHighRated) {
      filtered = filtered.filter((dest) => (dest.rating || 0) >= 4.5);
    }
    if (showBudgetFriendly) {
      filtered = filtered.filter((dest) => (dest.price || 0) < 100);
    }

    // Sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "price-low":
          return (a.price || 0) - (b.price || 0);
        case "price-high":
          return (b.price || 0) - (a.price || 0);
        case "rating":
          return (b.rating || 0) - (a.rating || 0);
        case "name":
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

    setFilteredDestinations(filtered);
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
    if (selectedPriceRange !== "all") {
      filters.push({
        id: "price",
        label: PRICE_RANGE_LABELS[selectedPriceRange] || selectedPriceRange,
      });
    }
    if (selectedLocation !== "all") {
      filters.push({ id: "location", label: selectedLocation });
    }
    if (showPopular) filters.push({ id: "popular", label: "Popular" });
    if (showHighRated) filters.push({ id: "highRated", label: "High Rated" });
    if (showBudgetFriendly)
      filters.push({ id: "budgetFriendly", label: "Budget Friendly" });
    return filters;
  }, [
    selectedCategory,
    selectedPriceRange,
    showPopular,
    showHighRated,
    showBudgetFriendly,
  ]);

  // Pagination calculations - for client-side filtering
  const clientTotalPages = Math.ceil(
    filteredDestinations.length / itemsPerPage,
  );
  const paginatedDestinations = useMemo(() => {
    // When using server-side pagination, show all fetched destinations
    // When filtering client-side, paginate locally
    if (
      searchQuery ||
      selectedCategory !== "all" ||
      selectedPriceRange !== "all" ||
      showPopular ||
      showHighRated ||
      showBudgetFriendly
    ) {
      const startIndex = (currentPage - 1) * itemsPerPage;
      return filteredDestinations.slice(startIndex, startIndex + itemsPerPage);
    }
    return filteredDestinations;
  }, [
    filteredDestinations,
    currentPage,
    itemsPerPage,
    searchQuery,
    selectedCategory,
    selectedPriceRange,
    showPopular,
    showHighRated,
    showBudgetFriendly,
  ]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [
    searchQuery,
    selectedCategory,
    selectedPriceRange,
    selectedLocation,
    showPopular,
    showHighRated,
    showBudgetFriendly,
    sortBy,
  ]);

  // Cleanup on unmount: abort any in-flight fetch
  useEffect(() => {
    return () => {
      if (fetchControllerRef.current) {
        fetchControllerRef.current.abort();
        fetchControllerRef.current = null;
      }
      if (urlUpdateTimeoutRef.current)
        window.clearTimeout(urlUpdateTimeoutRef.current);
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    };
  }, []);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    // Scroll to top of content
    window.scrollTo({ top: 300, behavior: "smooth" });
  };

  const handleRemoveFilter = (id: string) => {
    switch (id) {
      case "category":
        setSelectedCategory("all");
        break;
      case "price":
        setSelectedPriceRange("all");
        break;
      case "location":
        setSelectedLocation("all");
        break;
      case "popular":
        setShowPopular(false);
        break;
      case "highRated":
        setShowHighRated(false);
        break;
      case "budgetFriendly":
        setShowBudgetFriendly(false);
        break;
    }
  };

  const handleClearAllFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedPriceRange("all");
    setSelectedLocation("all");
    setShowPopular(false);
    setShowHighRated(false);
    setShowBudgetFriendly(false);
  };

  const handleApplyAdvancedFilters = (filters: FilterState) => {
    setShowPopular(filters.checkboxes.popular || false);
    setShowHighRated(filters.checkboxes.highRated || false);
    setShowBudgetFriendly(filters.checkboxes.budgetFriendly || false);
    setSelectedCategory(filters.selects.category || "all");
    setSelectedPriceRange(filters.selects.price || "all");
    setSelectedLocation(filters.selects.location || "all");
  };

  const handleBookNow = (destination: Destination) => {
    setSelectedDestination(destination);
    setShowBookingModal(true);
  };

  const handleViewDetails = (destination: Destination) => {
    setSelectedDestination(destination);
    setShowDetailModal(true);
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate all required fields with specific error messages
    if (!firstName?.trim()) {
      toast({ title: "First name is required", variant: "destructive" });
      return;
    }
    if (!lastName?.trim()) {
      toast({ title: "Last name is required", variant: "destructive" });
      return;
    }
    if (!email?.trim()) {
      toast({ title: "Email is required", variant: "destructive" });
      return;
    }
    if (!phone?.trim()) {
      toast({ title: "Phone number is required", variant: "destructive" });
      return;
    }
    if (!date) {
      toast({ title: "Travel date is required", variant: "destructive" });
      return;
    }
    if (!selectedDestination) {
      toast({ title: "Destination not selected", variant: "destructive" });
      return;
    }
    if (guests < 1) {
      toast({ title: "At least 1 guest is required", variant: "destructive" });
      return;
    }

    setSubmitting(true);
    try {
      // Calculate total price (supports $0 free destinations)
      const price = selectedDestination.price || 0;
      const totalPrice = price * guests;

      // Submit booking using the dedicated bookings API
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destinationId: selectedDestination.id,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          date,
          guests,
          totalPrice,
          status: "pending",
          specialRequests: "",
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        // Extract error message from API response
        throw new Error(result.error || `Booking failed (${response.status})`);
      }

      if (result.success) {
        toast({
          title: "✓ Booking Request Sent!",
          description: `We will contact you at ${email} to confirm your booking for ${selectedDestination.name}.`,
        });
        // Reset form
        setShowBookingModal(false);
        setFirstName("");
        setLastName("");
        setEmail("");
        setPhone("");
        setDate("");
        setGuests(1);
      } else {
        throw new Error(result.error || "Booking submission failed");
      }
    } catch (error) {
      console.error("Booking error:", error);
      const errorMessage =
        error instanceof Error ? error.message : "An unknown error occurred";
      toast({
        title: "Booking Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Get unique categories
  const categories = [
    "all",
    ...Array.from(new Set(destinations.map((d) => d.category))),
  ];

  if (loading) {
    return <PageSpinner />;
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Promotional Banner - Compact Professional Design */}
      <PromoBanner />

      {/* Search Error Banner (persistent, dismissible) */}
      {searchError && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <svg
                className="w-5 h-5 text-red-600"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden
              >
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.681-1.36 3.446 0l6.518 11.592c.75 1.333-.213 2.965-1.723 2.965H3.462c-1.51 0-2.473-1.632-1.724-2.965L8.257 3.1zM11 14a1 1 0 10-2 0 1 1 0 002 0zm-1-9a1 1 0 00-.993.883L9 6v4a1 1 0 001.993.117L11 10V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              <div className="text-sm">
                <strong className="font-medium">Search failed</strong>
                <div className="text-xs text-red-700">{searchError}</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setSearchError(null);
                  fetchDestinations(1, false, searchQuery);
                }}
              >
                Retry
              </Button>
              <Button
                variant="ghost"
                onClick={() => setSearchError(null)}
                className="text-red-700"
              >
                Dismiss
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Filters Section - Sticky Professional Style */}
      {siteConfig.features.showFilters && (
        <FilterBar
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search destinations..."
          activeFilters={activeFilters}
          onRemoveFilter={handleRemoveFilter}
          onClearAll={handleClearAllFilters}
          onOpenAdvanced={() => setShowAdvancedFilter(true)}
          quickFilters={[]}
          resultCount={filteredDestinations.length}
          sortOptions={SORT_OPTIONS.destinations}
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
        title="Filter Destinations"
        checkboxFilters={[
          { id: "popular", label: "Popular", checked: showPopular },
          { id: "highRated", label: "High Rated", checked: showHighRated },
          {
            id: "budgetFriendly",
            label: "Budget Friendly",
            checked: showBudgetFriendly,
          },
        ]}
        selectFilters={[
          {
            id: "category",
            label: "Category",
            value: selectedCategory,
            options: [
              { value: "all", label: "All Categories" },
              ...Array.from(new Set(destinations.map((d) => d.category))).map(
                (cat) => ({
                  value: cat.toLowerCase(),
                  label: cat.charAt(0).toUpperCase() + cat.slice(1),
                }),
              ),
            ],
          },
          {
            id: "location",
            label: "Location",
            value: selectedLocation,
            options: [
              { value: "all", label: "All Locations" },
              ...Array.from(
                new Set(destinations.map((d) => d.location).filter(Boolean)),
              ).map((loc) => ({ value: loc, label: loc })),
            ],
          },
          {
            id: "price",
            label: "Price Range",
            value: selectedPriceRange,
            options: PRICE_RANGES.destinations,
          },
        ]}
      />

      {/* Main Content - Aligned with banner and filter */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        {/* Destinations Grid */}
        {filteredDestinations.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FaMapMarkerAlt className="text-3xl text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              No destinations found
            </h3>
            <p className="text-gray-500 mb-6 max-w-md mx-auto">
              Try adjusting your filters or search query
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {paginatedDestinations.map((destination, index) => {
                // Determine badge
                let badge = "";
                let badgeColor = "bg-gradient-to-r from-orange-500 to-red-500";
                if (index === 0) {
                  badge = "Best Seller";
                } else if (index === 1) {
                  badge = "Popular";
                  badgeColor = "bg-gradient-to-r from-purple-500 to-pink-500";
                } else if (destination.rating && destination.rating >= 4.7) {
                  badge = "Top Rated";
                  badgeColor = "bg-gradient-to-r from-green-500 to-emerald-500";
                }

                return (
                  <Link
                    key={destination.id}
                    href={`/destinations/${destination.id}`}
                    className="bg-white rounded-xl overflow-hidden group border border-gray-200 hover:border-gray-300 transition-colors duration-150 cursor-pointer block h-full flex flex-col"
                  >
                    {/* Image Container - Fixed aspect ratio with proper fill */}
                    <div className="relative w-full aspect-[4/3] flex-shrink-0 overflow-hidden bg-gray-100">
                      {destination.image ? (
                        <Image
                          src={destination.image}
                          alt={destination.name}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-700"
                          priority={index < 4}
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = "/placeholder.svg";
                          }}
                        />
                      ) : (
                        <div className="absolute inset-0 bg-gradient-to-br from-cambodia-400 to-cambodia-600 flex items-center justify-center">
                          <FaMapMarkerAlt className="text-5xl text-white/50" />
                        </div>
                      )}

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
                              type: "destination",
                              itemId: destination.id,
                              name: destination.name,
                              description: destination.description || "",
                              image: destination.image || "/placeholder.jpg",
                              price: Number(destination.price) || 0,
                              rating: destination.rating || 4.5,
                              location: destination.location,
                            });
                          }}
                          aria-label={
                            isInWishlist("destination", destination.id)
                              ? "Remove from wishlist"
                              : "Add to wishlist"
                          }
                          className={`w-9 h-9 rounded-full flex items-center justify-center shadow-lg transition-all duration-200 hover:scale-110 ml-auto ${
                            isInWishlist("destination", destination.id)
                              ? "bg-red-500"
                              : "bg-white"
                          }`}
                        >
                          <FaHeart
                            className={`w-4 h-4 transition-colors ${
                              isInWishlist("destination", destination.id)
                                ? "fill-white text-white"
                                : "text-gray-500"
                            }`}
                          />
                        </button>
                      </div>

                      {/* Bottom Row - Duration & Difficulty Tags */}
                      <div className="absolute bottom-3 left-3 right-3 flex gap-2 z-10">
                        <span className="bg-white/95 backdrop-blur-sm text-gray-800 text-xs font-semibold px-3 py-1.5 rounded-full shadow flex items-center gap-1.5">
                          <FaClock className="w-3 h-3 text-cambodia-500" />
                          Half Day
                        </span>
                        <span className="bg-white/95 backdrop-blur-sm text-gray-800 text-xs font-semibold px-3 py-1.5 rounded-full shadow capitalize">
                          {destination.category}
                        </span>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-5 flex-1 flex flex-col">
                      {/* Location with Maps Link */}
                      <div className="flex items-center gap-1.5 mb-2">
                        <FaMapMarkerAlt className="w-3.5 h-3.5 text-cambodia-500" />
                        <span className="text-sm text-gray-600 font-medium">
                          {destination.location}
                        </span>
                        <a
                          href={
                            getGoogleMapsUrl(
                              destination.latitude,
                              destination.longitude,
                              destination.location,
                              destination.googleMapsUrl,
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
                        {destination.name}
                      </h3>

                      {/* Description (excerpted & plain text) */}
                      <p className="text-sm text-gray-500 mb-3 line-clamp-2 leading-relaxed">
                        {generateExcerpt(destination.description || "", 140)}
                      </p>

                      {/* Rating */}
                      {siteConfig.features.showRatings &&
                        destination.rating && (
                          <div className="flex items-center gap-2 mb-4">
                            <div className="flex items-center">
                              {[...Array(5)].map((_, i) => (
                                <FaStar
                                  key={i}
                                  className={`w-3.5 h-3.5 ${
                                    i < Math.floor(destination.rating || 0)
                                      ? "fill-amber-400 text-amber-400"
                                      : "fill-gray-200 text-gray-200"
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="font-semibold text-gray-700 text-sm">
                              {destination.rating.toFixed(1)}
                            </span>
                            <span className="text-xs text-gray-400">
                              ({destination.reviewCount || 0})
                            </span>
                          </div>
                        )}

                      {/* Spacer to push content to bottom */}
                      <div className="flex-1" />

                      {/* Divider */}
                      <div className="border-t border-gray-100 pt-4">
                        {/* Price & View Button */}
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-xs text-gray-400 block">
                              From
                            </span>
                            <div className="flex items-baseline gap-0.5">
                              <span className="text-2xl font-bold text-cambodia-600">
                                ${destination.price || 0}
                              </span>
                              <span className="text-xs text-gray-400">
                                /person
                              </span>
                            </div>
                          </div>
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

            {/* Pagination / Load More */}
            <div className="mt-8 flex flex-col items-center gap-4">
              {/* Show results count */}
              <p className="text-sm text-gray-500">
                Showing {paginatedDestinations.length} of{" "}
                {totalCount || filteredDestinations.length} destinations{" "}
                {loading && (
                  <LoadingSpinner className="inline-block ml-2 w-4 h-4" />
                )}
              </p>

              {/* Load More Button - for server-side pagination */}
              {hasMore &&
                !searchQuery &&
                selectedCategory === "all" &&
                selectedPriceRange === "all" &&
                !showPopular &&
                !showHighRated &&
                !showBudgetFriendly && (
                  <Button
                    onClick={loadMore}
                    disabled={loadingMore}
                    variant="outline"
                    className="px-8 py-3 rounded-full font-semibold border-2 border-cambodia-500 text-cambodia-600 hover:bg-cambodia-50 transition-all"
                  >
                    {loadingMore ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Loading...
                      </>
                    ) : (
                      <>Load More Destinations</>
                    )}
                  </Button>
                )}

              {/* Client-side pagination - when filtering */}
              {(searchQuery ||
                selectedCategory !== "all" ||
                selectedPriceRange !== "all" ||
                showPopular ||
                showHighRated ||
                showBudgetFriendly) &&
                clientTotalPages > 1 && (
                  <SimplePagination
                    currentPage={currentPage}
                    totalPages={clientTotalPages}
                    onPageChange={handlePageChange}
                    totalItems={filteredDestinations.length}
                    itemsPerPage={itemsPerPage}
                  />
                )}
            </div>
          </>
        )}
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedDestination && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-6xl max-h-[90vh] bg-white rounded-2xl shadow-2xl overflow-hidden">
            {/* Close Button */}
            <button
              onClick={() => setShowDetailModal(false)}
              className="absolute top-4 right-4 z-10 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-colors"
            >
              <FaTimes className="w-5 h-5 text-gray-700" />
            </button>

            {/* Scrollable Content */}
            <div className="overflow-y-auto max-h-[90vh]">
              {/* Hero Section */}
              <div className="relative h-96">
                {selectedDestination.image ? (
                  <Image
                    src={selectedDestination.image}
                    alt={selectedDestination.name}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-orange-400 to-orange-600" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />

                {/* Hero Content */}
                <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                  <div className="max-w-4xl">
                    <Badge className="mb-4 bg-cambodia-500 text-white border-0 px-4 py-1.5">
                      {selectedDestination.category}
                    </Badge>
                    <h1 className="text-4xl font-bold mb-2">
                      {selectedDestination.name}
                    </h1>
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1">
                        <FaMapMarkerAlt className="w-4 h-4" />
                        <span>{selectedDestination.location}</span>
                      </div>
                      {selectedDestination.rating && (
                        <div className="flex items-center gap-1">
                          <FaStar className="w-4 h-4 fill-cambodia-400 text-cambodia-400" />
                          <span className="font-semibold">
                            {selectedDestination.rating.toFixed(1)}
                          </span>
                          <span className="opacity-80">
                            ({selectedDestination.reviewCount || 0} reviews)
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="absolute top-8 right-8 flex gap-2">
                    <button
                      onClick={() => {
                        if (selectedDestination) {
                          toggleWishlist({
                            type: "destination",
                            itemId: selectedDestination.id,
                            name: selectedDestination.name,
                            description: selectedDestination.description || "",
                            image:
                              selectedDestination.image || "/placeholder.jpg",
                            price: Number(selectedDestination.price) || 0,
                            rating: selectedDestination.rating || 4.5,
                            location: selectedDestination.location,
                          });
                        }
                      }}
                      className={`w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors ${
                        selectedDestination &&
                        isInWishlist("destination", selectedDestination.id)
                          ? "ring-2 ring-red-500"
                          : ""
                      }`}
                    >
                      <FaHeart
                        className={`w-5 h-5 ${
                          selectedDestination &&
                          isInWishlist("destination", selectedDestination.id)
                            ? "text-red-500"
                            : "text-gray-700"
                        }`}
                      />
                    </button>
                    <button className="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors">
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
                      <div className="text-3xl font-bold text-cambodia-600 mb-1">
                        ${Number(selectedDestination.price).toFixed(0)}
                      </div>
                      <div className="text-sm text-gray-600">
                        Starting Price
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="bg-white shadow-lg border-0">
                    <CardContent className="p-4 text-center">
                      <div className="text-3xl font-bold text-blue-600 mb-1">
                        Nov-Mar
                      </div>
                      <div className="text-sm text-gray-600">Best Time</div>
                    </CardContent>
                  </Card>
                  <Card className="bg-white shadow-lg border-0">
                    <CardContent className="p-4 text-center">
                      <div className="text-3xl font-bold text-purple-600 mb-1">
                        15+
                      </div>
                      <div className="text-sm text-gray-600">Attractions</div>
                    </CardContent>
                  </Card>
                  <Card className="bg-white shadow-lg border-0">
                    <CardContent className="p-4 text-center">
                      <div className="text-3xl font-bold text-cambodia-600 mb-1">
                        {selectedDestination.rating?.toFixed(1) || "N/A"}
                      </div>
                      <div className="text-sm text-gray-600">Rating</div>
                    </CardContent>
                  </Card>
                </div>

                {/* Tabs */}
                <Tabs defaultValue="overview" className="w-full">
                  <TabsList className="grid w-full grid-cols-4 mb-6">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="attractions">Attractions</TabsTrigger>
                    <TabsTrigger value="weather">Weather</TabsTrigger>
                    <TabsTrigger value="activities">Activities</TabsTrigger>
                  </TabsList>

                  {/* Overview Tab */}
                  <TabsContent value="overview" className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold mb-4 text-gray-900">
                        About {selectedDestination.name}
                      </h2>
                      <div
                        className="text-gray-700 leading-relaxed prose max-w-none"
                        dangerouslySetInnerHTML={renderBlogContent(
                          selectedDestination.description,
                        )}
                      />
                    </div>

                    <div>
                      <h3 className="text-xl font-bold mb-4 text-gray-900">
                        Highlights
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {[
                          "UNESCO World Heritage Site",
                          "Ancient temple complexes",
                          "Rich cultural heritage",
                          "Expert local guides",
                          "Flexible tour options",
                          "Family-friendly activities",
                        ].map((highlight, index) => (
                          <div key={index} className="flex items-start gap-2">
                            <FaStar className="w-4 h-4 text-cambodia-500 flex-shrink-0 mt-1" />
                            <span className="text-gray-700">{highlight}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </TabsContent>

                  {/* Attractions Tab */}
                  <TabsContent value="attractions" className="space-y-4">
                    <h2 className="text-2xl font-bold mb-4 text-gray-900">
                      Top Attractions
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {[
                        {
                          name: "Main Temple",
                          description:
                            "Iconic landmark with stunning architecture",
                          rating: 4.9,
                        },
                        {
                          name: "Cultural Center",
                          description: "Learn about local history and culture",
                          rating: 4.7,
                        },
                        {
                          name: "Scenic Viewpoint",
                          description: "Panoramic views of the area",
                          rating: 4.8,
                        },
                        {
                          name: "Local Market",
                          description: "Experience authentic local life",
                          rating: 4.6,
                        },
                      ].map((attraction, index) => (
                        <Card key={index} className="border-0 shadow-md">
                          <CardContent className="p-4">
                            <div className="flex justify-between items-start mb-2">
                              <h3 className="font-bold text-lg text-gray-900">
                                {attraction.name}
                              </h3>
                              <div className="flex items-center gap-1 text-sm">
                                <FaStar className="w-4 h-4 fill-cambodia-500 text-cambodia-500" />
                                <span className="font-semibold">
                                  {attraction.rating}
                                </span>
                              </div>
                            </div>
                            <p className="text-gray-600 text-sm">
                              {attraction.description}
                            </p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </TabsContent>

                  {/* Weather Tab */}
                  <TabsContent value="weather" className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold mb-4 text-gray-900">
                        Climate Information
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                        <Card className="border-0 shadow-md">
                          <CardContent className="p-4">
                            <div className="text-center">
                              <div className="text-3xl font-bold text-orange-500 mb-1">
                                28-32°C
                              </div>
                              <div className="text-sm text-gray-600">
                                Temperature Range
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                        <Card className="border-0 shadow-md">
                          <CardContent className="p-4">
                            <div className="text-center">
                              <div className="text-3xl font-bold text-blue-500 mb-1">
                                150mm
                              </div>
                              <div className="text-sm text-gray-600">
                                Avg. Rainfall
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                        <Card className="border-0 shadow-md">
                          <CardContent className="p-4">
                            <div className="text-center">
                              <div className="text-3xl font-bold text-green-500 mb-1">
                                Nov-Mar
                              </div>
                              <div className="text-sm text-gray-600">
                                Best Months
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                      <p className="text-gray-700 leading-relaxed">
                        The best time to visit is during the dry season from
                        November to March when temperatures are cooler and
                        rainfall is minimal. The wet season (May to October)
                        brings lush landscapes but can make some areas difficult
                        to access.
                      </p>
                    </div>
                  </TabsContent>

                  {/* Activities Tab */}
                  <TabsContent value="activities" className="space-y-4">
                    <h2 className="text-2xl font-bold mb-4 text-gray-900">
                      Things to Do
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {[
                        "Guided temple tours",
                        "Photography sessions",
                        "Cultural performances",
                        "Local cuisine tasting",
                        "Bike tours",
                        "Sunset watching",
                        "Traditional crafts workshops",
                        "Nature walks",
                      ].map((activity, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                        >
                          <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
                            <FaStar className="w-4 h-4 text-white" />
                          </div>
                          <span className="text-gray-700 font-medium">
                            {activity}
                          </span>
                        </div>
                      ))}
                    </div>
                  </TabsContent>
                </Tabs>

                {/* Book Now Section */}
                <div className="mt-8 p-6 bg-gradient-to-r from-orange-50 to-orange-100 rounded-xl">
                  <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 mb-1">
                        Ready to explore?
                      </h3>
                      <p className="text-gray-600">
                        Book your tour today and create unforgettable memories
                      </p>
                    </div>
                    <Button
                      onClick={() => {
                        setShowDetailModal(false);
                        handleBookNow(selectedDestination);
                      }}
                      size="lg"
                      className="bg-orange-600 hover:bg-orange-700 text-white px-8"
                    >
                      Book Now - ${Number(selectedDestination.price).toFixed(0)}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Booking Modal */}
      <Dialog open={showBookingModal} onOpenChange={setShowBookingModal}>
        <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-gray-900">
              Book Your Trip
            </DialogTitle>
            <DialogDescription className="text-gray-600">
              {selectedDestination && (
                <span>to {selectedDestination.name}</span>
              )}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleBookingSubmit} className="space-y-4 mt-4">
            {/* Name Fields */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName" className="text-sm font-medium">
                  First Name *
                </Label>
                <Input
                  id="firstName"
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="John"
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="lastName" className="text-sm font-medium">
                  Last Name *
                </Label>
                <Input
                  id="lastName"
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Doe"
                  required
                  className="mt-1"
                />
              </div>
            </div>

            {/* Contact Fields */}
            <div>
              <Label
                htmlFor="email"
                className="text-sm font-medium flex items-center gap-2"
              >
                <FaEnvelope className="text-orange-600" />
                Email *
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="john@example.com"
                required
                className="mt-1"
              />
            </div>

            <div>
              <Label
                htmlFor="phone"
                className="text-sm font-medium flex items-center gap-2"
              >
                <FaPhone className="text-orange-600" />
                Phone *
              </Label>
              <Input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+855 12 345 678"
                required
                className="mt-1"
              />
            </div>

            {/* Date and Guests */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label
                  htmlFor="date"
                  className="text-sm font-medium flex items-center gap-2"
                >
                  <FaCalendar className="text-orange-600" />
                  Travel Date *
                </Label>
                <Input
                  id="date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label
                  htmlFor="guests"
                  className="text-sm font-medium flex items-center gap-2"
                >
                  <FaUsers className="text-orange-600" />
                  Guests *
                </Label>
                <Input
                  id="guests"
                  type="number"
                  value={guests}
                  onChange={(e) => setGuests(parseInt(e.target.value) || 1)}
                  min="1"
                  max="20"
                  required
                  className="mt-1"
                />
              </div>
            </div>

            {/* Price Summary */}
            {selectedDestination && selectedDestination.price !== undefined && (
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-700">Price per person:</span>
                  <span className="font-semibold text-gray-900">
                    {selectedDestination.price === 0 ? (
                      <span className="text-green-600 font-bold">FREE</span>
                    ) : (
                      `$${Number(selectedDestination.price).toFixed(2)}`
                    )}
                  </span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-700">Number of guests:</span>
                  <span className="font-semibold text-gray-900">{guests}</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-orange-300">
                  <span className="text-lg font-bold text-gray-900">
                    Total:
                  </span>
                  <span className="text-2xl font-bold text-orange-600">
                    {selectedDestination.price === 0 ? (
                      <span className="text-green-600">FREE</span>
                    ) : (
                      `$${(Number(selectedDestination.price) * guests).toFixed(2)}`
                    )}
                  </span>
                </div>
              </div>
            )}

            {/* Trust Badges */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="flex items-center gap-2 text-sm text-blue-900">
                <svg
                  className="w-5 h-5 text-blue-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                <span className="font-medium">Secure Booking</span>
                <span className="text-blue-700">• Free Cancellation</span>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowBookingModal(false)}
                className="flex-1"
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-orange-600 hover:bg-orange-700"
                disabled={submitting}
              >
                {submitting ? "Submitting..." : "Submit Booking Request"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
