"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";

export default function CheckoutSuccessPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const bookingId = searchParams.get("bookingId");
  const bookingType = searchParams.get("type");
  const transactionId = searchParams.get("tran_id");
  const paymentMethod = searchParams.get("payment_method");

  const [loading, setLoading] = useState(true);
  const [bookingDetails, setBookingDetails] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [paymentVerified, setPaymentVerified] = useState(false);

  useEffect(() => {
    if (!bookingId || !bookingType) {
      setError("Invalid booking information");
      setLoading(false);
      return;
    }

    // Verify ABA PayWay payment if transaction ID is present
    async function verifyPayment() {
      if (transactionId && paymentMethod === "aba_payway") {
        try {
          const verifyResponse = await fetch(
            `/api/payment/aba-payway/check?transactionId=${transactionId}&bookingId=${bookingId}&type=${bookingType}`,
          );
          const verifyData = await verifyResponse.json();

          if (verifyData.success && verifyData.data.status === "completed") {
            setPaymentVerified(true);
          } else if (verifyData.data.status === "pending") {
            // Payment still pending, but we show success page anyway
            // as user was redirected from PayWay
            console.log("Payment still pending verification");
          }
        } catch (err) {
          console.warn("Failed to verify ABA PayWay payment:", err);
        }
      }
    }

    // Fetch confirmed booking details
    async function fetchBookingDetails() {
      try {
        // Verify payment first if needed
        await verifyPayment();

        const response = await fetch(
          `/api/bookings/${bookingId}?type=${bookingType}`,
        );
        if (!response.ok) {
          throw new Error("Failed to fetch booking details");
        }
        const data = await response.json();
        setBookingDetails(data.formatted || data.data || data);
      } catch (err: any) {
        console.error("Error fetching bookings:", err);
        setError(err.message || "Failed to load booking details");
      } finally {
        setLoading(false);
      }
    }

    fetchBookingDetails();
  }, [bookingId, bookingType, transactionId, paymentMethod]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-gray-600">Loading booking details...</p>
        </div>
      </div>
    );
  }

  if (error || !bookingDetails) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6">
          <div className="text-center">
            <div className="text-red-500 text-5xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Error</h2>
            <p className="text-gray-600 mb-4">
              {error || "Unable to load booking details"}
            </p>
            <button
              onClick={() => router.push("/my-bookings")}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
            >
              View My Bookings
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-blue-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-600 rounded-full mb-4 shadow-md">
            <svg
              className="w-12 h-12 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={3}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h1 className="text-4xl font-extrabold text-gray-900 mb-2">
            Payment confirmed
          </h1>
          <p className="text-base text-gray-600 max-w-2xl mx-auto">
            Thank you — your booking is confirmed. A receipt has been sent to{" "}
            <span className="font-medium">{bookingDetails.customerEmail}</span>.
          </p>
        </div>

        {/* Booking Details Card - refined two-column layout */}
        <div className="bg-white rounded-lg shadow-xl p-6 mb-6">
          <div className="grid md:grid-cols-3 gap-6 items-start">
            <div className="md:col-span-2">
              <div className="mb-4">
                <h2 className="text-xl font-semibold text-gray-900">
                  Booking Confirmation
                </h2>
                <p className="text-sm text-gray-500">
                  Booking ID: <span className="font-mono">{bookingId}</span>
                </p>
              </div>

              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      Booking Type
                    </p>
                    <p className="text-lg font-semibold text-gray-900 capitalize">
                      {bookingType}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-gray-500">Status</p>
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-green-100 text-green-800">
                      ✓ Confirmed
                    </span>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">
                    {bookingType === "tour"
                      ? "Tour Details"
                      : bookingType === "experience"
                        ? "Experience Details"
                        : "Destination Details"}
                  </p>
                  <p className="text-lg font-bold text-gray-900">
                    {bookingDetails.details.title}
                  </p>
                  <p className="text-sm text-gray-600">
                    {bookingDetails.details.destination}
                  </p>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Customer</p>
                    <p className="font-semibold text-gray-900">
                      {bookingDetails.customerName}
                    </p>
                    <p className="text-sm text-gray-600">
                      {bookingDetails.customerEmail}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">When</p>
                    <p className="font-semibold text-gray-900">
                      {new Date(bookingDetails.bookingDate).toLocaleDateString(
                        "en-US",
                        {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        },
                      )}
                    </p>
                    <p className="text-sm text-gray-600">
                      Guests: {bookingDetails.numberOfGuests}
                    </p>
                  </div>
                </div>

                {bookingDetails.specialRequests && (
                  <div className="border-t pt-4">
                    <p className="text-sm font-medium text-gray-500">
                      Special Requests
                    </p>
                    <div
                      className="text-gray-900 prose prose-sm max-w-none [&_p]:mb-1"
                      dangerouslySetInnerHTML={{
                        __html: bookingDetails.specialRequests,
                      }}
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="md:col-span-1">
              <div className="bg-gray-50 p-4 rounded-lg text-center">
                <div className="text-sm text-gray-500">Total Paid</div>
                <div className="text-3xl font-bold text-cambodia-600 mt-2">
                  ${Number(bookingDetails.totalPrice || 0).toFixed(2)}
                </div>
                <div className="mt-4 flex flex-col gap-2">
                  <Link
                    href={`/dashboard`}
                    className="inline-block px-4 py-2 bg-cambodia-600 text-white rounded-md text-sm"
                  >
                    View Booking
                  </Link>
                  <button
                    onClick={() => window.print()}
                    className="inline-block px-4 py-2 border rounded-md text-sm"
                  >
                    Print / Save
                  </button>
                  <a
                    className="text-xs text-gray-500 mt-2"
                    href={`mailto:support@cambodia-tourism.com?subject=Booking%20Help%20(${bookingId})`}
                  >
                    Contact support
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Next Steps */}
        <div className="bg-white rounded-lg border p-6 mb-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            What's next
          </h3>
          <ul className="space-y-3 text-gray-700">
            <li className="flex items-start gap-3">
              <span className="text-green-600 font-bold">✓</span>
              <span>We've emailed your booking confirmation and receipt.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-green-600 font-bold">✓</span>
              <span>Save or print this page for quick reference.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-green-600 font-bold">✓</span>
              <span>We'll contact you with any pre-booking updates.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-green-600 font-bold">✓</span>
              <span>
                Need help?{" "}
                <a
                  className="text-cambodia-600 font-medium"
                  href={`mailto:support@cambodia-tourism.com?subject=Booking%20Help%20(${bookingId})`}
                >
                  Contact support
                </a>
              </span>
            </li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center px-6 py-3 bg-cambodia-600 text-white font-semibold rounded-lg hover:bg-cambodia-700 transition-colors"
          >
            View Booking
          </Link>
          <button
            onClick={() => {
              window.print();
            }}
            className="inline-flex items-center justify-center px-6 py-3 bg-white text-gray-700 font-semibold rounded-lg border-2 border-gray-300 hover:bg-gray-50 transition-colors"
          >
            Print / Save
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center px-6 py-3 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
