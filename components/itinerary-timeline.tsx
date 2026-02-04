"use client";

import { Clock, MapPin, Camera, Coffee, Utensils, Sun, Sunset, Moon, CheckCircle2 } from "lucide-react";

interface ItineraryItem {
  time: string;
  title: string;
  description?: string;
  location?: string;
  duration?: string;
  type?: "activity" | "meal" | "transport" | "photo" | "break";
  included?: boolean;
}

interface ItineraryTimelineProps {
  items: ItineraryItem[];
  duration?: string;
  className?: string;
}

function getItemIcon(type?: string, time?: string) {
  // Check time for day period
  const hour = time ? parseInt(time.split(":")[0]) : 12;
  
  switch (type) {
    case "meal":
      return <Utensils className="w-4 h-4" />;
    case "photo":
      return <Camera className="w-4 h-4" />;
    case "break":
      return <Coffee className="w-4 h-4" />;
    default:
      if (hour < 6 || hour >= 19) return <Moon className="w-4 h-4" />;
      if (hour < 12) return <Sun className="w-4 h-4" />;
      if (hour < 17) return <Sun className="w-4 h-4" />;
      return <Sunset className="w-4 h-4" />;
  }
}

function getItemColor(type?: string) {
  switch (type) {
    case "meal":
      return "bg-amber-500";
    case "photo":
      return "bg-purple-500";
    case "break":
      return "bg-green-500";
    case "transport":
      return "bg-blue-500";
    default:
      return "bg-cambodia-500";
  }
}

// Default itinerary for tours without custom schedule
const defaultTourItinerary: ItineraryItem[] = [
  {
    time: "06:00",
    title: "Hotel Pickup",
    description: "Our guide will pick you up from your hotel lobby",
    type: "transport",
    included: true,
  },
  {
    time: "07:00",
    title: "Arrival & Tickets",
    description: "Arrive at the destination and collect entrance tickets",
    type: "activity",
    included: true,
  },
  {
    time: "07:30",
    title: "Guided Tour Begins",
    description: "Start exploring with your expert local guide",
    type: "activity",
    included: true,
  },
  {
    time: "10:00",
    title: "Photo Break",
    description: "Take stunning photos at the best viewpoints",
    type: "photo",
    included: true,
  },
  {
    time: "11:00",
    title: "Continue Exploration",
    description: "Visit additional sites and hidden gems",
    type: "activity",
    included: true,
  },
  {
    time: "12:30",
    title: "Lunch Break",
    description: "Enjoy authentic local cuisine at a selected restaurant",
    type: "meal",
    included: true,
  },
  {
    time: "14:00",
    title: "Afternoon Activities",
    description: "Continue the tour with afternoon highlights",
    type: "activity",
    included: true,
  },
  {
    time: "16:00",
    title: "Sunset Viewing",
    description: "Watch the beautiful sunset over the landscape",
    type: "photo",
    included: true,
  },
  {
    time: "17:30",
    title: "Return to Hotel",
    description: "Transfer back to your hotel",
    type: "transport",
    included: true,
  },
];

export function ItineraryTimeline({ 
  items = defaultTourItinerary, 
  duration = "Full Day",
  className = "" 
}: ItineraryTimelineProps) {
  const itineraryItems = items.length > 0 ? items : defaultTourItinerary;

  return (
    <div className={className}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-full bg-cambodia-50">
            <Clock className="w-5 h-5 text-cambodia-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Tour Itinerary</h3>
            <p className="text-sm text-gray-500">{duration} • {itineraryItems.length} activities</p>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Timeline line */}
        <div className="absolute left-[23px] top-0 bottom-0 w-0.5 bg-gray-200" />

        {/* Items */}
        <div className="space-y-6">
          {itineraryItems.map((item, index) => (
            <div key={index} className="relative flex gap-4">
              {/* Timeline dot */}
              <div className={`relative z-10 w-12 h-12 rounded-full ${getItemColor(item.type)} flex items-center justify-center text-white shadow-lg`}>
                {getItemIcon(item.type, item.time)}
              </div>

              {/* Content */}
              <div className="flex-1 pb-2">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-cambodia-600">{item.time}</span>
                      {item.duration && (
                        <span className="text-xs text-gray-400">({item.duration})</span>
                      )}
                    </div>
                    <h4 className="font-medium text-gray-900 mt-1">{item.title}</h4>
                    {item.description && (
                      <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                    )}
                    {item.location && (
                      <div className="flex items-center gap-1 mt-2 text-xs text-gray-500">
                        <MapPin className="w-3 h-3" />
                        {item.location}
                      </div>
                    )}
                  </div>
                  {item.included && (
                    <div className="flex items-center gap-1 text-green-600 bg-green-50 px-2 py-1 rounded-full">
                      <CheckCircle2 className="w-3 h-3" />
                      <span className="text-xs font-medium">Included</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer note */}
      <div className="mt-6 pt-4 border-t border-gray-100">
        <p className="text-xs text-gray-500 flex items-start gap-2">
          <Clock className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>
            Times are approximate and may vary depending on traffic and weather conditions.
            Your guide will confirm the exact schedule on the day of the tour.
          </span>
        </p>
      </div>
    </div>
  );
}
