import { useAuthStore } from "@/assets/store/authStore";
import { useState } from "react";
import Toast from "react-native-toast-message";
import { WishlistApi } from "../../api/apis"; // adjust path to your actual constants file
import api from "../../api/axiosInstance"; // adjust path to your actual axios instance

export type WishlistProductRef = {
  _id: string;
  productName: string;
  brand: string;
  price: number;
  images: string[];
  sizes: string[];
  colors: string[];
  [key: string]: any;
};

export type WishlistData = {
  _id: string;
  userId: string | null;
  products: WishlistProductRef[]; // ab ye populated objects hain, sirf IDs nahi
};

export function useWishlist() {
  const [loading, setLoading] = useState(false);
  const authUser = useAuthStore((state) => state.user);

  // authStore ka User object me id field "_id" hai (backend/Mongo se aata hai)
  const getUserId = () => (authUser as any)?._id ?? authUser?.id;

  const getWishlist = async (): Promise<WishlistData | null> => {
    const userId = getUserId();
    if (!userId) return null; // logged in nahi hai

    try {
      const res = await api.get(`${WishlistApi.getWishlists}?userId=${userId}`);

      if (res.data.success) {
        const data = Array.isArray(res.data.data)
          ? res.data.data[0]
          : res.data.data;
        return data || null;
      }
      return null;
    } catch (err: any) {
      console.error("❌ Error fetching wishlist:", err.message);
      return null;
    }
  };

  // Heart icon click -> agar product already wishlist mein hai to remove, warna add
  const toggleWishlist = async (productId: string) => {
    const userId = getUserId();
    if (!userId) {
      Toast.show({ type: "error", text1: "Please log in to use wishlist" });
      return { added: false, wishlist: null };
    }

    setLoading(true);
    try {
      const existing = await getWishlist();

      if (!existing) {
        const res = await api.post(WishlistApi.createWishlist, {
          userId,
          products: [productId],
        });

        if (res.data.success) {
          Toast.show({ type: "success", text1: "Added to wishlist" });
          return { added: true, wishlist: res.data.data as WishlistData };
        }
        Toast.show({ type: "error", text1: "Failed to add to wishlist" });
        return { added: false, wishlist: null };
      }

      // ✅ Fix: objects se IDs nikalein
      const existingIds = existing.products.map((p) => p._id);
      const alreadyIn = existingIds.includes(productId);
      const updatedIds = alreadyIn
        ? existingIds.filter((id) => id !== productId)
        : [...existingIds, productId];

      const res = await api.patch(WishlistApi.updateWishlist(existing._id), {
        products: updatedIds,
      });

      if (res.data.success) {
        Toast.show({
          type: "success",
          text1: alreadyIn ? "Removed from wishlist" : "Added to wishlist",
        });
        return { added: !alreadyIn, wishlist: res.data.data as WishlistData };
      }

      Toast.show({ type: "error", text1: "Failed to update wishlist" });
      return { added: alreadyIn, wishlist: existing };
    } catch (err: any) {
      console.error("❌ Error updating wishlist:", err.message);
      Toast.show({
        type: "error",
        text1: "Something went wrong",
        text2: err.response?.data?.message || "Please try again.",
      });
      return { added: false, wishlist: null };
    } finally {
      setLoading(false);
    }
  };

  const removeFromWishlist = async (
    wishlistId: string,
    productId: string,
    currentProducts: WishlistProductRef[], // ✅ ab objects array
  ) => {
    try {
      const updatedIds = currentProducts
        .map((p) => p._id)
        .filter((id) => id !== productId);

      const res = await api.patch(WishlistApi.updateWishlist(wishlistId), {
        products: updatedIds,
      });

      if (res.data.success) {
        Toast.show({ type: "success", text1: "Removed from wishlist" });
        return res.data.data as WishlistData;
      }
      return null;
    } catch (err: any) {
      console.error("❌ Error removing from wishlist:", err.message);
      return null;
    }
  };

  return { getWishlist, toggleWishlist, removeFromWishlist, loading };
}
