"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  CreditCard,
  Smartphone,
  QrCode,
  Loader2,
  CheckCircle,
  AlertCircle,
  Shield,
  Building2,
} from "lucide-react";

interface ABAPayWayCheckoutProps {
  bookingId: string;
  bookingType: string;
  amount: number;
  customerName?: string;
  customerEmail?: string;
}

type PaymentOption = "cards" | "abapay" | "khqr" | "wechat" | "alipay";

export default function ABAPayWayCheckout({
  bookingId,
  bookingType,
  amount,
  customerName,
  customerEmail,
}: ABAPayWayCheckoutProps) {
  const router = useRouter();
  const safeAmount = Number.isFinite(Number(amount)) ? Number(amount) : 0;

  const [selectedOption, setSelectedOption] = useState<PaymentOption>("abapay");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checkoutData, setCheckoutData] = useState<{
    transactionId: string;
    checkoutUrl: string;
    formData: Record<string, string>;
  } | null>(null);

  const paymentOptions = [
    {
      id: "abapay" as PaymentOption,
      name: "ABA PAY",
      description: "Pay with ABA mobile app",
      icon: <Smartphone className="h-5 w-5" />,
      color: "bg-blue-500",
    },
    {
      id: "khqr" as PaymentOption,
      name: "KHQR",
      description: "Scan QR with any bank app",
      icon: <QrCode className="h-5 w-5" />,
      color: "bg-red-500",
    },
    {
      id: "cards" as PaymentOption,
      name: "Credit/Debit Card",
      description: "Visa, Mastercard, UnionPay",
      icon: <CreditCard className="h-5 w-5" />,
      color: "bg-purple-500",
    },
    {
      id: "wechat" as PaymentOption,
      name: "WeChat Pay",
      description: "Pay with WeChat",
      icon: <Smartphone className="h-5 w-5" />,
      color: "bg-green-500",
    },
    {
      id: "alipay" as PaymentOption,
      name: "Alipay",
      description: "Pay with Alipay",
      icon: <Smartphone className="h-5 w-5" />,
      color: "bg-blue-400",
    },
  ];

  const handleInitiatePayment = async () => {
    try {
      setLoading(true);
      setError(null);

      // Call our API to create the payment request
      const response = await fetch("/api/payment/aba-payway/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId,
          bookingType,
        }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Failed to initiate payment");
      }

      setCheckoutData(data.data);

      // Auto-submit to ABA PayWay checkout
      submitToPayWay(data.data.checkoutUrl, data.data.formData);
    } catch (err: any) {
      console.error("Payment initiation error:", err);
      setError(err.message || "Failed to initiate payment. Please try again.");
      setLoading(false);
    }
  };

  const submitToPayWay = (
    checkoutUrl: string,
    formData: Record<string, string>,
  ) => {
    // Log the form data for debugging (remove in production)
    console.log("🔐 Submitting to ABA PayWay:", {
      url: checkoutUrl,
      formDataKeys: Object.keys(formData),
      amount: formData.amount,
      transactionId: formData.tran_id,
      merchantId: formData.merchant_id,
    });

    // Create a hidden form and submit to ABA PayWay
    const form = document.createElement("form");
    form.method = "POST";
    form.action = checkoutUrl;
    form.target = "_self"; // Open in same window

    // Add all form fields
    Object.entries(formData).forEach(([key, value]) => {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = key;
      input.value = value;
      form.appendChild(input);
    });

    // Append to body and submit
    document.body.appendChild(form);

    // Small delay to ensure form is in DOM
    setTimeout(() => {
      console.log("📤 Form submitted to PayWay");
      form.submit();
    }, 100);
  };

  const handleCheckStatus = async () => {
    if (!checkoutData?.transactionId) return;

    try {
      setLoading(true);
      const response = await fetch(
        `/api/payment/aba-payway/check?transactionId=${checkoutData.transactionId}&bookingId=${bookingId}&type=${bookingType}`,
      );
      const data = await response.json();

      if (data.success && data.data.status === "completed") {
        router.push(
          `/checkout/success?bookingId=${bookingId}&type=${bookingType}&tran_id=${checkoutData.transactionId}&payment_method=aba_payway`,
        );
      } else if (data.data.status === "failed") {
        setError("Payment was declined. Please try again.");
        setCheckoutData(null);
      } else {
        setError(
          "Payment is still pending. Please complete the payment in the ABA window.",
        );
      }
    } catch (err: any) {
      setError("Failed to check payment status");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* ABA PayWay Header */}
      <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg text-white">
        <div className="flex items-center gap-3">
          <Building2 className="h-8 w-8" />
          <div>
            <h3 className="font-bold text-lg">ABA PayWay</h3>
            <p className="text-sm text-blue-100">Secure Payment Gateway</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm bg-white/10 px-3 py-1 rounded-full">
          <Shield className="h-4 w-4" />
          <span>Sandbox Mode</span>
        </div>
      </div>

      {/* Payment Options */}
      <div className="space-y-3">
        <label className="text-sm font-medium text-gray-700">
          Select Payment Method
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {paymentOptions.map((option) => (
            <button
              key={option.id}
              onClick={() => setSelectedOption(option.id)}
              className={`flex items-center gap-3 p-3 rounded-lg border-2 transition-all ${
                selectedOption === option.id
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200 hover:border-gray-300 bg-white"
              }`}
            >
              <div className={`p-2 rounded-lg text-white ${option.color}`}>
                {option.icon}
              </div>
              <div className="text-left">
                <div className="font-medium text-gray-900">{option.name}</div>
                <div className="text-xs text-gray-500">
                  {option.description}
                </div>
              </div>
              {selectedOption === option.id && (
                <CheckCircle className="h-5 w-5 text-blue-500 ml-auto" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Amount Summary */}
      <div className="p-4 bg-gray-50 rounded-lg border">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-gray-600">Amount to pay</div>
            <div className="text-2xl font-bold text-gray-900">
              ${safeAmount.toFixed(2)}{" "}
              <span className="text-sm font-normal text-gray-500">USD</span>
            </div>
          </div>
          <div className="text-right text-xs text-gray-500">
            <div>Booking #{bookingId}</div>
            <div className="capitalize">{bookingType}</div>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm text-red-800">{error}</p>
            {checkoutData && (
              <button
                onClick={handleCheckStatus}
                className="mt-2 text-sm text-red-600 underline hover:no-underline"
              >
                Check payment status
              </button>
            )}
          </div>
        </div>
      )}

      {/* Pay Button */}
      <button
        onClick={handleInitiatePayment}
        disabled={loading}
        className={`w-full py-4 px-6 rounded-lg font-semibold text-white transition-all flex items-center justify-center gap-2 ${
          loading
            ? "bg-gray-400 cursor-not-allowed"
            : "bg-blue-600 hover:bg-blue-700 active:bg-blue-800 shadow-lg hover:shadow-xl"
        }`}
      >
        {loading ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            Processing...
          </>
        ) : (
          <>
            <Shield className="h-5 w-5" />
            Pay ${safeAmount.toFixed(2)} with ABA PayWay
          </>
        )}
      </button>

      {/* Security Notice */}
      <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
        <Shield className="h-4 w-4" />
        <span>Your payment is secured by ABA Bank</span>
      </div>

      {/* Supported Cards */}
      <div className="flex items-center justify-center gap-4 pt-2">
        <div className="h-6 px-2 bg-white rounded border flex items-center justify-center">
          <span className="text-[10px] font-bold text-blue-600">VISA</span>
        </div>
        <div className="h-6 px-2 bg-white rounded border flex items-center justify-center">
          <span className="text-[10px] font-bold text-orange-600">
            Mastercard
          </span>
        </div>
        <div className="h-6 px-2 bg-white rounded border flex items-center justify-center">
          <span className="text-[10px] font-bold text-red-600">UnionPay</span>
        </div>
        <div className="h-6 px-2 bg-white rounded border flex items-center justify-center">
          <span className="text-[10px] font-bold text-blue-500">ABA</span>
        </div>
      </div>

      {/* Test Card Info (Sandbox) */}
      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <h4 className="font-medium text-yellow-800 mb-2 flex items-center gap-2">
          <AlertCircle className="h-4 w-4" />
          Sandbox Test Mode
        </h4>
        <p className="text-sm text-yellow-700 mb-2">
          Use these test card details for sandbox testing:
        </p>
        <ul className="text-xs text-yellow-600 space-y-1">
          <li>
            <strong>Card Number:</strong> 4111 1111 1111 1111
          </li>
          <li>
            <strong>Expiry:</strong> Any future date (e.g., 12/25)
          </li>
          <li>
            <strong>CVV:</strong> Any 3 digits (e.g., 123)
          </li>
          <li>
            <strong>Name:</strong> Any name
          </li>
        </ul>
      </div>
    </div>
  );
}
