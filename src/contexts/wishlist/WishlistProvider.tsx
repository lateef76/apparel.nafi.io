// src/contexts/wishlist/WishlistProvider.tsx
import { useEffect, useState, useCallback, useMemo, ReactNode } from "react";
import { WishlistContext } from "./WishlistContext";
import { useAuth } from "../../hooks/useAuth";
import {
  getUserWishlist,
  addToWishlist as addToWishlistService,
  removeFromWishlist as removeFromWishlistService,
  clearWishlist as clearWishlistService,
  type WishlistItem,
} from "../../services/wishlistService";

interface WishlistProviderProps {
  children: ReactNode;
}

export function WishlistProvider({ children }: WishlistProviderProps) {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(false);

  const loadWishlist = useCallback(async () => {
    if (!user) {
      setWishlist([]);
      return;
    }

    setLoading(true);
    try {
      const items = await getUserWishlist(user.uid);
      setWishlist(items);
    } catch (error) {
      console.error("Error loading wishlist:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadWishlist();
  }, [loadWishlist]);

  const addToWishlist = useCallback(
    async (productId: string) => {
      if (!user) return;

      const result = await addToWishlistService(user.uid, productId);
      if (result.success) {
        await loadWishlist();
      }
    },
    [user, loadWishlist],
  );

  const removeFromWishlist = useCallback(
    async (productId: string) => {
      if (!user) return;

      const result = await removeFromWishlistService(user.uid, productId);
      if (result.success) {
        setWishlist((prev) =>
          prev.filter((item) => item.productId !== productId),
        );
      }
    },
    [user],
  );

  const isInWishlist = useCallback(
    (productId: string) => {
      return wishlist.some((item) => item.productId === productId);
    },
    [wishlist],
  );

  const clearWishlist = useCallback(async () => {
    if (!user) return;

    const result = await clearWishlistService(user.uid);
    if (result.success) {
      setWishlist([]);
    }
  }, [user]);

  const value = useMemo(
    () => ({
      wishlist,
      loading,
      addToWishlist,
      removeFromWishlist,
      isInWishlist,
      clearWishlist,
      wishlistCount: wishlist.length,
      refreshWishlist: loadWishlist,
    }),
    [
      wishlist,
      loading,
      addToWishlist,
      removeFromWishlist,
      isInWishlist,
      clearWishlist,
      loadWishlist,
    ],
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}
