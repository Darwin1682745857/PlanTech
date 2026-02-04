'use client';

import { useState, useEffect } from 'react';
import { ImageManager } from '@/components/image-manager';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function AdminImagesPage() {
  const [adminId, setAdminId] = useState<number>(1); // Default admin ID, should come from auth

  useEffect(() => {
    // Get admin ID from session/auth in a real app
    // For now, use default
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header with Add Button */}
        <div className="mb-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex-1">
            <h1 className="text-5xl font-bold text-gray-900 mb-3">
              <span className="text-cambodia-500">Image</span> Management
            </h1>
            <p className="text-lg text-gray-600">
              Upload and manage images for destinations, tours, and experiences
            </p>
          </div>
          <button
            onClick={() => {
              // Scroll to upload section or open modal
              const uploadSection = document.querySelector('[data-upload-section]');
              if (uploadSection) {
                uploadSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            }}
            className="shrink-0 bg-cambodia-500 hover:bg-cambodia-600 text-white font-bold py-3 px-8 rounded-lg shadow-lg hover:shadow-xl transition-all flex items-center gap-2 whitespace-nowrap"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Add Image
          </button>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="destinations" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-8 bg-gray-100 p-1 rounded-lg">
            <TabsTrigger
              value="destinations"
              className="data-[state=active]:bg-cambodia-500 data-[state=active]:text-white transition-all"
            >
              Destinations
            </TabsTrigger>
            <TabsTrigger
              value="tours"
              className="data-[state=active]:bg-cambodia-500 data-[state=active]:text-white transition-all"
            >
              Tours
            </TabsTrigger>
            <TabsTrigger
              value="experiences"
              className="data-[state=active]:bg-cambodia-500 data-[state=active]:text-white transition-all"
            >
              Experiences
            </TabsTrigger>
            <TabsTrigger
              value="gallery"
              className="data-[state=active]:bg-cambodia-500 data-[state=active]:text-white transition-all"
            >
              General Gallery
            </TabsTrigger>
          </TabsList>

          {/* Destinations Tab */}
          <TabsContent value="destinations" className="space-y-6">
            <Card className="border-gray-200 shadow-lg" data-upload-section>
              <CardHeader className="bg-gradient-to-r from-cambodia-500/10 to-temple-500/10 border-b border-gray-200">
                <CardTitle className="text-2xl text-gray-900">
                  📸 Destination Images
                </CardTitle>
                <p className="text-gray-600 text-sm mt-2">
                  Upload and manage images for specific destinations
                </p>
              </CardHeader>
              <CardContent className="pt-6">
                <ImageManager
                  type="destination"
                  adminId={adminId}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tours Tab */}
          <TabsContent value="tours" className="space-y-6">
            <Card className="border-gray-200 shadow-lg" data-upload-section>
              <CardHeader className="bg-gradient-to-r from-cambodia-500/10 to-temple-500/10 border-b border-gray-200">
                <CardTitle className="text-2xl text-gray-900">
                  🚌 Tour Images
                </CardTitle>
                <p className="text-gray-600 text-sm mt-2">
                  Upload and manage images for specific tours
                </p>
              </CardHeader>
              <CardContent className="pt-6">
                <ImageManager
                  type="tour"
                  adminId={adminId}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Experiences Tab */}
          <TabsContent value="experiences" className="space-y-6">
            <Card className="border-gray-200 shadow-lg" data-upload-section>
              <CardHeader className="bg-gradient-to-r from-cambodia-500/10 to-temple-500/10 border-b border-gray-200">
                <CardTitle className="text-2xl text-gray-900">
                  🎯 Experience Images
                </CardTitle>
                <p className="text-gray-600 text-sm mt-2">
                  Upload and manage images for specific experiences
                </p>
              </CardHeader>
              <CardContent className="pt-6">
                <ImageManager
                  type="experience"
                  adminId={adminId}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* General Gallery Tab */}
          <TabsContent value="gallery" className="space-y-6">
            <Card className="border-gray-200 shadow-lg" data-upload-section>
              <CardHeader className="bg-gradient-to-r from-cambodia-500/10 to-temple-500/10 border-b border-gray-200">
                <CardTitle className="text-2xl text-gray-900">
                  🎨 General Gallery
                </CardTitle>
                <p className="text-gray-600 text-sm mt-2">
                  Upload and manage general images for blogs, banners, and more
                </p>
              </CardHeader>
              <CardContent className="pt-6">
                <ImageManager
                  type="gallery"
                  adminId={adminId}
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Info Section */}
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          <Card className="border-cambodia-200 bg-cambodia-50">
            <CardContent className="pt-6">
              <h3 className="text-lg font-bold text-cambodia-900 mb-2">
                📸 Supported Formats
              </h3>
              <p className="text-sm text-cambodia-800">
                JPG, PNG, WebP, GIF - Recommended size: 1920x1080px or larger
              </p>
            </CardContent>
          </Card>

          <Card className="border-temple-200 bg-temple-50">
            <CardContent className="pt-6">
              <h3 className="text-lg font-bold text-temple-900 mb-2">
                ⭐ Primary Image
              </h3>
              <p className="text-sm text-temple-800">
                Set an image as primary to use it as the featured thumbnail
              </p>
            </CardContent>
          </Card>

          <Card className="border-heritage-200 bg-heritage-50">
            <CardContent className="pt-6">
              <h3 className="text-lg font-bold text-heritage-900 mb-2">
                🔒 Image Management
              </h3>
              <p className="text-sm text-heritage-800">
                Publish/unpublish images and delete unused ones anytime
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
