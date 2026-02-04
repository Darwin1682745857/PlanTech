"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  FaClock,
  FaUsers,
  FaStar,
  FaMapMarkerAlt,
  FaArrowLeft,
  FaCalendar,
  FaEnvelope,
  FaPhone,
  FaUser,
} from "react-icons/fa";
import { PageSpinner, LoadingSpinner, Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

interface Destination {
  id: number;
  name: string;
  location: string;
  description: string;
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
  destinations?: Destination | null;
}

function BookNowContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();

  const [tours, setTours] = useState<Tour[]>([]);
  const [selectedTour, setSelectedTour] = useState<Tour | null>(null);
  const [loading, setLoading] = useState(true);

  // Booking form fields
  const [tourId, setTourId] = useState<string>("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [guests, setGuests] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  // Auto-fill form with user profile data
  useEffect(() => {
    const userEmail = localStorage.getItem("userEmail");
    const userFirstName = localStorage.getItem("userFirstName");
    const userLastName = localStorage.getItem("userLastName");
    const userPhone = localStorage.getItem("userPhone");
    
    if (userEmail && !email) {
      setEmail(userEmail);
    }
    if (userFirstName && !firstName) {
      setFirstName(userFirstName);
    }
    if (userLastName && !lastName) {
      setLastName(userLastName);
    }
    if (userPhone && !phone) {
      setPhone(userPhone);
    }
  }, []);

  useEffect(() => {
    fetchTours();
  }, []);

  useEffect(() => {
    // Get tour ID from URL params if available
    const tourIdFromParams = searchParams.get("tourId");
    const dateFromParams = searchParams.get("date");
    const guestsFromParams = searchParams.get("guests");

    if (tourIdFromParams) {
      setTourId(tourIdFromParams);
    }
    if (dateFromParams) {
      setSelectedDate(dateFromParams);
    }
    if (guestsFromParams) {
      setGuests(parseInt(guestsFromParams));
    }
  }, [searchParams]);

  useEffect(() => {
    if (tours.length > 0 && tourId) {
      const tour = tours.find((t) => t.id === parseInt(tourId));
      if (tour) {
        setSelectedTour(tour);
      }
    }
  }, [tours, tourId]);

  const fetchTours = async () => {
    try {
      const response = await fetch("/api/tours");
      const data = await response.json();

      if (data.success && Array.isArray(data.data)) {
        setTours(data.data);
      } else if (Array.isArray(data)) {
        setTours(data);
      } else {
        setTours([]);
      }
      setLoading(false);
    } catch (error) {
      console.error("Error fetching tours:", error);
      setTours([]);
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!tourId) {
      toast({ title: "Please select a tour", variant: "destructive" });
      return;
    }

    if (!firstName || !lastName || !email || !phone || !selectedDate) {
      toast({
        title: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);

    try {
      const bookingData = {
        tourId: parseInt(tourId),
        firstName,
        lastName,
        email,
        phone,
        date: selectedDate,
        guests,
        totalPrice: selectedTour
          ? (parseFloat(selectedTour.price) * guests).toFixed(2)
          : "0",
      };

      console.log("Submitting bookings:", bookingData);

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingData),
      });

      const data = await res.json();
      console.log("Booking response:", data);

      if (data.success) {
        // Save user data to localStorage
        localStorage.setItem("userEmail", email);
        localStorage.setItem("userFirstName", firstName);
        localStorage.setItem("userLastName", lastName);
        localStorage.setItem("userPhone", phone);
        
        // Redirect to checkout page for payment
        const bookingId = data.data.id;
        toast({
          title: "Booking Created! 💳",
          description: "Redirecting to payment...",
        });

        // Redirect to checkout for payment
        setTimeout(() => {
          router.push(`/checkout/${bookingId}?type=tour`);
        }, 1000);
      } else {
        toast({
          title: "Booking Failed",
          description: data.error || "Something went wrong. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Booking error:", error);
      toast({
        title: "Booking Failed",
        description:
          "Network error. Please check your connection and try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <PageSpinner />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="relative bg-gradient-to-br from-cambodia-500 via-heritage-500 to-cambodia-600 text-white py-16 overflow-hidden">
        {/* Decorative Elements */}
        <div className="absolute top-10 right-10 w-32 h-32 bg-white/10 rounded-full" />
        <div className="absolute bottom-10 left-20 w-24 h-24 bg-white/10 rounded-full" />
        <div className="absolute top-1/2 right-1/4 w-16 h-16 bg-white/5 rounded-full" />
        
        <div className="container mx-auto px-4 relative z-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-4 font-medium transition-colors text-sm"
          >
            <FaArrowLeft className="text-sm" />
            <span>Back to Home</span>
          </Link>
          <p className="text-yellow-300 font-semibold text-sm mb-2">Complete Your Booking</p>
          <h1 className="text-4xl md:text-5xl font-bold mb-3">
            Book Your <span className="text-yellow-300">Adventure</span>
          </h1>
          <p className="text-lg text-white/90 max-w-xl">
            Complete the form below to book your unforgettable Cambodia experience
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Booking Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm p-8 border-0">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Booking Details
              </h2>

              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Tour Selection */}
                <div>
                  <label
                    htmlFor="tour"
                    className="block text-sm font-semibold text-gray-700 mb-3"
                  >
                    Select Tour *
                  </label>
                  <select
                    id="tour"
                    value={tourId}
                    onChange={(e) => setTourId(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-cambodia-500 focus:ring-2 focus:ring-cambodia-100 transition-all text-gray-900 font-medium"
                    required
                  >
                    <option value="">Choose a tour...</option>
                    {tours.map((tour) => (
                      <option key={tour.id} value={tour.id}>
                        {tour.title} - ${tour.price} {tour.destinations ? `(${tour.destinations.name})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Personal Information */}
                <div className="border-t pt-8">
                  <h3 className="text-xl font-bold text-gray-900 mb-6">
                    Personal Information
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* First Name */}
                    <div>
                      <label
                        htmlFor="firstName"
                        className="block text-sm font-semibold text-gray-700 mb-3"
                      >
                        First Name *
                      </label>
                      <div className="relative">
                        <FaUser className="absolute left-4 top-1/2 -translate-y-1/2 text-cambodia-500" />
                        <Input
                          id="firstName"
                          type="text"
                          placeholder="John"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          className="pl-12 h-11 border-2 border-gray-200 focus:border-cambodia-500 focus:ring-cambodia-100 text-gray-900 font-medium"
                          required
                        />
                      </div>
                    </div>

                    {/* Last Name */}
                    <div>
                      <label
                        htmlFor="lastName"
                        className="block text-sm font-semibold text-gray-700 mb-3"
                      >
                        Last Name *
                      </label>
                      <div className="relative">
                        <FaUser className="absolute left-4 top-1/2 -translate-y-1/2 text-cambodia-500" />
                        <Input
                          id="lastName"
                          type="text"
                          placeholder="Doe"
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          className="pl-12 h-11 border-2 border-gray-200 focus:border-cambodia-500 focus:ring-cambodia-100 text-gray-900 font-medium"
                          required
                        />
                      </div>
                    </div>

                    {/* Email */}
                    <div>
                      <label
                        htmlFor="email"
                        className="block text-sm font-semibold text-gray-700 mb-3"
                      >
                        Email Address *
                      </label>
                      <div className="relative">
                        <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-temple-500" />
                        <Input
                          id="email"
                          type="email"
                          placeholder="john.doe@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="pl-12 h-11 border-2 border-gray-200 focus:border-temple-500 focus:ring-temple-100 text-gray-900 font-medium"
                          required
                        />
                      </div>
                    </div>

                    {/* Phone */}
                    <div>
                      <label
                        htmlFor="phone"
                        className="block text-sm font-semibold text-gray-700 mb-3"
                      >
                        Phone Number *
                      </label>
                      <div className="relative">
                        <FaPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-heritage-500" />
                        <Input
                          id="phone"
                          type="tel"
                          placeholder="+1 (555) 123-4567"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="pl-12 h-11 border-2 border-gray-200 focus:border-heritage-500 focus:ring-heritage-100 text-gray-900 font-medium"
                          required
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Trip Details */}
                <div className="border-t pt-8">
                  <h3 className="text-xl font-bold text-gray-900 mb-6">
                    Trip Details
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Date */}
                    <div>
                      <label
                        htmlFor="date"
                        className="block text-sm font-semibold text-gray-700 mb-3"
                      >
                        Preferred Date *
                      </label>
                      <div className="relative">
                        <FaCalendar className="absolute left-4 top-1/2 -translate-y-1/2 text-cambodia-500" />
                        <Input
                          id="date"
                          type="date"
                          value={selectedDate}
                          onChange={(e) => setSelectedDate(e.target.value)}
                          min={new Date().toISOString().split("T")[0]}
                          className="pl-12 h-11 border-2 border-gray-200 focus:border-cambodia-500 focus:ring-cambodia-100 text-gray-900 font-medium"
                          required
                        />
                      </div>
                    </div>

                    {/* Guests */}
                    <div>
                      <label
                        htmlFor="guests"
                        className="block text-sm font-semibold text-gray-700 mb-3"
                      >
                        Number of Guests *
                      </label>
                      <div className="relative">
                        <FaUsers className="absolute left-4 top-1/2 -translate-y-1/2 text-cambodia-500" />
                        <select
                          id="guests"
                          value={guests}
                          onChange={(e) => setGuests(parseInt(e.target.value))}
                          className="w-full pl-12 pr-4 py-2.5 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-cambodia-500 focus:ring-2 focus:ring-cambodia-100 text-gray-900 font-medium transition-all"
                          required
                        >
                          {[...Array(selectedTour?.maxGroupSize || 10)].map(
                            (_, i) => (
                              <option key={i + 1} value={i + 1}>
                                {i + 1} {i === 0 ? "Guest" : "Guests"}
                              </option>
                            )
                          )}
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <div className="border-t pt-8">
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-4 text-lg bg-cambodia-500 hover:bg-cambodia-600 text-white font-semibold shadow-lg transition-all"
                  >
                    {submitting && <Spinner size="sm" className="mr-2" />}
                    {submitting ? "Processing Booking..." : "Confirm Booking"}
                  </Button>
                </div>
              </form>
            </div>
          </div>

          {/* Booking Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm p-6 sticky top-4 border-0">
              <h3 className="text-xl font-bold text-gray-900 mb-6">
                Booking Summary
              </h3>

              {selectedTour ? (
                <div>
                  {/* Tour Image */}
                  {selectedTour.image && (
                    <div className="relative h-40 mb-5 rounded-xl overflow-hidden">
                      <Image
                        src={selectedTour.image}
                        alt={selectedTour.title}
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}

                  {/* Tour Title */}
                  <h4 className="font-bold text-gray-900 mb-2">
                    {selectedTour.title}
                  </h4>

                  {/* Destination */}
                  <div className="flex items-center text-sm text-cambodia-600 mb-5 font-medium">
                    <FaMapMarkerAlt className="mr-2 text-xs" />
                    <span>{selectedTour.destination.name}</span>
                  </div>

                  {/* Tour Info */}
                  <div className="space-y-2 mb-5 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <FaClock className="text-temple-500 text-xs" />
                      <span>{selectedTour.duration}</span>
                    </div>
                    {selectedTour.maxGroupSize && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <FaUsers className="text-heritage-500 text-xs" />
                        <span>Max {selectedTour.maxGroupSize} guests</span>
                      </div>
                    )}
                    {selectedTour.difficulty && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <FaStar className="text-amber-400 text-xs" />
                        <span>{selectedTour.difficulty}</span>
                      </div>
                    )}
                  </div>

                  {/* Price Breakdown */}
                  <div className="border-t border-gray-100 pt-5 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Price per person</span>
                      <span className="font-medium">
                        ${selectedTour.price}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Guests</span>
                      <span>× {guests}</span>
                    </div>
                    {selectedDate && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Date</span>
                        <span>
                          {new Date(selectedDate).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                    <div className="border-t border-gray-100 pt-4 mt-4">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-gray-900">
                          Total
                        </span>
                        <span className="text-2xl font-bold text-cambodia-600">
                          $
                          {(parseFloat(selectedTour.price) * guests).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-10 text-gray-400">
                  <FaMapMarkerAlt className="text-4xl mx-auto mb-3" />
                  <p className="text-sm">Select a tour to see summary</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BookNowPage() {
  return (
    <Suspense fallback={<PageSpinner />}>
      <BookNowContent />
    </Suspense>
  );
}
