// src/services/searchService.ts
import {
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  QueryConstraint,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Product } from '../types';

export interface SearchFilters {
  query?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  inStock?: boolean;
  sortBy?: 'name' | 'price-asc' | 'price-desc' | 'rating' | 'newest';
}

export interface SearchSuggestion {
  text: string;
  type: 'product' | 'category';
}

/**
 * Search products with filters
 */
export async function searchProducts(
  filters: SearchFilters
): Promise<Product[]> {
  try {
    const productsRef = collection(db, 'products');
    const constraints: QueryConstraint[] = [];

    // Apply category filter
    if (filters.category && filters.category !== 'all') {
      constraints.push(where('category', '==', filters.category));
    }

    // Apply stock filter
    if (filters.inStock) {
      constraints.push(where('inStock', '==', true));
    }

    // Apply min rating filter
    if (filters.minRating && filters.minRating > 0) {
      constraints.push(where('rating', '>=', filters.minRating));
    }

    // Apply sorting
    switch (filters.sortBy) {
      case 'name':
        constraints.push(orderBy('name', 'asc'));
        break;
      case 'price-asc':
        constraints.push(orderBy('price', 'asc'));
        break;
      case 'price-desc':
        constraints.push(orderBy('price', 'desc'));
        break;
      case 'rating':
        constraints.push(orderBy('rating', 'desc'));
        break;
      case 'newest':
        constraints.push(orderBy('createdAt', 'desc'));
        break;
    }

    // Limit results
    constraints.push(limit(50));

    const q = query(productsRef, ...constraints);
    const snapshot = await getDocs(q);

    let products: Product[] = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Product[];

    // Apply text search filter (client-side)
    if (filters.query) {
      const searchQuery = filters.query.toLowerCase();
      products = products.filter(
        (product) =>
          product.name.toLowerCase().includes(searchQuery) ||
          product.description?.toLowerCase().includes(searchQuery) ||
          product.category?.toLowerCase().includes(searchQuery)
      );
    }

    // Apply price range filter (client-side)
    if (filters.minPrice !== undefined) {
      products = products.filter((product) => product.price >= filters.minPrice!);
    }
    if (filters.maxPrice !== undefined) {
      products = products.filter((product) => product.price <= filters.maxPrice!);
    }

    return products;
  } catch (error) {
    console.error('Error searching products:', error);
    throw error;
  }
}

/**
 * Get search suggestions based on query
 */
export async function getSearchSuggestions(
  query: string
): Promise<SearchSuggestion[]> {
  if (!query || query.length < 2) return [];

  try {
    const productsRef = collection(db, 'products');
    const snapshot = await getDocs(productsRef);

    const products = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
      } as Product;
    });

    const searchQuery = query.toLowerCase();
    const suggestions: SearchSuggestion[] = [];
    const addedTexts = new Set<string>();

    // Add matching product names
    products.forEach((product) => {
      if (product.name.toLowerCase().includes(searchQuery)) {
        if (!addedTexts.has(product.name)) {
          suggestions.push({ text: product.name, type: 'product' });
          addedTexts.add(product.name);
        }
      }
    });

    // Add matching categories
    const categories = new Set(
      products
        .filter((p) => p.category?.toLowerCase().includes(searchQuery))
        .map((p) => p.category)
        .filter((c): c is string => !!c)
    );
    categories.forEach((category) => {
      if (!addedTexts.has(category)) {
        suggestions.push({ text: category, type: 'category' });
        addedTexts.add(category);
      }
    });

    return suggestions.slice(0, 8);
  } catch (error) {
    console.error('Error getting search suggestions:', error);
    return [];
  }
}

/**
 * Get all unique categories
 */
export async function getCategories(): Promise<string[]> {
  try {
    const productsRef = collection(db, 'products');
    const snapshot = await getDocs(productsRef);

    const categories = new Set<string>();
    snapshot.docs.forEach((doc) => {
      const product = doc.data() as Product;
      if (product.category) {
        categories.add(product.category);
      }
    });

    return Array.from(categories).sort();
  } catch (error) {
    console.error('Error getting categories:', error);
    return [];
  }
}

/**
 * Get price range of all products
 */
export async function getPriceRange(): Promise<{ min: number; max: number }> {
  try {
    const productsRef = collection(db, 'products');
    const snapshot = await getDocs(productsRef);

    let min = Infinity;
    let max = 0;

    snapshot.docs.forEach((doc) => {
      const product = doc.data() as Product;
      if (product.price < min) min = product.price;
      if (product.price > max) max = product.price;
    });

    return { min: min === Infinity ? 0 : min, max };
  } catch (error) {
    console.error('Error getting price range:', error);
    return { min: 0, max: 1000 };
  }
}
