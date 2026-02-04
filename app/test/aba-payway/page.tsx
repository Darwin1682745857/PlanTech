"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ABAPayWayTestPage() {
  const [testData, setTestData] = useState({
    bookingId: "24", // Use existing booking ID
    bookingType: "experience",
  });

  const [response, setResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleTestPayment = async () => {
    try {
      setLoading(true);
      setResponse(null);

      console.log("🧪 Testing ABA PayWay with booking:", testData);

      // Test the PayWay payment creation with existing booking
      const paymentResponse = await fetch("/api/payment/aba-payway/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: testData.bookingId,
          bookingType: testData.bookingType,
        }),
      });

      const paymentData = await paymentResponse.json();

      if (!paymentData.success) {
        throw new Error(paymentData.error || "Failed to create payment");
      }

      console.log("✅ Payment data received:", paymentData.data);
      setResponse(paymentData.data);

      // Show the form data that would be submitted
      console.log("📋 Form Data to be submitted:");
      Object.entries(paymentData.data.formData).forEach(([key, value]) => {
        console.log(`  ${key}: ${value}`);
      });
    } catch (error: any) {
      console.error("❌ Test failed:", error);
      setResponse({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitToPayWay = () => {
    if (!response?.formData) return;

    const form = document.createElement("form");
    form.method = "POST";
    form.action = response.checkoutUrl;
    form.target = "_blank";

    Object.entries(response.formData).forEach(([key, value]: [string, any]) => {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = key;
      input.value = value;
      form.appendChild(input);
    });

    document.body.appendChild(form);
    form.submit();
    document.body.removeChild(form);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>ABA PayWay Integration Test</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Test Data Form */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="bookingId">Booking ID</Label>
                <Input
                  id="bookingId"
                  type="number"
                  value={testData.bookingId}
                  onChange={(e) =>
                    setTestData({ ...testData, bookingId: e.target.value })
                  }
                  placeholder="Enter booking ID (e.g., 24)"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Use an existing pending booking ID
                </p>
              </div>
              <div>
                <Label htmlFor="bookingType">Booking Type</Label>
                <select
                  id="bookingType"
                  value={testData.bookingType}
                  onChange={(e) =>
                    setTestData({ ...testData, bookingType: e.target.value })
                  }
                  className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white"
                >
                  <option value="tour">Tour</option>
                  <option value="experience">Experience</option>
                  <option value="destination">Destination</option>
                </select>
              </div>
            </div>

            <div className="flex gap-4">
              <Button
                onClick={handleTestPayment}
                disabled={loading}
                className="flex-1"
              >
                {loading ? "Creating Test Payment..." : "Create Test Payment"}
              </Button>

              {response?.formData && (
                <Button
                  onClick={handleSubmitToPayWay}
                  variant="outline"
                  className="flex-1"
                >
                  Submit to PayWay
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Response Display */}
        {response && (
          <Card>
            <CardHeader>
              <CardTitle>
                {response.error ? "❌ Error" : "✅ Payment Data"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {response.error ? (
                <div className="p-4 bg-red-50 border border-red-200 rounded">
                  <p className="text-red-800">{response.error}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Transaction Details */}
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded">
                    <h3 className="font-semibold mb-2">Transaction Info</h3>
                    <div className="text-sm space-y-1">
                      <p>
                        <strong>Transaction ID:</strong>{" "}
                        {response.transactionId}
                      </p>
                      <p>
                        <strong>Amount:</strong> ${response.amount}{" "}
                        {response.currency}
                      </p>
                      <p>
                        <strong>Description:</strong> {response.description}
                      </p>
                      <p>
                        <strong>Checkout URL:</strong> {response.checkoutUrl}
                      </p>
                      <p>
                        <strong>Sandbox:</strong>{" "}
                        {response.isSandbox ? "Yes" : "No"}
                      </p>
                    </div>
                  </div>

                  {/* Form Data */}
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded">
                    <h3 className="font-semibold mb-2">Form Data</h3>
                    <div className="text-xs font-mono space-y-1 max-h-96 overflow-auto">
                      {Object.entries(response.formData).map(
                        ([key, value]: [string, any]) => (
                          <div key={key} className="flex gap-2">
                            <span className="text-blue-600 font-semibold w-40">
                              {key}:
                            </span>
                            <span className="text-gray-700 break-all">
                              {String(value).length > 100
                                ? String(value).substring(0, 100) + "..."
                                : String(value)}
                            </span>
                          </div>
                        ),
                      )}
                    </div>
                  </div>

                  {/* Copy as cURL */}
                  <div className="p-4 bg-green-50 border border-green-200 rounded">
                    <h3 className="font-semibold mb-2">
                      Test in Browser Console
                    </h3>
                    <p className="text-xs text-gray-600 mb-2">
                      Copy and paste this into browser console on PayWay
                      sandbox:
                    </p>
                    <pre className="text-xs bg-white p-3 rounded border overflow-x-auto">
                      {`// Check form data
console.log(${JSON.stringify(response.formData, null, 2)});`}
                    </pre>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>Testing Instructions</CardTitle>
          </CardHeader>
          <CardContent className="prose prose-sm max-w-none">
            <ol className="space-y-2">
              <li>
                Enter a <strong>pending booking ID</strong> (e.g., 24) and
                select the booking type
              </li>
              <li>Click "Create Test Payment" to generate payment data</li>
              <li>
                Review the form data in the response to ensure all fields are
                correct
              </li>
              <li>Click "Submit to PayWay" to test the actual checkout flow</li>
              <li>
                Use test card: <code>4111 1111 1111 1111</code>, expiry:{" "}
                <code>12/25</code>, CVV: <code>123</code>
              </li>
              <li>Check browser console and Network tab for debugging</li>
            </ol>

            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
              <p className="text-sm text-blue-800 m-0">
                <strong>Tip:</strong> Go to{" "}
                <a href="/experiences" className="underline">
                  Experiences
                </a>{" "}
                or{" "}
                <a href="/tours" className="underline">
                  Tours
                </a>
                , create a booking, then use that booking ID here.
              </p>
            </div>

            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
              <p className="text-sm text-yellow-800 m-0">
                <strong>Note:</strong> This is a sandbox test page. All
                transactions are fake and no real money is processed.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
