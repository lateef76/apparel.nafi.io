// src/services/reviewService.ts
import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  deleteDoc,
  updateDoc,
  increment,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Review, ProductRating } from '../types';

/**
 * Add a review for a product
 */
export async function addReview(
  userId: string,
  userName: string,
  productId: string,
  rating: number,
  title: string,
  comment: string,
  userPhotoURL?: string
) {
  try {
    const reviewId = `${userId}_${productId}_${Date.now()}`;
    const reviewRef = doc(db, 'reviews', reviewId);

    const review: Review = {
      id: reviewId,
      productId,
      userId,
      userName,
      userPhotoURL,
      rating,
      title,
      comment,
      createdAt: new Date().toISOString(),
      verified: false, // Can be set to true if user has purchased
      helpful: 0,
    };

    await setDoc(reviewRef, review);

    // Update product rating stats
    await updateProductRating(productId);

    return { success: true, review, error: null };
  } catch (error) {
    console.error('Error adding review:', error);
    return { success: false, review: null, error };
  }
}

/**
 * Get all reviews for a product
 */
export async function getProductReviews(productId: string): Promise<Review[]> {
  try {
    const reviewsQuery = query(
      collection(db, 'reviews'),
      where('productId', '==', productId),
      orderBy('createdAt', 'desc')
    );

    const snapshot = await getDocs(reviewsQuery);
    const reviews: Review[] = [];

    snapshot.forEach((doc) => {
      reviews.push(doc.data() as Review);
    });

    return reviews;
  } catch (error) {
    console.error('Error fetching reviews:', error);
    return [];
  }
}

/**
 * Get user's review for a product
 */
export async function getUserReview(userId: string, productId: string): Promise<Review | null> {
  try {
    const reviewsQuery = query(
      collection(db, 'reviews'),
      where('productId', '==', productId),
      where('userId', '==', userId)
    );

    const snapshot = await getDocs(reviewsQuery);

    if (snapshot.empty) {
      return null;
    }

    return snapshot.docs[0].data() as Review;
  } catch (error) {
    console.error('Error fetching user review:', error);
    return null;
  }
}

/**
 * Update a review
 */
export async function updateReview(
  reviewId: string,
  rating: number,
  title: string,
  comment: string
) {
  try {
    const reviewRef = doc(db, 'reviews', reviewId);

    await updateDoc(reviewRef, {
      rating,
      title,
      comment,
      updatedAt: new Date().toISOString(),
    });

    // Get the review to update product rating
    const reviewSnap = await getDoc(reviewRef);
    if (reviewSnap.exists()) {
      const review = reviewSnap.data() as Review;
      await updateProductRating(review.productId);
    }

    return { success: true, error: null };
  } catch (error) {
    console.error('Error updating review:', error);
    return { success: false, error };
  }
}

/**
 * Delete a review
 */
export async function deleteReview(reviewId: string, productId: string) {
  try {
    const reviewRef = doc(db, 'reviews', reviewId);
    await deleteDoc(reviewRef);

    // Update product rating stats
    await updateProductRating(productId);

    return { success: true, error: null };
  } catch (error) {
    console.error('Error deleting review:', error);
    return { success: false, error };
  }
}

/**
 * Mark review as helpful
 */
export async function markReviewHelpful(reviewId: string) {
  try {
    const reviewRef = doc(db, 'reviews', reviewId);

    await updateDoc(reviewRef, {
      helpful: increment(1),
    });

    return { success: true, error: null };
  } catch (error) {
    console.error('Error marking review as helpful:', error);
    return { success: false, error };
  }
}

/**
 * Calculate and update product rating statistics
 */
async function updateProductRating(productId: string) {
  try {
    const reviews = await getProductReviews(productId);

    if (reviews.length === 0) {
      // No reviews, remove rating doc
      const ratingRef = doc(db, 'productRatings', productId);
      await deleteDoc(ratingRef);
      return;
    }

    // Calculate statistics
    const totalReviews = reviews.length;
    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    const averageRating = totalRating / totalReviews;

    const ratingDistribution = {
      5: reviews.filter((r) => r.rating === 5).length,
      4: reviews.filter((r) => r.rating === 4).length,
      3: reviews.filter((r) => r.rating === 3).length,
      2: reviews.filter((r) => r.rating === 2).length,
      1: reviews.filter((r) => r.rating === 1).length,
    };

    const productRating: ProductRating = {
      productId,
      averageRating,
      totalReviews,
      ratingDistribution,
    };

    const ratingRef = doc(db, 'productRatings', productId);
    await setDoc(ratingRef, productRating);

    return productRating;
  } catch (error) {
    console.error('Error updating product rating:', error);
    return null;
  }
}

/**
 * Get product rating statistics
 */
export async function getProductRating(productId: string): Promise<ProductRating | null> {
  try {
    const ratingRef = doc(db, 'productRatings', productId);
    const ratingSnap = await getDoc(ratingRef);

    if (!ratingSnap.exists()) {
      return null;
    }

    return ratingSnap.data() as ProductRating;
  } catch (error) {
    console.error('Error fetching product rating:', error);
    return null;
  }
}

/**
 * Get all reviews by a user
 */
export async function getUserReviews(userId: string): Promise<Review[]> {
  try {
    const reviewsQuery = query(
      collection(db, 'reviews'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    const snapshot = await getDocs(reviewsQuery);
    const reviews: Review[] = [];

    snapshot.forEach((doc) => {
      reviews.push(doc.data() as Review);
    });

    return reviews;
  } catch (error) {
    console.error('Error fetching user reviews:', error);
    return [];
  }
}
