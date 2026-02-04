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
  Shield,
  Phone,
  Mail,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  ExternalLink,
  Award,
  ThumbsUp,
  RefreshCw,
  Headphones,
  Camera,
  Info,
} from "lucide-react";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import SpecialRequestsEditor, {
  getSpecialRequestsPlainText,
} from "@/components/special-requests-editor";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ReviewSection } from "@/components/review-section";
import {
  getGoogleMapsUrl,
  GoogleMapsLink,
} from "@/components/google-maps-link";
import { BookingStepper } from "@/components/ui/booking-stepper";
import { LocationMap } from "@/components/ui/location-map";
import {
  renderBlogContent,
  formatDestinationDescription,
} from "@/lib/blog-content-utils";
import Navbar from "@/components/navbar";

interface Destination {
  id: number;
  name: string;
  description: string;
  location: string;
  image: string | null;
  images?: string[] | null; // Gallery images from admin upload
  rating: number | null;
  price: number | null;
  category: string;
  latitude?: number | null;
  longitude?: number | null;
  googleMapsUrl?: string | null;
  highlights?: string[];
  activities?: string[];
  bestTimeToVisit?: string;
  duration?: string;
}

// Booking steps configuration
const BOOKING_STEPS = [
  { id: 1, title: "Select", description: "Choose date & guests" },
  { id: 2, title: "Details", description: "Your information" },
  { id: 3, title: "Review", description: "Confirm booking" },
  { id: 4, title: "Complete", description: "Booking confirmed" },
];

export default function DestinationDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();

  // Data states
  const [destination, setDestination] = useState<Destination | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState<any[]>([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [galleryImages, setGalleryImages] = useState<string[]>([]);

  // UI states

  const [isWishlisted, setIsWishlisted] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [showLightbox, setShowLightbox] = useState(false); // Image lightbox modal

  // Booking states
  const [showBooking, setShowBooking] = useState(false);
  const [bookingStep, setBookingStep] = useState(1);
  const [selectedDate, setSelectedDate] = useState(() => {
    const d = new Date();
    return d.toISOString().split("T")[0];
  });
  const [dateOpen, setDateOpen] = useState(false);
  const [guests, setGuests] = useState(1);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Limits
  const SPECIAL_REQUEST_MAX = 500;
  // Note: auto-resize disabled to keep textarea fixed and avoid layout shifts. The textarea uses CSS to limit height and allow internal scrolling when needed.

  // Pre-fill user data when booking modal opens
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

  // Fetch destination data
  useEffect(() => {
    if (params.id) fetchDestinationDetails();
  }, [params.id]);

  const fetchDestinationDetails = async () => {
    try {
      const response = await fetch(`/api/destinations/${params.id}`);
      const result = await response.json();
      if (result.success && result.data) {
        const destData = result.data;
        if (typeof destData.highlights === "string") {
          try {
            destData.highlights = JSON.parse(destData.highlights);
          } catch {
            destData.highlights = [];
          }
        }
        if (typeof destData.activities === "string") {
          try {
            destData.activities = JSON.parse(destData.activities);
          } catch {
            destData.activities = [];
          }
        }
        setDestination(destData);

        // Set gallery images - main image + additional images from admin upload
        const mainImage = destData.image ? [destData.image] : [];
        const additionalImages = Array.isArray(destData.images)
          ? destData.images
          : [];
        const allImages = [...mainImage, ...additionalImages].filter(Boolean);
        setGalleryImages(allImages as string[]);

        fetchReviews();
        // fetchGallery(); // Commenting out as we now get images directly from destination data
      } else {
        toast({ title: "Destination not found", variant: "destructive" });
        router.push("/destinations");
      }
    } catch (error) {
      console.error("Error fetching destinations:", error);
      toast({
        title: "Error",
        description: "Failed to load destination.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await fetch(
        `/api/reviews?destinationId=${params.id}&status=approved`,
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

  const fetchGallery = async () => {
    try {
      const response = await fetch(
        `/api/gallery/upload?type=destination&id=${params.id}`,
      );
      const result = await response.json();
      if (result.success && result.data) {
        const additionalImages = result.data
          .map((item: any) => item.url || item.image)
          .filter(Boolean);
        setGalleryImages((prev) => [...prev, ...additionalImages]);
      }
    } catch (error) {
      console.error("Error fetching gallery:", error);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: destination?.name,
          text: destination?.description,
          url: window.location.href,
        });
      } catch {
        /* cancelled */
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast({ title: "Link copied to clipboard!" });
    }
  };

  const handleBookNow = () => {
    if (!selectedDate) {
      toast({ title: "Please select a date first", variant: "destructive" });
      return;
    }
    setBookingStep(2);
    setShowBooking(true);
  };

  const handleNextStep = () => {
    if (bookingStep === 2) {
      if (!firstName || !lastName || !email || !phone) {
        toast({
          title: "Please fill in all required fields",
          variant: "destructive",
        });
        return;
      }
      setBookingStep(3);
    }
  };

  const handleBookingSubmit = async () => {
    setSubmitting(true);
    try {
      // Client-side validation for special requests (check plain text length)
      const plainTextLength =
        getSpecialRequestsPlainText(specialRequests).length;
      if (plainTextLength > SPECIAL_REQUEST_MAX) {
        toast({
          title: `Special requests must be less than ${SPECIAL_REQUEST_MAX} characters`,
          variant: "destructive",
        });
        setSubmitting(false);
        return;
      }

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destinationId: destination?.id,
          firstName,
          lastName,
          email,
          phone,
          date: selectedDate,
          guests,
          totalPrice: parseFloat(
            ((destination?.price || 0) * guests).toFixed(2),
          ),
          specialRequests,
          status: "pending",
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        localStorage.setItem("userEmail", email);
        setBookingStep(4);
        toast({
          title: "Booking Confirmed! 🎉",
          description: "Check your email for confirmation.",
        });
        setTimeout(() => {
          setShowBooking(false);
          router.push("/dashboard");
        }, 3000);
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
        description: "Network error.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const resetBooking = () => {
    setShowBooking(false);
    setBookingStep(1);
    setFirstName("");
    setLastName("");
    setSpecialRequests("");
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="w-10 h-10 border-3 border-gray-200 border-t-cambodia-600 rounded-full animate-spin mx-auto mb-3" />
            <p className="text-gray-500 text-sm">Loading destination...</p>
          </div>
        </div>
      </div>
    );
  }

  // Not found state
  if (!destination) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center max-w-md mx-auto px-4">
            <Info className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <h1 className="text-xl font-bold text-gray-900 mb-2">
              Destination Not Found
            </h1>
            <p className="text-gray-500 text-sm mb-4">
              This destination doesn&apos;t exist or has been removed.
            </p>
            <Button asChild className="bg-cambodia-600 hover:bg-cambodia-700">
              <Link href="/destinations">Browse Destinations</Link>
            </Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const highlights = destination.highlights?.length
    ? destination.highlights
    : [
        "Stunning natural scenery",
        "Rich cultural heritage",
        "Authentic local experiences",
        "Professional guided tours",
        "Photo opportunities",
        "Safe and accessible",
      ];

  const activities = destination.activities?.length
    ? destination.activities
    : ["Sightseeing", "Photography", "Cultural Tours", "Local Cuisine"];

  const rating = averageRating > 0 ? averageRating : destination.rating || 4.5;
  const totalPrice = (destination.price || 0) * guests;

  return (
    <div className="min-h-screen bg-white">
      {/* <Header /> */}
      <Navbar />

      {/* Breadcrumb - Clean bar with subtle shadow */}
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
              href="/destinations"
              className="text-gray-500 hover:text-cambodia-600 transition-colors"
            >
              Destinations
            </Link>
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <span className="text-gray-900 font-medium truncate max-w-[200px]">
              {destination.name}
            </span>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-white">
        {/* Top Section: Title & Actions */}
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge
                variant="secondary"
                className="bg-cambodia-50 text-cambodia-700 capitalize"
              >
                {destination.category}
              </Badge>
              {destination.bestTimeToVisit && (
                <Badge
                  variant="outline"
                  className="text-amber-700 border-amber-200 bg-amber-50"
                >
                  Best: {destination.bestTimeToVisit}
                </Badge>
              )}
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
              {destination.name}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-cambodia-600" />
                {destination.location}
              </span>
              <span className="flex items-center gap-1.5">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span className="font-semibold text-gray-900">{rating}</span>
                <span>({totalReviews} reviews)</span>
              </span>
              {(destination.latitude || destination.googleMapsUrl) && (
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
                  className="flex items-center gap-1 text-cambodia-600 hover:underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  View on Maps
                </a>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* <Button
              size="icon"
              variant="outline"
              className="rounded-full w-10 h-10"
              onClick={() => setIsWishlisted(!isWishlisted)}
            >
              <Heart
                className={`w-5 h-5 ${
                  isWishlisted ? "fill-red-500 text-red-500" : "text-gray-600"
                }`}
              />
            </Button> */}
            <Button
              size="icon"
              variant="outline"
              className="rounded-full w-10 h-10"
              onClick={handleShare}
            >
              <Share2 className="w-5 h-5 text-gray-600" />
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
              onClick={() => galleryImages.length > 0 && setShowLightbox(true)}
            >
              {galleryImages[0] ? (
                <Image
                  src={galleryImages[0]}
                  alt={destination.name}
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
                    alt={`${destination.name} - Photo ${idx + 1}`}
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
                    className="absolute inset-0 bg-black/40 hover:bg-black/50 transition-colors flex items-center justify-center"
                  >
                    <span className="bg-white/95 backdrop-blur-sm text-gray-900 px-4 py-2 rounded-full text-sm font-semibold shadow-lg flex items-center gap-2">
                      <Camera className="w-4 h-4" />+{galleryImages.length - 5}{" "}
                      photos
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
              className="hidden md:flex absolute bottom-4 right-4 bg-white/95 backdrop-blur-sm text-gray-900 px-5 py-2.5 rounded-lg text-sm font-semibold shadow-lg items-center gap-2 hover:bg-white transition-colors border border-gray-200"
            >
              <Camera className="w-4 h-4" />
              See all {galleryImages.length} photos
            </button>
          )}
        </div>

        {/* Content Grid with Compact Map */}
        <div className="grid lg:grid-cols-3 gap-6 lg:gap-8 mb-8">
          {/* Left: Main Content */}
          <div className="lg:col-span-2">
            {/* Compact Map Card */}
            {destination.latitude && destination.longitude && (
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-6">
                <div className="relative h-[200px]">
                  <LocationMap
                    latitude={destination.latitude}
                    longitude={destination.longitude}
                    name={destination.name}
                    location={destination.location}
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
                    {destination.duration || "Half Day"}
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
                  <p className="font-semibold text-gray-900">Max 15</p>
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
                  <p className="font-semibold text-gray-900">Easy</p>
                </div>
              </div>
            </div>

            {/* Content Card (tabbed layout) */}
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
              <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v)}>
                <div className="px-6 pt-3 border-b border-gray-100 rounded-t-2xl">
                  {/* Tape-style navigation (consistent with Experience/Tour pages) */}
                  <div className="flex gap-6 overflow-auto scrollbar-hide">
                    {[
                      { id: "overview", label: "Overview" },
                      { id: "highlights", label: "Highlights" },
                      { id: "included", label: "What's Included" },
                      { id: "reviews", label: "Reviews" },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`px-6 py-4 text-sm font-medium whitespace-nowrap relative transition-colors ${
                          activeTab === tab.id
                            ? "text-cambodia-600"
                            : "text-gray-500 hover:text-gray-900"
                        }`}
                        aria-pressed={activeTab === tab.id}
                        aria-label={tab.label}
                      >
                        {tab.label}
                        {activeTab === tab.id && (
                          <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-cambodia-600" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-6">
                  <TabsContent value="overview">
                    <div className="space-y-6">
                      <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">
                          About This Destination
                        </h2>
                        <article
                          className="text-gray-600 leading-relaxed space-y-4 prose prose-sm max-w-none [&_p]:mb-4 [&_p]:leading-relaxed [&_br]:block [&_br]:my-2"
                          dangerouslySetInnerHTML={formatDestinationDescription(
                            destination.description,
                          )}
                        />
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                          <Sparkles className="w-5 h-5 text-amber-500" />
                          Destination Highlights
                        </h3>
                        <div className="grid sm:grid-cols-2 gap-2">
                          {highlights.slice(0, 6).map((item, i) => (
                            <div
                              key={i}
                              className="flex items-center gap-3 text-sm"
                            >
                              <CheckCircle2 className="w-5 h-5 text-cambodia-500 shrink-0" />
                              <span className="text-gray-600">{item}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="bg-gray-50 rounded-lg p-4">
                        <h3 className="text-base font-semibold text-gray-900 mb-2 flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-cambodia-600" />
                          About {destination.location}
                        </h3>
                        <p className="text-gray-600 text-sm">
                          Located in the heart of Cambodia,{" "}
                          {destination.location} offers an authentic glimpse
                          into the country's rich heritage and natural beauty.
                          This remarkable destination attracts visitors from
                          around the world.
                        </p>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="highlights">
                    <div>
                      <h2 className="text-xl font-semibold text-gray-900 mb-6">
                        Destination Highlights
                      </h2>
                      <div className="grid sm:grid-cols-2 gap-3">
                        {highlights.map((item, i) => (
                          <div
                            key={i}
                            className="bg-gray-50 rounded-lg p-3 flex items-center gap-2"
                          >
                            <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
                            <span className="text-gray-700 text-sm">
                              {item}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="included">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                          <CheckCircle2 className="w-5 h-5 text-cambodia-500" />
                          Things To Do
                        </h3>
                        <ul className="space-y-2">
                          {activities.map((item, i) => (
                            <li
                              key={i}
                              className="flex items-center gap-2 text-sm"
                            >
                              <CheckCircle2 className="w-4 h-4 text-cambodia-500 shrink-0" />
                              <span className="text-gray-600">{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h3 className="text-base font-semibold text-gray-900 mb-3">
                          What to Bring
                        </h3>
                        <ul className="space-y-2">
                          {[
                            "Comfortable shoes",
                            "Sunscreen & hat",
                            "Camera",
                            "Water bottle",
                          ].map((item, i) => (
                            <li
                              key={i}
                              className="flex items-center gap-2 text-sm"
                            >
                              <CheckCircle2 className="w-4 h-4 text-gray-400 shrink-0" />
                              <span className="text-gray-600">{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="reviews">
                    <div>
                      <h2 className="text-xl font-semibold text-gray-900 mb-6">
                        Guest Reviews
                      </h2>
                      <ReviewSection
                        itemType="destination"
                        itemId={destination.id}
                        reviews={reviews}
                        averageRating={averageRating}
                        totalReviews={totalReviews}
                        onReviewSubmit={() => fetchReviews()}
                      />
                    </div>
                  </TabsContent>
                </div>
              </Tabs>
            </div>

            {/* Why Book With Us */}
            <div className="bg-gray-50 rounded-xl p-5">
              <h3 className="text-base font-semibold text-gray-900 mb-4">
                Why Book With Us
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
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
                    desc: "Always available",
                  },
                ].map((item, i) => (
                  <div key={i} className="text-center">
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center mx-auto mb-2">
                      <item.icon className="w-5 h-5 text-cambodia-600" />
                    </div>
                    <p className="font-medium text-gray-900 text-sm">
                      {item.label}
                    </p>
                    <p className="text-xs text-gray-500">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Booking Card - Professional Design */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              {/* Main Booking Card */}
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                {/* Price Section */}
                <div className="p-6 border-b border-gray-100">
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm text-gray-500">From</span>
                    <span className="text-3xl font-bold text-gray-900">
                      ${destination.price || 0}
                    </span>
                    <span className="text-gray-500">/ person</span>
                  </div>
                </div>

                {/* Booking Form */}
                <div className="p-6 space-y-5">
                  {/* Date Selection (Popover + Calendar) */}
                  <div>
                    <Label className="block text-sm font-medium text-gray-900 mb-2">
                      Select Date
                    </Label>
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
                            aria-label="Choose booking date"
                            className="w-full h-12 px-4 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-cambodia-500 focus:border-cambodia-500 transition-all"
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
                                  const iso = d.toISOString().split("T")[0];
                                  setSelectedDate(iso);
                                  setDateOpen(false);
                                }
                              }}
                              fromDate={new Date()}
                            />
                          </div>
                        </PopoverContent>
                      </Popover>
                    </div>
                    <p className="text-sm text-gray-500 mt-2">
                      Selected date defaults to today — change if needed.
                    </p>
                  </div>

                  {/* Guests Selection (shadcn Select) */}
                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-2">
                      Guests
                    </label>
                    <Select
                      value={String(guests)}
                      onValueChange={(v) => setGuests(parseInt(v))}
                    >
                      <SelectTrigger
                        className="w-full h-12 px-3 rounded-lg"
                        aria-label="Number of guests"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[...Array(10)].map((_, i) => (
                          <SelectItem key={i + 1} value={String(i + 1)}>
                            {i + 1} {i === 0 ? "Guest" : "Guests"}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Price Breakdown */}
                  <div className="pt-4 border-t border-gray-100 space-y-3">
                    <div className="flex justify-between text-gray-600">
                      <span>
                        ${destination.price || 0} × {guests} guest
                        {guests > 1 ? "s" : ""}
                      </span>
                      <span>${totalPrice.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                      <span className="text-lg font-semibold text-gray-900">
                        Total
                      </span>
                      <span className="text-2xl font-bold text-gray-900">
                        ${totalPrice.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Book Button */}
                  <Button
                    onClick={handleBookNow}
                    disabled={!selectedDate}
                    className={`w-full h-14 text-base font-semibold rounded-xl shadow-md transition-all ${
                      !selectedDate
                        ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                        : "bg-cambodia-600 hover:bg-cambodia-700"
                    }`}
                  >
                    Reserve Now
                  </Button>

                  {/* Reassurance Text */}
                  <p className="text-center text-sm text-gray-500">
                    You won&apos;t be charged yet
                  </p>
                </div>
              </div>

              {/* Trust Badges - Separate Card */}
              <div className="mt-4 bg-white rounded-xl p-5 border border-gray-100">
                <div className="space-y-3">
                  {[
                    {
                      icon: RefreshCw,
                      text: "Free cancellation within 24 hours",
                    },
                    { icon: CheckCircle2, text: "Instant confirmation" },
                    { icon: Shield, text: "Secure payment" },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-green-50 flex items-center justify-center flex-shrink-0">
                        <item.icon className="w-4 h-4 text-green-600" />
                      </div>
                      <span className="text-sm text-gray-700">{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Help Card */}
              <div className="mt-4 bg-gray-50 rounded-xl p-5">
                <p className="text-sm font-medium text-gray-900 mb-3">
                  Need assistance?
                </p>
                <div className="flex gap-3">
                  <Link
                    href="tel:+85512345678"
                    className="flex-1 flex items-center justify-center gap-2 h-10 px-4 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                    Call
                  </Link>
                  <Link
                    href="/contact"
                    className="flex-1 flex items-center justify-center gap-2 h-10 px-4 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <Mail className="w-4 h-4" />
                    Email
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />

      {/* Image Lightbox Modal */}
      <Dialog open={showLightbox} onOpenChange={setShowLightbox}>
        <DialogContent className="max-w-6xl h-[90vh] p-0 overflow-hidden bg-black/95">
          <DialogHeader className="sr-only">
            <DialogTitle>Photo Gallery</DialogTitle>
          </DialogHeader>
          <div className="relative w-full h-full flex items-center justify-center">
            {/* Close Button */}
            <button
              onClick={() => setShowLightbox(false)}
              className="absolute top-4 right-4 z-50 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm flex items-center justify-center transition-colors"
            >
              <span className="text-white text-2xl">×</span>
            </button>

            {/* Image Counter */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-white/10 backdrop-blur-sm text-white px-4 py-2 rounded-full text-sm font-medium">
              {selectedImageIndex + 1} / {galleryImages.length}
            </div>

            {/* Main Image */}
            <div className="relative w-full h-full flex items-center justify-center p-12">
              {galleryImages[selectedImageIndex] && (
                <Image
                  src={galleryImages[selectedImageIndex]}
                  alt={`${destination?.name} - Photo ${selectedImageIndex + 1}`}
                  fill
                  className="object-contain"
                  quality={100}
                />
              )}
            </div>

            {/* Navigation Arrows */}
            {galleryImages.length > 1 && (
              <>
                <button
                  onClick={() =>
                    setSelectedImageIndex((prev) =>
                      prev === 0 ? galleryImages.length - 1 : prev - 1,
                    )
                  }
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm flex items-center justify-center transition-colors z-50"
                >
                  <ChevronLeft className="w-6 h-6 text-white" />
                </button>
                <button
                  onClick={() =>
                    setSelectedImageIndex((prev) =>
                      prev === galleryImages.length - 1 ? 0 : prev + 1,
                    )
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm flex items-center justify-center transition-colors z-50"
                >
                  <ChevronRight className="w-6 h-6 text-white" />
                </button>
              </>
            )}

            {/* Thumbnail Strip at Bottom */}
            {galleryImages.length > 1 && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-50 max-w-4xl w-full px-4">
                <div className="flex gap-2 overflow-x-auto py-2 px-2 bg-black/40 backdrop-blur-sm rounded-lg scrollbar-hide">
                  {galleryImages.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImageIndex(idx)}
                      className={`relative flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                        selectedImageIndex === idx
                          ? "border-white scale-105"
                          : "border-white/20 hover:border-white/50"
                      }`}
                    >
                      <Image
                        src={img}
                        alt={`Thumbnail ${idx + 1}`}
                        fill
                        className="object-cover"
                        sizes="64px"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Booking Modal with Stepper */}
      <Dialog
        open={showBooking}
        onOpenChange={(open) => {
          if (!open) resetBooking();
        }}
      >
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {bookingStep === 4
                ? "Booking Confirmed! 🎉"
                : "Complete Your Booking"}
            </DialogTitle>
            <DialogDescription>
              {bookingStep === 4
                ? "Thank you for booking with us!"
                : `Book your trip to ${destination.name}`}
            </DialogDescription>
          </DialogHeader>

          {/* Stepper */}
          <BookingStepper
            steps={BOOKING_STEPS}
            currentStep={bookingStep}
            className="py-4"
          />

          {/* Step 2: Personal Details */}
          {bookingStep === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-sm">First Name *</Label>
                  <Input
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="John"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-sm">Last Name *</Label>
                  <Input
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Doe"
                    className="mt-1"
                  />
                </div>
              </div>
              <div>
                <Label className="text-sm">Email *</Label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="john@example.com"
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-sm">Phone *</Label>
                <Input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 234 567 890"
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-sm">Special Requests (Optional)</Label>
                <div className="mt-1">
                  <SpecialRequestsEditor
                    value={specialRequests}
                    onChange={setSpecialRequests}
                    placeholder="Any dietary requirements, accessibility needs..."
                    maxLength={SPECIAL_REQUEST_MAX}
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <Button
                  variant="outline"
                  onClick={() => setShowBooking(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleNextStep}
                  className="flex-1 bg-cambodia-600 hover:bg-cambodia-700"
                >
                  Continue
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Review & Confirm */}
          {bookingStep === 3 && (
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                <h4 className="font-semibold text-gray-900">Booking Summary</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="text-gray-500">Destination</div>
                  <div className="font-medium text-right">
                    {destination.name}
                  </div>
                  <div className="text-gray-500">Date</div>
                  <div className="font-medium text-right">
                    {selectedDate
                      ? new Date(selectedDate).toLocaleDateString()
                      : "N/A"}
                  </div>
                  <div className="text-gray-500">Guests</div>
                  <div className="font-medium text-right">{guests}</div>
                  <div className="text-gray-500">Name</div>
                  <div className="font-medium text-right">
                    {firstName} {lastName}
                  </div>
                  <div className="text-gray-500">Email</div>
                  <div className="font-medium text-right">{email}</div>
                  <div className="text-gray-500">Phone</div>
                  <div className="font-medium text-right">{phone}</div>
                </div>
                <Separator />
                <div className="flex justify-between items-center">
                  <span className="font-semibold">Total Price</span>
                  <span className="text-xl font-bold text-cambodia-600">
                    ${totalPrice.toFixed(2)}
                  </span>
                </div>
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setBookingStep(2)}
                  className="flex-1"
                >
                  Back
                </Button>
                <Button
                  onClick={handleBookingSubmit}
                  disabled={submitting}
                  className="flex-1 bg-cambodia-600 hover:bg-cambodia-700"
                >
                  {submitting ? "Processing..." : "Confirm Booking"}
                </Button>
              </div>
            </div>
          )}

          {/* Step 4: Success */}
          {bookingStep === 4 && (
            <div className="text-center py-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Booking Confirmed!
              </h3>
              <p className="text-gray-500 text-sm mb-4">
                A confirmation email has been sent to {email}.<br />
                Redirecting to your dashboard...
              </p>
              <div className="animate-pulse text-cambodia-600 text-sm">
                Please wait...
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
