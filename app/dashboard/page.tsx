"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Calendar,
  MapPin,
  Users,
  DollarSign,
  CheckCircle2,
  XCircle,
  Clock,
  Star,
  Loader2,
  Package,
  Mail,
  Phone,
  MessageSquare,
  MapPinned,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import SpecialRequestsEditor from "@/components/special-requests-editor";

interface Booking {
  id: number;
  tourId?: number;
  experienceId?: number;
  destinationId?: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  date: string;
  guests: number;
  totalPrice: string;
  status: string;
  createdAt: string;
  bookingType: "tour" | "experience" | "destination";
  itemTitle: string;
  itemImage: string | null;
  location: string;
  tour?: {
    id: number;
    title: string;
    description: string;
    duration: string;
    price: string;
    image: string | null;
    destinations: {
      id: number;
      name: string;
      location: string;
    };
  };
  experience?: {
    id: number;
    title: string;
    description: string;
    duration: string | null;
    price: number | null;
    image: string | null;
    category: string;
  };
}

export default function UserDashboard() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [userEmail, setUserEmail] = useState("");
  const [userName, setUserName] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isModifyModalOpen, setIsModifyModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [modifyLoading, setModifyLoading] = useState(false);
  const [formData, setFormData] = useState({
    date: "",
    guests: 1,
    specialRequests: "",
  });

  useEffect(() => {
    const savedEmail = localStorage.getItem("userEmail");
    const savedName = localStorage.getItem("userName");

    if (savedEmail && savedName) {
      setUserEmail(savedEmail);
      setUserName(savedName);
      setIsAuthenticated(true);
      fetchBookings(savedEmail);
    } else {
      // Not logged in - redirect to login page
      router.push("/user/login?redirect=/dashboard");
      return;
    }

    // Listen for auth changes
    const handleAuthChange = () => {
      const email = localStorage.getItem("userEmail");
      const name = localStorage.getItem("userName");

      if (!email || !name) {
        // User logged out
        setIsAuthenticated(false);
        router.push("/user/login");
      }
    };

    const handleStorageChange = (e: StorageEvent) => {
      // Only react to userEmail or userName changes
      if (e.key === "userEmail" || e.key === "userName" || e.key === null) {
        handleAuthChange();
      }
    };

    window.addEventListener("authChange", handleAuthChange);
    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("authChange", handleAuthChange);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [router]);

  const handleLogout = async () => {
    try {
      // Call logout API to clear cookies
      await fetch("/api/auth/logout", { method: "POST" });

      // Clear localStorage
      localStorage.removeItem("userEmail");
      localStorage.removeItem("userName");

      // Update state
      setUserEmail("");
      setIsAuthenticated(false);
      setBookings([]);

      // Dispatch events to update navbar
      window.dispatchEvent(new Event("authChange"));
      window.dispatchEvent(new Event("storage"));

      toast({ title: "Logged out successfully" });

      // Redirect to home
      router.push("/");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const fetchBookings = async (email: string) => {
    setLoading(true);
    try {
      // Use query parameter to filter by email on server side
      const response = await fetch(
        `/api/bookings?email=${encodeURIComponent(email)}`,
      );
      const data = await response.json();

      if (data.success && Array.isArray(data.data)) {
        setBookings(data.data);
      } else {
        setBookings([]);
      }
    } catch (error) {
      console.error("Error fetching bookings:", error);
      toast({ title: "Failed to load bookings", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleModifyBooking = (booking: Booking) => {
    setSelectedBooking(booking);
    setFormData({
      date: booking.date.split("T")[0],
      guests: booking.guests,
      specialRequests: "",
    });
    setIsModifyModalOpen(true);
  };

  const submitModifyBooking = async () => {
    if (!selectedBooking) return;

    setModifyLoading(true);
    try {
      const response = await fetch(`/api/bookings/${selectedBooking.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingType: selectedBooking.bookingType,
          date: formData.date,
          guests: formData.guests,
          specialRequests: formData.specialRequests,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to modify booking");
      }

      toast({
        title: "Success!",
        description: "Your booking has been updated successfully.",
      });

      setIsModifyModalOpen(false);
      setSelectedBooking(null);
      fetchBookings(userEmail);
    } catch (error) {
      console.error("Error modifying bookings:", error);
      toast({
        title: "Error",
        description:
          error instanceof Error
            ? error.message
            : "Failed to modify booking. Please try again.",
        variant: "destructive",
      });
    } finally {
      setModifyLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "confirmed":
        return "success";
      case "pending":
        return "warning";
      case "cancelled":
        return "destructive";
      default:
        return "secondary";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case "confirmed":
        return <CheckCircle2 className="h-3.5 w-3.5" />;
      case "pending":
        return <Clock className="h-3.5 w-3.5" />;
      case "cancelled":
        return <XCircle className="h-3.5 w-3.5" />;
      default:
        return null;
    }
  };

  // Show loading while checking authentication or redirect is in progress
  if (!isAuthenticated) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
          <p className="mt-4 text-lg font-medium text-muted-foreground">
            Redirecting to login...
          </p>
        </div>
      </div>
    );
  }

  // Dashboard Screen
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Header */}
      {/* <div className="relative bg-gradient-to-br from-cambodia-500 via-heritage-500 to-cambodia-600 text-white py-12 overflow-hidden"> */}
      {/* Decorative Elements */}
      {/* <div className="absolute top-10 right-10 w-32 h-32 bg-white/10 rounded-full" />
        <div className="absolute bottom-10 left-20 w-24 h-24 bg-white/10 rounded-full" /> */}

      {/* <div className="container mx-auto px-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <div>
              <p className="text-yellow-300 font-semibold text-sm mb-1">Your Dashboard</p>
              <h1 className="text-3xl font-bold">
                Welcome Back, {userName.split(" ")[0]}!
              </h1>
              <p className="text-white/80 text-sm mt-1">
                Manage your travel bookings and explore more adventures
              </p>
            </div>
          </div>
        </div> */}
      {/* </div> */}

      <div className="mx-auto flex justify-center px-4 py-8">
        <div className="w-full max-w-5xl">
          {/* Stats Cards */}
          <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="border-0 shadow-sm rounded-2xl">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Total Bookings
                </CardTitle>
                <div className="h-8 w-8 rounded-xl bg-cambodia-100 flex items-center justify-center">
                  <Package className="h-4 w-4 text-cambodia-500" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900">
                  {bookings.length}
                </div>
                <p className="text-xs text-gray-500">All your reservations</p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm rounded-2xl">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Confirmed
                </CardTitle>
                <div className="h-8 w-8 rounded-xl bg-green-100 flex items-center justify-center">
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900">
                  {bookings.filter((b) => b.status === "confirmed").length}
                </div>
                <p className="text-xs text-gray-500">Ready to enjoy</p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm rounded-2xl">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Pending
                </CardTitle>
                <div className="h-8 w-8 rounded-xl bg-amber-100 flex items-center justify-center">
                  <Clock className="h-4 w-4 text-amber-500" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900">
                  {bookings.filter((b) => b.status === "pending").length}
                </div>
                <p className="text-xs text-gray-500">Awaiting confirmation</p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm rounded-2xl">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  Total Spent
                </CardTitle>
                <div className="h-8 w-8 rounded-xl bg-purple-100 flex items-center justify-center">
                  <DollarSign className="h-4 w-4 text-purple-500" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900">
                  $
                  {bookings
                    .reduce((sum, b) => sum + parseFloat(b.totalPrice), 0)
                    .toFixed(0)}
                </div>
                <p className="text-xs text-gray-500">Lifetime investment</p>
              </CardContent>
            </Card>
          </div>

          {/* Bookings List */}
          <Card className="border-0 shadow-sm rounded-2xl">
            <CardHeader className="border-b border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-gray-900">My Bookings</CardTitle>
                  <CardDescription className="text-gray-500">
                    View and manage all your reservations
                  </CardDescription>
                </div>
                <Button
                  asChild
                  className="bg-cambodia-500 hover:bg-cambodia-600 rounded-xl"
                >
                  <Link href="/tours">
                    <Calendar className="mr-2 h-4 w-4" />
                    Book Another Tour
                  </Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <Loader2 className="h-12 w-12 animate-spin text-cambodia-500" />
                  <p className="mt-4 text-lg font-medium text-gray-600">
                    Loading your bookings...
                  </p>
                </div>
              ) : bookings.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-cambodia-100">
                    <Calendar className="h-12 w-12 text-cambodia-500" />
                  </div>
                  <h3 className="mb-2 text-2xl font-bold text-gray-900">
                    No bookings yet
                  </h3>
                  <p className="mb-6 max-w-md text-gray-600">
                    Start your amazing Cambodian adventure today! Browse our
                    tours and experiences.
                  </p>
                  <Button
                    size="lg"
                    asChild
                    className="bg-cambodia-500 hover:bg-cambodia-600"
                  >
                    <Link href="/tours">
                      <Calendar className="mr-2 h-5 w-5" />
                      Explore Tours
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-6">
                  {bookings.map((booking) => (
                    <div key={`${booking.bookingType}-${booking.id}`}>
                      <div className="flex flex-col gap-6 lg:flex-row">
                        {/* Item Image */}
                        <div className="relative h-48 w-full flex-shrink-0 overflow-hidden rounded-lg lg:h-40 lg:w-56">
                          {booking.itemImage ? (
                            <Image
                              src={booking.itemImage}
                              alt={booking.itemTitle}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-cambodia-100 to-cambodia-200">
                              <MapPinned className="h-16 w-16 text-cambodia-500 opacity-40" />
                            </div>
                          )}
                          <Badge
                            variant={getStatusColor(booking.status) as any}
                            className="absolute right-2 top-2 gap-1"
                          >
                            {getStatusIcon(booking.status)}
                            <span className="capitalize">{booking.status}</span>
                          </Badge>
                          {/* Booking Type Badge */}
                          <Badge
                            className={`absolute left-2 top-2 ${
                              booking.bookingType === "experience"
                                ? "bg-purple-500"
                                : booking.bookingType === "destination"
                                  ? "bg-emerald-500"
                                  : "bg-cambodia-500"
                            }`}
                          >
                            {booking.bookingType === "experience"
                              ? "Experience"
                              : booking.bookingType === "destination"
                                ? "Destination"
                                : "Tour"}
                          </Badge>
                        </div>

                        {/* Booking Details */}
                        <div className="flex flex-1 flex-col justify-between">
                          <div>
                            <h3 className="mb-2 text-xl font-bold text-gray-900">
                              {booking.itemTitle}
                            </h3>
                            <div className="mb-3 flex flex-wrap items-center gap-4 text-sm text-gray-600">
                              <div className="flex items-center gap-1.5">
                                <MapPin className="h-4 w-4 text-cambodia-500" />
                                <span>{booking.location}</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <Calendar className="h-4 w-4 text-temple-500" />
                                <span>
                                  {new Date(booking.date).toLocaleDateString(
                                    "en-US",
                                    {
                                      month: "short",
                                      day: "numeric",
                                      year: "numeric",
                                    },
                                  )}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <Users className="h-4 w-4 text-heritage-500" />
                                <span>{booking.guests} guests</span>
                              </div>
                            </div>
                            <div className="mb-3 flex items-center gap-1">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-4 w-4 ${
                                    i < 4
                                      ? "fill-cambodia-500 text-cambodia-500"
                                      : "fill-gray-200 text-gray-200"
                                  }`}
                                />
                              ))}
                              <span className="ml-1 text-sm text-gray-600">
                                {booking.bookingType === "tour"
                                  ? "Tour"
                                  : booking.bookingType === "experience"
                                    ? "Experience"
                                    : "Destination"}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm text-gray-600">
                                Total Price
                              </p>
                              <p className="text-2xl font-bold text-cambodia-600">
                                $
                                {parseFloat(
                                  booking.totalPrice.toString(),
                                ).toFixed(2)}
                              </p>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                asChild
                                className="border-cambodia-300 text-cambodia-600 hover:bg-cambodia-50"
                              >
                                <Link
                                  href={`/${
                                    booking.bookingType === "experience"
                                      ? "experiences"
                                      : booking.bookingType === "destination"
                                        ? "destinations"
                                        : "tours"
                                  }/${
                                    booking.bookingType === "experience"
                                      ? booking.experienceId
                                      : booking.bookingType === "destination"
                                        ? booking.destinationId
                                        : booking.tourId
                                  }`}
                                >
                                  View Details
                                </Link>
                              </Button>
                              {/* <Button
                                size="sm"
                                className="bg-cambodia-500 hover:bg-cambodia-600"
                                onClick={() => handleModifyBooking(booking)}
                                disabled={
                                  booking.status === "cancelled" ||
                                  booking.status === "completed"
                                }
                              >
                                Modify
                              </Button> */}
                            </div>
                          </div>
                        </div>
                      </div>
                      {booking.id !== bookings[bookings.length - 1].id && (
                        <Separator className="mt-6" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Help Section */}
          {/* <Card className="mt-6">
            <CardHeader className="">
              <CardTitle className="text-gray-900">Need Assistance?</CardTitle>
              <CardDescription className="text-gray-600">
                Our support team is here to help you 24/7
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <Card className="border-gray-100 hover:border-cambodia-300 transition-colors">
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2 text-gray-900">
                      <Mail className="h-4 w-4 text-cambodia-500" />
                      Email Support
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600">
                      support@cambodiatrails.com
                    </p>
                  </CardContent>
                </Card>
                <Card className="border-gray-100 hover:border-temple-300 transition-colors">
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2 text-gray-900">
                      <Phone className="h-4 w-4 text-temple-500" />
                      Phone Support
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600">+855 (12) 345-678</p>
                  </CardContent>
                </Card>
                <Card className="border-gray-100 hover:border-heritage-300 transition-colors">
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2 text-gray-900">
                      <MessageSquare className="h-4 w-4 text-heritage-500" />
                      Live Chat
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600">Available 24/7</p>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card> */}
        </div>
      </div>

      {/* Modify Booking Modal */}
      <Dialog open={isModifyModalOpen} onOpenChange={setIsModifyModalOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">Modify Booking</DialogTitle>
            <DialogDescription>
              Update your booking details for {selectedBooking?.itemTitle}
            </DialogDescription>
          </DialogHeader>

          {/* Booking Details Card */}
          {selectedBooking && (
            <div className="rounded-xl border border-gray-200 overflow-hidden bg-white shadow-sm my-4">
              {/* Header with Image */}
              <div className="relative h-32 bg-gradient-to-r from-cambodia-500 to-cambodia-600">
                {selectedBooking.itemImage && (
                  <Image
                    src={selectedBooking.itemImage}
                    alt={selectedBooking.itemTitle}
                    fill
                    className="object-cover opacity-30"
                  />
                )}
                <div className="absolute inset-0 flex flex-col justify-center px-6">
                  <h3 className="text-xl font-bold text-white mb-1">
                    {selectedBooking.itemTitle}
                  </h3>
                  <div className="flex items-center gap-2 text-white/90 text-sm">
                    <MapPin className="w-4 h-4" />
                    <span>{selectedBooking.location}</span>
                    <span className="ml-auto">
                      <Badge
                        variant="secondary"
                        className={`${getStatusColor(
                          selectedBooking.status,
                        )} text-xs`}
                      >
                        {selectedBooking.status.toUpperCase()}
                      </Badge>
                    </span>
                  </div>
                </div>
              </div>

              {/* Current Booking Info */}
              <div className="p-4 bg-gray-50 border-b border-gray-200">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                  Current Booking Details
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                      <Calendar className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Date</p>
                      <p className="text-sm font-semibold text-gray-900">
                        {new Date(selectedBooking.date).toLocaleDateString(
                          "en-US",
                          {
                            weekday: "short",
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          },
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0">
                      <Users className="w-4 h-4 text-green-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Guests</p>
                      <p className="text-sm font-semibold text-gray-900">
                        {selectedBooking.guests}{" "}
                        {selectedBooking.guests === 1 ? "Guest" : "Guests"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0">
                      <DollarSign className="w-4 h-4 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Total Price</p>
                      <p className="text-sm font-semibold text-gray-900">
                        $
                        {parseFloat(
                          selectedBooking.totalPrice.toString(),
                        ).toFixed(2)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
                      <Package className="w-4 h-4 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Booking ID</p>
                      <p className="text-sm font-semibold text-gray-900">
                        #{selectedBooking.id}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Contact Info */}
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <Mail className="w-3.5 h-3.5" />
                      <span className="truncate">{selectedBooking.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <Phone className="w-3.5 h-3.5" />
                      <span>{selectedBooking.phone}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Modification Form */}
          <div className="space-y-4">
            <div className="rounded-lg bg-amber-50 border border-amber-200 p-3">
              <p className="text-xs font-medium text-amber-800 flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                Update the fields below to modify your booking
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="modify-date" className="text-sm font-semibold">
                New Date
              </Label>
              <Input
                id="modify-date"
                type="date"
                value={formData.date}
                min={new Date().toISOString().split("T")[0]}
                onChange={(e) =>
                  setFormData({ ...formData, date: e.target.value })
                }
                className="h-11"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="modify-guests" className="text-sm font-semibold">
                Number of Guests
              </Label>
              <Input
                id="modify-guests"
                type="number"
                min="1"
                max="20"
                value={formData.guests}
                onChange={(e) =>
                  setFormData({ ...formData, guests: parseInt(e.target.value) })
                }
                className="h-11"
                required
              />
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="modify-requests"
                className="text-sm font-semibold"
              >
                Special Requests (Optional)
              </Label>
              <SpecialRequestsEditor
                value={formData.specialRequests}
                onChange={(value) =>
                  setFormData({ ...formData, specialRequests: value })
                }
                placeholder="Any changes or special requests..."
                maxLength={500}
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setIsModifyModalOpen(false)}
              disabled={modifyLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={submitModifyBooking}
              disabled={modifyLoading || !formData.date || formData.guests < 1}
              className="bg-cambodia-500 hover:bg-cambodia-600"
            >
              {modifyLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                "Update Booking"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
