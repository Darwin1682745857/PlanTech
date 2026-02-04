'use client'

import { MapPin, ExternalLink, Navigation, Map } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useState } from 'react'

interface GoogleMapsLinkProps {
  latitude?: number | null
  longitude?: number | null
  locationName?: string
  googleMapsUrl?: string | null
  className?: string
  variant?: 'button' | 'link' | 'icon' | 'embed'
  size?: 'sm' | 'default' | 'lg'
  showDirections?: boolean
  height?: string
}

export function GoogleMapsLink({
  latitude,
  longitude,
  locationName,
  googleMapsUrl,
  className = '',
  variant = 'button',
  size = 'default',
  showDirections = false,
  height = '400px',
}: GoogleMapsLinkProps) {
  // Generate Google Maps URL - prioritize googleMapsUrl if provided
  const getGoogleMapsUrl = () => {
    // Priority 1: Use provided Google Maps URL (share link or direct URL)
    if (googleMapsUrl) {
      return googleMapsUrl
    }
    // Priority 2: Use coordinates for precise location
    if (latitude && longitude) {
      return `https://www.google.com/maps?q=${latitude},${longitude}`
    }
    // Priority 3: Search by location name
    if (locationName) {
      const encodedLocation = encodeURIComponent(`${locationName}, Cambodia`)
      return `https://www.google.com/maps/search/${encodedLocation}`
    }
    return null
  }

  const mapsUrl = getGoogleMapsUrl()

  if (!mapsUrl) {
    return null
  }

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    window.open(mapsUrl, '_blank', 'noopener,noreferrer')
  }

  const handleDirections = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const directionsUrl = getGoogleMapsDirectionsUrl(latitude, longitude, locationName)
    if (directionsUrl) {
      window.open(directionsUrl, '_blank', 'noopener,noreferrer')
    }
  }

  // Embedded map variant
  if (variant === 'embed') {
    const embedUrl = getGoogleMapsEmbedUrl(latitude, longitude, locationName, googleMapsUrl)
    
    if (!embedUrl) {
      return null
    }

    return (
      <Card className={`overflow-hidden ${className}`}>
        <div className="relative" style={{ height }}>
          <iframe
            src={embedUrl}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title={`Map of ${locationName || 'destination'}`}
          />
        </div>
        <div className="p-4 bg-white border-t flex items-center justify-between gap-2">
          <Button
            onClick={handleClick}
            variant="outline"
            size="sm"
            className="flex-1"
          >
            <Map className="w-4 h-4 mr-2" />
            Open in Maps
          </Button>
          {showDirections && (
            <Button
              onClick={handleDirections}
              variant="default"
              size="sm"
              className="flex-1"
            >
              <Navigation className="w-4 h-4 mr-2" />
              Get Directions
            </Button>
          )}
        </div>
      </Card>
    )
  }

  if (variant === 'icon') {
    return (
      <button
        onClick={handleClick}
        className={`inline-flex items-center justify-center p-2 rounded-full bg-primary/10 hover:bg-primary/20 text-primary transition-colors ${className}`}
        title="View on Google Maps"
        aria-label="View on Google Maps"
      >
        <MapPin className={size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-6 h-6' : 'w-5 h-5'} />
      </button>
    )
  }

  if (variant === 'link') {
    return (
      <a
        href={mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        className={`inline-flex items-center gap-1.5 text-primary hover:text-primary/80 hover:underline transition-colors ${className}`}
      >
        <MapPin className={size === 'sm' ? 'w-3.5 h-3.5' : size === 'lg' ? 'w-5 h-5' : 'w-4 h-4'} />
        <span className={size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-base' : 'text-sm'}>
          View on Google Maps
        </span>
        <ExternalLink className={size === 'sm' ? 'w-3 h-3' : size === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5'} />
      </a>
    )
  }

  // Default: button variant
  return (
    <Button
      onClick={handleClick}
      variant="outline"
      size={size}
      className={`gap-2 ${className}`}
    >
      <MapPin className={size === 'sm' ? 'w-3.5 h-3.5' : size === 'lg' ? 'w-5 h-5' : 'w-4 h-4'} />
      View on Google Maps
      <ExternalLink className={size === 'sm' ? 'w-3 h-3' : size === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5'} />
    </Button>
  )
}

// Helper function to generate Google Maps URL (for use in other components)
export function getGoogleMapsUrl(
  latitude?: number | null,
  longitude?: number | null,
  locationName?: string,
  googleMapsUrl?: string | null
): string | null {
  // Priority 1: Use provided Google Maps URL (share link or direct URL)
  if (googleMapsUrl) {
    return googleMapsUrl
  }
  // Priority 2: Use coordinates for precise location
  if (latitude && longitude) {
    return `https://www.google.com/maps?q=${latitude},${longitude}`
  }
  // Priority 3: Search by location name
  if (locationName) {
    const encodedLocation = encodeURIComponent(`${locationName}, Cambodia`)
    return `https://www.google.com/maps/search/${encodedLocation}`
  }
  return null
}

// Helper function to generate Google Maps directions URL
export function getGoogleMapsDirectionsUrl(
  latitude?: number | null,
  longitude?: number | null,
  locationName?: string
): string | null {
  if (latitude && longitude) {
    return `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`
  } else if (locationName) {
    const encodedLocation = encodeURIComponent(`${locationName}, Cambodia`)
    return `https://www.google.com/maps/dir/?api=1&destination=${encodedLocation}`
  }
  return null
}

// Helper function to generate Google Maps embed URL
export function getGoogleMapsEmbedUrl(
  latitude?: number | null,
  longitude?: number | null,
  locationName?: string,
  googleMapsUrl?: string | null
): string | null {
  // Note: For production, you should add your Google Maps API key
  // const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
  
  if (latitude && longitude) {
    return `https://www.google.com/maps/embed/v1/place?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&q=${latitude},${longitude}&zoom=15`
  } else if (locationName) {
    const encodedLocation = encodeURIComponent(`${locationName}, Cambodia`)
    return `https://www.google.com/maps/embed/v1/place?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&q=${encodedLocation}&zoom=13`
  }
  return null
}
