"use client";

import { useState } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight, Play, Maximize2, Download } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { VisuallyHidden } from "@/components/ui/visually-hidden";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface GalleryItem {
  id: number;
  imageUrl: string;
  title?: string;
  description?: string;
  type: "image" | "video";
  isPrimary?: boolean;
}

interface MediaGalleryProps {
  items: GalleryItem[];
  primaryImage?: string;
  title?: string;
}

export function MediaGallery({ items, primaryImage, title }: MediaGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  // Combine primary image with gallery items, avoiding duplicates
  const allImages = primaryImage
    ? [
        { id: 0, imageUrl: primaryImage, type: "image" as const, isPrimary: true },
        ...items.filter(item => item.imageUrl !== primaryImage)
      ]
    : items;

  const openLightbox = (index: number) => {
    setSelectedIndex(index);
    setIsLightboxOpen(true);
  };

  const closeLightbox = () => {
    setIsLightboxOpen(false);
    setSelectedIndex(null);
  };

  const goToPrevious = () => {
    if (selectedIndex !== null && selectedIndex > 0) {
      setSelectedIndex(selectedIndex - 1);
    }
  };

  const goToNext = () => {
    if (selectedIndex !== null && selectedIndex < allImages.length - 1) {
      setSelectedIndex(selectedIndex + 1);
    }
  };

  if (!allImages || allImages.length === 0) {
    return (
      <div className="w-full h-96 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl flex items-center justify-center">
        <p className="text-gray-400 text-lg">No media available</p>
      </div>
    );
  }

  const mainImage = allImages[0];
  // Show all thumbnails, not just first 4
  const thumbnails = allImages.slice(1);
  const remainingCount = 0; // Show all images in grid

  return (
    <>
      {/* Main Gallery Grid */}
      <div className="relative w-full">
        {/* Primary Image */}
        <div
          className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden cursor-pointer group"
          onClick={() => openLightbox(0)}
        >
          <Image
            src={mainImage.imageUrl || "/placeholder.jpg"}
            alt={mainImage.title || title || "Gallery image"}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 70vw"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              size="sm"
              variant="secondary"
              className="bg-white/90 backdrop-blur-sm hover:bg-white"
            >
              <Maximize2 className="w-4 h-4 mr-2" />
              View Gallery
            </Button>
          </div>
          {mainImage.isPrimary && (
            <Badge className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm text-gray-900">
              Featured
            </Badge>
          )}
        </div>

        {/* Thumbnail Grid */}
        {thumbnails.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 mt-3">
            {thumbnails.map((item, index) => (
              <div
                key={item.id}
                className="relative aspect-[4/3] rounded-xl overflow-hidden cursor-pointer group"
                onClick={() => openLightbox(index + 1)}
              >
                <Image
                  src={item.imageUrl || "/placeholder.jpg"}
                  alt={item.title || `Gallery ${index + 1}`}
                  fill
                  className="object-cover transition-transform duration-300 group-hover:scale-110"
                  sizes="(max-width: 768px) 25vw, 20vw"
                />
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                {item.type === "video" && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center">
                      <Play className="w-6 h-6 text-gray-900 ml-1" fill="currentColor" />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      <Dialog open={isLightboxOpen} onOpenChange={setIsLightboxOpen}>
        <DialogContent className="max-w-[95vw] max-h-[95vh] p-0 bg-black/95 border-0">
          <VisuallyHidden>
            <DialogTitle>Image Gallery Lightbox</DialogTitle>
          </VisuallyHidden>
          {selectedIndex !== null && (
            <div className="relative w-full h-[95vh] flex items-center justify-center">
              {/* Close Button */}
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-4 right-4 z-50 text-white hover:bg-white/10"
                onClick={closeLightbox}
              >
                <X className="w-6 h-6" />
              </Button>

              {/* Navigation Buttons */}
              {selectedIndex > 0 && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute left-4 z-50 text-white hover:bg-white/10 w-12 h-12 rounded-full"
                  onClick={goToPrevious}
                >
                  <ChevronLeft className="w-8 h-8" />
                </Button>
              )}

              {selectedIndex < allImages.length - 1 && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-4 z-50 text-white hover:bg-white/10 w-12 h-12 rounded-full"
                  onClick={goToNext}
                >
                  <ChevronRight className="w-8 h-8" />
                </Button>
              )}

              {/* Main Image/Video */}
              <div className="relative w-full h-full flex items-center justify-center p-12">
                {allImages[selectedIndex].type === "video" ? (
                  <video
                    src={allImages[selectedIndex].imageUrl}
                    controls
                    className="max-w-full max-h-full rounded-lg"
                    autoPlay
                  />
                ) : (
                  <Image
                    src={allImages[selectedIndex].imageUrl || "/placeholder.jpg"}
                    alt={allImages[selectedIndex].title || "Gallery image"}
                    fill
                    className="object-contain"
                    sizes="95vw"
                  />
                )}
              </div>

              {/* Image Info */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6 text-white">
                <div className="max-w-4xl mx-auto">
                  {allImages[selectedIndex].title && (
                    <h3 className="text-xl font-semibold mb-1">
                      {allImages[selectedIndex].title}
                    </h3>
                  )}
                  {allImages[selectedIndex].description && (
                    <p className="text-sm text-gray-300">
                      {allImages[selectedIndex].description}
                    </p>
                  )}
                  <div className="flex items-center justify-between mt-4">
                    <span className="text-sm text-gray-400">
                      {selectedIndex + 1} / {allImages.length}
                    </span>
                  </div>
                </div>
              </div>

              {/* Thumbnail Strip */}
              <div className="absolute bottom-24 left-0 right-0 overflow-x-auto px-6">
                <div className="flex gap-2 justify-center min-w-min mx-auto">
                  {allImages.map((item, index) => (
                    <button
                      key={item.id}
                      onClick={() => setSelectedIndex(index)}
                      aria-label={`View image ${index + 1}`}
                      className={`relative w-20 h-16 flex-shrink-0 rounded-lg overflow-hidden border-2 transition-all ${
                        index === selectedIndex
                          ? "border-white scale-110"
                          : "border-transparent opacity-50 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={item.imageUrl || "/placeholder.jpg"}
                        alt={`Thumbnail ${index + 1}`}
                        fill
                        className="object-cover"
                        sizes="80px"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
