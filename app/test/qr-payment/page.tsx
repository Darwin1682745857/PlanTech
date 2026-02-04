"use client";

import React, { useState } from "react";
import QRPaymentCheckout from "@/components/QRPaymentCheckout";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

export default function TestQRPaymentPage() {
  const [testBookingId] = useState("1");
  const [testBookingType] = useState("experience");
  const [testAmount] = useState(50.0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Page Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            QR Payment Test
          </h1>
          <p className="text-gray-600">
            Test the ABA PayWay QR code payment integration
          </p>
        </div>

        {/* Test Info */}
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-blue-800">Test Configuration</CardTitle>
            <CardDescription className="text-blue-600">
              Testing with mock booking data
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Booking ID:</span>
              <span className="font-mono font-medium">{testBookingId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Booking Type:</span>
              <span className="font-mono font-medium">{testBookingType}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Test Amount:</span>
              <span className="font-mono font-medium">
                ${testAmount.toFixed(2)} USD
              </span>
            </div>
          </CardContent>
        </Card>

        {/* QR Payment Component */}
        <Card>
          <CardContent className="p-6">
            <QRPaymentCheckout
              bookingId={testBookingId}
              bookingType={testBookingType}
              amount={testAmount}
              customerName="Test Customer"
              customerEmail="test@example.com"
            />
          </CardContent>
        </Card>

        {/* Debug Instructions */}
        <Card className="border-yellow-200 bg-yellow-50">
          <CardHeader>
            <CardTitle className="text-yellow-800">
              Testing Instructions
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-yellow-700 space-y-2">
            <p>1. Click "Generate QR Code to Pay" button</p>
            <p>
              2. A QR code should appear that you can scan with ABA Mobile
              Banking app
            </p>
            <p>
              3. The system will automatically poll for payment status every 5
              seconds
            </p>
            <p>4. For sandbox testing, use the ABA PayWay sandbox mobile app</p>
            <p className="mt-4 font-medium">
              Note: Make sure you have a booking with ID 1 in your database, or
              change the test ID above.
            </p>
          </CardContent>
        </Card>

        {/* API Endpoints */}
        <Card>
          <CardHeader>
            <CardTitle>API Endpoints</CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-2">
            <div>
              <span className="font-medium">Generate QR:</span>
              <code className="ml-2 bg-gray-100 px-2 py-1 rounded text-xs">
                POST /api/payment/aba-payway/generate-qr
              </code>
            </div>
            <div>
              <span className="font-medium">Check Status:</span>
              <code className="ml-2 bg-gray-100 px-2 py-1 rounded text-xs">
                GET /api/payment/aba-payway/check
              </code>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
