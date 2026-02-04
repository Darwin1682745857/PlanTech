"use client";

import { useState, useEffect, useRef } from "react";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaSearch,
  FaTimes,
  FaUpload,
  FaImage,
  FaChevronLeft,
  FaChevronRight,
  FaEllipsisV,
  FaStar,
  FaMapMarkerAlt,
  FaExternalLinkAlt,
} from "react-icons/fa";
import { PageSpinner, LoadingSpinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import MyEditor from "@/components/Editor";
import { generateExcerpt } from "@/lib/blog-content-utils";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { LocationMap } from "@/components/ui/location-map";
import { useToast } from "@/hooks/use-toast";
import { Coffee } from "lucide-react";

interface Destination {
  id: number;
  name: string;
  slug?: string | null;
  description: string;
  location: string;
  provinceId?: number | null;
  provinceName?: string | null;
  category: string;
  rating: number | null;
  price: number | string;
  image: string | null;
  images?: string[] | null;
  featured?: boolean;
  isActive?: boolean;
  reviewCount?: number;
  latitude?: number | null;
  longitude?: number | null;
  createdAt?: string;
  updatedAt?: string;
}

interface Province {
  id: number;
  provinceCode: string;
  provinceKh: string;
  provinceEn: string;
}

interface DestinationFormState {
  name: string;
  description: string;
  category: string;
  rating: string;
  price: string;
  image: string;
  provinceId: string;
  locationVillage: string;
  locationCommune: string;
  locationDistrict: string;
  locationReference: string;
  locationSummary: string;
  latitude: string;
  longitude: string;
}

interface ParsedLocationFields {
  village: string;
  commune: string;
  district: string;
  reference: string;
}

const createInitialFormState = (): DestinationFormState => ({
  name: "",
  description: "",
  category: "temple",
  rating: "0",
  price: "",
  image: "",
  provinceId: "",
  locationVillage: "",
  locationCommune: "",
  locationDistrict: "",
  locationReference: "",
  locationSummary: "",
  latitude: "",
  longitude: "",
});

const buildLocationSummary = (
  data: DestinationFormState,
  provinceName?: string,
) => {
  const provinceLabel = provinceName?.trim() ?? "";
  const segments = [
    data.locationVillage.trim(),
    data.locationCommune.trim(),
    data.locationDistrict.trim(),
    provinceLabel,
  ].filter(Boolean);

  const joined = segments.join(", ");
  const reference = data.locationReference.trim();

  if (joined && reference) {
    return `${joined} - ${reference}`;
  }

  if (reference) {
    return reference;
  }

  return joined;
};

const parseExistingLocation = (raw?: string | null): ParsedLocationFields => {
  if (!raw) {
    return {
      village: "",
      commune: "",
      district: "",
      reference: "",
    };
  }

  const [corePart, referencePart] = raw.split(" - ");
  const tokens = corePart
    ? corePart
        .split(",")
        .map((token) => token.trim())
        .filter(Boolean)
    : [];

  let village = "";
  let commune = "";
  let district = "";

  if (tokens.length >= 3) {
    village = tokens[0] ?? "";
    commune = tokens[1] ?? "";
    district = tokens[2] ?? "";
  } else if (tokens.length === 2) {
    village = tokens[0] ?? "";
    district = tokens[1] ?? "";
  } else if (tokens.length === 1) {
    district = tokens[0] ?? "";
  }

  return {
    village,
    commune,
    district,
    reference: referencePart ? referencePart.trim() : "",
  };
};

export default function DestinationsPage() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const additionalImagesInputRef = useRef<HTMLInputElement>(null);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentDestination, setCurrentDestination] =
    useState<Destination | null>(null);
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [additionalImages, setAdditionalImages] = useState<string[]>([]);
  const [uploadingAdditionalImage, setUploadingAdditionalImage] =
    useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Filter states
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const [formData, setFormData] = useState<DestinationFormState>(
    createInitialFormState(),
  );
  const [autoGenerateLocation, setAutoGenerateLocation] = useState(true);

  useEffect(() => {
    fetchDestinations();
    fetchProvinces();
  }, []);

  useEffect(() => {
    if (!autoGenerateLocation) return;

    setFormData((prev) => {
      const provinceLabel =
        provinces.find((province) => province.id.toString() === prev.provinceId)
          ?.provinceEn ?? "";
      const generatedSummary = buildLocationSummary(prev, provinceLabel);

      if (generatedSummary === prev.locationSummary) {
        return prev;
      }

      return { ...prev, locationSummary: generatedSummary };
    });
  }, [
    autoGenerateLocation,
    formData.locationVillage,
    formData.locationCommune,
    formData.locationDistrict,
    formData.locationReference,
    formData.provinceId,
    provinces,
  ]);

  const fetchProvinces = async () => {
    try {
      const response = await fetch("/api/provinces");
      const data = await response.json();
      if (data.success) {
        setProvinces(data.data);
      }
    } catch (error) {
      console.error("Error fetching provinces:", error);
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
      toast({
        title: "Error",
        description: "Failed to fetch destinations",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenModal = (destination?: Destination) => {
    if (destination) {
      const parsedLocation = parseExistingLocation(destination.location);
      const initialState = createInitialFormState();
      setIsEditing(true);
      setCurrentDestination(destination);
      setFormData({
        ...initialState,
        name: destination.name,
        description: destination.description,
        category: destination.category,
        rating: destination.rating?.toString() || "0",
        price: destination.price?.toString() || "",
        image: destination.image || "",
        provinceId: destination.provinceId?.toString() || "",
        locationVillage: parsedLocation.village,
        locationCommune: parsedLocation.commune,
        locationDistrict: parsedLocation.district,
        locationReference: parsedLocation.reference,
        locationSummary: destination.location || "",
        latitude: destination.latitude?.toString() || "",
        longitude: destination.longitude?.toString() || "",
      });
      setAutoGenerateLocation(!destination.location);
      setImagePreview(destination.image || "");
      setAdditionalImages(destination.images || []);
    } else {
      setIsEditing(false);
      setCurrentDestination(null);
      setFormData(createInitialFormState());
      setAutoGenerateLocation(true);
      setImagePreview("");
      setAdditionalImages([]);
    }
    setUploadedImage(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setIsEditing(false);
    setCurrentDestination(null);
    setUploadedImage(null);
    setImagePreview("");
    setAdditionalImages([]);
    setFormData(createInitialFormState());
    setAutoGenerateLocation(true);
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

    // Validate all files first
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
      // Reset file input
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
    name: string,
    location: string,
    excludeId?: number,
  ): Promise<boolean> => {
    if (!name.trim() || !location.trim()) return false;

    try {
      const response = await fetch(
        `/api/destinations?search=${encodeURIComponent(name.trim())}&limit=50`,
      );
      const data = await response.json();

      if (data.success) {
        const duplicate = data.data.find(
          (dest: Destination) =>
            dest.name.toLowerCase() === name.trim().toLowerCase() &&
            dest.location.toLowerCase() === location.trim().toLowerCase() &&
            (!excludeId || dest.id !== excludeId),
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

    // Validate price (must be >= 0, supporting free destinations)
    const price = parseFloat(formData.price);
    if (isNaN(price) || price < 0) {
      toast({
        title: "Invalid Price",
        description: "Price must be 0 or greater (use 0 for free destinations)",
        variant: "destructive",
      });
      return;
    }

    const provinceLabel = formData.provinceId
      ? (provinces.find(
          (province) => province.id.toString() === formData.provinceId,
        )?.provinceEn ?? "")
      : "";
    const generatedLocation = buildLocationSummary(formData, provinceLabel);
    const normalizedLocation = (
      autoGenerateLocation ? generatedLocation : formData.locationSummary
    ).trim();

    if (!normalizedLocation) {
      toast({
        title: "Missing Location",
        description:
          "Please provide a complete location summary or fill in the structured address fields.",
        variant: "destructive",
      });
      return;
    }

    // Check for duplicates before submitting
    setIsCheckingDuplicate(true);
    const isDuplicate = await checkForDuplicate(
      formData.name,
      normalizedLocation,
      isEditing ? currentDestination?.id : undefined,
    );
    setIsCheckingDuplicate(false);

    if (isDuplicate) {
      toast({
        title: "Duplicate Found",
        description: `A destination with the name "${formData.name}" already exists in ${normalizedLocation}. Please use a different name or location.`,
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
        ? `/api/destinations/${currentDestination?.id}`
        : "/api/destinations";

      const method = isEditing ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          location: normalizedLocation,
          provinceId: formData.provinceId
            ? parseInt(formData.provinceId)
            : null,
          category: formData.category,
          rating: parseFloat(formData.rating) || 0,
          price: parseFloat(formData.price) || 0,
          image: imageUrl || null,
          images: additionalImages.length > 0 ? additionalImages : null, // Save gallery images
          latitude: formData.latitude ? parseFloat(formData.latitude) : null,
          longitude: formData.longitude ? parseFloat(formData.longitude) : null,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast({
          title: "Success",
          description: isEditing
            ? "Destination updated successfully"
            : "Destination created successfully",
        });
        handleCloseModal();
        fetchDestinations();
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to save destination",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error saving destinations:", error);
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
        "Are you sure you want to delete this destination? This will also delete all associated tours.",
      )
    )
      return;

    try {
      const response = await fetch(`/api/destinations/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast({
          title: "Success",
          description: "Destination deleted successfully",
        });
        fetchDestinations();
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to delete destination",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error deleting destinations:", error);
      toast({
        title: "Error",
        description: "An error occurred while deleting",
        variant: "destructive",
      });
    }
  };

  // Enhanced filtering and sorting
  const filteredAndSortedDestinations = destinations
    .filter((dest) => {
      const matchesSearch =
        dest.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        dest.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        dest.description.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory =
        categoryFilter === "all" || dest.category === categoryFilter;

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      let aValue: string | number = "";
      let bValue: string | number = "";

      switch (sortBy) {
        case "name":
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case "location":
          aValue = a.location.toLowerCase();
          bValue = b.location.toLowerCase();
          break;
        case "rating":
          aValue = a.rating || 0;
          bValue = b.rating || 0;
          break;
        case "price":
          aValue = Number(a.price) || 0;
          bValue = Number(b.price) || 0;
          break;
        case "category":
          aValue = a.category.toLowerCase();
          bValue = b.category.toLowerCase();
          break;
        default:
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
      }

      if (typeof aValue === "string" && typeof bValue === "string") {
        return sortOrder === "asc"
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      return sortOrder === "asc"
        ? (aValue as number) - (bValue as number)
        : (bValue as number) - (aValue as number);
    });

  // Pagination calculations
  const totalItems = filteredAndSortedDestinations.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentDestinations = filteredAndSortedDestinations.slice(
    startIndex,
    endIndex,
  );

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, categoryFilter, sortBy, sortOrder]);

  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };

  const getCategoryVariant = (
    category: string,
  ): "default" | "secondary" | "destructive" | "outline" => {
    const variants: {
      [key: string]: "default" | "secondary" | "destructive" | "outline";
    } = {
      temple: "secondary",
      beach: "default",
      palace: "outline",
      nature: "secondary",
      city: "outline",
      island: "default",
      cultural: "secondary",
      adventure: "destructive",
      Coffee: "default",
    };
    return variants[category] || "default";
  };

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      temple: "bg-purple-100 text-purple-800",
      beach: "bg-blue-100 text-blue-800",
      palace: "bg-yellow-100 text-yellow-800",
      nature: "bg-green-100 text-green-800",
      city: "bg-gray-100 text-gray-800",
      island: "bg-cyan-100 text-cyan-800",
      cultural: "bg-indigo-100 text-indigo-800",
      adventure: "bg-red-100 text-red-800",
    };
    return colors[category] || "bg-blue-100 text-blue-800";
  };

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
  };

  const categories = [
    { value: "all", label: "All Categories" },
    { value: "temple", label: "Temple" },
    { value: "beach", label: "Beach" },
    { value: "palace", label: "Palace" },
    { value: "nature", label: "Nature" },
    { value: "city", label: "City" },
    { value: "island", label: "Island" },
    { value: "cultural", label: "Cultural" },
    { value: "adventure", label: "Adventure" },
  ];

  return (
    <div className="p-6 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Destinations
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage your destination catalog
          </p>
        </div>
        <Button
          onClick={() => handleOpenModal()}
          size="sm"
          className="bg-primary hover:bg-primary/90"
        >
          <FaPlus className="mr-2 h-3.5 w-3.5" />
          Add Destination
        </Button>
      </div>

      {/* Toolbar - Search and Filters in one row */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="relative w-full sm:w-80">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-3.5 w-3.5" />
          <Input
            type="text"
            placeholder="Search destinations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 h-9"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-36 h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name">Sort by Name</SelectItem>
              <SelectItem value="location">Sort by Location</SelectItem>
              <SelectItem value="category">Sort by Category</SelectItem>
              <SelectItem value="rating">Sort by Rating</SelectItem>
              <SelectItem value="price">Sort by Price</SelectItem>
            </SelectContent>
          </Select>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-36 h-9">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category.value} value={category.value}>
                  {category.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={itemsPerPage.toString()}
            onValueChange={(value) => {
              setItemsPerPage(Number(value));
              setCurrentPage(1);
            }}
          >
            <SelectTrigger className="w-20 h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="25">25</SelectItem>
              <SelectItem value="50">50</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Results count */}
      <div className="text-sm text-muted-foreground">
        {totalItems > 0 ? (
          <>
            Showing {startIndex + 1}-{Math.min(endIndex, totalItems)} of{" "}
            {totalItems} destinations
            {(searchTerm || categoryFilter !== "all") && " (filtered)"}
          </>
        ) : (
          "No destinations found"
        )}
      </div>

      {/* Table */}
      <Card className="border">
        <div className="overflow-hidden">
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent bg-muted/50">
                  <TableHead className="w-[320px] px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    <Button
                      variant="ghost"
                      className="h-auto p-0 text-xs font-medium hover:bg-transparent uppercase tracking-wide"
                      onClick={() => handleSort("name")}
                    >
                      Destination
                      {sortBy === "name" && (
                        <span className="ml-1">
                          {sortOrder === "asc" ? "↑" : "↓"}
                        </span>
                      )}
                    </Button>
                  </TableHead>
                  <TableHead className="px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    <Button
                      variant="ghost"
                      className="h-auto p-0 text-xs font-medium hover:bg-transparent uppercase tracking-wide"
                      onClick={() => handleSort("location")}
                    >
                      Location
                      {sortBy === "location" && (
                        <span className="ml-1">
                          {sortOrder === "asc" ? "↑" : "↓"}
                        </span>
                      )}
                    </Button>
                  </TableHead>
                  <TableHead className="px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    <Button
                      variant="ghost"
                      className="h-auto p-0 text-xs font-medium hover:bg-transparent uppercase tracking-wide"
                      onClick={() => handleSort("category")}
                    >
                      Category
                      {sortBy === "category" && (
                        <span className="ml-1">
                          {sortOrder === "asc" ? "↑" : "↓"}
                        </span>
                      )}
                    </Button>
                  </TableHead>
                  <TableHead className="px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    <Button
                      variant="ghost"
                      className="h-auto p-0 text-xs font-medium hover:bg-transparent uppercase tracking-wide"
                      onClick={() => handleSort("rating")}
                    >
                      Rating
                      {sortBy === "rating" && (
                        <span className="ml-1">
                          {sortOrder === "asc" ? "↑" : "↓"}
                        </span>
                      )}
                    </Button>
                  </TableHead>
                  <TableHead className="px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    <Button
                      variant="ghost"
                      className="h-auto p-0 text-xs font-medium hover:bg-transparent uppercase tracking-wide"
                      onClick={() => handleSort("price")}
                    >
                      Price
                      {sortBy === "price" && (
                        <span className="ml-1">
                          {sortOrder === "asc" ? "↑" : "↓"}
                        </span>
                      )}
                    </Button>
                  </TableHead>
                  <TableHead className="px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                      <LoadingSpinner text="Loading destinations..." />
                    </TableCell>
                  </TableRow>
                ) : currentDestinations.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                      <div className="flex flex-col items-center justify-center text-muted-foreground">
                        <span>No destinations found</span>
                        {(searchTerm || categoryFilter !== "all") && (
                          <Button
                            variant="link"
                            size="sm"
                            onClick={() => {
                              setSearchTerm("");
                              setCategoryFilter("all");
                            }}
                            className="mt-1"
                          >
                            Clear filters
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  currentDestinations.map((destination) => (
                    <TableRow
                      key={destination.id}
                      className="hover:bg-muted/50"
                    >
                      <TableCell className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            className="h-10 w-10 rounded-md object-cover"
                            src={destination.image || "/placeholder.jpg"}
                            alt={destination.name}
                          />
                          <div className="min-w-0">
                            <div className="font-medium text-sm truncate">
                              {destination.name}
                            </div>
                            <div className="text-xs text-muted-foreground truncate max-w-[200px]">
                              {generateExcerpt(destination.description, 80)}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-3 text-sm">
                        {destination.location}
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <Badge
                          variant={getCategoryVariant(destination.category)}
                          className="capitalize text-xs"
                        >
                          {destination.category}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <FaStar className="h-3 w-3 text-yellow-500" />
                          <span className="text-sm">
                            {destination.rating}/5
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <span className="text-sm font-medium">
                          ${destination.price}
                        </span>
                      </TableCell>
                      <TableCell className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleOpenModal(destination)}
                            className="h-8 w-8 hover:bg-muted"
                          >
                            <FaExternalLinkAlt className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(destination.id)}
                            className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive"
                          >
                            <FaTrash className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden space-y-3 p-4">
            {isLoading ? (
              <div className="p-8 text-center">
                <LoadingSpinner text="Loading destinations..." />
              </div>
            ) : currentDestinations.length === 0 ? (
              <div className="p-8 text-center">
                <div className="text-muted-foreground mb-4">
                  No destinations found
                </div>
                {(searchTerm || categoryFilter !== "all") && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSearchTerm("");
                      setCategoryFilter("all");
                    }}
                  >
                    Clear filters
                  </Button>
                )}
              </div>
            ) : (
              currentDestinations.map((destination) => (
                <div
                  key={destination.id}
                  className="p-3 border rounded-lg bg-card"
                >
                  <div className="flex items-start gap-3">
                    <img
                      className="h-14 w-14 rounded-md object-cover"
                      src={destination.image || "/placeholder.jpg"}
                      alt={destination.name}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-medium text-sm truncate">
                            {destination.name}
                          </h3>
                          <p className="text-xs text-muted-foreground">
                            {destination.location}
                          </p>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                            >
                              <FaEllipsisV className="h-3 w-3" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => handleOpenModal(destination)}
                            >
                              <FaEdit className="mr-2 h-3 w-3" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleDelete(destination.id)}
                              className="text-destructive"
                            >
                              <FaTrash className="mr-2 h-3 w-3" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge
                          variant={getCategoryVariant(destination.category)}
                          className="text-xs"
                        >
                          {destination.category}
                        </Badge>
                        <div className="flex items-center gap-1 text-xs">
                          <FaStar className="h-3 w-3 text-yellow-500" />
                          {destination.rating}
                        </div>
                        <span className="text-xs font-medium ml-auto">
                          ${destination.price}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-4 py-3 border-t flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              Page {currentPage} of {totalPages}
            </span>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="h-7 w-7"
              >
                <FaChevronLeft className="h-3 w-3" />
              </Button>
              {[...Array(Math.min(5, totalPages))].map((_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }
                return (
                  <Button
                    key={pageNum}
                    variant={currentPage === pageNum ? "default" : "ghost"}
                    size="icon"
                    onClick={() => goToPage(pageNum)}
                    className="h-7 w-7 text-xs"
                  >
                    {pageNum}
                  </Button>
                );
              })}
              <Button
                variant="outline"
                size="icon"
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="h-7 w-7"
              >
                <FaChevronRight className="h-3 w-3" />
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Add/Edit Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[780px] max-h-[90vh] overflow-y-auto p-0">
          <DialogHeader className="px-4 py-3 border-b sticky top-0 bg-background z-10">
            <DialogTitle className="text-base">
              {isEditing ? "Edit Destination" : "Add Destination"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="px-4 py-4 space-y-4">
            {/* Name */}
            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-xs font-medium">
                Name Destination *
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="e.g., Angkor Wat"
                required
                className="h-9"
              />

              {/* Category & Rating */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="category" className="text-xs font-medium">
                    Category *
                  </Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) =>
                      setFormData({ ...formData, category: value })
                    }
                  >
                    <SelectTrigger className="h-9 text-muted-foreground">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="temple">Temple</SelectItem>
                      <SelectItem value="beach">Beach</SelectItem>
                      <SelectItem value="palace">Palace</SelectItem>
                      <SelectItem value="nature">Nature</SelectItem>
                      <SelectItem value="city">City</SelectItem>
                      <SelectItem value="island">Island</SelectItem>
                      <SelectItem value="cultural">Cultural</SelectItem>
                      <SelectItem value="adventure">Adventure</SelectItem>
                      <SelectItem value="coffee">Coffee</SelectItem>
                      <SelectItem value="food">Food</SelectItem>
                      <SelectItem value="rural">Rural</SelectItem>
                      <SelectItem value="historical">Historical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <Label htmlFor="description" className="text-xs font-medium">
                Description *
              </Label>
              <MyEditor
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Describe the destination..."
                className="text-sm"
                height={220}
                maxLength={2000}
                showCharCount={true}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Max 2000 characters. Extremely long words will be wrapped
                automatically to avoid breaking layout.
              </p>
            </div>

            {/* Location & Province */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="location" className="text-xs font-medium">
                  Location *
                </Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) =>
                    setFormData({ ...formData, location: e.target.value })
                  }
                  placeholder="Siem Reap"
                  required
                  className="h-9"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="province" className="text-xs font-medium">
                  Village
                </Label>
                <Select
                  value={formData.provinceId || "none"}
                  onValueChange={(value) =>
                    setFormData({
                      ...formData,
                      provinceId: value === "none" ? "" : value,
                    })
                  }
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="Select province" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">
                      <span className="text-muted-foreground">
                        -- Select Village --
                      </span>
                    </SelectItem>
                    {provinces.map((province) => (
                      <SelectItem
                        key={province.id}
                        value={province.id.toString()}
                      >
                        <span className="flex items-center gap-2">
                          <span>{province.provinceEn}</span>
                          <span className="text-muted-foreground text-xs">
                            ({province.provinceKh})
                          </span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="province" className="text-xs font-medium">
                  District
                </Label>
                <Select
                  value={formData.provinceId || "none"}
                  onValueChange={(value) =>
                    setFormData({
                      ...formData,
                      provinceId: value === "none" ? "" : value,
                    })
                  }
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="Select province" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">
                      <span className="text-muted-foreground">
                        -- Select District --
                      </span>
                    </SelectItem>
                    {provinces.map((province) => (
                      <SelectItem
                        key={province.id}
                        value={province.id.toString()}
                      >
                        <span className="flex items-center gap-2">
                          <span>{province.provinceEn}</span>
                          <span className="text-muted-foreground text-xs">
                            ({province.provinceKh})
                          </span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="province" className="text-xs font-medium">
                  Province
                </Label>
                <Select
                  value={formData.provinceId || "none"}
                  onValueChange={(value) =>
                    setFormData({
                      ...formData,
                      provinceId: value === "none" ? "" : value,
                    })
                  }
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="Select province" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">
                      <span className="text-muted-foreground">
                        -- Select Province & City --
                      </span>
                    </SelectItem>
                    {provinces.map((province) => (
                      <SelectItem
                        key={province.id}
                        value={province.id.toString()}
                      >
                        <span className="flex items-center gap-2">
                          <span>{province.provinceEn}</span>
                          <span className="text-muted-foreground text-xs">
                            ({province.provinceKh})
                          </span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Category & Rating */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="category" className="text-xs font-medium">
                  Category *
                </Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) =>
                    setFormData({ ...formData, category: value })
                  }
                >
                  <SelectTrigger className="h-9 text-muted-foreground">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="temple">Temple</SelectItem>
                    <SelectItem value="beach">Beach</SelectItem>
                    <SelectItem value="palace">Palace</SelectItem>
                    <SelectItem value="nature">Nature</SelectItem>
                    <SelectItem value="city">City</SelectItem>
                    <SelectItem value="island">Island</SelectItem>
                    <SelectItem value="cultural">Cultural</SelectItem>
                    <SelectItem value="adventure">Adventure</SelectItem>
                    <SelectItem value="coffee">Coffee</SelectItem>
                    <SelectItem value="food">Food</SelectItem>
                    <SelectItem value="rural">Rural</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="rating" className="text-xs font-medium">
                  Rating (0-5)
                </Label>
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
                  className="h-9"
                />
              </div>
            </div>

            {/* Price */}
            <div className="space-y-1.5">
              <Label htmlFor="price" className="text-xs font-medium">
                Price (USD) *
              </Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                value={formData.price}
                onChange={(e) =>
                  setFormData({ ...formData, price: e.target.value })
                }
                required
                className="h-9"
              />
            </div>

            {/* GPS Coordinates - Enhanced */}
            <div className="bg-muted/50 rounded-lg p-3 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <FaMapMarkerAlt className="h-3.5 w-3.5 text-primary" />
                  <Label className="text-xs font-semibold">
                    GPS Coordinates
                  </Label>
                </div>
                {formData.latitude && formData.longitude && (
                  <a
                    href={`https://www.google.com/maps?q=${formData.latitude},${formData.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[10px] text-primary hover:underline"
                  >
                    <FaExternalLinkAlt className="w-2.5 h-2.5" />
                    View on Map
                  </a>
                )}
              </div>

              {/* Paste from Google Maps Input */}
              <div className="space-y-1">
                <Label className="text-[10px] text-muted-foreground">
                  📍 Paste from Google Maps (e.g., "13.4125, 103.8670")
                </Label>
                <Input
                  placeholder="Paste coordinates: 13.4125, 103.8670"
                  className="h-8 text-sm font-mono"
                  onPaste={(e) => {
                    const text = e.clipboardData.getData("text");
                    // Parse coordinates from various formats
                    const patterns = [
                      /(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)/, // 13.4125, 103.8670
                      /lat[:\s]+(-?\d+\.?\d*)\s*[,\s]+(?:lng|lon)[:\s]+(-?\d+\.?\d*)/i, // lat: 13.4125, lng: 103.8670
                      /@(-?\d+\.?\d*),(-?\d+\.?\d*)/, // Google Maps URL format @13.4125,103.8670
                    ];

                    for (const pattern of patterns) {
                      const match = text.match(pattern);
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
                        return;
                      }
                    }
                  }}
                  onChange={(e) => {
                    const text = e.target.value;
                    const match = text.match(
                      /(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)/,
                    );
                    if (match) {
                      setFormData((prev) => ({
                        ...prev,
                        latitude: match[1],
                        longitude: match[2],
                      }));
                    }
                  }}
                />
              </div>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-muted-foreground/20"></div>
                <span className="px-2 text-[9px] text-muted-foreground">
                  OR ENTER MANUALLY
                </span>
                <div className="flex-grow border-t border-muted-foreground/20"></div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label
                    htmlFor="latitude"
                    className="text-[10px] text-muted-foreground uppercase"
                  >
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
                    className="h-8 text-sm font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <Label
                    htmlFor="longitude"
                    className="text-[10px] text-muted-foreground uppercase"
                  >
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
                    className="h-8 text-sm font-mono"
                  />
                </div>
              </div>

              <p className="text-[10px] text-muted-foreground bg-background/50 rounded p-1.5">
                💡 <span className="font-medium">How to get coordinates:</span>{" "}
                Open Google Maps → Search for location → Right-click on the pin
                → Copy coordinates
              </p>
            </div>

            {/* Main Image */}
            <div className="space-y-2">
              <Label className="text-xs font-medium">Main Image</Label>
              <div className="space-y-2">
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 h-8"
                  >
                    <FaUpload className="mr-1.5 h-3 w-3" />
                    Upload
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </div>

                <div className="relative flex items-center">
                  <div className="flex-grow border-t border-muted"></div>
                  <span className="flex-shrink mx-2 text-[10px] text-muted-foreground">
                    OR
                  </span>
                  <div className="flex-grow border-t border-muted"></div>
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
                  className="h-8 text-sm"
                />

                {imagePreview && (
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-32 object-cover rounded-md border"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "/placeholder.jpg";
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setImagePreview("");
                        setFormData({ ...formData, image: "" });
                        setUploadedImage(null);
                      }}
                      className="absolute top-1 right-1 bg-destructive text-destructive-foreground p-1 rounded-full hover:bg-destructive/90"
                    >
                      <FaTimes className="h-2.5 w-2.5" />
                    </button>
                    {uploadedImage && (
                      <div className="absolute top-1 left-1 bg-primary text-primary-foreground px-1.5 py-0.5 rounded text-[10px]">
                        New
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Additional Images */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-medium">
                  Gallery ({additionalImages.length} images)
                </Label>
                <span className="text-[10px] text-muted-foreground">
                  Max 10 at once
                </span>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => additionalImagesInputRef.current?.click()}
                  disabled={uploadingAdditionalImage}
                  className="flex-1 h-8"
                >
                  {uploadingAdditionalImage ? (
                    <>⏳ Uploading...</>
                  ) : (
                    <>
                      <FaUpload className="mr-1.5 h-3 w-3" />
                      Add Images
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddImageUrl}
                  className="h-8"
                  title="Add image by URL"
                >
                  <FaImage className="h-3 w-3" />
                </Button>
                <input
                  ref={additionalImagesInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleAdditionalImageUpload}
                  className="hidden"
                />
              </div>

              {additionalImages.length > 0 && (
                <div className="grid grid-cols-4 gap-1.5">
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
                        className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground p-0.5 rounded-full hover:bg-destructive/90 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <FaTimes className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-2 pt-3 border-t">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCloseModal}
                className="h-8"
                disabled={isCheckingDuplicate}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="h-8"
                disabled={isCheckingDuplicate}
              >
                {isCheckingDuplicate ? (
                  <>
                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-1.5"></div>
                    Checking...
                  </>
                ) : isEditing ? (
                  "Update"
                ) : (
                  "Create"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
