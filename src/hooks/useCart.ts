import { router } from "expo-router";
import { useState } from "react";
import Toast from "react-native-toast-message";

import { useAuthStore } from "@/assets/store/authStore"; // adjust path if different in your project
import { CartApi } from "../../api/apis"; // adjust path to your actual constants file
import api from "../../api/axiosInstance"; // adjust path to your actual axios instance

export type CartItem = {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  size?: string;
  color?: string;
};

export function useCart() {
  const [addingToCart, setAddingToCart] = useState(false);
  const authUser = useAuthStore((state) => state.user);

  const addToCart = async (item: CartItem) => {
    // authStore ka User object me id field "_id" hai (backend/Mongo se aata hai),
    // "id" nahi — dono support kar rahe hain taake future-proof rahe
    const userId = (authUser as any)?._id ?? authUser?.id;

    if (!userId) {
      Toast.show({
        type: "error",
        text1: "Please log in",
        text2: "You need to be logged in to add items to your cart.",
      });
      router.push("/login"); // adjust to your actual login route
      return false;
    }

    try {
      setAddingToCart(true);

      const payload = {
        userId,
        items: [item],
      };

      const res = await api.post(CartApi.createCart, payload);

      if (res.data.success) {
        Toast.show({
          type: "success",
          text1: "Added to cart",
          text2: `${item.productName} has been added to your cart.`,
        });
        return true;
      }

      Toast.show({
        type: "error",
        text1: "Failed to add to cart",
      });
      return false;
    } catch (err: any) {
      console.error("❌ Error adding to cart:", err.message);

      Toast.show({
        type: "error",
        text1:
          err.response?.status === 409
            ? "Already in cart"
            : "Something went wrong",
        text2: err.response?.data?.message || "Please try again.",
      });
      return false;
    } finally {
      setAddingToCart(false);
    }
  };

  return { addToCart, addingToCart };
}
