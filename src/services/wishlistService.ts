// src/services/wishlistService.ts
import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDocs,
  query,
  where,
  getDoc,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Product } from '../types';

export interface WishlistItem {
  id: string;
  userId: string;
  productId: string;
  addedAt: string;
  product?: Product;
}

/**
 * Add product to wishlist
 */
export async function addToWishlist(userId: string, productId: string) {
  try {
    const wishlistId = `${userId}_${productId}`;
    const wishlistRef = doc(db, 'wishlist', wishlistId);
    
    await setDoc(wishlistRef, {
      id: wishlistId,
      userId,
      productId,
      addedAt: new Date().toISOString(),
    });

    return { success: true, error: null };
  } catch (error) {
    console.error('Error adding to wishlist:', error);
    return { success: false, error };
  }
}

/**
 * Remove product from wishlist
 */
export async function removeFromWishlist(userId: string, productId: string) {
  try {
    const wishlistId = `${userId}_${productId}`;
    const wishlistRef = doc(db, 'wishlist', wishlistId);
    
    await deleteDoc(wishlistRef);

    return { success: true, error: null };
  } catch (error) {
    console.error('Error removing from wishlist:', error);
    return { success: false, error };
  }
}

/**
 * Check if product is in wishlist
 */
export async function isInWishlist(userId: string, productId: string): Promise<boolean> {
  try {
    const wishlistId = `${userId}_${productId}`;
    const wishlistRef = doc(db, 'wishlist', wishlistId);
    const docSnap = await getDoc(wishlistRef);
    
    return docSnap.exists();
  } catch (error) {
    console.error('Error checking wishlist:', error);
    return false;
  }
}

/**
 * Get user's wishlist with product details
 */
export async function getUserWishlist(userId: string): Promise<WishlistItem[]> {
  try {
    const wishlistQuery = query(
      collection(db, 'wishlist'),
      where('userId', '==', userId)
    );
    
    const wishlistSnapshot = await getDocs(wishlistQuery);
    const wishlistItems: WishlistItem[] = [];
    
    // Get all wishlist items
    for (const wishlistDoc of wishlistSnapshot.docs) {
      const wishlistData = wishlistDoc.data() as WishlistItem;
      
      // Fetch product details
      const productRef = doc(db, 'products', wishlistData.productId);
      const productSnap = await getDoc(productRef);
      
      if (productSnap.exists()) {
        wishlistItems.push({
          ...wishlistData,
          product: { id: productSnap.id, ...productSnap.data() } as Product,
        });
      }
    }

    // Sort by most recently added
    wishlistItems.sort((a, b) => 
      new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()
    );

    return wishlistItems;
  } catch (error) {
    console.error('Error fetching wishlist:', error);
    return [];
  }
}

/**
 * Get wishlist count for user
 */
export async function getWishlistCount(userId: string): Promise<number> {
  try {
    const wishlistQuery = query(
      collection(db, 'wishlist'),
      where('userId', '==', userId)
    );
    
    const snapshot = await getDocs(wishlistQuery);
    return snapshot.size;
  } catch (error) {
    console.error('Error getting wishlist count:', error);
    return 0;
  }
}

/**
 * Clear entire wishlist
 */
export async function clearWishlist(userId: string) {
  try {
    const wishlistQuery = query(
      collection(db, 'wishlist'),
      where('userId', '==', userId)
    );
    
    const snapshot = await getDocs(wishlistQuery);
    const deletePromises = snapshot.docs.map(doc => deleteDoc(doc.ref));
    
    await Promise.all(deletePromises);

    return { success: true, error: null };
  } catch (error) {
    console.error('Error clearing wishlist:', error);
    return { success: false, error };
  }
}
