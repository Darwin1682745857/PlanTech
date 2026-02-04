"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageSpinner } from "@/components/ui/spinner";
import { Calendar, Users, DollarSign, Mail, Phone, MapPin } from "lucide-react";

interface Booking {
  id: number;
  type: string;
  destination?: string;
  tour?: string;
  location?: string;
  customerName: string;
  email: string;
  phone: string;
  checkIn?: string;
  checkOut?: string;
  date?: string;
  guests: number;
  totalPrice: number;
  status: string;
  createdAt: string;
}

export default function TestBookingsPage() {
  const [loading, setLoading] = useState(true);
  const [destinationBookings, setDestinationBookings] = useState<Booking[]>([]);
  const [tourBookings, setTourBookings] = useState<Booking[]>([]);
  const [summary, setSummary] = useState({
    totalDestinationBookings: 0,
    totalTourBookings: 0,
    totalBookings: 0,
  });

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await fetch("/api/test/bookings");
      const result = await response.json();

      if (result.success) {
        setDestinationBookings(result.data.destinationBookings);
        setTourBookings(result.data.tourBookings);
        setSummary(result.data.summary);
      }
    } catch (error) {
      console.error("Error fetching bookings:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <PageSpinner />;
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "confirmed":
        return "bg-green-500";
      case "pending":
        return "bg-yellow-500";
      case "cancelled":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            🧪 Test Bookings Dashboard
          </h1>
          <p className="text-gray-600">
            Development view of all bookings in the system
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Total Bookings</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {summary.totalBookings}
                  </p>
                </div>
                <Calendar className="w-12 h-12 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">
                    Destination Bookings
                  </p>
                  <p className="text-3xl font-bold text-orange-600">
                    {summary.totalDestinationBookings}
                  </p>
                </div>
                <MapPin className="w-12 h-12 text-orange-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Tour Bookings</p>
                  <p className="text-3xl font-bold text-green-600">
                    {summary.totalTourBookings}
                  </p>
                </div>
                <Users className="w-12 h-12 text-green-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Destination Bookings */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>🏖️ Destination Bookings</CardTitle>
          </CardHeader>
          <CardContent>
            {destinationBookings.length === 0 ? (
              <p className="text-center text-gray-500 py-8">
                No destination bookings yet
              </p>
            ) : (
              <div className="space-y-4">
                {destinationBookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {booking.destination}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {booking.location}
                        </p>
                      </div>
                      <Badge className={getStatusColor(booking.status)}>
                        {booking.status}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-gray-400" />
                        <span>
                          <strong>{booking.customerName}</strong>
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span>{booking.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-gray-400" />
                        <span>{booking.phone}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span>
                          {new Date(booking.checkIn!).toLocaleDateString()} -{" "}
                          {new Date(booking.checkOut!).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-gray-400" />
                        <span>{booking.guests} guests</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-gray-400" />
                        <span className="font-semibold text-green-600">
                          ${Number(booking.totalPrice).toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <p className="text-xs text-gray-500">
                        Booking ID: #{booking.id} • Created:{" "}
                        {new Date(booking.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Tour Bookings */}
        <Card>
          <CardHeader>
            <CardTitle>🎫 Tour Bookings</CardTitle>
          </CardHeader>
          <CardContent>
            {tourBookings.length === 0 ? (
              <p className="text-center text-gray-500 py-8">
                No tour bookings yet
              </p>
            ) : (
              <div className="space-y-4">
                {tourBookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {booking.tour}
                        </h3>
                      </div>
                      <Badge className={getStatusColor(booking.status)}>
                        {booking.status}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-gray-400" />
                        <span>
                          <strong>{booking.customerName}</strong>
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span>{booking.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-gray-400" />
                        <span>{booking.phone}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span>
                          {new Date(booking.date!).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-gray-400" />
                        <span>{booking.guests} guests</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-gray-400" />
                        <span className="font-semibold text-green-600">
                          ${Number(booking.totalPrice).toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <p className="text-xs text-gray-500">
                        Booking ID: #{booking.id} • Created:{" "}
                        {new Date(booking.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Refresh Button */}
        <div className="mt-6 text-center">
          <Button onClick={fetchBookings} variant="outline">
            🔄 Refresh Bookings
          </Button>
        </div>
      </div>
    </div>
  );
}
