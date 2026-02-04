"use client";

import React, { useState } from "react";
import {
  useStripe,
  useElements,
  PaymentElement,
} from "@stripe/react-stripe-js";
import { useRouter } from "next/navigation";

interface StripeCheckoutFormProps {
  bookingId: string;
  bookingType: string;
  amount: number;
}

export default function StripeCheckoutForm({
  bookingId,
  bookingType,
  amount,
}: StripeCheckoutFormProps) {
  const stripe = useStripe();
  // Ensure amount is a finite number (defensive fallbacks if backend sends string)
  const safeAmount = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  const elements = useElements();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements) {
      setErrorMessage("Stripe has not loaded yet. Please wait.");
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      // Confirm payment with Stripe
      const { error: stripeError, paymentIntent } = await stripe.confirmPayment(
        {
          elements,
          redirect: "if_required",
          confirmParams: {
            return_url: `${window.location.origin}/checkout/success`,
          },
        },
      );

      if (stripeError) {
        setErrorMessage(
          stripeError.message || "Payment failed. Please try again.",
        );
        setLoading(false);
        return;
      }

      if (paymentIntent && paymentIntent.status === "succeeded") {
        // Confirm payment on backend and update booking
        const confirmResponse = await fetch("/api/payment/confirm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            paymentIntentId: paymentIntent.id,
            bookingId,
            bookingType,
          }),
        });

        if (!confirmResponse.ok) {
          const errorData = await confirmResponse.json();
          throw new Error(errorData.error || "Failed to confirm payment");
        }

        const confirmData = await confirmResponse.json();
        setSuccessMessage("Payment successful! Redirecting...");

        // Redirect to success page after a short delay
        setTimeout(() => {
          router.push(
            `/checkout/success?bookingId=${bookingId}&type=${bookingType}`,
          );
        }, 2000);
      }
    } catch (err: any) {
      console.error("Payment error:", err);
      setErrorMessage(
        err.message || "An error occurred during payment processing",
      );
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Payment Element */}
      <div className="mb-6">
        <PaymentElement
          options={{
            layout: "tabs",
          }}
        />
      </div>

      {/* Error Message */}
      {errorMessage && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-800 flex items-start">
            <span className="text-red-600 mr-2">⚠️</span>
            {errorMessage}
          </p>
        </div>
      )}

      {/* Success Message */}
      {successMessage && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-sm text-green-800 flex items-start">
            <span className="text-green-600 mr-2">✓</span>
            {successMessage}
          </p>
        </div>
      )}

      {/* Payment Summary */}
      <div className="mb-6 p-4 bg-white border rounded-lg flex items-center justify-between">
        <div>
          <div className="text-sm text-gray-600">Amount to pay</div>
          <div className="text-2xl font-bold text-gray-900">
            ${safeAmount.toFixed(2)}
          </div>
          <div className="text-xs text-gray-500">
            You will be charged in USD
          </div>
        </div>
        <div className="hidden sm:flex flex-col items-end text-xs text-gray-500">
          <span>Subtotal: ${safeAmount.toFixed(2)}</span>
          <span>Service Fee: $0.00</span>
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={!stripe || loading}
        aria-busy={loading}
        className={`w-full py-3 px-4 rounded-lg font-semibold text-white transition-colors ${
          !stripe || loading
            ? "bg-gray-400 cursor-not-allowed"
            : "bg-cambodia-600 hover:bg-cambodia-700 active:bg-cambodia-800"
        }`}
      >
        {loading ? (
          <span className="flex items-center justify-center">
            <svg
              className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            Processing payment...
          </span>
        ) : (
          <span>Pay ${safeAmount.toFixed(2)}</span>
        )}
      </button>

      {/* Terms */}
      <p className="text-xs text-gray-500 text-center">
        By completing this payment, you agree to our{" "}
        <a href="/terms" className="text-blue-600 hover:underline">
          Terms of Service
        </a>{" "}
        and{" "}
        <a href="/privacy" className="text-blue-600 hover:underline">
          Privacy Policy
        </a>
      </p>
    </form>
  );
}
