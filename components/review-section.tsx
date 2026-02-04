"use client";

import { useState } from "react";
import { Star, ThumbsUp, ThumbsDown, Send, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

interface Review {
  id: number;
  rating: number;
  title?: string | null;
  comment: string;
  createdAt: string;
  verifiedPurchase: boolean;
  helpfulCount: number;
  notHelpfulCount: number;
  user?: {
    id: number;
    firstName: string;
    lastName: string;
    avatar?: string | null;
  };
  users?: {
    id: number;
    firstName: string;
    lastName: string;
    avatar?: string | null;
  };
}

interface ReviewSectionProps {
  itemType: "tour" | "destination" | "experience";
  itemId: number;
  reviews: Review[];
  averageRating: number;
  totalReviews: number;
  onReviewSubmit?: () => void;
}

export function ReviewSection({
  itemType,
  itemId,
  reviews: initialReviews,
  averageRating,
  totalReviews,
  onReviewSubmit,
}: ReviewSectionProps) {
  const { toast } = useToast();
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Review form state
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");

  const getUserId = () => {
    if (typeof window === "undefined") return null;
    const userId = localStorage.getItem("userId");
    const userEmail = localStorage.getItem("userEmail");
    // User is logged in if they have either userId or userEmail
    if (userId && !isNaN(parseInt(userId))) {
      return parseInt(userId);
    }
    // For legacy users or if userId not set, we'll need to fetch it
    return userEmail ? -1 : null; // -1 indicates need to fetch
  };

  const handleSubmitReview = async () => {
    let userId = getUserId();

    if (userId === null) {
      toast({
        title: "Login Required",
        description: "Please sign in to submit a review",
        variant: "destructive",
      });
      return;
    }

    // If userId is -1, we need to fetch it from the API
    if (userId === -1) {
      try {
        const response = await fetch("/api/auth/me");
        const data = await response.json();
        if (data.success && data.user?.id) {
          userId = data.user.id;
          if (userId !== null && userId !== -1) {
            localStorage.setItem("userId", userId.toString());
          }
        } else {
          toast({
            title: "Login Required",
            description: "Please sign in to submit a review",
            variant: "destructive",
          });
          return;
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
        toast({
          title: "Error",
          description: "Unable to verify login status",
          variant: "destructive",
        });
        return;
      }
    }

    if (!comment.trim()) {
      toast({
        title: "Comment Required",
        description: "Please write a comment for your review",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId,
          [`${itemType}Id`]: itemId,
          rating,
          title: title.trim() || null,
          comment: comment.trim(),
          verifiedPurchase: true,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast({
          title: "Review Submitted",
          description: data.message || "Your review has been submitted successfully",
        });
        setIsDialogOpen(false);
        setRating(5);
        setTitle("");
        setComment("");
        if (onReviewSubmit) onReviewSubmit();
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to submit review",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error submitting reviews:", error);
      toast({
        title: "Error",
        description: "An error occurred while submitting your review",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleHelpful = async (reviewId: number, helpful: boolean) => {
    try {
      const response = await fetch(`/api/reviews/${reviewId}/helpful`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ helpful }),
      });

      if (response.ok) {
        // Update local state
        setReviews((prev) =>
          prev.map((r) =>
            r.id === reviewId
              ? {
                  ...r,
                  helpfulCount: helpful ? r.helpfulCount + 1 : r.helpfulCount,
                  notHelpfulCount: !helpful
                    ? r.notHelpfulCount + 1
                    : r.notHelpfulCount,
                }
              : r
          )
        );
      }
    } catch (error) {
      console.error("Error marking review as helpful:", error);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="space-y-8">
      {/* Reviews Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Guest Reviews
          </h2>
          <div className="flex items-center gap-2 mt-2">
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`h-5 w-5 ${
                    i < Math.round(averageRating)
                      ? "fill-amber-400 text-amber-400"
                      : "text-gray-300"
                  }`}
                />
              ))}
            </div>
            <span className="text-lg font-semibold text-gray-900">
              {averageRating.toFixed(1)}
            </span>
            <span className="text-gray-600">({totalReviews} reviews)</span>
          </div>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-cambodia-500 hover:bg-cambodia-600">
              <Star className="h-4 w-4 mr-2" />
              Write a Review
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Write Your Review</DialogTitle>
            </DialogHeader>

            <div className="space-y-6 py-4">
              {/* Star Rating */}
              <div className="space-y-2">
                <Label>Your Rating *</Label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="focus:outline-none transition-transform hover:scale-110"
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star
                        className={`h-8 w-8 ${
                          star <= (hoverRating || rating)
                            ? "fill-amber-400 text-amber-400"
                            : "text-gray-300"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-3 text-sm text-gray-600 flex items-center">
                    {rating} out of 5 stars
                  </span>
                </div>
              </div>

              {/* Review Title */}
              <div className="space-y-2">
                <Label htmlFor="title">Review Title (Optional)</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Sum up your experience"
                  maxLength={100}
                />
              </div>

              {/* Review Comment */}
              <div className="space-y-2">
                <Label htmlFor="comment">Your Review *</Label>
                <Textarea
                  id="comment"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your thoughts about this experience..."
                  rows={6}
                  maxLength={1000}
                />
                <p className="text-xs text-gray-500">
                  {comment.length}/1000 characters
                </p>
              </div>

              {/* Submit Button */}
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmitReview}
                  disabled={isSubmitting || !comment.trim()}
                  className="bg-cambodia-500 hover:bg-cambodia-600"
                >
                  {isSubmitting ? (
                    <>Submitting...</>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Submit Review
                    </>
                  )}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Reviews List */}
      <div className="space-y-6">
        {reviews.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <Star className="h-12 w-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">
              No reviews yet. Be the first to share your experience!
            </p>
          </div>
        ) : (
          reviews.map((review) => {
            // Handle both 'user' and 'users' from API response
            const reviewUser = review.user || review.users;
            const firstName = reviewUser?.firstName || 'Anonymous';
            const lastName = reviewUser?.lastName || 'User';
            const avatar = reviewUser?.avatar || '';
            
            return (
            <div
              key={review.id}
              className="border border-gray-200 rounded-lg p-6 hover:border-cambodia-300 transition-colors"
            >
              <div className="flex items-start gap-4">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={avatar} />
                  <AvatarFallback className="bg-cambodia-100 text-cambodia-700">
                    {firstName[0]}
                    {lastName[0]}
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-gray-900">
                          {firstName} {lastName[0]}.
                        </h3>
                        {review.verifiedPurchase && (
                          <Badge
                            variant="outline"
                            className="border-green-300 text-green-700 bg-green-50"
                          >
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Verified Purchase
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-500">
                        {formatDate(review.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < review.rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-gray-300"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {review.title && (
                    <h4 className="font-medium text-gray-900 mb-2">
                      {review.title}
                    </h4>
                  )}

                  <p className="text-gray-700 whitespace-pre-wrap mb-4">
                    {review.comment}
                  </p>

                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => handleHelpful(review.id, true)}
                      className="flex items-center gap-1 text-sm text-gray-600 hover:text-cambodia-600 transition-colors"
                    >
                      <ThumbsUp className="h-4 w-4" />
                      Helpful ({review.helpfulCount})
                    </button>
                    <button
                      onClick={() => handleHelpful(review.id, false)}
                      className="flex items-center gap-1 text-sm text-gray-600 hover:text-gray-800 transition-colors"
                    >
                      <ThumbsDown className="h-4 w-4" />
                      ({review.notHelpfulCount})
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )})
        )}
      </div>
    </div>
  );
}
