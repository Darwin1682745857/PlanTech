"use client";

import React, { useState, useEffect } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Calendar,
  Users,
  MapPin,
  CreditCard,
  Shield,
  Lock,
  Building2,
  Smartphone,
} from "lucide-react";
import StripeCheckoutForm from "@/components/StripeCheckoutForm";
import QRPaymentCheckout from "@/components/QRPaymentCheckout";

// Initialize Stripe (publishable key must be set in NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY)
const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "";
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

interface BookingDetails {
  id: string;
  customerName: string;
  customerEmail: string;
  totalPrice: number;
  bookingDate: string;
  status: string;
  numberOfGuests: number;
  specialRequests?: string;
  details: {
    title: string;
    destinations: string;
    type: string;
  };
}

export default function CheckoutPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const bookingId = params.id as string;
  const bookingType = searchParams.get("type") || "experience";

  const [bookingDetails, setBookingDetails] = useState<BookingDetails | null>(
    null,
  );
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!bookingId) return;

    async function fetchBookingAndCreateIntent() {
      try {
        setLoading(true);

        // Fetch booking details based on type
        let booking;
        if (bookingType === "tour") {
          const response = await fetch(`/api/bookings/${bookingId}?type=tour`);
          if (!response.ok) {
            // Try to extract server-provided error (JSON or plain text)
            let errMsg = "Failed to fetch booking";
            try {
              const errData = await response.json();
              errMsg = errData?.error || errMsg;
            } catch {
              try {
                const txt = await response.text();
                if (txt) errMsg = txt;
              } catch {}
            }
            throw new Error(errMsg);
          }

          let data: any;
          try {
            data = await response.json();
          } catch (parseErr) {
            const text = await response.text().catch(() => null);
            throw new Error(text || "Invalid booking response from server");
          }

          booking = {
            id: data.data.id.toString(),
            customerName: `${data.data.firstName} ${data.data.lastName}`,
            customerEmail: data.data.email,
            totalPrice: parseFloat(data.data.totalPrice),
            bookingDate: data.data.date,
            status: data.data.status,
            numberOfGuests: data.data.guests,
            specialRequests: data.data.specialRequests,
            details: {
              title: data.data.tours?.title || "Tour",
              destinations: data.data.tours?.destinations?.name || "Unknown",
              type: "tour",
            },
          };
        } else {
          const response = await fetch(
            `/api/bookings/${bookingId}?type=experience`,
          );
          if (!response.ok) {
            let errMsg = "Failed to fetch booking";
            try {
              const errData = await response.json();
              errMsg = errData?.error || errMsg;
            } catch {
              try {
                const txt = await response.text();
                if (txt) errMsg = txt;
              } catch {}
            }
            throw new Error(errMsg);
          }

          let data: any;
          try {
            data = await response.json();
          } catch (parseErr) {
            const text = await response.text().catch(() => null);
            throw new Error(text || "Invalid booking response from server");
          }

          booking = {
            id: data.data.id.toString(),
            customerName: `${data.data.firstName} ${data.data.lastName}`,
            customerEmail: data.data.email,
            // Ensure totalPrice is a proper Number even if backend returns a string
            totalPrice: parseFloat(String(data.data.totalPrice)) || 0,
            bookingDate: data.data.date,
            status: data.data.status,
            numberOfGuests: data.data.guests,
            specialRequests: data.data.specialRequests,
            details: {
              title: data.data.experiences?.title || "Experience",
              destinations: "Cambodia",
              type: "experience",
            },
          };
        }

        setBookingDetails(booking);

        // Check if booking is already confirmed
        if (booking.status !== "pending") {
          setError("This booking has already been processed");
          setLoading(false);
          return;
        }

        // Try to create Stripe payment intent (optional - ABA PayWay doesn't need this)
        try {
          const intentResponse = await fetch("/api/payment/create-intent", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ bookingId, bookingType }),
          });

          if (intentResponse.ok) {
            const body = await intentResponse.json();
            setClientSecret(body?.clientSecret ?? null);
          } else {
            // Stripe setup failed, but we can still use ABA PayWay
            console.warn(
              "Stripe payment intent creation failed, ABA PayWay still available",
            );
          }
        } catch (stripeErr) {
          // Stripe setup failed, but we can still use ABA PayWay
          console.warn("Stripe initialization error:", stripeErr);
        }

        setLoading(false);
      } catch (err: any) {
        console.error("Checkout error:", err);
        setError(err.message || "Failed to initialize checkout");
        setLoading(false);
      }
    }

    fetchBookingAndCreateIntent();
  }, [bookingId, bookingType]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-cambodia-500 border-t-transparent"></div>
            <p className="mt-4 text-gray-600">Loading checkout...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-red-200">
          <CardHeader>
            <CardTitle className="text-red-600">Checkout Error</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 mb-4">{error}</p>
            <button
              onClick={() => router.back()}
              className="w-full py-2 px-4 bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors"
            >
              Go Back
            </button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!bookingDetails) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Secure Checkout
          </h1>
          <p className="text-gray-600 flex items-center gap-2">
            <Lock className="h-4 w-4" />
            Your payment information is encrypted and secure
          </p>
        </div>

        <div className="grid md:grid-cols-5 gap-8 items-start">
          {/* Booking Summary - Left Side */}
          <aside className="md:col-span-2 md:order-2">
            <div className="sticky top-28 space-y-6">
              <Card className="rounded-2xl shadow-lg">
                <CardContent className="p-6 space-y-4">
                  <div>
                    <h3 className="font-semibold text-lg mb-1">
                      {bookingDetails.details.title}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {bookingDetails.details.destinations}
                    </p>
                    <Badge variant="secondary" className="mt-2">
                      {bookingDetails.details.type}
                    </Badge>
                  </div>

                  <Separator />

                  <div className="space-y-3 text-sm text-gray-700">
                    <div className="flex items-center gap-3">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-gray-600">Date</p>
                        <p className="font-medium">
                          {new Date(
                            bookingDetails.bookingDate,
                          ).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Users className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-gray-600">Guests</p>
                        <p className="font-medium">
                          {bookingDetails.numberOfGuests}
                        </p>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="text-gray-600">
                    <div className="flex justify-between text-sm">
                      <span>Subtotal</span>
                      <span className="font-medium">
                        ${Number(bookingDetails.totalPrice).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Service fee</span>
                      <span className="font-medium">$0.00</span>
                    </div>
                  </div>

                  <div className="mt-4 border-t pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Total</span>
                      <span className="text-2xl font-bold text-cambodia-600">
                        ${Number(bookingDetails.totalPrice).toFixed(2)}
                      </span>
                    </div>
                    {bookingDetails.specialRequests && (
                      <p className="text-xs text-gray-500 mt-3">
                        Special request: {bookingDetails.specialRequests}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>

              <div className="mt-2 flex items-center justify-center gap-4 text-xs text-gray-500">
                <div className="flex items-center gap-1">
                  <Shield className="h-4 w-4" />
                  <span>SSL Secured</span>
                </div>
                <div className="flex items-center gap-1">
                  <Lock className="h-4 w-4" />
                  <span>256-bit Encryption</span>
                </div>
              </div>
            </div>
          </aside>

          {/* Payment Form - Main */}
          <div className="md:col-span-3 md:order-1">
            <Card className="rounded-2xl shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-cambodia-500" />
                  Payment Information
                </CardTitle>
                <CardDescription className="text-sm text-gray-600">
                  Choose your preferred payment method to complete your booking.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                {/* Payment Method Tabs */}
                <Tabs defaultValue="aba-payway" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 mb-6">
                    <TabsTrigger
                      value="aba-payway"
                      className="flex items-center gap-2"
                    >
                      <Building2 className="h-4 w-4" />
                      ABA PayWay
                    </TabsTrigger>
                    <TabsTrigger
                      value="stripe"
                      className="flex items-center gap-2"
                    >
                      <CreditCard className="h-4 w-4" />
                      Credit Card
                    </TabsTrigger>
                  </TabsList>

                  {/* ABA PayWay Tab */}
                  <TabsContent value="aba-payway" className="space-y-4">
                    <QRPaymentCheckout
                      bookingId={bookingId}
                      bookingType={bookingType}
                      amount={Number(bookingDetails.totalPrice)}
                      customerName={bookingDetails.customerName}
                      customerEmail={bookingDetails.customerEmail}
                    />
                  </TabsContent>

                  {/* Stripe Tab */}
                  <TabsContent value="stripe" className="space-y-4">
                    {/* Accepted Cards */}
                    <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                      <span className="text-sm text-gray-600 font-medium">
                        Accepted Cards:
                      </span>
                      <div className="flex gap-2">
                        <div className="h-8 w-12 bg-white rounded border flex items-center justify-center">
                          <span className="text-xs font-bold text-blue-600">
                            VISA
                          </span>
                        </div>
                        <div className="h-8 w-12 bg-white rounded border flex items-center justify-center">
                          <span className="text-xs font-bold text-orange-600">
                            MC
                          </span>
                        </div>
                        <div className="h-8 w-12 bg-white rounded border flex items-center justify-center">
                          <span className="text-xs font-bold text-blue-500">
                            AMEX
                          </span>
                        </div>
                        <div className="h-8 w-12 bg-white rounded border flex items-center justify-center">
                          <span className="text-xs font-bold text-purple-600">
                            +
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Stripe Payment Form */}
                    {!publishableKey ? (
                      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <p className="text-sm text-yellow-800">
                          Stripe publishable key is not configured. To test
                          payments locally, set{" "}
                          <code className="bg-gray-100 px-1 py-px rounded">
                            NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
                          </code>{" "}
                          and{" "}
                          <code className="bg-gray-100 px-1 py-px rounded">
                            STRIPE_SECRET_KEY
                          </code>{" "}
                          in{" "}
                          <code className="bg-gray-100 px-1 py-px rounded">
                            .env.local
                          </code>{" "}
                          and restart the dev server.
                        </p>
                      </div>
                    ) : clientSecret ? (
                      <Elements
                        stripe={stripePromise as any}
                        options={{
                          clientSecret,
                          appearance: {
                            theme: "stripe",
                            variables: {
                              colorPrimary: "#0066cc",
                              borderRadius: "8px",
                            },
                          },
                        }}
                      >
                        <StripeCheckoutForm
                          bookingId={bookingId}
                          bookingType={bookingType}
                          amount={Number(bookingDetails.totalPrice)}
                        />
                      </Elements>
                    ) : (
                      <div className="p-4 bg-gray-50 rounded-lg text-center text-gray-500">
                        Loading Stripe payment form...
                      </div>
                    )}
                  </TabsContent>
                </Tabs>

                {/* Trust Indicators */}
                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-start gap-3">
                    <Shield className="h-5 w-5 text-blue-600 mt-0.5" />
                    <div className="text-sm">
                      <p className="font-medium text-blue-900 mb-1">
                        Secure Payment Guarantee
                      </p>
                      <p className="text-blue-700">
                        Your payment is processed securely through trusted
                        payment gateways. We never store your card details on
                        our servers.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
