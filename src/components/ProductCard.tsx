// components/ProductCard.tsx
import { Product } from "@/../api/products";
import { useCart } from "@/hooks/useCart";
import { useWishlist } from "@/hooks/userWhishlist";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
    ActivityIndicator,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const theme = {
  ink: "#1C1B1A",
  bone: "#F2EDE4",
  rust: "#B5532A",
  gray: "#8A8680",
  white: "#FFFFFF",
  line: "rgba(28,27,26,0.12)",
};

export function ProductCard({ item }: { item: Product }) {
  const { addToCart, addingToCart } = useCart();
  const { toggleWishlist } = useWishlist();
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const handleAddToCart = () => {
    addToCart({
      productId: item.id,
      productName: item.productName,
      price: item.price,
      quantity: 1,
      size: item.sizes?.[0],
      color: item.colors?.[0],
    });
  };

  const handleToggleWishlist = async () => {
    setWishlistLoading(true);
    const result = await toggleWishlist(item.id);
    setIsWishlisted(result.added);
    setWishlistLoading(false);
  };

  return (
    <View style={styles.card}>
      <View style={styles.imageWrapper}>
        {item.images?.[0] ? (
          <Image
            source={{ uri: item.images[0] }}
            style={styles.imageBox}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.imageBox} />
        )}

        {/* WISHLIST ICON */}
        <TouchableOpacity
          style={[styles.cardIconBtn, styles.wishlistBtn]}
          onPress={handleToggleWishlist}
          disabled={wishlistLoading}
        >
          {wishlistLoading ? (
            <ActivityIndicator size="small" color={theme.ink} />
          ) : (
            <Ionicons
              name={isWishlisted ? "heart" : "heart-outline"}
              size={14}
              color={isWishlisted ? theme.rust : theme.ink}
            />
          )}
        </TouchableOpacity>

        {/* ADD TO CART ICON */}
        <TouchableOpacity
          style={[styles.cardIconBtn, styles.cartBtn]}
          onPress={handleAddToCart}
          disabled={addingToCart}
        >
          {addingToCart ? (
            <ActivityIndicator size="small" color={theme.ink} />
          ) : (
            <Ionicons name="cart-outline" size={14} color={theme.ink} />
          )}
        </TouchableOpacity>
      </View>

      <Text style={styles.productName} numberOfLines={1}>
        {item.productName}
      </Text>
      <Text style={styles.price}>Rs {item.price}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    backgroundColor: theme.white,
    borderWidth: 1,
    borderColor: theme.line,
    padding: 10,
    marginBottom: 12,
  },
  imageBox: { height: 140, backgroundColor: "#ddd", borderRadius: 6 },
  productName: {
    fontSize: 12,
    fontWeight: "600",
    color: theme.ink,
    marginTop: 8,
  },
  price: { fontSize: 11, color: theme.gray, marginTop: 4 },
  imageWrapper: { position: "relative", marginBottom: 4 },
  cardIconBtn: {
    position: "absolute",
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.white,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 2,
  },
  wishlistBtn: { top: 6, right: 6 },
  cartBtn: { bottom: 6, right: 6 },
});
