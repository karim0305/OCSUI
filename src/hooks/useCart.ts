import axios from "axios";
import { useState } from "react";
import Toast from "react-native-toast-message";
import { CartApi } from "../../api/apis"; // adjust path to your actual constants file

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

  const addToCart = async (item: CartItem) => {
    try {
      setAddingToCart(true);

      const userId = "65f123456789abcd12345671"; // TODO: replace with real logged-in user id

      const payload = {
        userId,
        items: [item],
      };

      const res = await axios.post(CartApi.createCart, payload);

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
