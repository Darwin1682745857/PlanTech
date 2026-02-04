"use client";

import { useState, useEffect } from "react";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaSearch,
  FaStar,
  FaMapMarkerAlt,
  FaDollarSign,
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

interface Destination {
  id: number;
  name: string;
}

interface Attraction {
  id: number;
  destinationId: number;
  name: string;
  description: string | null;
  type: string | null;
  latitude: number | null;
  longitude: number | null;
  address: string | null;
  image: string | null;
  rating: number | null;
  entryFee: number | string | null;
  isActive: boolean;
  destination?: Destination;
}

export default function AdminAttractionsPage() {
  const { toast } = useToast();
  const [attractions, setAttractions] = useState<Attraction[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentAttraction, setCurrentAttraction] = useState<Attraction | null>(
    null
  );
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    type: "Temple",
    destinationId: "",
    latitude: "",
    longitude: "",
    address: "",
    image: "",
    rating: "0",
    entryFee: "",
    isActive: true,
  });

  const attractionTypes = [
    "Temple",
    "Beach",
    "Museum",
    "Monument",
    "Market",
    "Nature",
    "Village",
    "Experience",
    "Water Sports",
    "Wildlife",
    "Viewpoint",
    "Other",
  ];

  useEffect(() => {
    fetchAttractions();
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

  const fetchAttractions = async () => {
    try {
      const response = await fetch("/api/attractions");
      const data = await response.json();
      if (data.success) {
        setAttractions(data.data);
      }
    } catch (error) {
      console.error("Error fetching attractions:", error);
      toast({
        title: "Error",
        description: "Failed to fetch attractions",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenModal = (attraction?: Attraction) => {
    if (attraction) {
      setIsEditing(true);
      setCurrentAttraction(attraction);
      setFormData({
        name: attraction.name,
        description: attraction.description || "",
        type: attraction.type || "Temple",
        destinationId: attraction.destinationId.toString(),
        latitude: attraction.latitude?.toString() || "",
        longitude: attraction.longitude?.toString() || "",
        address: attraction.address || "",
        image: attraction.image || "",
        rating: attraction.rating?.toString() || "0",
        entryFee: attraction.entryFee?.toString() || "",
        isActive: attraction.isActive,
      });
    } else {
      setIsEditing(false);
      setCurrentAttraction(null);
      setFormData({
        name: "",
        description: "",
        type: "Temple",
        destinationId: "",
        latitude: "",
        longitude: "",
        address: "",
        image: "",
        rating: "0",
        entryFee: "",
        isActive: true,
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setIsEditing(false);
    setCurrentAttraction(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.destinationId) {
      toast({
        title: "Error",
        description: "Name and destination are required",
        variant: "destructive",
      });
      return;
    }

    try {
      const url = isEditing
        ? `/api/attractions/${currentAttraction?.id}`
        : "/api/attractions";

      const method = isEditing ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description || null,
          type: formData.type || null,
          destinationId: parseInt(formData.destinationId),
          latitude: formData.latitude ? parseFloat(formData.latitude) : null,
          longitude: formData.longitude ? parseFloat(formData.longitude) : null,
          address: formData.address || null,
          image: formData.image || null,
          rating: formData.rating ? parseFloat(formData.rating) : null,
          entryFee: formData.entryFee ? parseFloat(formData.entryFee) : null,
          isActive: formData.isActive,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast({
          title: "Success",
          description: isEditing
            ? "Attraction updated successfully"
            : "Attraction created successfully",
        });
        handleCloseModal();
        fetchAttractions();
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to save attraction",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error saving attraction:", error);
      toast({
        title: "Error",
        description: "Failed to save attraction",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this attraction?")) return;

    try {
      const response = await fetch(`/api/attractions/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast({
          title: "Success",
          description: "Attraction deleted successfully",
        });
        fetchAttractions();
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to delete attraction",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error deleting attraction:", error);
      toast({
        title: "Error",
        description: "Failed to delete attraction",
        variant: "destructive",
      });
    }
  };

  const filteredAttractions = attractions.filter(
    (attraction) =>
      attraction.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      attraction.type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      attraction.destination?.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Attractions</h1>
          <p className="text-sm text-muted-foreground">
            Manage tourist attractions
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => handleOpenModal()}
          className="bg-primary hover:bg-primary/90"
        >
          <FaPlus className="mr-2 h-3.5 w-3.5" />
          Add Attraction
        </Button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="relative w-full sm:w-80">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-3.5 w-3.5" />
          <Input
            placeholder="Search attractions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 h-9"
          />
        </div>
        <div className="text-sm text-muted-foreground">
          {filteredAttractions.length} attraction
          {filteredAttractions.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Attractions Grid */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-6 w-6 border-2 border-primary border-t-transparent"></div>
        </div>
      ) : filteredAttractions.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          No attractions found
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAttractions.map((attraction) => (
            <div
              key={attraction.id}
              className="border rounded-lg overflow-hidden hover:shadow-md transition-shadow bg-card"
            >
              {attraction.image && (
                <div className="relative h-36">
                  <img
                    src={attraction.image}
                    alt={attraction.name}
                    className="w-full h-full object-cover"
                  />
                  <span
                    className={`absolute top-2 right-2 px-2 py-0.5 text-xs font-medium rounded-full ${
                      attraction.isActive
                        ? "bg-green-100 text-green-700"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {attraction.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
              )}
              <div className="p-3">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-medium text-sm">{attraction.name}</h3>
                  <div className="flex gap-0.5">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleOpenModal(attraction)}
                      className="h-7 w-7"
                    >
                      <FaEdit className="h-3 w-3" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => handleDelete(attraction.id)}
                    >
                      <FaTrash className="h-3 w-3" />
                    </Button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                  {attraction.type && (
                    <span className="bg-primary/10 text-primary px-2 py-0.5 rounded">
                      {attraction.type}
                    </span>
                  )}
                  {attraction.destination && (
                    <span className="flex items-center gap-1">
                      <FaMapMarkerAlt className="h-3 w-3" />
                      {attraction.destination.name}
                    </span>
                  )}
                  {attraction.rating && (
                    <span className="flex items-center gap-1">
                      <FaStar className="h-3 w-3 text-yellow-500" />
                      {Number(attraction.rating).toFixed(1)}
                    </span>
                  )}
                  {attraction.entryFee && (
                    <span className="flex items-center gap-1">
                      <FaDollarSign className="h-3 w-3" />$
                      {Number(attraction.entryFee).toFixed(0)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {isEditing ? "Edit Attraction" : "Add New Attraction"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Attraction name"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="type">Type</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value) =>
                    setFormData({ ...formData, type: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {attractionTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="destinationId">Destination *</Label>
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
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Describe the attraction..."
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) =>
                  setFormData({ ...formData, address: e.target.value })
                }
                placeholder="Full address"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="latitude">Latitude</Label>
                <Input
                  id="latitude"
                  type="number"
                  step="any"
                  value={formData.latitude}
                  onChange={(e) =>
                    setFormData({ ...formData, latitude: e.target.value })
                  }
                  placeholder="13.3667"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="longitude">Longitude</Label>
                <Input
                  id="longitude"
                  type="number"
                  step="any"
                  value={formData.longitude}
                  onChange={(e) =>
                    setFormData({ ...formData, longitude: e.target.value })
                  }
                  placeholder="103.8667"
                />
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
                <Label htmlFor="entryFee">Entry Fee ($)</Label>
                <Input
                  id="entryFee"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.entryFee}
                  onChange={(e) =>
                    setFormData({ ...formData, entryFee: e.target.value })
                  }
                  placeholder="10.00"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="image">Image URL</Label>
              <Input
                id="image"
                value={formData.image}
                onChange={(e) =>
                  setFormData({ ...formData, image: e.target.value })
                }
                placeholder="https://..."
              />
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e) =>
                  setFormData({ ...formData, isActive: e.target.checked })
                }
                className="rounded border-gray-300"
              />
              <Label htmlFor="isActive">Active</Label>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleCloseModal}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-cambodia-500 hover:bg-cambodia-600"
              >
                {isEditing ? "Update" : "Create"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
