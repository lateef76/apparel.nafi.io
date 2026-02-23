// src/components/ProductReviews.tsx
import { useState, useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import {
  getProductReviews,
  getProductRating,
  getUserReview,
  addReview,
  updateReview,
  deleteReview,
  markReviewHelpful,
} from "../services/reviewService";
import type { Review, ProductRating } from "../types";
import StarRating from "./StarRating";
import {
  FiEdit2,
  FiTrash2,
  FiThumbsUp,
  FiUser,
  FiCheckCircle,
} from "react-icons/fi";

interface ProductReviewsProps {
  productId: string;
}

export default function ProductReviews({ productId }: ProductReviewsProps) {
  const { user, profile } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [productRating, setProductRating] = useState<ProductRating | null>(
    null,
  );
  const [userReview, setUserReview] = useState<Review | null>(null);
  const [loading, setLoading] = useState(true);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Review form state
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadReviews();
  }, [productId, user]);

  async function loadReviews() {
    setLoading(true);
    try {
      const [reviewsData, ratingData] = await Promise.all([
        getProductReviews(productId),
        getProductRating(productId),
      ]);

      setReviews(reviewsData);
      setProductRating(ratingData);

      if (user) {
        const userReviewData = await getUserReview(user.uid, productId);
        setUserReview(userReviewData);
      }
    } catch (error) {
      console.error("Error loading reviews:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !profile) return;

    if (title.length < 5) {
      setError("Title must be at least 5 characters");
      return;
    }

    if (comment.length < 10) {
      setError("Review must be at least 10 characters");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      if (isEditing && userReview) {
        const result = await updateReview(
          userReview.id,
          rating,
          title,
          comment,
        );
        if (result.success) {
          setShowReviewForm(false);
          setIsEditing(false);
          await loadReviews();
        } else {
          setError("Failed to update review");
        }
      } else {
        const result = await addReview(
          user.uid,
          profile.full_name || profile.email || "Anonymous",
          productId,
          rating,
          title,
          comment,
          profile.photoURL,
        );

        if (result.success) {
          setShowReviewForm(false);
          setRating(5);
          setTitle("");
          setComment("");
          await loadReviews();
        } else {
          setError("Failed to submit review");
        }
      }
    } catch (error) {
      setError("An error occurred");
    } finally {
      setSubmitting(false);
    }
  }

  function handleEditReview() {
    if (!userReview) return;
    setRating(userReview.rating);
    setTitle(userReview.title);
    setComment(userReview.comment);
    setIsEditing(true);
    setShowReviewForm(true);
  }

  async function handleDeleteReview() {
    if (!userReview || !confirm("Are you sure you want to delete your review?"))
      return;

    const result = await deleteReview(userReview.id, productId);
    if (result.success) {
      await loadReviews();
    }
  }

  async function handleMarkHelpful(reviewId: string) {
    await markReviewHelpful(reviewId);
    await loadReviews();
  }

  if (loading) {
    return (
      <div className="py-8 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
      </div>
    );
  }

  return (
    <div className="py-6 sm:py-8 lg:py-12">
      <div className="mb-6 sm:mb-8">
        <h2 className="text-2xl sm:text-3xl font-serif font-bold text-gray-900 mb-4">
          Customer Reviews
        </h2>

        {/* Overall Rating */}
        {productRating && (
          <div className="bg-gray-50 rounded-lg p-4 sm:p-6 mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-3xl sm:text-4xl font-bold text-gray-900">
                    {productRating.averageRating.toFixed(1)}
                  </span>
                  <div>
                    <StarRating
                      rating={productRating.averageRating}
                      size="md"
                    />
                    <p className="text-xs sm:text-sm text-gray-600 mt-1">
                      Based on {productRating.totalReviews}{" "}
                      {productRating.totalReviews === 1 ? "review" : "reviews"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Rating Distribution */}
              <div className="space-y-1 flex-1 max-w-xs">
                {[5, 4, 3, 2, 1].map((star) => {
                  const count =
                    productRating.ratingDistribution[
                      star as keyof typeof productRating.ratingDistribution
                    ];
                  const percentage =
                    productRating.totalReviews > 0
                      ? (count / productRating.totalReviews) * 100
                      : 0;

                  return (
                    <div
                      key={star}
                      className="flex items-center gap-2 text-xs sm:text-sm"
                    >
                      <span className="w-8 text-gray-600">{star} ★</span>
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-yellow-400 h-2 rounded-full transition-all"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span className="w-8 text-right text-gray-600">
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Write Review Button */}
        {user && !userReview && !showReviewForm && (
          <button
            onClick={() => setShowReviewForm(true)}
            className="w-full sm:w-auto px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium text-sm sm:text-base"
          >
            Write a Review
          </button>
        )}

        {/* User's Existing Review */}
        {userReview && !showReviewForm && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div>
                <p className="text-sm font-medium text-blue-900 mb-1">
                  Your Review
                </p>
                <StarRating rating={userReview.rating} size="sm" />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleEditReview}
                  className="text-blue-600 hover:text-blue-700 p-1"
                  title="Edit review"
                >
                  <FiEdit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={handleDeleteReview}
                  className="text-red-600 hover:text-red-700 p-1"
                  title="Delete review"
                >
                  <FiTrash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <h4 className="font-medium text-gray-900 text-sm sm:text-base mb-1">
              {userReview.title}
            </h4>
            <p className="text-xs sm:text-sm text-gray-700">
              {userReview.comment}
            </p>
          </div>
        )}

        {/* Review Form */}
        {showReviewForm && (
          <form
            onSubmit={handleSubmitReview}
            className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6 mb-6"
          >
            <h3 className="text-lg sm:text-xl font-semibold mb-4">
              {isEditing ? "Edit Your Review" : "Write a Review"}
            </h3>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rating *
                </label>
                <StarRating
                  rating={rating}
                  interactive
                  onRatingChange={setRating}
                  size="lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Review Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  minLength={5}
                  maxLength={100}
                  placeholder="Sum up your experience"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm sm:text-base"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Review *
                </label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  required
                  minLength={10}
                  rows={5}
                  placeholder="Share your thoughts about this product..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none text-sm sm:text-base"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors font-medium text-sm sm:text-base"
                >
                  {submitting
                    ? "Submitting..."
                    : isEditing
                      ? "Update Review"
                      : "Submit Review"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowReviewForm(false);
                    setIsEditing(false);
                    setRating(5);
                    setTitle("");
                    setComment("");
                    setError("");
                  }}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium text-sm sm:text-base"
                >
                  Cancel
                </button>
              </div>
            </div>
          </form>
        )}
      </div>

      {/* Reviews List */}
      <div className="space-y-4 sm:space-y-6">
        {reviews.length === 0 ? (
          <div className="text-center py-8 sm:py-12 text-gray-500">
            <p className="text-sm sm:text-base">
              No reviews yet. Be the first to review this product!
            </p>
          </div>
        ) : (
          reviews
            .filter((review) => review.id !== userReview?.id) // Don't show user's own review in the list
            .map((review) => (
              <div
                key={review.id}
                className="border border-gray-200 rounded-lg p-4 sm:p-6 hover:border-gray-300 transition-colors"
              >
                <div className="flex items-start gap-3 sm:gap-4 mb-3">
                  {review.userPhotoURL ? (
                    <img
                      src={review.userPhotoURL}
                      alt={review.userName}
                      className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-indigo-100 flex items-center justify-center">
                      <FiUser className="w-5 h-5 sm:w-6 sm:h-6 text-indigo-600" />
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium text-gray-900 text-sm sm:text-base truncate">
                            {review.userName}
                          </h4>
                          {review.verified && (
                            <span
                              className="flex items-center gap-1 text-xs text-green-600"
                              title="Verified purchase"
                            >
                              <FiCheckCircle className="w-3 h-3" />
                              <span className="hidden sm:inline">Verified</span>
                            </span>
                          )}
                        </div>
                        <StarRating rating={review.rating} size="sm" />
                      </div>
                      <p className="text-xs sm:text-sm text-gray-500">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <h5 className="font-medium text-gray-900 mb-2 text-sm sm:text-base">
                      {review.title}
                    </h5>
                    <p className="text-gray-700 text-sm sm:text-base whitespace-pre-wrap">
                      {review.comment}
                    </p>

                    {/* Helpful Button */}
                    <button
                      onClick={() => handleMarkHelpful(review.id)}
                      className="mt-3 flex items-center gap-1.5 text-xs sm:text-sm text-gray-600 hover:text-indigo-600 transition-colors"
                    >
                      <FiThumbsUp className="w-3 h-3 sm:w-4 sm:h-4" />
                      Helpful {review.helpful ? `(${review.helpful})` : ""}
                    </button>
                  </div>
                </div>
              </div>
            ))
        )}
      </div>
    </div>
  );
}
