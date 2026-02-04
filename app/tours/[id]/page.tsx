"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  MapPin,
  Star,
  Calendar as CalendarIcon,
  Heart,
  Share2,
  Clock,
  Users,
  CheckCircle2,
  XCircle,
  Shield,
  Phone,
  Mail,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Award,
  ThumbsUp,
  RefreshCw,
  Headphones,
  Camera,
  Info,
  ArrowLeft,
  X,
  ExternalLink,
  Navigation,
  BarChart3,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { renderBlogContent } from "@/lib/blog-content-utils";
import SpecialRequestsEditor from "@/components/special-requests-editor";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ReviewSection } from "@/components/review-section";
import { BookingStepper } from "@/components/ui/booking-stepper";
import {
  GoogleMapsLink,
  getGoogleMapsUrl,
} from "@/components/google-maps-link";
import { LocationMap } from "@/components/ui/location-map";
import { WeatherWidget } from "@/components/weather-widget";
import { NearbyAttractions } from "@/components/nearby-attractions";
import { CancellationPolicy } from "@/components/cancellation-policy";
import { ItineraryTimeline } from "@/components/itinerary-timeline";
import { TourGuideProfile } from "@/components/tour-guide-profile";
import {
  GroupDiscountCalculator,
  GroupDiscountTiers,
} from "@/components/group-discount";
import { AddToCompareButton } from "@/components/compare-feature";
import { RelatedTours } from "@/components/related-tours";
import Navbar from "@/components/navbar";

interface Tour {
  id: number;
  title: string;
  description: string;
  duration: string;
  price: string;
  maxGroupSize: number | null;
  difficulty: string | null;
  image: string | null;
  images?: string[];
  featured: boolean;
  rating?: number;
  category?: string;
  location?: string;
  highlights?: string[];
  included?: string[];
  excluded?: string[];
  itinerary?: { day: string; title: string; description: string }[];
  destinations?: { id: number; name: string; location: string };
  latitude?: number | null;
  longitude?: number | null;
  googleMapsUrl?: string | null;
}

// Sample tours data for fallback
const sampleTours: Tour[] = [
  {
    id: 1,
    title: "Angkor Wat Sunrise Tour",
    description:
      "Experience the breathtaking sunrise at Angkor Wat, one of the world's most iconic temples. Explore the ancient Khmer empire's architectural masterpiece with an expert guide. This full-day adventure takes you through the magnificent temple complex, including Angkor Thom, the Bayon Temple with its mysterious stone faces, and the enchanting Ta Prohm temple, famously known from the Tomb Raider movie.",
    duration: "1 Day",
    price: "45",
    maxGroupSize: 15,
    difficulty: "Easy",
    image: "/angkor-wat-sunrise-temple.jpg",
    featured: true,
    rating: 4.9,
    category: "Cultural",
    location: "Siem Reap",
    highlights: [
      "Sunrise viewing at Angkor Wat",
      "Expert local guide",
      "Bayon Temple exploration",
      "Ta Prohm temple visit",
      "Traditional Khmer lunch",
      "Small group experience",
    ],
    included: [
      "Hotel pickup & drop-off",
      "English-speaking guide",
      "Entrance fees",
      "Lunch",
      "Bottled water",
      "Air-conditioned transport",
    ],
    excluded: ["Personal expenses", "Tips & gratuities", "Travel insurance"],
    destinations: { id: 1, name: "Siem Reap", location: "Siem Reap, Cambodia" },
  },
  {
    id: 2,
    title: "Phnom Penh City & Culture Tour",
    description:
      "Discover Cambodia's vibrant capital city. Visit the Royal Palace, Silver Pagoda, and learn about the country's history at the Genocide Museum and the Killing Fields. Experience the city's bustling markets and local cuisine.",
    duration: "1 Day",
    price: "35",
    maxGroupSize: 20,
    difficulty: "Easy",
    image: "/phnom-penh-royal-palace.png",
    featured: true,
    rating: 4.7,
    category: "Cultural",
    location: "Phnom Penh",
    highlights: [
      "Royal Palace tour",
      "Silver Pagoda visit",
      "Historical museum",
      "Local market exploration",
      "Authentic Khmer cuisine",
    ],
    included: [
      "Transportation",
      "Professional guide",
      "Entrance tickets",
      "Lunch",
      "Bottled water",
    ],
    excluded: ["Personal purchases", "Tips", "Travel insurance"],
    destinations: {
      id: 2,
      name: "Phnom Penh",
      location: "Phnom Penh, Cambodia",
    },
  },
];

// Booking steps configuration
const BOOKING_STEPS = [
  { id: 1, title: "Select", description: "Choose date & guests" },
  { id: 2, title: "Details", description: "Your information" },
  { id: 3, title: "Review", description: "Confirm booking" },
  { id: 4, title: "Complete", description: "Booking confirmed" },
];

export default function TourDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();

  // Data states
  const [tour, setTour] = useState<Tour | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState<any[]>([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [galleryImages, setGalleryImages] = useState<string[]>([]);

  // UI states
  const [activeTab, setActiveTab] = useState("overview");
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [showLightbox, setShowLightbox] = useState(false);

  // Booking states
  const [showBooking, setShowBooking] = useState(false);
  const [bookingStep, setBookingStep] = useState(1);
  const [selectedDate, setSelectedDate] = useState(
    () => new Date().toISOString().split("T")[0],
  );
  const [dateOpen, setDateOpen] = useState(false);
  const [guests, setGuests] = useState(1);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const SPECIAL_REQUEST_MAX = 500;
  const [submitting, setSubmitting] = useState(false);

  // Pre-fill user data
  useEffect(() => {
    if (showBooking) {
      const userEmail = localStorage.getItem("userEmail");
      const userFirstName = localStorage.getItem("userFirstName");
      const userLastName = localStorage.getItem("userLastName");
      const userPhone = localStorage.getItem("userPhone");
      if (userEmail && !email) setEmail(userEmail);
      if (userFirstName && !firstName) setFirstName(userFirstName);
      if (userLastName && !lastName) setLastName(userLastName);
      if (userPhone && !phone) setPhone(userPhone);
    }
  }, [showBooking, email, firstName, lastName, phone]);

  useEffect(() => {
    if (params.id) fetchTourDetails();
  }, [params.id]);

  const fetchTourDetails = async () => {
    try {
      const response = await fetch(`/api/tours/${params.id}`);
      const result = await response.json();
      if (result.success && result.data) {
        setTour(result.data);
        const mainImage = result.data.image ? [result.data.image] : [];
        const additionalImages = Array.isArray(result.data.images)
          ? result.data.images
          : [];
        setGalleryImages([...mainImage, ...additionalImages].filter(Boolean));
        fetchReviews();
      } else {
        // Fallback to sample data
        const tourData = sampleTours.find(
          (t) => t.id === parseInt(params.id as string),
        );
        if (tourData) {
          setTour(tourData);
          setGalleryImages(tourData.image ? [tourData.image] : []);
        }
      }
    } catch {
      const tourData = sampleTours.find(
        (t) => t.id === parseInt(params.id as string),
      );
      if (tourData) {
        setTour(tourData);
        setGalleryImages(tourData.image ? [tourData.image] : []);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await fetch(
        `/api/reviews?tourId=${params.id}&status=approved`,
      );
      const result = await response.json();
      if (result.success && result.data) {
        setReviews(result.data);
        if (result.data.length > 0) {
          const avg =
            result.data.reduce((sum: number, r: any) => sum + r.rating, 0) /
            result.data.length;
          setAverageRating(parseFloat(avg.toFixed(1)));
          setTotalReviews(result.data.length);
        }
      }
    } catch (error) {
      console.error("Error fetching reviews:", error);
    }
  };

  const handleReviewSubmit = () => {
    fetchReviews();
  };

  const handleBooking = () => {
    if (!selectedDate) {
      toast({ title: "Please select a date", variant: "destructive" });
      return;
    }
    setShowBooking(true);
    setBookingStep(2);
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !lastName || !email || !phone) {
      toast({
        title: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }
    setSubmitting(true);
    setBookingStep(3);
  };

  const handleConfirmBooking = async () => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tourId: tour?.id,
          firstName,
          lastName,
          email,
          phone,
          date: selectedDate,
          guests,
          totalPrice: parseFloat(
            (parseFloat(tour?.price || "0") * guests).toFixed(2),
          ),
          specialRequests,
          status: "pending",
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        localStorage.setItem("userEmail", email);
        localStorage.setItem("userFirstName", firstName);
        localStorage.setItem("userLastName", lastName);
        localStorage.setItem("userPhone", phone);

        const bookingId = data.data.id;
        toast({
          title: "Booking Created!",
          description: "Redirecting to payment...",
        });
        setShowBooking(false);
        setTimeout(() => {
          router.push(`/checkout/${bookingId}?type=tour`);
        }, 1000);
      } else {
        toast({
          title: "Booking Failed",
          description: data.error || "Please try again.",
          variant: "destructive",
        });
      }
    } catch {
      toast({
        title: "Booking Failed",
        description: "Network error. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: tour?.title,
          url: window.location.href,
        });
      } catch {
        /* cancelled */
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast({ title: "Link copied!" });
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty?.toLowerCase()) {
      case "easy":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "moderate":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "challenging":
        return "bg-red-50 text-red-700 border-red-200";
      default:
        return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-cambodia-200 border-t-cambodia-600 rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-500">Loading tour...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!tour) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center max-w-md mx-auto px-4">
            <Info className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Tour Not Found
            </h1>
            <p className="text-gray-500 mb-6">
              This tour doesn&apos;t exist or has been removed.
            </p>
            <Button asChild className="bg-cambodia-600 hover:bg-cambodia-700">
              <Link href="/tours">Browse All Tours</Link>
            </Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Normalize list-like fields (they may be stored as JSON strings or plain text)
  const parseList = (value: any): string[] => {
    if (Array.isArray(value)) return value;
    if (!value) return [];
    if (typeof value === "string") {
      // Try JSON first (some records are stored as JSON string)
      try {
        const parsed = JSON.parse(value);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {
        /* not JSON */
      }
      // Fallback: split on common separators (newlines, bullets, commas, semicolons)
      return value
        .split(/\r?\n|•|,|;/)
        .map((s) => s.replace(/^[\s•\-–]+/, "").trim())
        .filter(Boolean);
    }
    return [];
  };

  const highlightsParsed = parseList(tour.highlights);
  const highlights = highlightsParsed.length
    ? highlightsParsed
    : [
        "Expert local guide",
        "Small group experience",
        "All entrance fees included",
        "Hotel pickup & drop-off",
        "Lunch included",
        "Photo opportunities",
      ];

  const includedParsed = parseList(tour.included);
  const included = includedParsed.length
    ? includedParsed
    : [
        "Professional guide",
        "Transportation",
        "Entrance fees",
        "Lunch",
        "Bottled water",
      ];

  const excludedParsed = parseList(tour.excluded);
  const excluded = excludedParsed.length
    ? excludedParsed
    : ["Personal expenses", "Tips", "Travel insurance"];
  const rating = averageRating > 0 ? averageRating : tour.rating || 4.5;
  const price = parseFloat(tour.price || "0");

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "highlights", label: "Highlights" },
    { id: "itinerary", label: "Itinerary" },
    { id: "location", label: "Location & Map" },
    { id: "included", label: "What's Included" },
    { id: "reviews", label: "Reviews" },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Breadcrumb */}
      <div className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <nav className="flex items-center gap-2 text-sm">
            <Link
              href="/"
              className="text-gray-500 hover:text-cambodia-600 transition-colors"
            >
              Home
            </Link>
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <Link
              href="/tours"
              className="text-gray-500 hover:text-cambodia-600 transition-colors"
            >
              Tours
            </Link>
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <span className="text-gray-900 font-medium truncate max-w-[200px]">
              {tour.title}
            </span>
          </nav>
        </div>
      </div>

      {/* Photo Gallery Section */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="mb-6 flex items-center justify-between">
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-700 hover:text-cambodia-600"
              asChild
            >
              <Link href="/tours">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Tours
              </Link>
            </Button>
            <div className="flex gap-2">
              {/* <AddToCompareButton
                item={{
                  id: tour.id,
                  type: "tour",
                  title: tour.title,
                  image: tour.image || undefined,
                  price: price,
                  rating: rating,
                  duration: tour.duration,
                  category: tour.category,
                  location: tour.location,
                  maxGroupSize: tour.maxGroupSize || undefined,
                  highlights: highlights.slice(0, 3),
                }}
                className="hidden sm:flex"
              /> */}
              {/* <Button
                size="icon"
                variant="outline"
                className="rounded-full h-10 w-10 border-gray-200 hover:bg-gray-50"
                onClick={() => setIsWishlisted(!isWishlisted)}
              >
                <Heart
                  className={`w-5 h-5 ${
                    isWishlisted ? "fill-red-500 text-red-500" : "text-gray-700"
                  }`}
                />
              </Button> */}
              <Button
                size="icon"
                variant="outline"
                className="rounded-full h-10 w-10 border-gray-200 hover:bg-gray-50"
                onClick={handleShare}
              >
                <Share2 className="w-5 h-5 text-gray-700" />
              </Button>
            </div>
          </div>

          {/* Hero Photo Grid - Airbnb/Booking.com Style */}
          <div className="relative mb-8">
            {/* Main Photo Grid Container */}
            <div className="grid grid-cols-4 grid-rows-2 gap-2 h-[400px] md:h-[450px] rounded-2xl overflow-hidden">
              {/* Large Main Image - Takes up 2 columns and 2 rows */}
              <div
                className="col-span-2 row-span-2 relative cursor-pointer group"
                onClick={() =>
                  galleryImages.length > 0 && setShowLightbox(true)
                }
              >
                {galleryImages[0] ? (
                  <Image
                    src={galleryImages[0]}
                    alt={tour.title}
                    fill
                    className="object-cover transition-transform group-hover:scale-105 duration-500"
                    priority
                    sizes="50vw"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-cambodia-500 to-teal-500 flex items-center justify-center">
                    <Camera className="w-20 h-20 text-white/50" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />

                {/* See All Photos Button - Only on mobile */}
                {galleryImages.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowLightbox(true);
                    }}
                    title="See all photos"
                    aria-label="See all photos"
                    className="md:hidden absolute bottom-4 left-4 bg-white/95 backdrop-blur-sm text-gray-900 px-4 py-2 rounded-full text-sm font-semibold shadow-lg flex items-center gap-2 hover:bg-white transition-colors"
                  >
                    <Camera className="w-4 h-4" />
                    See all photos
                  </button>
                )}
              </div>

              {/* Right Side Grid - 4 smaller images */}
              {[1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className={`relative cursor-pointer group ${idx > 2 ? "hidden md:block" : ""}`}
                  onClick={() => {
                    if (galleryImages[idx]) {
                      setSelectedImageIndex(idx);
                      setShowLightbox(true);
                    }
                  }}
                >
                  {galleryImages[idx] ? (
                    <Image
                      src={galleryImages[idx]}
                      alt={`${tour.title} - Photo ${idx + 1}`}
                      fill
                      className="object-cover transition-transform group-hover:scale-105 duration-500"
                      sizes="25vw"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                      <Camera className="w-8 h-8 text-gray-400" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />

                  {/* Show "See all photos" button on the last visible image */}
                  {idx === 4 && galleryImages.length > 5 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowLightbox(true);
                      }}
                      title={`View ${galleryImages.length - 5} more photos`}
                      aria-label={`View ${galleryImages.length - 5} more photos`}
                      className="absolute inset-0 bg-black/40 hover:bg-black/50 transition-colors flex items-center justify-center"
                    >
                      <span className="bg-white/95 backdrop-blur-sm text-gray-900 px-4 py-2 rounded-full text-sm font-semibold shadow-lg flex items-center gap-2">
                        <Camera className="w-4 h-4" />+
                        {galleryImages.length - 5} photos
                      </span>
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* See All Photos Button - Desktop */}
            {galleryImages.length > 1 && (
              <button
                onClick={() => setShowLightbox(true)}
                title="See all photos"
                aria-label="See all photos"
                className="hidden md:flex absolute bottom-4 right-4 bg-white/95 backdrop-blur-sm text-gray-900 px-5 py-2.5 rounded-lg text-sm font-semibold shadow-lg items-center gap-2 hover:bg-white transition-colors border border-gray-200"
              >
                <Camera className="w-4 h-4" />
                See all {galleryImages.length} photos
              </button>
            )}
          </div>

          {/* Title Section - Inline */}
          <div className="mt-6 pb-6 border-b border-gray-100">
            <div className="flex flex-wrap gap-2 mb-3">
              {tour.featured && (
                <Badge className="bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-50">
                  <Sparkles className="w-3 h-3 mr-1" />
                  Featured
                </Badge>
              )}
              {tour.difficulty && (
                <Badge
                  variant="outline"
                  className={getDifficultyColor(tour.difficulty)}
                >
                  {tour.difficulty}
                </Badge>
              )}
              {tour.category && (
                <Badge
                  variant="outline"
                  className="bg-cambodia-50 text-cambodia-700 border-cambodia-200"
                >
                  {tour.category}
                </Badge>
              )}
            </div>
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 mb-3">
              {tour.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-cambodia-600" />
                {tour.location || tour.destinations?.location || "Cambodia"}
              </span>
              <span className="flex items-center gap-1.5">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span className="font-semibold text-gray-900">{rating}</span>
                <span>({totalReviews} reviews)</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-gray-500" />
                {tour.duration}
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-gray-500" />
                Max {tour.maxGroupSize || 15} guests
              </span>
              {(tour.latitude || tour.googleMapsUrl) && (
                <a
                  href={
                    getGoogleMapsUrl(
                      tour.latitude,
                      tour.longitude,
                      tour.location ||
                        tour.destinations?.location ||
                        tour.title,
                      tour.googleMapsUrl,
                    ) || "#"
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-cambodia-600 hover:underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  View on Maps
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-white">
        <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Left Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Weather Widget */}
            {tour.latitude && tour.longitude && (
              <WeatherWidget
                latitude={tour.latitude}
                longitude={tour.longitude}
                location={
                  tour.location || tour.destinations?.name || "Cambodia"
                }
              />
            )}

            {/* Tour Guide Profile */}
            <TourGuideProfile compact />

            {/* Compact Map Card */}
            {tour.latitude && tour.longitude && (
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="relative h-[200px]">
                  <LocationMap
                    latitude={tour.latitude}
                    longitude={tour.longitude}
                    name={tour.title}
                    location={
                      tour.location || tour.destinations?.name || "Cambodia"
                    }
                    className="w-full h-full"
                    showControls={true}
                  />
                </div>
              </div>
            )}

            {/* Quick Info Strip */}
            <div className="flex flex-wrap gap-4 sm:gap-6 py-4 px-1">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-cambodia-50 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-cambodia-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                    Duration
                  </p>
                  <p className="font-semibold text-gray-900">
                    {tour.duration || "Full Day"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center">
                  <Users className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                    Group Size
                  </p>
                  <p className="font-semibold text-gray-900">
                    Max {tour.maxGroupSize || 15}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center">
                  <Award className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                    Difficulty
                  </p>
                  <p className="font-semibold text-gray-900">
                    {tour.difficulty || "Easy"}
                  </p>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="border-b overflow-x-auto">
                <div className="flex">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-6 py-4 text-sm font-medium whitespace-nowrap relative transition-colors ${
                        activeTab === tab.id
                          ? "text-cambodia-600"
                          : "text-gray-500 hover:text-gray-900"
                      }`}
                    >
                      {tab.label}
                      {activeTab === tab.id && (
                        <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-cambodia-600" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-6 md:p-8">
                {activeTab === "overview" && (
                  <div className="space-y-8">
                    <div>
                      <h2 className="text-xl font-semibold text-gray-900 mb-4">
                        About This Tour
                      </h2>
                      <div
                        className="text-gray-600 leading-relaxed prose max-w-none"
                        dangerouslySetInnerHTML={renderBlogContent(
                          tour.description,
                        )}
                      />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-amber-500" />
                        Tour Highlights
                      </h3>
                      <div className="grid sm:grid-cols-2 gap-3">
                        {highlights.map((item, i) => (
                          <div key={i} className="flex items-start gap-3">
                            <CheckCircle2 className="w-5 h-5 text-cambodia-500 shrink-0 mt-0.5" />
                            <span className="text-gray-600">{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="bg-gradient-to-br from-cambodia-50 to-amber-50 rounded-xl p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
                        <MapPin className="w-5 h-5 text-cambodia-600" />
                        About This Destination
                      </h3>
                      <p className="text-gray-600">
                        Explore{" "}
                        {tour.location || tour.destinations?.name || "Cambodia"}{" "}
                        with our expert local guides. This tour offers a perfect
                        blend of cultural immersion and unforgettable
                        experiences.
                      </p>
                    </div>
                  </div>
                )}

                {activeTab === "highlights" && (
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 mb-6">
                      Tour Highlights
                    </h2>
                    <div className="grid sm:grid-cols-2 gap-4">
                      {highlights.map((item, i) => (
                        <div
                          key={i}
                          className="bg-gray-50 rounded-lg p-4 flex items-start gap-3"
                        >
                          <CheckCircle2 className="w-5 h-5 text-cambodia-500 shrink-0 mt-0.5" />
                          <span className="text-gray-700">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === "location" && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-xl font-semibold text-gray-900 mb-3 flex items-center gap-2">
                        <MapPin className="w-5 h-5 text-cambodia-600" />
                        Tour Location & Meeting Point
                      </h2>
                      <p className="text-gray-600 mb-4">
                        Find the meeting point for {tour.title} and get detailed
                        directions to start your amazing tour in{" "}
                        {tour.location ||
                          tour.destinations?.location ||
                          "Cambodia"}
                        .
                      </p>
                    </div>

                    <GoogleMapsLink
                      latitude={tour.latitude}
                      longitude={tour.longitude}
                      locationName={
                        tour.location ||
                        tour.destinations?.location ||
                        tour.title
                      }
                      googleMapsUrl={tour.googleMapsUrl}
                      variant="embed"
                      height="400px"
                      showDirections={true}
                    />

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="bg-gray-50 rounded-lg p-4">
                        <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-cambodia-600" />
                          Meeting Point
                        </h4>
                        <p className="text-gray-600 text-sm">
                          {tour.location ||
                            tour.destinations?.location ||
                            "Cambodia"}{" "}
                          - Details in confirmation email
                        </p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                          <Clock className="w-4 h-4 text-cambodia-600" />
                          Tour Duration
                        </h4>
                        <p className="text-gray-600 text-sm">
                          {tour.duration} - Arrive 15 minutes before start time
                        </p>
                      </div>
                    </div>

                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
                        <Info className="w-4 h-4" />
                        Getting There
                      </h4>
                      <p className="text-blue-800 text-sm mb-3">
                        Click the &quot;Get Directions&quot; button above to
                        open turn-by-turn navigation from your current location.
                      </p>
                      <ul className="space-y-1 text-sm text-blue-700">
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>
                            Free hotel pickup available for most tours
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>Air-conditioned transportation included</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>
                            Meet your guide at the designated meeting point
                          </span>
                        </li>
                      </ul>
                    </div>
                  </div>
                )}

                {activeTab === "itinerary" && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-xl font-semibold text-gray-900 mb-2">
                        Tour Schedule
                      </h2>
                      <p className="text-gray-500 text-sm mb-6">
                        Here&apos;s what to expect during your {tour.duration}{" "}
                        adventure
                      </p>
                    </div>
                    <ItineraryTimeline
                      duration={tour.duration}
                      items={tour.itinerary?.map((item, i) => ({
                        time: item.day || `${8 + i}:00 AM`,
                        title: item.title,
                        description: item.description,
                      })) || []}
                    />
                  </div>
                )}

                {activeTab === "included" && (
                  <div className="grid md:grid-cols-2 gap-8">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-cambodia-500" />
                        What&apos;s Included
                      </h3>
                      <ul className="space-y-3">
                        {included.map((item, i) => (
                          <li key={i} className="flex items-start gap-3">
                            <CheckCircle2 className="w-5 h-5 text-cambodia-500 shrink-0" />
                            <span className="text-gray-600">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <XCircle className="w-5 h-5 text-red-400" />
                        Not Included
                      </h3>
                      <ul className="space-y-3">
                        {excluded.map((item, i) => (
                          <li key={i} className="flex items-start gap-3">
                            <XCircle className="w-5 h-5 text-red-400 shrink-0" />
                            <span className="text-gray-600">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {activeTab === "reviews" && (
                  <ReviewSection
                    itemType="tour"
                    itemId={tour.id}
                    reviews={reviews}
                    averageRating={averageRating}
                    totalReviews={totalReviews}
                    onReviewSubmit={handleReviewSubmit}
                  />
                )}
              </div>
            </div>

            {/* Why Book */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Why Book With Us
              </h3>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    icon: ThumbsUp,
                    label: "Best Price",
                    desc: "Price match guarantee",
                  },
                  {
                    icon: RefreshCw,
                    label: "Free Cancel",
                    desc: "Up to 24 hours",
                  },
                  { icon: Shield, label: "Secure", desc: "Safe payments" },
                  {
                    icon: Headphones,
                    label: "24/7 Support",
                    desc: "Always here",
                  },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="text-center p-4 rounded-xl bg-gray-50"
                  >
                    <item.icon className="w-7 h-7 text-cambodia-600 mx-auto mb-2" />
                    <p className="font-medium text-gray-900 text-sm">
                      {item.label}
                    </p>
                    <p className="text-xs text-gray-500">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-4">
              <Card className="shadow-lg border border-gray-100 overflow-hidden rounded-2xl">
                {/* Clean Price Header */}
                <div className="p-6 border-b border-gray-100">
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-gray-900">
                      ${price}
                    </span>
                    <span className="text-gray-500">/ person</span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-2">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    <span className="font-semibold text-gray-900">
                      {rating}
                    </span>
                    <span className="text-gray-500">
                      ({totalReviews} reviews)
                    </span>
                  </div>
                </div>

                <CardContent className="p-6 space-y-5">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Select Date</Label>
                    <div className="relative">
                      <Popover open={dateOpen} onOpenChange={setDateOpen}>
                        <PopoverTrigger asChild>
                          <Input
                            readOnly
                            value={
                              selectedDate
                                ? new Date(selectedDate).toLocaleDateString(
                                    "en-US",
                                  )
                                : ""
                            }
                            placeholder="mm/dd/yyyy"
                            className="pl-10 h-12"
                          />
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <div className="p-2">
                            <Calendar
                              mode="single"
                              selected={
                                selectedDate
                                  ? new Date(selectedDate)
                                  : undefined
                              }
                              onSelect={(d) => {
                                if (d) {
                                  setSelectedDate(
                                    d.toISOString().split("T")[0],
                                  );
                                  setDateOpen(false);
                                }
                              }}
                              fromDate={new Date()}
                            />
                          </div>
                        </PopoverContent>
                      </Popover>
                      <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    </div>
                    <p className="text-sm text-gray-500 mt-2">
                      Selected date defaults to today — change if needed.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Guests</Label>
                    <div className="relative">
                      <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <select
                        value={guests}
                        onChange={(e) => setGuests(parseInt(e.target.value))}
                        className="w-full pl-10 pr-4 h-12 border rounded-lg bg-white"
                        aria-label="Select number of guests"
                      >
                        {[...Array(tour.maxGroupSize || 15)].map((_, i) => (
                          <option key={i + 1} value={i + 1}>
                            {i + 1} {i === 0 ? "Guest" : "Guests"}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <Separator />

                  {/* Group Discount Calculator */}
                  <GroupDiscountCalculator basePrice={price} guests={guests} />

                  <Button
                    onClick={handleBooking}
                    className="w-full h-14 text-base font-semibold bg-cambodia-600 hover:bg-cambodia-700"
                    disabled={submitting}
                  >
                    {submitting ? "Processing..." : "Book Now"}
                  </Button>

                  {/* Cancellation Policy */}
                  <CancellationPolicy type="flexible" compact />

                  <div className="space-y-2 pt-2">
                    {[
                      {
                        icon: RefreshCw,
                        text: "Free cancellation up to 24 hours",
                      },
                      { icon: CheckCircle2, text: "Instant confirmation" },
                      { icon: Shield, text: "Best price guarantee" },
                    ].map((item, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-2 text-sm text-gray-600"
                      >
                        <item.icon className="w-4 h-4 text-cambodia-500" />
                        <span>{item.text}</span>
                      </div>
                    ))}
                  </div>

                  <Separator />

                  <div className="text-center">
                    <p className="text-sm text-gray-500 mb-3">Need help?</p>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 gap-2"
                        asChild
                      >
                        <Link href="tel:+85512345678">
                          <Phone className="w-4 h-4" />
                          Call
                        </Link>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 gap-2"
                        asChild
                      >
                        <Link href="/contact">
                          <Mail className="w-4 h-4" />
                          Email
                        </Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {/* Nearby Attractions Section */}
        {tour.latitude && tour.longitude && (
          <div className="mt-12 pt-8 border-t border-gray-100">
            <NearbyAttractions
              currentId={tour.id}
              type="tour"
              latitude={tour.latitude}
              longitude={tour.longitude}
              category={tour.category}
            />
          </div>
        )}

        {/* Related Tours Section */}
        <div className="mt-12 pt-8 border-t border-gray-100">
          <RelatedTours
            currentId={tour.id}
            type="tour"
            category={tour.category}
            limit={4}
          />
        </div>
      </main>

      <Footer />

      {/* Lightbox Modal */}
      <Dialog open={showLightbox} onOpenChange={setShowLightbox}>
        <DialogContent className="max-w-5xl p-0 bg-black/95">
          <DialogHeader className="sr-only">
            <DialogTitle>Photo Gallery</DialogTitle>
          </DialogHeader>
          <button
            onClick={() => setShowLightbox(false)}
            title="Close gallery"
            aria-label="Close gallery"
            className="absolute right-4 top-4 z-50 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
          >
            <X className="w-5 h-5 text-white" />
          </button>

          <div className="relative aspect-[16/10] w-full">
            {galleryImages[selectedImageIndex] && (
              <Image
                src={galleryImages[selectedImageIndex]}
                alt={`${tour.title} - ${selectedImageIndex + 1}`}
                fill
                className="object-contain"
              />
            )}

            {galleryImages.length > 1 && (
              <>
                <button
                  onClick={() =>
                    setSelectedImageIndex(
                      (prev) =>
                        (prev - 1 + galleryImages.length) %
                        galleryImages.length,
                    )
                  }
                  title="Previous image"
                  aria-label="Previous image"
                  className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                >
                  <ChevronLeft className="w-6 h-6 text-white" />
                </button>
                <button
                  onClick={() =>
                    setSelectedImageIndex(
                      (prev) => (prev + 1) % galleryImages.length,
                    )
                  }
                  title="Next image"
                  aria-label="Next image"
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                >
                  <ChevronRight className="w-6 h-6 text-white" />
                </button>
              </>
            )}
          </div>

          {/* Thumbnails */}
          {galleryImages.length > 1 && (
            <div className="flex gap-2 p-4 overflow-x-auto">
              {galleryImages.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImageIndex(idx)}
                  title={`View photo ${idx + 1}`}
                  aria-label={`View photo ${idx + 1}`}
                  className={`relative w-16 h-16 rounded-lg overflow-hidden shrink-0 ring-2 transition-all ${
                    selectedImageIndex === idx
                      ? "ring-white"
                      : "ring-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={img}
                    alt={`Thumbnail ${idx + 1}`}
                    fill
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Booking Dialog */}
      <Dialog
        open={showBooking}
        onOpenChange={(open) => {
          setShowBooking(open);
          if (!open) setBookingStep(1);
        }}
      >
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              {bookingStep === 1 && "Book This Tour"}
              {bookingStep === 2 && "Complete Your Booking"}
              {bookingStep === 3 && "Review Your Booking"}
            </DialogTitle>
            <DialogDescription>
              {tour.title} • {tour.duration}
            </DialogDescription>
          </DialogHeader>

          <BookingStepper steps={BOOKING_STEPS} currentStep={bookingStep} />

          {bookingStep === 2 && (
            <form className="space-y-4 mt-4" onSubmit={handleBookingSubmit}>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>First Name *</Label>
                  <Input
                    placeholder="John"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Last Name *</Label>
                  <Input
                    placeholder="Doe"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Email *</Label>
                <Input
                  type="email"
                  placeholder="john@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Phone *</Label>
                <Input
                  type="tel"
                  placeholder="+855 12 345 678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm">Special Requests (Optional)</Label>
                <SpecialRequestsEditor
                  value={specialRequests}
                  onChange={setSpecialRequests}
                  placeholder="Any dietary requirements, accessibility needs..."
                  maxLength={SPECIAL_REQUEST_MAX}
                />
              </div>
              <Button
                type="submit"
                className="w-full h-12 bg-cambodia-600 hover:bg-cambodia-700"
              >
                Continue to Review
              </Button>
            </form>
          )}

          {bookingStep === 3 && (
            <div className="space-y-4 mt-4">
              <div className="bg-cambodia-50 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Date</span>
                  <span className="font-medium">
                    {selectedDate
                      ? new Date(selectedDate).toLocaleDateString("en-US")
                      : "N/A"}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Guests</span>
                  <span className="font-medium">{guests}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Name</span>
                  <span className="font-medium">
                    {firstName} {lastName}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Email</span>
                  <span className="font-medium">{email}</span>
                </div>
                <Separator />
                <div className="flex justify-between items-center">
                  <span className="font-semibold">Total</span>
                  <span className="text-xl font-bold text-cambodia-600">
                    ${(price * guests).toFixed(2)}
                  </span>
                </div>
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setBookingStep(2)}
                >
                  Back
                </Button>
                <Button
                  className="flex-1 bg-cambodia-600 hover:bg-cambodia-700"
                  onClick={handleConfirmBooking}
                  disabled={submitting}
                >
                  {submitting ? "Processing..." : "Confirm & Pay"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
