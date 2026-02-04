"use client";

import { useState, useCallback } from "react";
import {
  FaSearch,
  FaEye,
  FaTrash,
  FaCheck,
  FaTimes,
  FaStar,
  FaMapMarkerAlt,
  FaUser,
  FaHeart,
} from "react-icons/fa";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { TableSkeleton } from "@/components/admin/admin-skeleton";
import { useAdminData, REFRESH_INTERVALS } from "@/hooks/use-admin-data";
import { cn } from "@/lib/utils";

interface Review {
  id: number;
  rating: number;
  title?: string | null;
  comment: string;
  status: string;
  verifiedPurchase: boolean;
  helpfulCount: number;
  notHelpfulCount: number;
  createdAt: string;
  users: {
    id: number;
    firstName: string;
    lastName: string;
    avatar?: string | null;
  } | null;
  tour?: {
    id: number;
    title: string;
    image?: string | null;
  } | null;
  destination?: {
    id: number;
    name: string;
    image?: string | null;
  } | null;
  experience?: {
    id: number;
    title: string;
    image?: string | null;
  } | null;
}

export default function AdminReviewsPage() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);

  const fetchReviews = useCallback(async (): Promise<Review[]> => {
    const response = await fetch("/api/reviews");
    const data = await response.json();
    if (data.success) {
      return data.data;
    }
    return [];
  }, []);

  const {
    data: reviewsData,
    isLoading,
    isRefreshing,
    refetch,
    lastUpdated,
  } = useAdminData<Review[]>({
    fetchFn: fetchReviews,
    refreshInterval: REFRESH_INTERVALS.REVIEWS,
    refetchOnFocus: true,
  });

  const reviews = reviewsData || [];

  const handleViewDetails = (review: Review) => {
    setSelectedReview(review);
    setIsDetailModalOpen(true);
  };

  const handleUpdateStatus = async (reviewId: number, newStatus: string) => {
    try {
      const response = await fetch(`/api/reviews/${reviewId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast({
          title: "Success",
          description: `Review ${newStatus}`,
        });
        refetch();
        if (selectedReview?.id === reviewId) {
          setSelectedReview({ ...selectedReview, status: newStatus });
        }
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to update review status",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error updating reviews:", error);
      toast({
        title: "Error",
        description: "An error occurred while updating",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this review?")) return;

    try {
      const response = await fetch(`/api/reviews/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast({
          title: "Success",
          description: "Review deleted successfully",
        });
        refetch();
        if (selectedReview?.id === id) {
          setIsDetailModalOpen(false);
        }
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to delete review",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error deleting reviews:", error);
      toast({
        title: "Error",
        description: "Failed to delete review",
        variant: "destructive",
      });
    }
  };

  const getItemName = (review: Review) => {
    if (review.tour) return review.tour.title;
    if (review.destination) return review.destination.name;
    if (review.experience) return review.experience.title;
    return "Unknown";
  };

  const getItemType = (review: Review) => {
    if (review.tour) return "Tour";
    if (review.destination) return "Destination";
    if (review.experience) return "Experience";
    return "Unknown";
  };

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      pending: "bg-yellow-100 text-yellow-800",
      approved: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const filteredReviews = reviews.filter((review) => {
    const matchesSearch =
      review.comment.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.users?.firstName
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      review.users?.lastName
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      getItemName(review).toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || review.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: reviews.length,
    pending: reviews.filter((r) => r.status === "pending").length,
    approved: reviews.filter((r) => r.status === "approved").length,
    rejected: reviews.filter((r) => r.status === "rejected").length,
  };

  return (
    <div className="p-6 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Reviews</h1>
          <p className="text-sm text-muted-foreground">
            Manage customer reviews
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="px-2 py-1 rounded bg-yellow-100 text-yellow-700">
            {stats.pending} pending
          </span>
          <span className="px-2 py-1 rounded bg-green-100 text-green-700">
            {stats.approved} approved
          </span>
          {lastUpdated && (
            <span className="text-xs text-muted-foreground hidden sm:block">
              {lastUpdated.toLocaleTimeString()}
            </span>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isRefreshing}
            className="h-8"
          >
            <RefreshCw
              className={cn("h-3.5 w-3.5", isRefreshing && "animate-spin")}
            />
          </Button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div className="relative w-full sm:w-80">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-3.5 w-3.5" />
          <Input
            type="text"
            placeholder="Search reviews..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 h-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-36 h-9">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
        <div className="text-sm text-muted-foreground ml-auto">
          {filteredReviews.length} review
          {filteredReviews.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Reviews List */}
      {isLoading ? (
        <TableSkeleton columns={5} rows={4} />
      ) : filteredReviews.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          No reviews found
        </div>
      ) : (
        <div className="space-y-3">
          {filteredReviews.map((review) => (
            <div
              key={review.id}
              className="border rounded-lg p-4 bg-card hover:shadow-sm transition-shadow"
            >
              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <span className="text-primary text-xs font-medium">
                    {review.users?.firstName?.[0]}
                    {review.users?.lastName?.[0]}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm">
                      {review.users?.firstName} {review.users?.lastName}
                    </span>
                    <span
                      className={`px-2 py-0.5 text-xs font-medium rounded-full ${getStatusBadge(
                        review.status,
                      )}`}
                    >
                      {review.status}
                    </span>
                    <div className="flex items-center gap-0.5 ml-auto">
                      {[...Array(5)].map((_, i) => (
                        <FaStar
                          key={i}
                          className={`h-3 w-3 ${
                            i < review.rating
                              ? "text-yellow-400"
                              : "text-gray-200"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                    {review.comment}
                  </p>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span>{getItemName(review)}</span>
                    <span>•</span>
                    <span>
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                    <div className="flex items-center gap-1 ml-auto">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleViewDetails(review)}
                        className="h-7 text-xs"
                      >
                        <FaEye className="h-3 w-3 mr-1" />
                        View
                      </Button>
                      {review.status === "pending" && (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              handleUpdateStatus(review.id, "approved")
                            }
                            className="h-7 text-xs text-green-600 hover:text-green-700 hover:bg-green-50"
                          >
                            <FaCheck className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              handleUpdateStatus(review.id, "rejected")
                            }
                            className="h-7 text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <FaTimes className="h-3 w-3" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      <Dialog open={isDetailModalOpen} onOpenChange={setIsDetailModalOpen}>
        <DialogContent className="sm:max-w-[450px] max-h-[85vh] overflow-y-auto p-0">
          <DialogHeader className="px-4 py-3 border-b sticky top-0 bg-background z-10">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-base">Review Details</DialogTitle>
              {selectedReview && (
                <Badge
                  className={`${getStatusBadge(selectedReview.status)} text-xs`}
                >
                  {selectedReview.status}
                </Badge>
              )}
            </div>
          </DialogHeader>

          {selectedReview && (
            <div className="px-4 py-3 space-y-3">
              {/* Item Preview */}
              <div className="relative h-28 rounded-lg overflow-hidden">
                {(selectedReview.tour?.image ||
                  selectedReview.destination?.image ||
                  selectedReview.experience?.image) && (
                  <img
                    src={
                      selectedReview.tour?.image ||
                      selectedReview.destination?.image ||
                      selectedReview.experience?.image ||
                      ""
                    }
                    alt="Item"
                    className="w-full h-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex flex-col justify-end p-3">
                  <p className="text-white/80 text-[10px] uppercase tracking-wide flex items-center gap-1">
                    <FaMapMarkerAlt className="h-2.5 w-2.5" />
                    {getItemType(selectedReview)}
                  </p>
                  <h3 className="text-white font-semibold text-sm">
                    {getItemName(selectedReview)}
                  </h3>
                </div>
              </div>

              {/* User & Rating */}
              <div className="flex items-center justify-between bg-muted/50 rounded-lg p-3">
                <div className="flex items-center gap-2">
                  <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    {selectedReview.users?.avatar ? (
                      <img
                        src={selectedReview.users.avatar}
                        alt="User"
                        className="h-9 w-9 rounded-full"
                      />
                    ) : (
                      <span className="text-primary text-xs font-semibold">
                        {selectedReview.users?.firstName?.[0]}
                        {selectedReview.users?.lastName?.[0]}
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-sm">
                      {selectedReview.users?.firstName}{" "}
                      {selectedReview.users?.lastName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(selectedReview.createdAt)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <FaStar
                      key={i}
                      className={`h-3.5 w-3.5 ${
                        i < selectedReview.rating
                          ? "text-amber-400"
                          : "text-gray-200"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Review Content */}
              <div className="space-y-2">
                {selectedReview.title && (
                  <p className="font-semibold text-sm">
                    {selectedReview.title}
                  </p>
                )}
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {selectedReview.comment}
                </p>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-green-50 p-2 rounded-md border border-green-100">
                  <p className="text-lg font-bold text-green-600">
                    {selectedReview.helpfulCount}
                  </p>
                  <p className="text-[10px] text-green-600 uppercase">
                    Helpful
                  </p>
                </div>
                <div className="bg-red-50 p-2 rounded-md border border-red-100">
                  <p className="text-lg font-bold text-red-600">
                    {selectedReview.notHelpfulCount}
                  </p>
                  <p className="text-[10px] text-red-600 uppercase">
                    Not Helpful
                  </p>
                </div>
                <div className="bg-blue-50 p-2 rounded-md border border-blue-100">
                  <p className="text-lg font-bold text-blue-600">
                    {selectedReview.verifiedPurchase ? "✓" : "−"}
                  </p>
                  <p className="text-[10px] text-blue-600 uppercase">
                    Verified
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-3 border-t">
                {selectedReview.status === "pending" && (
                  <>
                    <Button
                      onClick={() => {
                        handleUpdateStatus(selectedReview.id, "approved");
                        setIsDetailModalOpen(false);
                      }}
                      size="sm"
                      className="flex-1 h-8 bg-green-600 hover:bg-green-700"
                    >
                      <FaCheck className="mr-1.5 h-3 w-3" />
                      Approve
                    </Button>
                    <Button
                      onClick={() => {
                        handleUpdateStatus(selectedReview.id, "rejected");
                        setIsDetailModalOpen(false);
                      }}
                      variant="outline"
                      size="sm"
                      className="flex-1 h-8 text-red-600 hover:bg-red-50"
                    >
                      <FaTimes className="mr-1.5 h-3 w-3" />
                      Reject
                    </Button>
                  </>
                )}
                <Button
                  onClick={() => {
                    handleDelete(selectedReview.id);
                    setIsDetailModalOpen(false);
                  }}
                  variant="outline"
                  size="sm"
                  className="h-8"
                >
                  <FaTrash className="mr-1.5 h-3 w-3" />
                  Delete
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
