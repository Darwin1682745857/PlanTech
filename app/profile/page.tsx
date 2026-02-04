"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageSpinner, Spinner } from "@/components/ui/spinner";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Edit2,
  Save,
  X,
  Camera,
  Heart,
  Bookmark,
  Clock,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  location?: string;
  bio?: string;
  avatar?: string;
  joinDate: string;
  bookingsCount: number;
  wishlistCount: number;
  reviewsCount: number;
}

// Helper function to get user email from localStorage
const getUserEmail = (): string | null => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("userEmail");
  }
  return null;
};

export default function ProfilePage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [editedProfile, setEditedProfile] = useState<UserProfile | null>(null);

  // Fetch user profile from backend
  useEffect(() => {
    const fetchProfile = async () => {
      const userEmail = getUserEmail();
      if (!userEmail) {
        router.push("/user/login");
        return;
      }

      try {
        const response = await fetch(
          `/api/profile?email=${encodeURIComponent(userEmail)}`
        );
        if (!response.ok) {
          throw new Error("Failed to fetch profile");
        }

        const userData = await response.json();
        setProfile(userData);
        setEditedProfile(userData);
      } catch (error) {
        console.error("Error fetching profile:", error);
        toast({
          title: "Error",
          description: "Failed to load profile data.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [router, toast]);

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setEditedProfile(profile);
    setIsEditing(false);
  };

  const handleSave = async () => {
    if (!editedProfile) return;

    setIsSaving(true);

    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: editedProfile.email,
          firstName:
            editedProfile.firstName || editedProfile.name.split(" ")[0],
          lastName:
            editedProfile.lastName ||
            editedProfile.name.split(" ").slice(1).join(" "),
          phone: editedProfile.phone,
          bio: editedProfile.bio,
          location: editedProfile.location,
          avatar: editedProfile.avatar,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update profile");
      }

      const updatedUser = await response.json();
      setProfile({ ...editedProfile, ...updatedUser });
      setIsEditing(false);
      toast({
        title: "Profile Updated",
        description: "Your profile has been successfully updated.",
      });
    } catch (error) {
      console.error("Error updating profile:", error);
      toast({
        title: "Error",
        description: "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleInputChange = (field: keyof UserProfile, value: string) => {
    if (editedProfile) {
      setEditedProfile({
        ...editedProfile,
        [field]: value,
      });
    }
  };

  if (isLoading) {
    return <PageSpinner />;
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <Card className="border-0 shadow-sm rounded-2xl">
            <CardContent className="p-8 text-center">
              <p className="text-gray-600">Profile not found</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-cambodia-500 via-heritage-500 to-cambodia-600 text-white py-12 overflow-hidden">
        {/* Decorative Elements */}
        <div className="absolute top-10 right-10 w-32 h-32 bg-white/10 rounded-full" />
        <div className="absolute bottom-10 left-20 w-24 h-24 bg-white/10 rounded-full" />
        
        <div className="container mx-auto px-4 max-w-4xl relative z-10">
          <div className="flex items-end gap-6">
            <Avatar className="h-24 w-24 border-4 border-white shadow-xl">
              <AvatarImage src={profile.avatar} alt={profile.name} />
              <AvatarFallback className="text-lg bg-cambodia-600">
                {profile.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </AvatarFallback>
            </Avatar>
            <div className="pb-2">
              <h1 className="text-4xl font-bold mb-1">{profile.name}</h1>
              <p className="text-cambodia-100">Member since {new Date(profile.joinDate).getFullYear()}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-white border border-gray-200">
            <TabsTrigger 
              value="profile"
              className="data-[state=active]:bg-cambodia-100 data-[state=active]:text-cambodia-700"
            >
              Profile
            </TabsTrigger>
            <TabsTrigger 
              value="activity"
              className="data-[state=active]:bg-cambodia-100 data-[state=active]:text-cambodia-700"
            >
              Activity
            </TabsTrigger>
            <TabsTrigger 
              value="preferences"
              className="data-[state=active]:bg-cambodia-100 data-[state=active]:text-cambodia-700"
            >
              Preferences
            </TabsTrigger>
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-6">
            <Card className="border-gray-100">
              <CardHeader className="pb-4 bg-gradient-to-r from-cambodia-50 to-heritage-50 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-gray-900">Personal Information</CardTitle>
                    <CardDescription className="text-gray-600">
                      Update your profile details and personal information
                    </CardDescription>
                  </div>
                  {!isEditing ? (
                    <Button 
                      onClick={handleEdit} 
                      className="bg-cambodia-500 hover:bg-cambodia-600"
                      size="sm"
                    >
                      <Edit2 className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                  ) : (
                    <div className="flex gap-2">
                      <Button
                        onClick={handleSave}
                        disabled={isSaving}
                        size="sm"
                        className="bg-cambodia-500 hover:bg-cambodia-600"
                      >
                        {isSaving && <Spinner size="sm" className="mr-2" />}
                        <Save className="h-4 w-4 mr-2" />
                        Save
                      </Button>
                      <Button
                        onClick={handleCancel}
                        variant="outline"
                        size="sm"
                        disabled={isSaving}
                        className="border-gray-300 text-gray-600 hover:bg-gray-50"
                      >
                        <X className="h-4 w-4 mr-2" />
                        Cancel
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-6 pt-6">
                {isEditing && (
                  <div className="flex items-center space-x-4 pb-4 border-b border-gray-100">
                    <Avatar className="h-16 w-16">
                      <AvatarImage src={profile.avatar} alt={profile.name} />
                      <AvatarFallback className="bg-cambodia-100 text-cambodia-700">
                        {profile.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <Button variant="outline" size="sm" className="border-cambodia-300 text-cambodia-600 hover:bg-cambodia-50">
                      <Camera className="h-4 w-4 mr-2" />
                      Change Photo
                    </Button>
                  </div>
                )}

                {/* Profile Form */}
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-gray-700">Full Name</Label>
                    {isEditing ? (
                      <Input
                        id="name"
                        value={editedProfile?.name || ""}
                        onChange={(e) =>
                          handleInputChange("name", e.target.value)
                        }
                        className="border-gray-300 focus:border-cambodia-500 focus:ring-cambodia-500"
                      />
                    ) : (
                      <div className="flex items-center space-x-2 py-2">
                        <User className="h-4 w-4 text-cambodia-500" />
                        <span className="text-gray-900">{profile.name}</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-gray-700">Email Address</Label>
                    {isEditing ? (
                      <Input
                        id="email"
                        type="email"
                        value={editedProfile?.email || ""}
                        onChange={(e) =>
                          handleInputChange("email", e.target.value)
                        }
                        className="border-gray-300 focus:border-cambodia-500 focus:ring-cambodia-500"
                      />
                    ) : (
                      <div className="flex items-center space-x-2 py-2">
                        <Mail className="h-4 w-4 text-temple-500" />
                        <span className="text-gray-900">{profile.email}</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-gray-700">Phone Number</Label>
                    {isEditing ? (
                      <Input
                        id="phone"
                        value={editedProfile?.phone || ""}
                        onChange={(e) =>
                          handleInputChange("phone", e.target.value)
                        }
                        className="border-gray-300 focus:border-cambodia-500 focus:ring-cambodia-500"
                      />
                    ) : (
                      <div className="flex items-center space-x-2 py-2">
                        <Phone className="h-4 w-4 text-heritage-500" />
                        <span className="text-gray-900">{profile.phone || "Not provided"}</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="location" className="text-gray-700">Location</Label>
                    {isEditing ? (
                      <Input
                        id="location"
                        value={editedProfile?.location || ""}
                        onChange={(e) =>
                          handleInputChange("location", e.target.value)
                        }
                        className="border-gray-300 focus:border-cambodia-500 focus:ring-cambodia-500"
                      />
                    ) : (
                      <div className="flex items-center space-x-2 py-2">
                        <MapPin className="h-4 w-4 text-cambodia-500" />
                        <span className="text-gray-900">{profile.location || "Not provided"}</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="bio" className="text-gray-700">Bio</Label>
                    {isEditing ? (
                      <Textarea
                        id="bio"
                        value={editedProfile?.bio || ""}
                        onChange={(e) =>
                          handleInputChange("bio", e.target.value)
                        }
                        placeholder="Tell us about yourself..."
                        className="min-h-[100px] border-gray-300 focus:border-cambodia-500 focus:ring-cambodia-500"
                      />
                    ) : (
                      <p className="py-2 text-sm text-gray-600">
                        {profile.bio || "No bio provided"}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Activity Tab */}
          <TabsContent value="activity" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-3">
              <Card className="border-gray-100 hover:shadow-lg transition-shadow">
                <CardContent className="p-6 text-center">
                  <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-cambodia-100 mx-auto">
                    <Calendar className="h-6 w-6 text-cambodia-500" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900">
                    {profile.bookingsCount}
                  </div>
                  <p className="text-sm text-gray-600">
                    Total Bookings
                  </p>
                </CardContent>
              </Card>
              <Card className="border-gray-100 hover:shadow-lg transition-shadow">
                <CardContent className="p-6 text-center">
                  <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-heritage-100 mx-auto">
                    <Heart className="h-6 w-6 text-heritage-500 fill-heritage-500" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900">
                    {profile.wishlistCount}
                  </div>
                  <p className="text-sm text-gray-600">
                    Wishlist Items
                  </p>
                </CardContent>
              </Card>
              <Card className="border-gray-100 hover:shadow-lg transition-shadow">
                <CardContent className="p-6 text-center">
                  <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-temple-100 mx-auto">
                    <Bookmark className="h-6 w-6 text-temple-500" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900">
                    {profile.reviewsCount}
                  </div>
                  <p className="text-sm text-gray-600">
                    Reviews Written
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card className="border-gray-100">
              <CardHeader className="bg-gradient-to-r from-temple-50 to-heritage-50 border-b border-gray-100">
                <CardTitle className="text-gray-900">Recent Activity</CardTitle>
                <CardDescription className="text-gray-600">
                  Your recent bookings and interactions
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div className="flex items-center space-x-4 p-4 border border-gray-100 rounded-lg hover:border-cambodia-300 transition-colors">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cambodia-100">
                      <Calendar className="h-5 w-5 text-cambodia-500" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">
                        Booked Angkor Wat Sunrise Tour
                      </p>
                      <p className="text-sm text-gray-600">
                        2 days ago
                      </p>
                    </div>
                    <Badge className="bg-cambodia-100 text-cambodia-700 hover:bg-cambodia-200">Confirmed</Badge>
                  </div>
                  <div className="flex items-center space-x-4 p-4 border border-gray-100 rounded-lg hover:border-heritage-300 transition-colors">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-heritage-100">
                      <Heart className="h-5 w-5 text-heritage-500 fill-heritage-500" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">
                        Added Phnom Penh City Tour to wishlist
                      </p>
                      <p className="text-sm text-gray-600">
                        1 week ago
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4 p-4 border border-gray-100 rounded-lg hover:border-temple-300 transition-colors">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-temple-100">
                      <Bookmark className="h-5 w-5 text-temple-500" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">
                        Reviewed Tonle Sap Lake Experience
                      </p>
                      <p className="text-sm text-gray-600">
                        2 weeks ago
                      </p>
                    </div>
                    <Badge className="bg-temple-100 text-temple-700 hover:bg-temple-200">5 stars</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Preferences Tab */}
          <TabsContent value="preferences" className="space-y-6">
            <Card className="border-gray-100">
              <CardHeader className="bg-gradient-to-r from-cambodia-50 to-heritage-50 border-b border-gray-100">
                <CardTitle className="text-gray-900">Account Information</CardTitle>
                <CardDescription className="text-gray-600">
                  Basic account details and membership status
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Clock className="h-4 w-4 text-cambodia-500" />
                    <span className="text-sm text-gray-700">Member since</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">
                    {new Date(profile.joinDate).toLocaleDateString()}
                  </span>
                </div>
                <Separator className="bg-gray-100" />
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">Account Status</span>
                  <Badge className="bg-cambodia-100 text-cambodia-700">Active</Badge>
                </div>
                <Separator className="bg-gray-100" />
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">Membership Level</span>
                  <Badge className="bg-temple-100 text-temple-700">Standard</Badge>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-2">
              <Card className="border-gray-100">
                <CardHeader className="bg-gradient-to-r from-temple-50 to-heritage-50 border-b border-gray-100">
                  <CardTitle className="text-gray-900">Quick Actions</CardTitle>
                  <CardDescription className="text-gray-600">
                    Manage your account and data
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 pt-6">
                  <Button
                    variant="outline"
                    className="w-full justify-start border-cambodia-300 text-cambodia-600 hover:bg-cambodia-50"
                    onClick={() => router.push("/setting")}
                  >
                    <Edit2 className="h-4 w-4 mr-2" />
                    Account Settings
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start border-temple-300 text-temple-600 hover:bg-temple-50"
                    onClick={() => router.push("/dashboard")}
                  >
                    <Calendar className="h-4 w-4 mr-2" />
                    My Bookings
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start border-heritage-300 text-heritage-600 hover:bg-heritage-50"
                    onClick={() => router.push("/wishlist")}
                  >
                    <Heart className="h-4 w-4 mr-2" />
                    My Wishlist
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-gray-100">
                <CardHeader className="bg-gradient-to-r from-heritage-50 to-cambodia-50 border-b border-gray-100">
                  <CardTitle className="text-gray-900">Account Summary</CardTitle>
                  <CardDescription className="text-gray-600">Your membership overview</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 pt-6">
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-cambodia-600">
                        {profile.bookingsCount}
                      </div>
                      <p className="text-xs text-gray-600">
                        Total Bookings
                      </p>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-heritage-600">
                        {profile.reviewsCount}
                      </div>
                      <p className="text-xs text-gray-600">Reviews</p>
                    </div>
                  </div>
                  <Separator className="bg-gray-100" />
                  <div className="text-center">
                    <Badge className="mb-2 bg-cambodia-100 text-cambodia-700">Standard Member</Badge>
                    <p className="text-xs text-muted-foreground">
                      Member since {new Date(profile.joinDate).getFullYear()}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
