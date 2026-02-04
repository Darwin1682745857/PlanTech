"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ReviewSection } from "@/components/review-section";
import {
  GoogleMapsLink,
  getGoogleMapsUrl,
} from "@/components/google-maps-link";
import { LocationMap } from "@/components/ui/location-map";
import {
  Clock,
  Users,
  Star,
  MapPin,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  XCircle,
  Shield,
  RefreshCw,
  Phone,
  Mail,
  Heart,
  Share2,
  ChevronRight,
  Info,
  Sparkles,
  Award,
  ThumbsUp,
  Headphones,
  ExternalLink,
  Camera,
  ChevronLeft,
  Navigation,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { renderBlogContent } from "@/lib/blog-content-utils";
import SpecialRequestsEditor from "@/components/special-requests-editor";

interface Experience {
  id: number;
  title: string;
  description: string;
  category: string;
  image: string | null;
  images?: string[] | null;
  duration: string | null;
  price: number | null;
  rating: number;
  featured: boolean;
  createdAt: string;
  location?: string;
  maxGroupSize?: number;
  difficulty?: string;
  highlights?: string[];
  included?: string[];
  excluded?: string[];
  latitude?: number | null;
  longitude?: number | null;
  googleMapsUrl?: string | null;
}

// Sample experiences data
const sampleExperiences: Experience[] = [
  {
    id: 1,
    title: "Tuk Tuk Temple Tour & Local Markets",
    description:
      "Experience Siem Reap like a local! Ride in a traditional tuk-tuk through ancient temples and vibrant local markets.\n\nThis authentic experience takes you off the beaten path to discover hidden temples and local neighborhoods. Your friendly tuk-tuk driver will share stories about Cambodian culture and history.\n\nVisit bustling local markets where you can sample fresh fruits, traditional snacks, and interact with friendly vendors.",
    category: "Cultural",
    image: "/tuk-tuk-cambodia-temple-tour.jpg",
    duration: "4 hours",
    price: 30,
    rating: 4.8,
    featured: true,
    createdAt: new Date().toISOString(),
    location: "Siem Reap",
    maxGroupSize: 8,
    difficulty: "Easy",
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
    location: "Siem Reap",
    maxGroupSize: 10,
    difficulty: "Easy",
  },
];

export default function ExperienceDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const [experience, setExperience] = useState<Experience | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState("");
  const [guests, setGuests] = useState(1);
  const [showBooking, setShowBooking] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [reviews, setReviews] = useState<any[]>([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [galleryItems, setGalleryItems] = useState<any[]>([]);
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [showLightbox, setShowLightbox] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const { toast } = useToast();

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
    if (params.id) {
      fetchExperienceDetails();
    }
  }, [params.id]);

  const fetchExperienceDetails = async () => {
    try {
      const response = await fetch(`/api/experiences/${params.id}`);
      const data = await response.json();

      if (data.success && data.data) {
        const expData = data.data;
        setExperience(expData);

        // Set gallery images - main image + additional images
        const mainImage = expData.image ? [expData.image] : [];
        const additionalImages = Array.isArray(expData.images)
          ? expData.images
          : [];
        const allImages = [...mainImage, ...additionalImages].filter(Boolean);
        setGalleryImages(allImages as string[]);

        fetchReviews();
        fetchGallery();
      } else {
        const experienceData = sampleExperiences.find(
          (e) => e.id === parseInt(params.id as string),
        );
        if (experienceData) {
          setExperience(experienceData);
          setGalleryImages(experienceData.image ? [experienceData.image] : []);
        }
      }
    } catch {
      const experienceData = sampleExperiences.find(
        (e) => e.id === parseInt(params.id as string),
      );
      if (experienceData) {
        setExperience(experienceData);
        setGalleryImages(experienceData.image ? [experienceData.image] : []);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await fetch(
        `/api/reviews?experienceId=${params.id}&status=approved`,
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

  const fetchGallery = async () => {
    try {
      const response = await fetch(
        `/api/gallery/upload?type=experience&id=${params.id}`,
      );
      const result = await response.json();
      if (result.success && result.data) {
        setGalleryItems(result.data);
      }
    } catch (error) {
      console.error("Error fetching gallery:", error);
    }
  };

  const handleBooking = () => {
    if (!selectedDate) {
      toast({ title: "Please select a date", variant: "destructive" });
      return;
    }
    setShowBooking(true);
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
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          experienceId: experience?.id,
          firstName,
          lastName,
          email,
          phone,
          date: selectedDate,
          guests,
          totalPrice: parseFloat(
            ((experience?.price || 0) * guests).toFixed(2),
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
          title: "Booking Created! 💳",
          description: "Redirecting to payment...",
        });

        setShowBooking(false);
        setTimeout(() => {
          router.push(`/checkout/${bookingId}?type=experience`);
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
          title: experience?.title,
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
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-cambodia-200 border-t-cambodia-600 rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-500">Loading experience...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!experience) {
    return (
      <div className="min-h-screen bg-white">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center max-w-md mx-auto px-4">
            <Info className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Experience Not Found
            </h1>
            <p className="text-gray-500 mb-6">
              This experience doesn&apos;t exist or has been removed.
            </p>
            <Button asChild className="bg-cambodia-600 hover:bg-cambodia-700">
              <Link href="/experiences">Browse All Experiences</Link>
            </Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const highlights = experience.highlights?.length
    ? experience.highlights
    : [
        "Expert local guide",
        "Small group experience",
        "All materials included",
        "Hotel pickup & drop-off",
        "Refreshments provided",
        "Photo opportunities",
      ];
  const included = experience.included?.length
    ? experience.included
    : ["Professional guide", "All equipment", "Refreshments", "Hotel transfer"];
  const excluded = experience.excluded?.length
    ? experience.excluded
    : ["Personal expenses", "Tips", "Travel insurance"];

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "highlights", label: "Highlights" },
    { id: "location", label: "Location & Map" },
    { id: "included", label: "What's Included" },
    { id: "reviews", label: "Reviews" },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Header />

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
              href="/experiences"
              className="text-gray-500 hover:text-cambodia-600 transition-colors"
            >
              Experiences
            </Link>
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <span className="text-gray-900 font-medium truncate max-w-[200px]">
              {experience.title}
            </span>
          </nav>
        </div>
      </div>

      {/* Gallery Section */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="mb-6 flex items-center justify-between">
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-700 hover:text-cambodia-600"
              asChild
            >
              <Link href="/experiences">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Experiences
              </Link>
            </Button>
            <div className="flex gap-2">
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
                    alt={experience.title}
                    fill
                    className="object-cover transition-transform group-hover:scale-105 duration-500"
                    priority
                    sizes="50vw"
                  />
                ) : (
                  <div className="absolute inset-0 bg-cambodia-500 from-cambodia-500 to-teal-500 flex items-center justify-center">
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
                      alt={`${experience.title} - Photo ${idx + 1}`}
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
              {experience.featured && (
                <Badge className="bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-50">
                  <Sparkles className="w-3 h-3 mr-1" />
                  Featured
                </Badge>
              )}
              {experience.difficulty && (
                <Badge
                  variant="outline"
                  className={getDifficultyColor(experience.difficulty)}
                >
                  {experience.difficulty}
                </Badge>
              )}
              <Badge
                variant="outline"
                className="bg-cambodia-50 text-cambodia-700 border-cambodia-200"
              >
                {experience.category}
              </Badge>
            </div>
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 mb-3">
              {experience.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-cambodia-600" />
                {experience.location || "Cambodia"}
              </span>
              <span className="flex items-center gap-1.5">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span className="font-semibold text-gray-900">
                  {averageRating > 0 ? averageRating : experience.rating}
                </span>
                <span>({totalReviews} reviews)</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-gray-500" />
                {experience.duration || "3 hours"}
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-gray-500" />
                Max {experience.maxGroupSize || 10} guests
              </span>
              {(experience.latitude || experience.googleMapsUrl) && (
                <a
                  href={
                    getGoogleMapsUrl(
                      experience.latitude,
                      experience.longitude,
                      experience.location || experience.title,
                      experience.googleMapsUrl,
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
            {/* Compact Map Card */}
            {experience.latitude && experience.longitude && (
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="relative h-[200px]">
                  <LocationMap
                    latitude={experience.latitude}
                    longitude={experience.longitude}
                    name={experience.title}
                    location={experience.location || "Cambodia"}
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
                    {experience.duration || "3 hours"}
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
                    Max {experience.maxGroupSize || 10}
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
                    {experience.difficulty || "Easy"}
                  </p>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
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
                        About This Experience
                      </h2>
                      <div
                        className="text-gray-600 leading-relaxed prose max-w-none"
                        dangerouslySetInnerHTML={renderBlogContent(
                          experience.description,
                        )}
                      />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-amber-500" />
                        Experience Highlights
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
                    <div className="bg-gradient-to-br from-cambodia-50 to-teal-50 rounded-xl p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
                        <MapPin className="w-5 h-5 text-cambodia-600" />
                        About {experience.category} Experiences
                      </h3>
                      <p className="text-gray-600">
                        Discover the authentic side of Cambodia with our{" "}
                        {experience.category.toLowerCase()} experiences. Led by
                        passionate local guides, these activities offer unique
                        insights into Cambodian culture and traditions.
                      </p>
                    </div>
                  </div>
                )}

                {activeTab === "highlights" && (
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 mb-6">
                      Experience Highlights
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
                        Location & Directions
                      </h2>
                      <p className="text-gray-600 mb-4">
                        Find {experience.title} and get detailed directions to
                        this amazing experience in{" "}
                        {experience.location || "Cambodia"}.
                      </p>
                    </div>

                    <GoogleMapsLink
                      latitude={experience.latitude}
                      longitude={experience.longitude}
                      locationName={experience.location || experience.title}
                      googleMapsUrl={experience.googleMapsUrl}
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
                          {experience.location || "Cambodia"} - Check
                          confirmation email for exact meeting point
                        </p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                          <Clock className="w-4 h-4 text-cambodia-600" />
                          Duration
                        </h4>
                        <p className="text-gray-600 text-sm">
                          {experience.duration || "3 hours"} - Please arrive 15
                          minutes early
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
                            Hotel pickup available for most experiences
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>
                            Easy access by tuk-tuk, taxi, or private car
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>
                            Clear meeting point instructions in confirmation
                          </span>
                        </li>
                      </ul>
                    </div>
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
                    itemType="experience"
                    itemId={experience.id}
                    reviews={reviews}
                    averageRating={averageRating}
                    totalReviews={totalReviews}
                    onReviewSubmit={handleReviewSubmit}
                  />
                )}
              </div>
            </div>

            {/* Why Book */}
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Why Book With Us
              </h3>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    icon: ThumbsUp,
                    label: "Best Price",
                    desc: "We match any price",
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
                      ${experience.price || 0}
                    </span>
                    <span className="text-gray-500">/ person</span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-2">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    <span className="font-semibold text-gray-900">
                      {averageRating > 0 ? averageRating : experience.rating}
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
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        min={new Date().toISOString().split("T")[0]}
                        className="pl-10 h-12"
                      />
                    </div>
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
                        {[...Array(experience.maxGroupSize || 10)].map(
                          (_, i) => (
                            <option key={i + 1} value={i + 1}>
                              {i + 1} {i === 0 ? "Guest" : "Guests"}
                            </option>
                          ),
                        )}
                      </select>
                    </div>
                  </div>

                  <Separator />

                  <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">
                        ${experience.price || 0} × {guests}
                      </span>
                      <span className="font-medium">
                        ${((experience.price || 0) * guests).toFixed(2)}
                      </span>
                    </div>
                    <Separator />
                    <div className="flex justify-between items-center">
                      <span className="font-semibold">Total</span>
                      <span className="text-2xl font-bold text-cambodia-600">
                        ${((experience.price || 0) * guests).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <Button
                    onClick={handleBooking}
                    className="w-full h-14 text-base font-semibold bg-cambodia-600 hover:bg-cambodia-700"
                    disabled={submitting}
                  >
                    {submitting ? "Processing..." : "Book Now"}
                  </Button>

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
      </main>

      <Footer />

      {/* Booking Dialog */}
      <Dialog open={showBooking} onOpenChange={setShowBooking}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              Complete Your Booking
            </DialogTitle>
            <DialogDescription>
              {experience.title} • {experience.duration}
            </DialogDescription>
          </DialogHeader>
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
              <Label>Special Requests (Optional)</Label>
              <SpecialRequestsEditor
                value={specialRequests}
                onChange={setSpecialRequests}
                placeholder="Any dietary requirements or special needs?"
                maxLength={500}
              />
            </div>
            <div className="bg-cambodia-50 rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span>Date</span>
                <span className="font-medium">
                  {selectedDate || "Not selected"}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Guests</span>
                <span className="font-medium">{guests}</span>
              </div>
              <Separator />
              <div className="flex justify-between items-center">
                <span className="font-semibold">Total</span>
                <span className="text-xl font-bold text-cambodia-600">
                  ${((experience.price || 0) * guests).toFixed(2)}
                </span>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <DialogClose asChild>
                <Button type="button" variant="outline" className="flex-1">
                  Cancel
                </Button>
              </DialogClose>
              <Button
                type="submit"
                disabled={submitting}
                className="flex-1 bg-cambodia-600 hover:bg-cambodia-700"
              >
                {submitting ? "Processing..." : "Confirm Booking"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Lightbox Dialog for Gallery Images */}
      <Dialog open={showLightbox} onOpenChange={setShowLightbox}>
        <DialogContent className="max-w-5xl w-full p-0 bg-black/95 border-0">
          <DialogHeader className="sr-only">
            <DialogTitle>Experience Gallery</DialogTitle>
            <DialogDescription>View experience photos</DialogDescription>
          </DialogHeader>
          <div className="relative min-h-[70vh] flex items-center justify-center">
            {/* Close Button */}
            <button
              onClick={() => setShowLightbox(false)}
              title="Close gallery"
              aria-label="Close gallery"
              className="absolute top-4 right-4 z-50 text-white/80 hover:text-white p-2 rounded-full bg-black/20 hover:bg-black/40 transition-colors"
            >
              <XCircle className="w-6 h-6" />
            </button>

            {/* Navigation Buttons */}
            {galleryImages.length > 1 && (
              <>
                <button
                  onClick={() =>
                    setSelectedImageIndex(
                      (selectedImageIndex - 1 + galleryImages.length) %
                        galleryImages.length,
                    )
                  }
                  title="Previous image"
                  aria-label="Previous image"
                  className="absolute left-4 z-50 text-white/80 hover:text-white p-3 rounded-full bg-black/20 hover:bg-black/40 transition-colors"
                >
                  <ChevronLeft className="w-8 h-8" />
                </button>
                <button
                  onClick={() =>
                    setSelectedImageIndex(
                      (selectedImageIndex + 1) % galleryImages.length,
                    )
                  }
                  title="Next image"
                  aria-label="Next image"
                  className="absolute right-4 z-50 text-white/80 hover:text-white p-3 rounded-full bg-black/20 hover:bg-black/40 transition-colors"
                >
                  <ChevronRight className="w-8 h-8" />
                </button>
              </>
            )}

            {/* Main Image */}
            {galleryImages[selectedImageIndex] && (
              <div className="relative w-full h-[70vh]">
                <Image
                  src={galleryImages[selectedImageIndex]}
                  alt={`${experience.title} - Photo ${selectedImageIndex + 1}`}
                  fill
                  className="object-contain"
                  priority
                />
              </div>
            )}

            {/* Image Counter */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/60 text-white px-4 py-2 rounded-full text-sm">
              {selectedImageIndex + 1} / {galleryImages.length}
            </div>
          </div>

          {/* Thumbnails Strip */}
          {galleryImages.length > 1 && (
            <div className="flex justify-center gap-2 p-4 bg-black/80 overflow-x-auto">
              {galleryImages.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImageIndex(idx)}
                  title={`View photo ${idx + 1}`}
                  aria-label={`View photo ${idx + 1}`}
                  className={`relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 transition-all ${
                    idx === selectedImageIndex
                      ? "ring-2 ring-white ring-offset-2 ring-offset-black"
                      : "opacity-60 hover:opacity-100"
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
    </div>
  );
}
