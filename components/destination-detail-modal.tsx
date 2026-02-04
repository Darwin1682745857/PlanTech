"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  MapPin,
  Star,
  Clock,
  Users,
  Calendar,
  DollarSign,
  Camera,
  Heart,
  Share2,
  X,
  Sun,
  Cloud,
  CloudRain,
  Thermometer,
  ExternalLink,
} from "lucide-react";
import { GoogleMapsLink } from "@/components/google-maps-link";

interface DestinationDetailModalProps {
  destination: {
    id: number;
    name: string;
    location: string;
    description: string;
    image: string;
    rating: number;
    reviews: number;
    price: number;
    tours: number;
    bestTimeToVisit: string;
    latitude?: number | null;
    longitude?: number | null;
    attractions: Array<{
      name: string;
      type: string;
      rating: number;
      image: string;
    }>;
    weather: {
      avgTemp: string;
      rainfall: string;
      bestMonths: string[];
    };
    highlights: string[];
    activities: string[];
  } | null;
  isOpen: boolean;
  onClose: () => void;
}

export function DestinationDetailModal({
  destination,
  isOpen,
  onClose,
}: DestinationDetailModalProps) {
  const [isFavorite, setIsFavorite] = useState(false);

  if (!destination) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Loading...</DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <DialogTitle className="text-3xl font-bold mb-2">
                {destination.name}
              </DialogTitle>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  <span>{destination.location}</span>
                  <GoogleMapsLink
                    latitude={destination.latitude}
                    longitude={destination.longitude}
                    locationName={destination.location}
                    variant="link"
                    size="sm"
                    className="ml-2"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-semibold">{destination.rating}</span>
                  <span>({destination.reviews} reviews)</span>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsFavorite(!isFavorite)}
              >
                <Heart
                  className={`w-5 h-5 ${isFavorite ? "fill-red-500 text-red-500" : ""}`}
                />
              </Button>
              <Button variant="ghost" size="icon">
                <Share2 className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </DialogHeader>

        {/* Hero Image */}
        <div className="relative aspect-[21/9] rounded-lg overflow-hidden -mt-2">
          <Image
            src={destination.image}
            alt={destination.name}
            fill
            sizes="100vw"
            className="object-cover"
            priority
          />
          <div className="absolute top-4 left-4">
            <Badge className="bg-primary text-white">
              {destination.tours} Tours Available
            </Badge>
          </div>
        </div>

        {/* Quick Info Cards */}
        <div className="grid grid-cols-4 gap-4 -mt-8 relative z-10">
          <Card className="bg-white shadow-lg">
            <CardContent className="p-4 text-center">
              <DollarSign className="w-6 h-6 mx-auto mb-2 text-primary" />
              <p className="text-sm text-muted-foreground">From</p>
              <p className="text-lg font-bold">${destination.price}</p>
            </CardContent>
          </Card>
          <Card className="bg-white shadow-lg">
            <CardContent className="p-4 text-center">
              <Calendar className="w-6 h-6 mx-auto mb-2 text-primary" />
              <p className="text-sm text-muted-foreground">Best Time</p>
              <p className="text-lg font-bold text-nowrap overflow-hidden text-ellipsis">
                {destination.bestTimeToVisit}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-white shadow-lg">
            <CardContent className="p-4 text-center">
              <Camera className="w-6 h-6 mx-auto mb-2 text-primary" />
              <p className="text-sm text-muted-foreground">Attractions</p>
              <p className="text-lg font-bold">
                {destination.attractions?.length || 0}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-white shadow-lg">
            <CardContent className="p-4 text-center">
              <Star className="w-6 h-6 mx-auto mb-2 text-primary" />
              <p className="text-sm text-muted-foreground">Rating</p>
              <p className="text-lg font-bold">{destination.rating}/5</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs Content */}
        <Tabs defaultValue="overview" className="mt-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="attractions">Attractions</TabsTrigger>
            <TabsTrigger value="location">Location</TabsTrigger>
            <TabsTrigger value="weather">Weather</TabsTrigger>
            <TabsTrigger value="activities">Activities</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6 mt-6">
            <div>
              <h3 className="text-xl font-semibold mb-3">
                About {destination.name}
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {destination.description}
              </p>
            </div>

            {destination.highlights && destination.highlights.length > 0 && (
              <div>
                <h3 className="text-xl font-semibold mb-3">Highlights</h3>
                <div className="grid grid-cols-2 gap-3">
                  {destination.highlights.map((highlight, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                      <p className="text-muted-foreground">{highlight}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-4">
              <Button size="lg" className="flex-1">
                <Calendar className="w-5 h-5 mr-2" />
                Book Now
              </Button>
              <Button size="lg" variant="outline" className="flex-1">
                View All Tours
              </Button>
              <GoogleMapsLink
                latitude={destination.latitude}
                longitude={destination.longitude}
                locationName={destination.location}
                variant="button"
                size="lg"
              />
            </div>
          </TabsContent>

          <TabsContent value="attractions" className="mt-6">
            {destination.attractions && destination.attractions.length > 0 ? (
              <div className="grid grid-cols-2 gap-4">
                {destination.attractions.map((attraction, index) => (
                  <Card
                    key={index}
                    className="overflow-hidden hover:shadow-lg transition-shadow"
                  >
                    <div className="aspect-video relative">
                      <Image
                        src={attraction.image}
                        alt={attraction.name}
                        fill
                        sizes="(max-width: 768px) 50vw, 33vw"
                        className="object-cover"
                      />
                      <Badge className="absolute top-2 right-2 bg-white text-black">
                        {attraction.type}
                      </Badge>
                    </div>
                    <CardContent className="p-4">
                      <h4 className="font-semibold mb-2">{attraction.name}</h4>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm font-medium">
                          {attraction.rating}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Camera className="w-16 h-16 text-gray-300 mb-4" />
                <p className="text-gray-500">No attractions available</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="location" className="mt-6">
            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-semibold mb-3 flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Location & Directions
                </h3>
                <p className="text-muted-foreground mb-4">
                  Find {destination.name} and get directions to this beautiful
                  destination in {destination.location}.
                </p>
              </div>

              <GoogleMapsLink
                latitude={destination.latitude}
                longitude={destination.longitude}
                locationName={destination.location}
                variant="embed"
                height="450px"
                showDirections={true}
              />

              <div className="grid grid-cols-2 gap-4 mt-4">
                <Card>
                  <CardContent className="p-4">
                    <h4 className="font-semibold mb-2">Address</h4>
                    <p className="text-sm text-muted-foreground">
                      {destination.location}, Cambodia
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <h4 className="font-semibold mb-2">Coordinates</h4>
                    <p className="text-sm text-muted-foreground font-mono">
                      {destination.latitude && destination.longitude
                        ? `${destination.latitude}, ${destination.longitude}`
                        : "Location coordinates available in map"}
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="weather" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sun className="w-5 h-5" />
                  Climate & Weather Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-3 gap-6">
                  <div className="text-center p-4 bg-orange-50 rounded-lg">
                    <Thermometer className="w-8 h-8 mx-auto mb-2 text-orange-500" />
                    <p className="text-sm text-muted-foreground mb-1">
                      Average Temperature
                    </p>
                    <p className="text-2xl font-bold">
                      {destination.weather?.avgTemp || "N/A"}
                    </p>
                  </div>
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <CloudRain className="w-8 h-8 mx-auto mb-2 text-blue-500" />
                    <p className="text-sm text-muted-foreground mb-1">
                      Rainfall
                    </p>
                    <p className="text-2xl font-bold">
                      {destination.weather?.rainfall || "N/A"}
                    </p>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <Cloud className="w-8 h-8 mx-auto mb-2 text-green-500" />
                    <p className="text-sm text-muted-foreground mb-1">
                      Best Months
                    </p>
                    <p className="text-lg font-bold">
                      {destination.weather?.bestMonths?.join(", ") ||
                        "Year-round"}
                    </p>
                  </div>
                </div>

                {destination.weather?.bestMonths &&
                  destination.weather.bestMonths.length > 0 && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <p className="text-sm text-blue-900">
                        <strong>Best Time to Visit:</strong> The ideal time to
                        visit {destination.name} is during{" "}
                        {destination.weather.bestMonths.join(", ")} when the
                        weather is pleasant with minimal rainfall.
                      </p>
                    </div>
                  )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="activities" className="mt-6">
            {destination.activities && destination.activities.length > 0 ? (
              <div className="grid grid-cols-2 gap-4">
                {destination.activities.map((activity, index) => (
                  <Card
                    key={index}
                    className="hover:shadow-md transition-shadow"
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Users className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold mb-1">{activity}</h4>
                          <p className="text-sm text-muted-foreground">
                            Popular activity in {destination.name}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Users className="w-16 h-16 text-gray-300 mb-4" />
                <p className="text-gray-500">No activities available</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
