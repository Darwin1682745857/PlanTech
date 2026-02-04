"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import {
  FaPlus,
  FaTrash,
  FaUpload,
  FaImage,
  FaTimes,
  FaStar,
  FaMapMarkerAlt,
  FaHiking,
  FaRoute,
} from "react-icons/fa";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

interface GalleryItem {
  id: number;
  title: string | null;
  description: string | null;
  imageUrl: string;
  type: string;
  referenceId: number | null;
  isPrimary: boolean;
  order: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

interface Destination {
  id: number;
  name: string;
  location: string;
  image: string | null;
}

interface Experience {
  id: number;
  title: string;
  category: string;
  image: string | null;
}

interface Tour {
  id: number;
  title: string;
  duration: string;
  image: string | null;
}

export default function GalleryPage() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<
    "destination" | "experience" | "tour"
  >("destination");
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [tours, setTours] = useState<Tour[]>([]);
  const [selectedItem, setSelectedItem] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      // Fetch items based on active tab
      if (activeTab === "destination") {
        const res = await fetch("/api/destinations");
        const data = await res.json();
        if (data.success) setDestinations(data.data);
      } else if (activeTab === "experience") {
        const res = await fetch("/api/experiences");
        const data = await res.json();
        if (data.success) setExperiences(data.data);
      } else if (activeTab === "tour") {
        const res = await fetch("/api/tours");
        const data = await res.json();
        if (data.success) setTours(data.data);
      }

      // Fetch gallery items if an item is selected
      if (selectedItem) {
        await fetchGallery(selectedItem);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchGallery = async (refId: number) => {
    try {
      const response = await fetch(
        `/api/gallery/upload?type=${activeTab}&id=${refId}`
      );
      const data = await response.json();
      if (data.success) {
        setGallery(data.data || []);
      }
    } catch (error) {
      console.error("Error fetching gallery:", error);
    }
  };

  const handleItemSelect = (id: number) => {
    setSelectedItem(id);
    fetchGallery(id);
    setUploadedFiles([]);
    setImagePreviews([]);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);

    if (files.length === 0) return;

    // Validate files
    const validFiles = files.filter((file) => {
      if (file.size > 20 * 1024 * 1024) {
        toast({
          title: "Error",
          description: `${file.name} is too large (max 20MB)`,
          variant: "destructive",
        });
        return false;
      }
      if (!file.type.startsWith("image/")) {
        toast({
          title: "Error",
          description: `${file.name} is not an image`,
          variant: "destructive",
        });
        return false;
      }
      return true;
    });

    setUploadedFiles((prev) => [...prev, ...validFiles]);

    // Generate previews
    validFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews((prev) => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (!selectedItem || uploadedFiles.length === 0) {
      toast({
        title: "Error",
        description: "Please select an item and add images to upload",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      uploadedFiles.forEach((file) => {
        formData.append("files", file);
      });
      formData.append("referenceType", activeTab);
      formData.append("referenceId", selectedItem.toString());

      const response = await fetch("/api/gallery/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: "Success!",
          description: `${data.count} image(s) uploaded successfully`,
        });
        fetchGallery(selectedItem);
        setUploadedFiles([]);
        setImagePreviews([]);
      } else {
        throw new Error(data.error);
      }
    } catch (error) {
      console.error("Upload error:", error);
      toast({
        title: "Error",
        description: "Failed to upload images",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (itemId: number) => {
    if (!confirm("Are you sure you want to delete this image?")) return;

    try {
      const response = await fetch(`/api/gallery/${itemId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (data.success) {
        toast({
          title: "Success",
          description: "Image deleted successfully",
        });
        if (selectedItem) fetchGallery(selectedItem);
      } else {
        throw new Error(data.error);
      }
    } catch (error) {
      console.error("Delete error:", error);
      toast({
        title: "Error",
        description: "Failed to delete image",
        variant: "destructive",
      });
    }
  };

  const tabs = [
    {
      id: "destination",
      label: "Destinations",
      icon: FaMapMarkerAlt,
      color: "bg-primary",
    },
    {
      id: "experience",
      label: "Experiences",
      icon: FaHiking,
      color: "bg-primary",
    },
    { id: "tour", label: "Tours", icon: FaRoute, color: "bg-primary" },
  ];

  const currentItems =
    activeTab === "destination"
      ? destinations
      : activeTab === "experience"
      ? experiences
      : tours;

  return (
    <div className="p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Gallery</h1>
          <p className="text-sm text-muted-foreground">
            Manage images for destinations, experiences, and tours
          </p>
        </div>
        <span className="text-sm text-muted-foreground">
          {gallery.length} images
        </span>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                setSelectedItem(null);
                setGallery([]);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left Panel - List of Items */}
        <div className="lg:col-span-1">
          <div className="rounded-lg border p-4 sticky top-4">
            <h2 className="text-sm font-medium mb-3">
              Select {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
            </h2>

            {isLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-16 bg-muted rounded-md animate-pulse"
                  />
                ))}
              </div>
            ) : currentItems.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground text-sm">
                <FaImage className="mx-auto h-6 w-6 mb-2 opacity-50" />
                <p>No {activeTab}s found</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[calc(100vh-300px)] overflow-y-auto">
                {currentItems.map((item: any) => (
                  <button
                    key={item.id}
                    onClick={() => handleItemSelect(item.id)}
                    className={`w-full text-left p-2 rounded-md border transition-all ${
                      selectedItem === item.id
                        ? "border-primary bg-primary/5"
                        : "border-transparent hover:bg-muted"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {item.image && (
                        <div className="w-10 h-10 rounded-md overflow-hidden flex-shrink-0">
                          <img
                            src={item.image}
                            alt={item.name || item.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {item.name || item.title}
                        </p>
                        {(item.location || item.category || item.duration) && (
                          <p className="text-xs text-muted-foreground truncate">
                            {item.location || item.category || item.duration}
                          </p>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Panel - Gallery */}
        <div className="lg:col-span-2">
          {!selectedItem ? (
            <div className="rounded-lg border p-8 text-center">
              <FaImage className="mx-auto h-10 w-10 text-muted-foreground/50 mb-3" />
              <h3 className="font-medium mb-1">No Item Selected</h3>
              <p className="text-sm text-muted-foreground">
                Select a {activeTab} from the list to manage its images
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Upload Section */}
              <div className="rounded-lg border p-4">
                <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
                  <FaUpload className="h-4 w-4" />
                  Upload Images
                </h3>

                <div className="border-2 border-dashed rounded-lg p-4 text-center">
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <FaImage className="mx-auto h-6 w-6 text-muted-foreground/50 mb-2" />
                  <p className="text-sm text-muted-foreground mb-3">
                    Drag and drop images or click to browse
                  </p>
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    variant="outline"
                    size="sm"
                    disabled={isUploading}
                  >
                    <FaPlus className="mr-2 h-3 w-3" />
                    Choose Files
                  </Button>
                </div>

                {/* Preview Selected Files */}
                {imagePreviews.length > 0 && (
                  <div className="mt-4">
                    <h4 className="text-sm font-medium mb-2">
                      Selected ({imagePreviews.length})
                    </h4>
                    <div className="grid grid-cols-4 gap-2">
                      {imagePreviews.map((preview, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={preview}
                            alt={`Preview ${index + 1}`}
                            className="w-full h-16 object-cover rounded-md"
                          />
                          <button
                            onClick={() => removeFile(index)}
                            className="absolute top-1 right-1 bg-destructive text-destructive-foreground p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <FaTimes className="h-2 w-2" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <Button
                      onClick={handleUpload}
                      className="mt-3 w-full"
                      size="sm"
                      disabled={isUploading}
                    >
                      {isUploading
                        ? "Uploading..."
                        : `Upload ${imagePreviews.length} Image(s)`}
                    </Button>
                  </div>
                )}
              </div>

              {/* Gallery Grid */}
              <div className="rounded-lg border p-4">
                <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
                  <FaImage className="h-4 w-4" />
                  Current Images ({gallery.length})
                </h3>

                {gallery.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    <FaImage className="mx-auto h-6 w-6 mb-2 opacity-50" />
                    <p>No images uploaded yet</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {gallery.map((item) => (
                      <div
                        key={item.id}
                        className="relative group rounded-md overflow-hidden border hover:shadow-md transition-shadow"
                      >
                        <div className="aspect-video relative">
                          <img
                            src={item.imageUrl}
                            alt={item.title || "Gallery image"}
                            className="w-full h-full object-cover"
                          />
                          {item.isPrimary && (
                            <div className="absolute top-1 left-1 bg-amber-500 text-white px-1.5 py-0.5 rounded text-xs font-medium flex items-center gap-1">
                              <FaStar className="h-2 w-2" />
                              Primary
                            </div>
                          )}
                        </div>
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                          <Button
                            onClick={() => handleDelete(item.id)}
                            variant="destructive"
                            size="sm"
                          >
                            <FaTrash className="mr-1 h-3 w-3" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
