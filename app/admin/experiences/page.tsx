"use client";

import { useState, useEffect, useRef } from "react";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaSearch,
  FaStar,
  FaMapMarkerAlt,
  FaUpload,
  FaImage,
  FaTimes,
  FaExternalLinkAlt,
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

interface Experience {
  id: number;
  title: string;
  description: string;
  category: string;
  image: string | null;
  images?: string[] | null;
  duration: string | null;
  price: number | string | null;
  rating: number | null;
  featured: boolean;
  destinationId?: number | null;
  latitude?: number | null;
  longitude?: number | null;
  mapLink?: string | null;
  googleMapsUrl?: string | null;
}

export default function AdminExperiencesPage() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const additionalImagesInputRef = useRef<HTMLInputElement>(null);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentExperience, setCurrentExperience] = useState<Experience | null>(
    null,
  );
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [additionalImages, setAdditionalImages] = useState<string[]>([]);
  const [uploadingAdditionalImage, setUploadingAdditionalImage] =
    useState(false);
  const [mediaItems, setMediaItems] = useState<any[]>([]);
  const [isCheckingDuplicate, setIsCheckingDuplicate] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "Cultural",
    duration: "",
    price: "",
    rating: "0",
    image: "",
    mapLink: "",
    latitude: "",
    longitude: "",
    featured: false,
    destinationId: "",
  });

  useEffect(() => {
    fetchExperiences();
    fetchDestinations();
  }, []);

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

  const fetchExperiences = async () => {
    try {
      const response = await fetch("/api/experiences");
      const data = await response.json();
      if (data.success) {
        setExperiences(data.data);
      }
    } catch (error) {
      console.error("Error fetching experiences:", error);
      toast({
        title: "Error",
        description: "Failed to fetch experiences",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenModal = (experience?: Experience) => {
    if (experience) {
      setIsEditing(true);
      setCurrentExperience(experience);
      setFormData({
        title: experience.title,
        description: experience.description,
        category: experience.category,
        duration: experience.duration || "",
        price: experience.price?.toString() || "",
        rating: experience.rating?.toString() || "0",
        image: experience.image || "",
        mapLink: experience.mapLink || experience.googleMapsUrl || "",
        latitude: experience.latitude?.toString() || "",
        longitude: experience.longitude?.toString() || "",
        featured: experience.featured,
        destinationId: experience.destinationId?.toString() || "",
      });
      setImagePreview(experience.image || "");
      setAdditionalImages(experience.images || []);
    } else {
      setIsEditing(false);
      setCurrentExperience(null);
      setFormData({
        title: "",
        description: "",
        category: "Cultural",
        duration: "",
        price: "",
        rating: "0",
        image: "",
        mapLink: "",
        latitude: "",
        longitude: "",
        featured: false,
        destinationId: "",
      });
      setImagePreview("");
      setAdditionalImages([]);
    }
    setUploadedImage(null);
    setMediaItems([]);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setIsEditing(false);
    setCurrentExperience(null);
    setUploadedImage(null);
    setImagePreview("");
    setAdditionalImages([]);
    setMediaItems([]);
    setFormData({
      title: "",
      description: "",
      category: "Cultural",
      duration: "",
      price: "",
      rating: "0",
      image: "",
      mapLink: "",
      latitude: "",
      longitude: "",
      featured: false,
      destinationId: "",
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 20 * 1024 * 1024) {
        toast({
          title: "Error",
          description: "Image size should be less than 20MB",
          variant: "destructive",
        });
        return;
      }

      if (!file.type.startsWith("image/")) {
        toast({
          title: "Error",
          description: "Please upload an image file",
          variant: "destructive",
        });
        return;
      }

      setUploadedImage(file);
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

  const checkForDuplicate = async (): Promise<boolean> => {
    try {
      const response = await fetch(
        `/api/experiences?checkDuplicate=true&title=${encodeURIComponent(
          formData.title.trim(),
        )}&category=${encodeURIComponent(formData.category)}`,
      );

      if (!response.ok) {
        throw new Error("Failed to check for duplicates");
      }

      const data = await response.json();
      return data.isDuplicate;
    } catch (error) {
      console.error("Error checking for duplicates:", error);
      // If we can't check, assume no duplicate to avoid blocking
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate price (must be >= 0, supporting free experiences)
    const price = formData.price ? parseFloat(formData.price) : 0;
    if (isNaN(price) || price < 0) {
      toast({
        title: "Invalid Price",
        description: "Price must be 0 or greater (use 0 for free experiences)",
        variant: "destructive",
      });
      return;
    }

    // Check for duplicates before submitting
    setIsCheckingDuplicate(true);
    toast({
      title: "Checking",
      description: "Checking for duplicate experiences...",
    });

    const isDuplicate = await checkForDuplicate();
    setIsCheckingDuplicate(false);

    if (isDuplicate) {
      toast({
        title: "Duplicate Found",
        description:
          "An experience with this title and category already exists. Please choose a different title or category.",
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

      const url = isEditing
        ? `/api/experiences/${currentExperience?.id}`
        : "/api/experiences";

      const method = isEditing ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description,
          category: formData.category,
          duration: formData.duration || null,
          price: formData.price ? parseFloat(formData.price) : null,
          rating: formData.rating ? parseFloat(formData.rating) : 0,
          image: imageUrl || null,
          images: additionalImages.length > 0 ? additionalImages : null,
          mapLink: formData.mapLink || null,
          latitude: formData.latitude ? parseFloat(formData.latitude) : null,
          longitude: formData.longitude ? parseFloat(formData.longitude) : null,
          featured: formData.featured,
          destinationId: formData.destinationId
            ? parseInt(formData.destinationId)
            : null,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast({
          title: "Success",
          description: isEditing
            ? "Experience updated successfully"
            : "Experience created successfully",
        });
        handleCloseModal();
        fetchExperiences();
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to save experience",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error saving experiences:", error);
      toast({
        title: "Error",
        description: "An error occurred while saving",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this experience?")) return;

    try {
      const response = await fetch(`/api/experiences/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast({
          title: "Success",
          description: "Experience deleted successfully",
        });
        fetchExperiences();
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to delete experience",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error deleting experiences:", error);
      toast({
        title: "Error",
        description: "An error occurred while deleting",
        variant: "destructive",
      });
    }
  };

  const filteredExperiences = experiences.filter(
    (exp) =>
      exp.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      exp.category.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Experiences</h1>
          <p className="text-sm text-muted-foreground">
            Manage tourism experiences and activities
          </p>
        </div>
        <Button onClick={() => handleOpenModal()} size="sm" className="h-9">
          <FaPlus className="mr-2 h-3 w-3" />
          Add Experience
        </Button>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-3">
        <div className="relative w-80">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search experiences..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 h-9"
          />
        </div>
        <span className="text-sm text-muted-foreground ml-auto">
          {filteredExperiences.length} experience
          {filteredExperiences.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Table */}
      <div className="rounded-lg border overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                Experience
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                Category
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                Duration
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                Rating
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                Price
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                Featured
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground uppercase">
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
                  Loading experiences...
                </td>
              </tr>
            ) : filteredExperiences.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-8 text-center text-muted-foreground"
                >
                  No experiences found
                </td>
              </tr>
            ) : (
              filteredExperiences.map((experience) => (
                <tr key={experience.id} className="hover:bg-muted/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        className="h-10 w-10 rounded-md object-cover"
                        src={experience.image || "/placeholder.jpg"}
                        alt={experience.title}
                      />
                      <div>
                        <p className="text-sm font-medium">
                          {experience.title}
                        </p>
                        <p className="text-xs text-muted-foreground line-clamp-1 max-w-[200px]">
                          {generateExcerpt(experience.description || "", 120)}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700">
                      {experience.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {experience.duration || "N/A"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 text-sm">
                      <FaStar className="h-3 w-3 text-amber-500" />
                      {experience.rating?.toFixed(1) || "0.0"}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm font-medium">
                    ${experience.price || "0"}
                  </td>
                  <td className="px-4 py-3">
                    {experience.featured ? (
                      <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-700">
                        Yes
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-muted text-muted-foreground">
                        No
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleOpenModal(experience)}
                        className="h-8 w-8 p-0"
                      >
                        <FaEdit className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(experience.id)}
                        className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                      >
                        <FaTrash className="h-3.5 w-3.5" />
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
              {isEditing ? "Edit Experience" : "Add New Experience"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="title">Experience Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                placeholder="e.g., Khmer Cooking Class"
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
                placeholder="Describe the experience..."
                rows={4}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) =>
                    setFormData({ ...formData, category: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Cultural">Cultural</SelectItem>
                    <SelectItem value="Culinary">Culinary</SelectItem>
                    <SelectItem value="Adventure">Adventure</SelectItem>
                    <SelectItem value="Relaxation">Relaxation</SelectItem>
                    <SelectItem value="Photography">Photography</SelectItem>
                    <SelectItem value="Nature">Nature</SelectItem>
                    <SelectItem value="Shopping">Shopping</SelectItem>
                    <SelectItem value="Wellness">Wellness</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="duration">Duration</Label>
                <Input
                  id="duration"
                  value={formData.duration}
                  onChange={(e) =>
                    setFormData({ ...formData, duration: e.target.value })
                  }
                  placeholder="e.g., 3 hours, Half day"
                />
              </div>
            </div>

            {/* Destination Section */}
            <div className="space-y-3 p-4 bg-gray-50 rounded-lg border">
              <div className="flex items-center gap-2">
                <FaMapMarkerAlt className="text-cambodia-500" />
                <Label className="font-semibold">Location</Label>
              </div>

              <div className="space-y-2">
                <Label htmlFor="destinationId">Link to Destination</Label>
                <Select
                  value={formData.destinationId || "none"}
                  onValueChange={(value) =>
                    setFormData({
                      ...formData,
                      destinationId: value === "none" ? "" : value,
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select destination (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {destinations.map((dest) => (
                      <SelectItem key={dest.id} value={dest.id.toString()}>
                        {dest.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="rating">Rating (0-5)</Label>
                <Input
                  id="rating"
                  type="number"
                  step="0.1"
                  min="0"
                  max="5"
                  value={formData.rating}
                  onChange={(e) =>
                    setFormData({ ...formData, rating: e.target.value })
                  }
                  placeholder="4.5"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">Price ($)</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: e.target.value })
                  }
                  placeholder="50.00"
                />
              </div>
            </div>

            {/* Main Image Upload */}
            <div className="space-y-2">
              <Label>Main Image</Label>
              <div className="space-y-2">
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 h-9"
                  >
                    <FaUpload className="mr-2 h-3.5 w-3.5" />
                    Upload Image
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    aria-label="Upload main image"
                  />
                </div>

                <div className="relative flex items-center">
                  <div className="flex-grow border-t border-gray-300"></div>
                  <span className="px-2 text-xs text-gray-500">OR</span>
                  <div className="flex-grow border-t border-gray-300"></div>
                </div>

                <Input
                  id="image"
                  value={formData.image}
                  onChange={(e) => {
                    setFormData({ ...formData, image: e.target.value });
                    setImagePreview(e.target.value);
                    setUploadedImage(null);
                  }}
                  placeholder="Enter image URL"
                  className="h-9"
                />

                {imagePreview && (
                  <div className="relative mt-2">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-40 object-cover rounded-lg border"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "/placeholder.jpg";
                      }}
                    />
                    {uploadedImage && (
                      <div className="absolute top-2 left-2 bg-orange-600 text-white px-2 py-1 rounded-md text-xs flex items-center gap-1">
                        <FaImage className="h-3 w-3" />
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
                      className="absolute top-2 right-2 bg-red-600 text-white p-1.5 rounded-full hover:bg-red-700"
                      aria-label="Remove image"
                    >
                      <FaTimes className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Additional Images Gallery */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Gallery Images ({additionalImages.length})</Label>
                <span className="text-xs text-gray-500">Max 10 at once</span>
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
                    <FaExternalLinkAlt className="w-2.5 h-2.5" />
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

            {/* Google Maps Link */}
            <div className="space-y-2 p-4 bg-orange-50 rounded-lg border border-orange-200">
              <div className="flex items-center gap-2">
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
                className="h-9"
              />
              <p className="text-xs text-gray-600">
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
                className="w-4 h-4 text-orange-600 bg-gray-100 border-gray-300 rounded focus:ring-orange-500"
              />
              <Label htmlFor="featured" className="cursor-pointer">
                Featured Experience
              </Label>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleCloseModal}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-orange-600 hover:bg-orange-700"
                disabled={isCheckingDuplicate}
              >
                {isCheckingDuplicate
                  ? "Checking..."
                  : isEditing
                    ? "Update Experience"
                    : "Create Experience"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
