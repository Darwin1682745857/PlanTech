"use client";

import { useState, useEffect, useRef } from "react";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaSearch,
  FaUpload,
  FaImage,
  FaTimes,
  FaMapMarkerAlt,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { generateExcerpt } from "@/lib/blog-content-utils";
import { MediaUploadManager } from "@/components/admin/media-upload-manager";

interface Destination {
  id: number;
  name: string;
}

interface Tour {
  id: number;
  title: string;
  description: string;
  destinationId: number;
  destination?: Destination;
  duration: string;
  price: number | string;
  maxGroupSize: number | null;
  difficulty: string | null;
  image: string | null;
  images?: string[] | null;
  featured: boolean;
  latitude?: number | null;
  longitude?: number | null;
  mapLink?: string | null;
  googleMapsUrl?: string | null;
}

export default function ToursPage() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const additionalImagesInputRef = useRef<HTMLInputElement>(null);
  const [tours, setTours] = useState<Tour[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "featured" | "regular"
  >("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentTour, setCurrentTour] = useState<Tour | null>(null);
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [mediaItems, setMediaItems] = useState<any[]>([]);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [additionalImages, setAdditionalImages] = useState<string[]>([]);
  const [uploadingAdditionalImage, setUploadingAdditionalImage] =
    useState(false);
  const [formData, setFormData] = useState<{
    id?: number;
    title: string;
    description: string;
    destinationId: string;
    duration: string;
    price: string;
    maxGroupSize: string;
    difficulty: string;
    image: string;
    mapLink: string;
    latitude: string;
    longitude: string;
    featured: boolean;
  }>({
    title: "",
    description: "",
    destinationId: "",
    duration: "",
    price: "",
    maxGroupSize: "",
    difficulty: "moderate",
    image: "",
    mapLink: "",
    latitude: "",
    longitude: "",
    featured: false,
  });

  useEffect(() => {
    fetchTours();
    fetchDestinations();
  }, []);

  const fetchTours = async () => {
    try {
      const response = await fetch("/api/tours");
      const data = await response.json();
      if (data.success) {
        setTours(data.data);
      }
    } catch (error) {
      console.error("Error fetching tours:", error);
      toast({
        title: "Error",
        description: "Failed to fetch tours",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchDestinations = async () => {
    try {
      const response = await fetch("/api/destinations");
      const data = await response.json();
      if (data.success) {
        setDestinations(data.data);
      }
    } catch (error) {
      console.error("Error fetching destinations:", error);
    }
  };

  const handleOpenModal = (tour?: Tour) => {
    if (tour) {
      setIsEditing(true);
      setCurrentTour(tour);
      setFormData({
        id: tour.id,
        title: tour.title,
        description: tour.description,
        destinationId: tour.destinationId?.toString() || "",
        duration: tour.duration,
        price: tour.price?.toString() || "",
        maxGroupSize: tour.maxGroupSize?.toString() || "",
        difficulty: tour.difficulty || "moderate",
        image: tour.image || "",
        mapLink: tour.mapLink || tour.googleMapsUrl || "",
        latitude: tour.latitude?.toString() || "",
        longitude: tour.longitude?.toString() || "",
        featured: tour.featured,
      });
      setImagePreview(tour.image || "");
      setAdditionalImages(tour.images || []);
    } else {
      setIsEditing(false);
      setCurrentTour(null);
      setFormData({
        title: "",
        description: "",
        destinationId: "",
        duration: "",
        price: "",
        maxGroupSize: "",
        difficulty: "moderate",
        image: "",
        mapLink: "",
        latitude: "",
        longitude: "",
        featured: false,
      });
      setImagePreview("");
      setAdditionalImages([]);
    }
    setUploadedImage(null);
    setMediaItems([]); // Reset media items - MediaUploadManager will load them
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setIsEditing(false);
    setCurrentTour(null);
    setUploadedImage(null);
    setImagePreview("");
    setAdditionalImages([]);
    setMediaItems([]); // Reset media items
    setFormData({
      title: "",
      description: "",
      destinationId: "",
      duration: "",
      price: "",
      maxGroupSize: "",
      difficulty: "moderate",
      image: "",
      mapLink: "",
      latitude: "",
      longitude: "",
      featured: false,
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file size (max 5MB)
      if (file.size > 20 * 1024 * 1024) {
        toast({
          title: "Error",
          description: "Image size should be less than 20MB",
          variant: "destructive",
        });
        return;
      }

      // Check file type
      if (!file.type.startsWith("image/")) {
        toast({
          title: "Error",
          description: "Please upload an image file",
          variant: "destructive",
        });
        return;
      }

      setUploadedImage(file);

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadImageToServer = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Failed to upload image");
    }

    const data = await response.json();
    return data.url;
  };

  const handleAdditionalImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const maxFiles = 10;
    const filesToUpload = Array.from(files).slice(0, maxFiles);

    if (files.length > maxFiles) {
      toast({
        title: "Notice",
        description: `Maximum ${maxFiles} images at once. First ${maxFiles} selected.`,
      });
    }

    for (const file of filesToUpload) {
      if (file.size > 20 * 1024 * 1024) {
        toast({
          title: "Error",
          description: `${file.name}: File too large (max 20MB)`,
          variant: "destructive",
        });
        return;
      }

      if (!file.type.startsWith("image/")) {
        toast({
          title: "Error",
          description: `${file.name}: Not an image file`,
          variant: "destructive",
        });
        return;
      }
    }

    try {
      setUploadingAdditionalImage(true);
      const uploadPromises = filesToUpload.map((file) =>
        uploadImageToServer(file),
      );
      const uploadedUrls = await Promise.all(uploadPromises);

      setAdditionalImages((prev) => [...prev, ...uploadedUrls]);
      toast({
        title: "Success",
        description: `${uploadedUrls.length} image(s) uploaded successfully`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to upload one or more images",
        variant: "destructive",
      });
    } finally {
      setUploadingAdditionalImage(false);
      if (additionalImagesInputRef.current) {
        additionalImagesInputRef.current.value = "";
      }
    }
  };

  const handleRemoveAdditionalImage = (index: number) => {
    setAdditionalImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddImageUrl = () => {
    const url = prompt("Enter image URL:");
    if (url && url.trim()) {
      setAdditionalImages((prev) => [...prev, url.trim()]);
    }
  };

  const [isCheckingDuplicate, setIsCheckingDuplicate] = useState(false);

  const checkForDuplicate = async (
    title: string,
    destinationId: string,
    excludeId?: number,
  ): Promise<boolean> => {
    if (!title.trim() || !destinationId) return false;

    try {
      const response = await fetch(`/api/tours?limit=50`);
      const data = await response.json();

      if (data.success) {
        const duplicate = data.data.find(
          (tour: Tour) =>
            tour.title.toLowerCase() === title.trim().toLowerCase() &&
            tour.destinationId === parseInt(destinationId) &&
            (!excludeId || tour.id !== excludeId),
        );
        return !!duplicate;
      }
      return false;
    } catch (error) {
      console.error("Error checking for duplicates:", error);
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate price (must be >= 0, supporting free tours)
    const price = parseFloat(formData.price);
    if (isNaN(price) || price < 0) {
      toast({
        title: "Invalid Price",
        description: "Price must be 0 or greater (use 0 for free tours)",
        variant: "destructive",
      });
      return;
    }

    // Check for duplicates before submitting
    setIsCheckingDuplicate(true);
    const isDuplicate = await checkForDuplicate(
      formData.title,
      formData.destinationId,
      isEditing ? currentTour?.id : undefined,
    );
    setIsCheckingDuplicate(false);

    if (isDuplicate) {
      toast({
        title: "Duplicate Found",
        description: `A tour with the title "${formData.title}" already exists for the selected destination. Please use a different title.`,
        variant: "destructive",
      });
      return;
    }

    try {
      let imageUrl = formData.image;

      // Upload image if a new file was selected
      if (uploadedImage) {
        toast({
          title: "Uploading",
          description: "Uploading image...",
        });
        imageUrl = await uploadImageToServer(uploadedImage);
      }

      const url = isEditing ? `/api/tours/${currentTour?.id}` : "/api/tours";

      const method = isEditing ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          destinationId: parseInt(formData.destinationId),
          duration: formData.duration,
          price: parseFloat(formData.price) || 0,
          maxGroupSize: formData.maxGroupSize
            ? parseInt(formData.maxGroupSize)
            : null,
          difficulty: formData.difficulty || null,
          image: imageUrl || null,
          images: additionalImages.length > 0 ? additionalImages : null,
          mapLink: formData.mapLink || null,
          latitude: formData.latitude ? parseFloat(formData.latitude) : null,
          longitude: formData.longitude ? parseFloat(formData.longitude) : null,
          featured: formData.featured,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // If creating a new tour, update formData with the new ID for immediate gallery upload
        if (!isEditing && data.data && data.data.id) {
          setFormData((prev) => ({ ...prev, id: data.data.id }));
          setCurrentTour(data.data);
          setIsEditing(true); // Switch to edit mode to allow gallery uploads

          // Keep modal open and show success message
          toast({
            title: "Success",
            description:
              "Tour created! Now you can add images to your gallery.",
          });
        } else {
          toast({
            title: "Success",
            description: isEditing
              ? "Tour updated successfully"
              : "Tour created successfully",
          });
          handleCloseModal();
          fetchTours();
        }
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to save tour",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error saving tours:", error);
      toast({
        title: "Error",
        description: "An error occurred while saving",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: number) => {
    if (
      !confirm(
        "Are you sure you want to delete this tour? This will also delete all associated bookings.",
      )
    )
      return;

    try {
      const response = await fetch(`/api/tours/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast({
          title: "Success",
          description: "Tour deleted successfully",
        });
        fetchTours();
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to delete tour",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error deleting tours:", error);
      toast({
        title: "Error",
        description: "An error occurred while deleting",
        variant: "destructive",
      });
    }
  };

  const filteredTours = tours.filter((tour) => {
    const matchesSearch =
      tour.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tour.description.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all"
        ? true
        : statusFilter === "featured"
          ? tour.featured
          : !tour.featured;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="p-6 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Tours</h1>
          <p className="text-sm text-muted-foreground">
            Manage your tour packages
          </p>
        </div>
        <Button
          size="sm"
          className="bg-primary hover:bg-primary/90"
          onClick={() => handleOpenModal()}
        >
          <FaPlus className="mr-2 h-3.5 w-3.5" />
          Add Tour
        </Button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative w-full sm:w-80">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-3.5 w-3.5" />
            <Input
              type="text"
              placeholder="Search tours..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 h-9"
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant={statusFilter === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("all")}
              className="h-9"
            >
              All
            </Button>
            <Button
              variant={statusFilter === "featured" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("featured")}
              className="h-9"
            >
              Featured
            </Button>
            <Button
              variant={statusFilter === "regular" ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter("regular")}
              className="h-9"
            >
              Regular
            </Button>
          </div>
        </div>
        <div className="text-sm text-muted-foreground">
          {filteredTours.length} tour{filteredTours.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Table */}
      <div className="border rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-muted/50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Tour
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Destination
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Duration
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Difficulty
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Price
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Status
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {isLoading ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-8 text-center text-muted-foreground"
                >
                  Loading tours...
                </td>
              </tr>
            ) : filteredTours.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-8 text-center text-muted-foreground"
                >
                  No tours found
                </td>
              </tr>
            ) : (
              filteredTours.map((tour) => (
                <tr key={tour.id} className="hover:bg-muted/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        className="h-10 w-10 rounded-md object-cover"
                        src={tour.image || "/placeholder.jpg"}
                        alt={tour.title}
                      />
                      <div className="min-w-0">
                        <div className="font-medium text-sm truncate">
                          {tour.title}
                        </div>
                        <div className="text-xs text-muted-foreground truncate max-w-[180px]">
                          {generateExcerpt(tour.description || "", 100)}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {tour.destination?.name ||
                      `Destination ${tour.destinationId}`}
                  </td>
                  <td className="px-4 py-3 text-sm">{tour.duration}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                        tour.difficulty === "easy"
                          ? "bg-green-100 text-green-700"
                          : tour.difficulty === "moderate"
                            ? "bg-yellow-100 text-yellow-700"
                            : tour.difficulty === "challenging"
                              ? "bg-red-100 text-red-700"
                              : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {tour.difficulty || "N/A"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm font-medium">
                    ${tour.price}
                  </td>
                  <td className="px-4 py-3">
                    {tour.featured ? (
                      <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-primary/10 text-primary">
                        Featured
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-muted text-muted-foreground">
                        Regular
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleOpenModal(tour)}
                        className="h-8 w-8 hover:bg-muted"
                      >
                        <FaEdit className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(tour.id)}
                        className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive"
                      >
                        <FaTrash className="h-3 w-3" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {isEditing ? "Edit Tour" : "Add New Tour"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="title">Tour Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                placeholder="e.g., Angkor Wat Sunrise Tour"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Describe the tour experience..."
                rows={4}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="destination">Destination *</Label>
                <Select
                  value={formData.destinationId}
                  onValueChange={(value) =>
                    setFormData({ ...formData, destinationId: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select destination" />
                  </SelectTrigger>
                  <SelectContent>
                    {destinations.map((dest) => (
                      <SelectItem key={dest.id} value={dest.id.toString()}>
                        {dest.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="duration">Duration *</Label>
                <Input
                  id="duration"
                  value={formData.duration}
                  onChange={(e) =>
                    setFormData({ ...formData, duration: e.target.value })
                  }
                  placeholder="e.g., 3 days"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price">Price ($) *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: e.target.value })
                  }
                  placeholder="99.00"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="maxGroupSize">Max Group Size</Label>
                <Input
                  id="maxGroupSize"
                  type="number"
                  min="1"
                  value={formData.maxGroupSize}
                  onChange={(e) =>
                    setFormData({ ...formData, maxGroupSize: e.target.value })
                  }
                  placeholder="10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="difficulty">Difficulty Level</Label>
              <Select
                value={formData.difficulty}
                onValueChange={(value) =>
                  setFormData({ ...formData, difficulty: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="easy">Easy</SelectItem>
                  <SelectItem value="moderate">Moderate</SelectItem>
                  <SelectItem value="challenging">Challenging</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="image">Image</Label>
              <div className="space-y-3">
                {/* Image Upload Button */}
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1"
                  >
                    <FaUpload className="mr-2" />
                    Upload Image
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    aria-label="Upload image file"
                  />
                </div>

                {/* Or divider */}
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">or</span>
                  </div>
                </div>

                {/* Image URL Input */}
                <Input
                  id="image"
                  value={formData.image}
                  onChange={(e) => {
                    setFormData({ ...formData, image: e.target.value });
                    setImagePreview(e.target.value);
                    setUploadedImage(null);
                  }}
                  placeholder="Enter image URL"
                />

                {/* Image Preview */}
                {imagePreview && (
                  <div className="relative mt-3">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-48 object-cover rounded-lg border-2 border-orange-200"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "/placeholder.jpg";
                      }}
                    />
                    {uploadedImage && (
                      <div className="absolute top-2 left-2 bg-orange-600 text-white px-2 py-1 rounded-md text-xs flex items-center gap-1">
                        <FaImage />
                        New Upload
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setImagePreview("");
                        setFormData({ ...formData, image: "" });
                        setUploadedImage(null);
                      }}
                      className="absolute top-2 right-2 bg-red-600 text-white p-2 rounded-full hover:bg-red-700"
                      aria-label="Remove image"
                    >
                      <FaTimes />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Additional Images Gallery */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>
                  Additional Gallery Images ({additionalImages.length})
                </Label>
                <span className="text-xs text-gray-500">
                  Quick add (Max 10)
                </span>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => additionalImagesInputRef.current?.click()}
                  disabled={uploadingAdditionalImage}
                  className="flex-1 h-9"
                >
                  {uploadingAdditionalImage ? (
                    <>⏳ Uploading...</>
                  ) : (
                    <>
                      <FaUpload className="mr-2 h-3.5 w-3.5" />
                      Add Images
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddImageUrl}
                  className="h-9"
                  title="Add image by URL"
                >
                  <FaImage className="h-3.5 w-3.5" />
                </Button>
                <input
                  ref={additionalImagesInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleAdditionalImageUpload}
                  className="hidden"
                  aria-label="Upload additional images"
                />
              </div>

              {additionalImages.length > 0 && (
                <div className="grid grid-cols-4 gap-2 mt-2">
                  {additionalImages.map((img, index) => (
                    <div key={index} className="relative group aspect-square">
                      <img
                        src={img}
                        alt={`Gallery ${index + 1}`}
                        className="w-full h-full object-cover rounded border"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "/placeholder.jpg";
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveAdditionalImage(index)}
                        className="absolute -top-1 -right-1 bg-red-600 text-white p-1 rounded-full hover:bg-red-700 opacity-0 group-hover:opacity-100 transition-opacity"
                        aria-label={`Remove image ${index + 1}`}
                      >
                        <FaTimes className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Media Gallery Management */}
            <div className="space-y-2 pt-4 border-t">
              <Label>Photo & Video Gallery (Advanced)</Label>
              <p className="text-sm text-gray-500 mb-4">
                Upload multiple images and videos to showcase this tour
              </p>
              <MediaUploadManager
                referenceType="tour"
                referenceId={isEditing ? formData.id : undefined}
                existingMedia={mediaItems}
                onMediaUpdate={setMediaItems}
              />
            </div>

            {/* GPS Coordinates */}
            <div className="space-y-3 p-4 bg-gray-50 rounded-lg border">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FaMapMarkerAlt className="text-orange-600" />
                  <Label className="font-semibold">GPS Coordinates</Label>
                </div>
                {formData.latitude && formData.longitude && (
                  <a
                    href={`https://www.google.com/maps?q=${formData.latitude},${formData.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-orange-600 hover:underline"
                  >
                    <span className="h-2.5 w-2.5">🗺️</span>
                    View on Map
                  </a>
                )}
              </div>

              <div className="space-y-2">
                <Label className="text-xs text-gray-600">
                  📍 Paste from Google Maps (e.g., "13.4125, 103.8670")
                </Label>
                <Input
                  placeholder="Paste coordinates: 13.4125, 103.8670"
                  className="h-9 font-mono text-sm"
                  onPaste={(e) => {
                    const text = e.clipboardData.getData("text");
                    const match = text.match(
                      /(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)/,
                    );
                    if (match) {
                      e.preventDefault();
                      setFormData((prev) => ({
                        ...prev,
                        latitude: match[1],
                        longitude: match[2],
                      }));
                      toast({
                        title: "Coordinates Parsed",
                        description: `Lat: ${match[1]}, Lng: ${match[2]}`,
                      });
                    }
                  }}
                />
              </div>

              <div className="relative flex items-center">
                <div className="flex-grow border-t border-gray-300"></div>
                <span className="px-2 text-xs text-gray-500">
                  OR ENTER MANUALLY
                </span>
                <div className="flex-grow border-t border-gray-300"></div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label htmlFor="latitude" className="text-xs text-gray-600">
                    Latitude
                  </Label>
                  <Input
                    id="latitude"
                    type="number"
                    step="0.000001"
                    value={formData.latitude}
                    onChange={(e) =>
                      setFormData({ ...formData, latitude: e.target.value })
                    }
                    placeholder="13.4125"
                    className="h-9 font-mono text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="longitude" className="text-xs text-gray-600">
                    Longitude
                  </Label>
                  <Input
                    id="longitude"
                    type="number"
                    step="0.000001"
                    value={formData.longitude}
                    onChange={(e) =>
                      setFormData({ ...formData, longitude: e.target.value })
                    }
                    placeholder="103.8670"
                    className="h-9 font-mono text-sm"
                  />
                </div>
              </div>

              <p className="text-xs text-gray-600 bg-white rounded p-2">
                💡 <span className="font-medium">How to get coordinates:</span>{" "}
                Open Google Maps → Search location → Right-click on pin → Copy
                coordinates
              </p>
            </div>

            {/* Google Maps Location */}
            <div className="space-y-2 p-4 bg-orange-50 rounded-lg border border-orange-200">
              <div className="flex items-center gap-2 mb-2">
                <FaMapMarkerAlt className="text-orange-600" />
                <Label
                  htmlFor="mapLink"
                  className="font-semibold text-orange-900"
                >
                  Google Maps Share Link
                </Label>
              </div>
              <Input
                id="mapLink"
                value={formData.mapLink}
                onChange={(e) =>
                  setFormData({ ...formData, mapLink: e.target.value })
                }
                placeholder="e.g., https://maps.app.goo.gl/3M9kLjZPekubKLz67"
              />
              <p className="text-xs text-gray-600 mt-1">
                Paste the share link from Google Maps. Open Google Maps → Find
                location → Click Share → Copy link
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="featured"
                checked={formData.featured}
                onChange={(e) =>
                  setFormData({ ...formData, featured: e.target.checked })
                }
                className="h-4 w-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                aria-label="Mark as Featured Tour"
              />
              <Label htmlFor="featured" className="cursor-pointer">
                Mark as Featured Tour
              </Label>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleCloseModal}
                disabled={isCheckingDuplicate}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-orange-600 hover:bg-orange-700"
                disabled={isCheckingDuplicate}
              >
                {isCheckingDuplicate ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Checking...
                  </>
                ) : isEditing ? (
                  "Update Tour"
                ) : (
                  "Create Tour"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
