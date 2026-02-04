"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  QrCode,
  Loader2,
  CheckCircle,
  AlertCircle,
  Shield,
  Building2,
  RefreshCw,
  Smartphone,
  Clock,
  Copy,
  ExternalLink,
  CreditCard,
} from "lucide-react";

interface QRPaymentCheckoutProps {
  bookingId: string;
  bookingType: string;
  amount: number;
  customerName?: string;
  customerEmail?: string;
}

type PaymentOption = "abapay_khqr" | "abapay" | "wechat" | "alipay" | "cards";
type PaymentStatus =
  | "idle"
  | "generating"
  | "displaying"
  | "checking"
  | "success"
  | "failed"
  | "expired";

interface QRData {
  transactionId: string;
  qrString: string;
  qrImage: string;
  abapayDeeplink: string;
  amount: number;
  currency: string;
  expiresAt: number;
}

export default function QRPaymentCheckout({
  bookingId,
  bookingType,
  amount,
  customerName,
  customerEmail,
}: QRPaymentCheckoutProps) {
  const router = useRouter();
  const safeAmount = Number.isFinite(Number(amount)) ? Number(amount) : 0;

  const [selectedOption, setSelectedOption] =
    useState<PaymentOption>("abapay_khqr");
  const [status, setStatus] = useState<PaymentStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [qrData, setQrData] = useState<QRData | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [copied, setCopied] = useState(false);
  const [isPolling, setIsPolling] = useState(false);

  // Use ref to prevent QR image from flickering during status checks
  const qrImageRef = useRef<string | null>(null);

  const paymentOptions = [
    {
      id: "abapay_khqr" as PaymentOption,
      name: "KHQR",
      description: "Scan with any Cambodia bank app",
      icon: <QrCode className="h-5 w-5" />,
      color: "bg-red-500",
      recommended: true,
    },
    {
      id: "abapay" as PaymentOption,
      name: "ABA PAY",
      description: "Pay with ABA mobile app",
      icon: <Smartphone className="h-5 w-5" />,
      color: "bg-blue-500",
    },
    {
      id: "wechat" as PaymentOption,
      name: "WeChat Pay",
      description: "Scan with WeChat",
      icon: <Smartphone className="h-5 w-5" />,
      color: "bg-green-500",
    },
    {
      id: "alipay" as PaymentOption,
      name: "Alipay",
      description: "Scan with Alipay",
      icon: <Smartphone className="h-5 w-5" />,
      color: "bg-blue-400",
    },
  ];

  // Generate QR code
  const generateQR = useCallback(async () => {
    try {
      setStatus("generating");
      setError(null);
      setQrData(null);

      const response = await fetch("/api/payment/aba-payway/generate-qr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId,
          bookingType,
          paymentOption: selectedOption,
        }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Failed to generate QR code");
      }

      // Store QR image in ref to prevent flickering
      qrImageRef.current = data.data.qrImage;

      setQrData(data.data);
      setStatus("displaying");
      setTimeLeft(Math.floor((data.data.expiresAt - Date.now()) / 1000));
    } catch (err: any) {
      console.error("QR generation error:", err);
      setError(err.message || "Failed to generate QR code. Please try again.");
      setStatus("failed");
    }
  }, [bookingId, bookingType, selectedOption]);

  // Check payment status - silently in background
  const checkPaymentStatus = useCallback(
    async (silent = false) => {
      if (!qrData?.transactionId) return;

      try {
        // Only show checking indicator for manual checks
        if (!silent) {
          setIsPolling(true);
        }

        const response = await fetch(
          `/api/payment/aba-payway/check?transactionId=${qrData.transactionId}&bookingId=${bookingId}&type=${bookingType}`,
        );
        const data = await response.json();

        if (data.success && data.data.status === "completed") {
          setStatus("success");
          // Redirect to success page after a short delay
          setTimeout(() => {
            router.push(
              `/checkout/success?bookingId=${bookingId}&type=${bookingType}&tran_id=${qrData.transactionId}&payment_method=aba_payway`,
            );
          }, 2000);
        } else if (data.data?.status === "failed") {
          setStatus("failed");
          setError("Payment was declined. Please try again.");
        }
        // If still pending, keep displaying QR without changing status
      } catch (err) {
        console.error("Status check error:", err);
        // Silent failure - don't disrupt UX
      } finally {
        setIsPolling(false);
      }
    },
    [qrData, bookingId, bookingType, router],
  );

  // Countdown timer - update every second
  useEffect(() => {
    if (status !== "displaying" || !qrData) return;

    const timer = setInterval(() => {
      const remaining = Math.floor((qrData.expiresAt - Date.now()) / 1000);

      if (remaining <= 0) {
        setStatus("expired");
        setTimeLeft(0);
        clearInterval(timer);
      } else {
        setTimeLeft(remaining);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [status, qrData]);

  // Auto-poll for payment status every 15 seconds (not 5)
  // This is silent polling - won't cause UI flicker
  useEffect(() => {
    if (status !== "displaying" || !qrData) return;

    // Poll every 15 seconds - more reasonable interval
    const pollInterval = setInterval(() => {
      checkPaymentStatus(true); // Silent check
    }, 15000);

    return () => clearInterval(pollInterval);
  }, [status, qrData, checkPaymentStatus]);

  // Copy QR string to clipboard
  const copyQRString = () => {
    if (qrData?.qrString) {
      navigator.clipboard.writeText(qrData.qrString);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Open ABA Pay deeplink
  const openABAPayApp = () => {
    if (qrData?.abapayDeeplink) {
      window.location.href = qrData.abapayDeeplink;
    }
  };

  // Open PayWay hosted checkout in popup
  const openPayWayCheckout = async () => {
    try {
      setError(null);

      // Get form data from our API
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

      // Create a hidden form and submit to PayWay in a popup
      const form = document.createElement("form");
      form.method = "POST";
      form.action = data.data.checkoutUrl;
      form.target = "payway_checkout"; // Open in popup

      // Add all form fields
      Object.entries(data.data.formData).forEach(([key, value]) => {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = key;
        input.value = value as string;
        form.appendChild(input);
      });

      // Open popup window
      const popup = window.open(
        "",
        "payway_checkout",
        "width=500,height=700,scrollbars=yes,resizable=yes",
      );

      if (popup) {
        document.body.appendChild(form);
        form.submit();
        document.body.removeChild(form);

        // Start polling while popup is open
        const pollWhileOpen = setInterval(() => {
          if (popup.closed) {
            clearInterval(pollWhileOpen);
            checkPaymentStatus(false);
          }
        }, 2000);
      } else {
        throw new Error("Popup blocked. Please allow popups for this site.");
      }
    } catch (err: any) {
      console.error("PayWay checkout error:", err);
      setError(err.message || "Failed to open payment page");
    }
  };

  // Format time remaining
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Get the stable QR image (doesn't change during polls)
  const stableQrImage = qrImageRef.current || qrData?.qrImage;

  return (
    <div className="space-y-6">
      {/* ABA PayWay Header */}
      <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg text-white">
        <div className="flex items-center gap-3">
          <Building2 className="h-8 w-8" />
          <div>
            <h3 className="font-bold text-lg">ABA PayWay</h3>
            <p className="text-sm text-blue-100">Scan QR to Pay</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm bg-white/10 px-3 py-1 rounded-full">
          <Shield className="h-4 w-4" />
          <span>Secure Payment</span>
        </div>
      </div>

      {/* Payment Options - Only show when not displaying QR */}
      {status === "idle" && (
        <div className="space-y-3">
          <label className="text-sm font-medium text-gray-700">
            Select Payment Method
          </label>
          <div className="grid grid-cols-2 gap-3">
            {paymentOptions.map((option) => (
              <button
                key={option.id}
                onClick={() => setSelectedOption(option.id)}
                className={`relative flex items-center gap-3 p-3 rounded-lg border-2 transition-all ${
                  selectedOption === option.id
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-200 hover:border-gray-300 bg-white"
                }`}
              >
                {option.recommended && (
                  <span className="absolute -top-2 -right-2 bg-green-500 text-white text-[10px] px-2 py-0.5 rounded-full">
                    Recommended
                  </span>
                )}
                <div className={`p-2 rounded-lg text-white ${option.color}`}>
                  {option.icon}
                </div>
                <div className="text-left">
                  <div className="font-medium text-gray-900 text-sm">
                    {option.name}
                  </div>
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
      )}

      {/* QR Code Display */}
      {status === "displaying" && qrData && (
        <div className="space-y-4">
          {/* Timer Warning */}
          <div
            className={`flex items-center justify-center gap-2 py-2 px-4 rounded-lg ${
              timeLeft < 60
                ? "bg-red-100 text-red-700"
                : "bg-blue-100 text-blue-700"
            }`}
          >
            <Clock className="h-4 w-4" />
            <span className="text-sm font-medium">
              QR Code expires in:{" "}
              <span className="font-bold">{formatTime(timeLeft)}</span>
            </span>
            {isPolling && <Loader2 className="h-3 w-3 animate-spin ml-2" />}
          </div>

          {/* QR Code Image - Using stable ref to prevent flickering */}
          <div className="flex flex-col items-center p-6 bg-white border-2 border-gray-200 rounded-xl">
            <div className="mb-4 text-center">
              <p className="text-sm text-gray-600">
                Scan this QR code with your banking app
              </p>
              <p className="text-xs text-amber-600 mt-1">
                For testing: Use ABA Mobile sandbox app
              </p>
            </div>

            {qrImageRef.current || qrData.qrImage ? (
              <div className="relative p-4 bg-white rounded-lg shadow-inner">
                <img
                  src={qrImageRef.current || qrData.qrImage}
                  alt="Payment QR Code"
                  className="w-64 h-64 object-contain"
                />
              </div>
            ) : qrData.qrString ? (
              // Fallback: Generate QR from string using external service
              <div className="relative p-4 bg-white rounded-lg shadow-inner">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=${encodeURIComponent(qrData.qrString)}`}
                  alt="Payment QR Code"
                  className="w-64 h-64 object-contain"
                />
              </div>
            ) : (
              <div className="w-64 h-64 flex items-center justify-center bg-gray-100 rounded-lg">
                <span className="text-gray-500">QR Code unavailable</span>
              </div>
            )}

            {/* Amount Display */}
            <div className="mt-4 text-center">
              <div className="text-3xl font-bold text-gray-900">
                ${safeAmount.toFixed(2)}
              </div>
              <div className="text-sm text-gray-500">Amount to pay</div>
            </div>
          </div>

          {/* Alternative: Open PayWay Hosted Checkout */}
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-sm text-amber-800 mb-3">
              <strong>QR not scanning?</strong> Open ABA PayWay's secure payment
              page:
            </p>
            <button
              onClick={openPayWayCheckout}
              className="w-full py-3 flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors font-medium"
            >
              <ExternalLink className="h-4 w-4" />
              Open PayWay Payment Page
            </button>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3">
            {/* Copy QR String */}
            <button
              onClick={copyQRString}
              className="flex items-center justify-center gap-2 py-3 px-4 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              {copied ? (
                <>
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm font-medium text-green-600">
                    Copied!
                  </span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-gray-600" />
                  <span className="text-sm font-medium text-gray-700">
                    Copy QR Data
                  </span>
                </>
              )}
            </button>

            {/* Open ABA App */}
            {qrData.abapayDeeplink && (
              <button
                onClick={openABAPayApp}
                className="flex items-center justify-center gap-2 py-3 px-4 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-colors"
              >
                <ExternalLink className="h-4 w-4" />
                <span className="text-sm font-medium">Open ABA App</span>
              </button>
            )}
          </div>

          {/* Manual Check Button */}
          <button
            onClick={() => checkPaymentStatus(false)}
            disabled={isPolling}
            className="w-full py-3 flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors disabled:opacity-50"
          >
            {isPolling ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Checking payment status...</span>
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4" />
                <span>I have completed the payment</span>
              </>
            )}
          </button>

          {/* Transaction ID */}
          <div className="text-center text-xs text-gray-500">
            Transaction ID: {qrData.transactionId}
          </div>
        </div>
      )}

      {/* Loading State */}
      {status === "generating" && (
        <div className="flex flex-col items-center justify-center py-12">
          <Loader2 className="h-12 w-12 text-blue-600 animate-spin mb-4" />
          <p className="text-gray-600">Generating QR code...</p>
        </div>
      )}

      {/* Success State */}
      {status === "success" && (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-4">
            <CheckCircle className="h-12 w-12 text-green-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            Payment Successful!
          </h3>
          <p className="text-gray-600 mb-4">Thank you for your payment.</p>
          <p className="text-sm text-gray-500">
            Redirecting to confirmation page...
          </p>
        </div>
      )}

      {/* Expired State */}
      {status === "expired" && (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <div className="w-16 h-16 rounded-full bg-orange-100 flex items-center justify-center mb-4">
            <Clock className="h-8 w-8 text-orange-600" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-2">
            QR Code Expired
          </h3>
          <p className="text-gray-600 mb-4">
            The QR code has expired. Please generate a new one.
          </p>
          <button
            onClick={generateQR}
            className="py-3 px-6 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            Generate New QR Code
          </button>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm text-red-800">{error}</p>
            <button
              onClick={() => {
                setError(null);
                setStatus("idle");
              }}
              className="mt-2 text-sm text-red-600 underline hover:no-underline"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {/* Amount Summary - Show when idle or failed */}
      {(status === "idle" || status === "failed") && (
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
      )}

      {/* Generate QR Button - Show when idle */}
      {status === "idle" && (
        <button
          onClick={generateQR}
          className="w-full py-4 px-6 rounded-lg font-semibold text-white transition-all flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 shadow-lg hover:shadow-xl"
        >
          <QrCode className="h-5 w-5" />
          Generate QR Code to Pay ${safeAmount.toFixed(2)}
        </button>
      )}

      {/* Security Notice */}
      <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
        <Shield className="h-4 w-4" />
        <span>Your payment is secured by ABA Bank</span>
      </div>

      {/* Supported Banks/Apps */}
      <div className="pt-4 border-t">
        <p className="text-xs text-gray-500 text-center mb-3">
          Supported payment methods
        </p>
        <div className="flex items-center justify-center gap-4">
          <div className="h-8 px-3 bg-white rounded border flex items-center justify-center">
            <span className="text-xs font-bold text-blue-600">ABA</span>
          </div>
          <div className="h-8 px-3 bg-white rounded border flex items-center justify-center">
            <span className="text-xs font-bold text-red-600">KHQR</span>
          </div>
          <div className="h-8 px-3 bg-white rounded border flex items-center justify-center">
            <span className="text-xs font-bold text-green-600">WeChat</span>
          </div>
          <div className="h-8 px-3 bg-white rounded border flex items-center justify-center">
            <span className="text-xs font-bold text-blue-500">Alipay</span>
          </div>
        </div>
      </div>

      {/* Test Info (Sandbox) */}
      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <h4 className="font-medium text-yellow-800 mb-2 flex items-center gap-2">
          <AlertCircle className="h-4 w-4" />
          Sandbox Test Mode
        </h4>
        <p className="text-sm text-yellow-700">
          This is a test environment. No real money will be charged. Use the ABA
          Mobile Banking sandbox app to scan and test payments.
        </p>
      </div>
    </div>
  );
}
