"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import {
  Plus,
  Trash2,
  Edit2,
  Image as ImageIcon,
  Save,
  X,
  GripVertical,
  Eye,
  EyeOff,
  Sparkles,
  Tag,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Image from "next/image";

interface Banner {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  buttonText: string;
  buttonLink: string;
  promoCode?: string;
  discount?: string;
  bgColor: string;
  active: boolean;
  order: number;
}

const defaultBanners: Banner[] = [
  {
    id: 1,
    title: "Early Bird Special",
    subtitle: "Book Now & Save",
    description:
      "Get 20% off on all temple tours when you book 7 days in advance",
    image: "/angkor-wat-sunrise-temple.jpg",
    buttonText: "Book Now",
    buttonLink: "/tours",
    promoCode: "EARLYBIRD20",
    discount: "20% OFF",
    bgColor: "from-cambodia-600 to-heritage-600",
    active: true,
    order: 0,
  },
  {
    id: 2,
    title: "Weekend Getaway",
    subtitle: "Beach Paradise Awaits",
    description:
      "Explore Sihanoukville beaches with exclusive weekend packages",
    image: "/sihanoukville-beach-cambodia.png",
    buttonText: "View Deals",
    buttonLink: "/destinations",
    promoCode: "BEACH25",
    discount: "25% OFF",
    bgColor: "from-temple-600 to-cambodia-600",
    active: true,
    order: 1,
  },
  {
    id: 3,
    title: "Cultural Experience",
    subtitle: "Immerse Yourself",
    description: "Free cooking class with every cultural experience booking",
    image: "/phnom-penh-royal-palace.png",
    buttonText: "Explore",
    buttonLink: "/experiences",
    discount: "FREE BONUS",
    bgColor: "from-heritage-600 to-temple-600",
    active: true,
    order: 2,
  },
];

const bgColorOptions = [
  {
    value: "from-cambodia-600 to-heritage-600",
    label: "Cambodia Red → Heritage",
  },
  {
    value: "from-temple-600 to-cambodia-600",
    label: "Temple Gold → Cambodia Red",
  },
  { value: "from-heritage-600 to-temple-600", label: "Heritage → Temple Gold" },
  { value: "from-blue-600 to-indigo-600", label: "Blue → Indigo" },
  { value: "from-emerald-600 to-teal-600", label: "Emerald → Teal" },
  { value: "from-purple-600 to-pink-600", label: "Purple → Pink" },
];

export default function BannersPage() {
  const [banners, setBanners] = useState<Banner[]>(defaultBanners);
  const [isEditing, setIsEditing] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<Partial<Banner>>({});
  const [isAddingNew, setIsAddingNew] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    try {
      const response = await fetch("/api/banners");
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data?.length > 0) {
          setBanners(data.data);
        }
      }
    } catch (error) {
      console.log("Using default banners");
    }
  };

  const handleSave = async (banner: Banner) => {
    try {
      // For now, save to local state (in production, save to database)
      const updatedBanners = banners.map((b) =>
        b.id === banner.id ? banner : b
      );
      setBanners(updatedBanners);
      setIsEditing(null);
      toast({
        title: "Banner updated",
        description: "The promotional banner has been updated successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update banner",
        variant: "destructive",
      });
    }
  };

  const handleAddNew = () => {
    const newBanner: Banner = {
      id: Date.now(),
      title: "New Promotion",
      subtitle: "Special Offer",
      description: "Description of your promotional offer",
      image: "/placeholder.svg",
      buttonText: "Learn More",
      buttonLink: "/tours",
      promoCode: "",
      discount: "",
      bgColor: "from-cambodia-600 to-heritage-600",
      active: true,
      order: banners.length,
    };
    setBanners([...banners, newBanner]);
    setIsEditing(newBanner.id);
    setEditForm(newBanner);
    setIsAddingNew(false);
    toast({
      title: "Banner added",
      description: "New banner created. Click to edit details.",
    });
  };

  const handleDelete = (id: number) => {
    setBanners(banners.filter((b) => b.id !== id));
    toast({
      title: "Banner deleted",
      description: "The banner has been removed.",
    });
  };

  const handleToggleActive = (id: number) => {
    setBanners(
      banners.map((b) => (b.id === id ? { ...b, active: !b.active } : b))
    );
  };

  const startEdit = (banner: Banner) => {
    setIsEditing(banner.id);
    setEditForm(banner);
  };

  const cancelEdit = () => {
    setIsEditing(null);
    setEditForm({});
  };

  return (
    <div className="p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Banners</h1>
          <p className="text-sm text-muted-foreground">
            Manage promotional banners for your pages
          </p>
        </div>
        <Button onClick={handleAddNew} size="sm" className="h-9">
          <Plus className="mr-2 h-3 w-3" />
          Add Banner
        </Button>
      </div>

      {/* Preview Section */}
      <div className="rounded-lg border overflow-hidden">
        <div className="px-4 py-2 bg-muted/50 border-b flex items-center gap-2">
          <Eye className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium text-muted-foreground">
            Live Preview
          </span>
        </div>
        <div className="p-0">
          {banners.filter((b) => b.active).length > 0 ? (
            <div
              className={`relative bg-gradient-to-br ${
                banners.filter((b) => b.active)[0]?.bgColor ||
                "from-cambodia-500 to-heritage-500"
              } text-white py-6 px-4`}
            >
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/20">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-yellow-300 font-semibold text-sm">
                      {banners.filter((b) => b.active)[0]?.subtitle}
                    </span>
                    {banners.filter((b) => b.active)[0]?.discount && (
                      <span className="bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-0.5 rounded-full">
                        {banners.filter((b) => b.active)[0]?.discount}
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-bold">
                    {banners.filter((b) => b.active)[0]?.title}
                  </h3>
                  <p className="text-white/80 text-sm">
                    {banners.filter((b) => b.active)[0]?.description}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-6 text-center text-muted-foreground text-sm">
              No active banners to preview
            </div>
          )}
        </div>
      </div>

      {/* Banners List */}
      <div className="space-y-3">
        {banners.map((banner) => (
          <div
            key={banner.id}
            className={`rounded-lg border p-4 transition-all ${
              !banner.active ? "opacity-60" : ""
            }`}
          >
            {isEditing === banner.id ? (
              // Edit Mode
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs">Title</Label>
                    <Input
                      value={editForm.title || ""}
                      onChange={(e) =>
                        setEditForm({ ...editForm, title: e.target.value })
                      }
                      placeholder="Banner title"
                      className="h-9"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">Subtitle</Label>
                    <Input
                      value={editForm.subtitle || ""}
                      onChange={(e) =>
                        setEditForm({ ...editForm, subtitle: e.target.value })
                      }
                      placeholder="Short tagline"
                      className="h-9"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs">Description</Label>
                  <Textarea
                    value={editForm.description || ""}
                    onChange={(e) =>
                      setEditForm({ ...editForm, description: e.target.value })
                    }
                    placeholder="Promotional description"
                    rows={2}
                    className="resize-none"
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs">Button Text</Label>
                    <Input
                      value={editForm.buttonText || ""}
                      onChange={(e) =>
                        setEditForm({ ...editForm, buttonText: e.target.value })
                      }
                      placeholder="Book Now"
                      className="h-9"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">Button Link</Label>
                    <Input
                      value={editForm.buttonLink || ""}
                      onChange={(e) =>
                        setEditForm({ ...editForm, buttonLink: e.target.value })
                      }
                      placeholder="/tours"
                      className="h-9"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">Background</Label>
                    <Select
                      value={
                        editForm.bgColor || "from-cambodia-600 to-heritage-600"
                      }
                      onValueChange={(value) =>
                        setEditForm({ ...editForm, bgColor: value })
                      }
                    >
                      <SelectTrigger className="h-9">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {bgColorOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs">Promo Code</Label>
                    <Input
                      value={editForm.promoCode || ""}
                      onChange={(e) =>
                        setEditForm({ ...editForm, promoCode: e.target.value })
                      }
                      placeholder="SUMMER20"
                      className="h-9"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">Discount Text</Label>
                    <Input
                      value={editForm.discount || ""}
                      onChange={(e) =>
                        setEditForm({ ...editForm, discount: e.target.value })
                      }
                      placeholder="20% OFF"
                      className="h-9"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">Image URL</Label>
                    <Input
                      value={editForm.image || ""}
                      onChange={(e) =>
                        setEditForm({ ...editForm, image: e.target.value })
                      }
                      placeholder="/images/banner.jpg"
                      className="h-9"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button variant="outline" size="sm" onClick={cancelEdit}>
                    <X className="w-3 h-3 mr-1" />
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={() =>
                      handleSave({ ...banner, ...editForm } as Banner)
                    }
                  >
                    <Save className="w-3 h-3 mr-1" />
                    Save
                  </Button>
                </div>
              </div>
            ) : (
              // View Mode
              <div className="flex items-center gap-4">
                <div className="flex-shrink-0 cursor-move text-muted-foreground">
                  <GripVertical className="w-4 h-4" />
                </div>

                <div className="relative w-16 h-10 rounded-md overflow-hidden bg-muted flex-shrink-0">
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${banner.bgColor} opacity-80`}
                  />
                  {banner.image && banner.image !== "/placeholder.svg" && (
                    <Image
                      src={banner.image}
                      alt={banner.title}
                      fill
                      className="object-cover mix-blend-overlay"
                    />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium text-sm truncate">
                      {banner.title}
                    </h3>
                    {banner.discount && (
                      <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full bg-primary/10 text-primary">
                        {banner.discount}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    {banner.subtitle} • {banner.description}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Switch
                    checked={banner.active}
                    onCheckedChange={() => handleToggleActive(banner.id)}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => startEdit(banner)}
                    className="h-8 w-8 p-0"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                    onClick={() => handleDelete(banner.id)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Info Card */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <div className="flex gap-3">
            <div className="flex-shrink-0">
              <Sparkles className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h4 className="font-medium text-blue-900">Auto-Slide Feature</h4>
              <p className="text-sm text-blue-700 mt-1">
                Active banners will automatically rotate every 5 seconds on the
                Destinations, Experiences, and Tours pages. Users can also
                manually navigate between banners using the arrows or dots.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
