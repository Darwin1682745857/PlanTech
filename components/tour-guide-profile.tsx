"use client";

import Image from "next/image";
import { Star, Award, MessageCircle, Globe, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface TourGuide {
  id: number;
  name: string;
  photo?: string;
  rating: number;
  reviewCount: number;
  experience: string;
  languages: string[];
  specialties: string[];
  bio?: string;
  verified?: boolean;
}

interface TourGuideProfileProps {
  guide?: TourGuide;
  compact?: boolean;
  className?: string;
}

// Default guide data
const defaultGuide: TourGuide = {
  id: 1,
  name: "Sokha Chen",
  photo: undefined, // No default photo - will show initials
  rating: 4.9,
  reviewCount: 156,
  experience: "8 years",
  languages: ["English", "Khmer", "French"],
  specialties: ["History", "Culture", "Photography"],
  bio: "Born and raised in Siem Reap, I've been sharing the wonders of Cambodia with visitors from around the world. My passion is bringing history to life through engaging stories and local insights.",
  verified: true,
};

export function TourGuideProfile({
  guide = defaultGuide,
  compact = false,
  className = "",
}: TourGuideProfileProps) {
  if (compact) {
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        <div className="relative">
          <div className="w-12 h-12 rounded-full overflow-hidden bg-gradient-to-br from-cambodia-100 to-teal-100">
            {guide.photo ? (
              <Image
                src={guide.photo}
                alt={guide.name}
                width={48}
                height={48}
                className="object-cover w-full h-full"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-cambodia-600 font-semibold text-lg">
                {guide.name.charAt(0)}
              </div>
            )}
          </div>
          {guide.verified && (
            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center border-2 border-white">
              <CheckCircle2 className="w-3 h-3 text-white" />
            </div>
          )}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-medium text-gray-900">{guide.name}</span>
            {guide.verified && (
              <Badge variant="secondary" className="text-xs bg-blue-50 text-blue-600">
                Verified
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <div className="flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{guide.rating}</span>
            </div>
            <span>•</span>
            <span>{guide.experience} experience</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-xl border border-gray-200 overflow-hidden ${className}`}>
      <div className="p-6">
        <div className="flex items-start gap-4">
          {/* Photo */}
          <div className="relative">
            <div className="w-20 h-20 rounded-full overflow-hidden bg-gradient-to-br from-cambodia-100 to-teal-100">
              {guide.photo ? (
                <Image
                  src={guide.photo}
                  alt={guide.name}
                  width={80}
                  height={80}
                  className="object-cover w-full h-full"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-cambodia-600 font-bold text-2xl">
                  {guide.name.charAt(0)}
                </div>
              )}
            </div>
            {guide.verified && (
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center border-2 border-white">
                <CheckCircle2 className="w-4 h-4 text-white" />
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h4 className="text-lg font-semibold text-gray-900">{guide.name}</h4>
              {guide.verified && (
                <Badge className="bg-blue-50 text-blue-600 hover:bg-blue-50">
                  <CheckCircle2 className="w-3 h-3 mr-1" />
                  Verified Guide
                </Badge>
              )}
            </div>

            <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span className="font-semibold text-gray-900">{guide.rating}</span>
                <span>({guide.reviewCount} reviews)</span>
              </div>
              <div className="flex items-center gap-1">
                <Award className="w-4 h-4 text-cambodia-500" />
                <span>{guide.experience}</span>
              </div>
            </div>

            {/* Languages */}
            <div className="flex items-center gap-2 mb-2">
              <Globe className="w-4 h-4 text-gray-400" />
              <div className="flex gap-1.5">
                {guide.languages.map((lang) => (
                  <Badge key={lang} variant="outline" className="text-xs">
                    {lang}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Specialties */}
            <div className="flex flex-wrap gap-1.5">
              {guide.specialties.map((specialty) => (
                <Badge
                  key={specialty}
                  className="bg-cambodia-50 text-cambodia-700 hover:bg-cambodia-100 text-xs"
                >
                  {specialty}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        {/* Bio */}
        {guide.bio && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-start gap-2">
              <MessageCircle className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-gray-600 italic">"{guide.bio}"</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
