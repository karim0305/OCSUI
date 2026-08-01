import { useWishlist, WishlistData } from "@/hooks/userWhishlist"; // adjust path
import { Feather, Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useCart } from "../../hooks/useCart"; // adjust path

const theme = {
  ink: "#1C1B1A",
  bone: "#F2EDE4",
  rust: "#B5532A",
  olive: "#5C5F4D",
  gray: "#8A8680",
  white: "#FFFFFF",
  line: "rgba(28,27,26,0.12)",
};

type WishlistProduct = {
  id: string;
  productName: string;
  brand: string;
  price: number;
  images: string[];
  sizes: string[];
  colors: string[];
};

export default function WishlistScreen() {
  const { getWishlist, removeFromWishlist } = useWishlist();
  const { addToCart, addingToCart } = useCart();

  const [wishlist, setWishlist] = useState<WishlistData | null>(null);
  const [products, setProducts] = useState<WishlistProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const loadWishlist = useCallback(async () => {
    const wl = await getWishlist();
    setWishlist(wl);

    if (!wl || wl.products.length === 0) {
      setProducts([]);
      return;
    }

    // ✅ Simplified: products already populated hain, direct map karein
    const mapped: WishlistProduct[] = wl.products.map((p) => ({
      id: p._id,
      productName: p.productName || "",
      brand: p.brand || "",
      price: p.price || 0,
      images: Array.isArray(p.images) ? p.images : [],
      sizes: Array.isArray(p.sizes) ? p.sizes : [],
      colors: Array.isArray(p.colors) ? p.colors : [],
    }));
    setProducts(mapped);
  }, []);
  useEffect(() => {
    (async () => {
      setLoading(true);
      await loadWishlist();
      setLoading(false);
    })();
  }, [loadWishlist]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadWishlist();
    setRefreshing(false);
  };

  const handleRemove = async (productId: string) => {
    if (!wishlist) return;
    setRemovingId(productId);

    const updated = await removeFromWishlist(
      wishlist._id,
      productId,
      wishlist.products, // ✅ ab ye objects array hai, jo naya signature expect karta hai
    );
    if (updated) {
      setWishlist(updated);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
    }

    setRemovingId(null);
  };

  const handleAddToCart = async (product: WishlistProduct) => {
    const success = await addToCart({
      productId: product.id,
      productName: product.productName,
      price: product.price,
      quantity: 1,
      size: product.sizes?.[0],
      color: product.colors?.[0],
    });

    // ✅ Cart mein add hone ke baad wishlist se bhi remove kar dein
    if (success && wishlist) {
      const updated = await removeFromWishlist(
        wishlist._id,
        product.id,
        wishlist.products,
      );
      if (updated) {
        setWishlist(updated);
        setProducts((prev) => prev.filter((p) => p.id !== product.id));
      }
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={theme.rust} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.left}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={theme.ink} />
          </TouchableOpacity>
          <Text style={styles.title}>Wishlist</Text>
        </View>
      </View>

      {products.length === 0 ? (
        <EmptyWishlist onExplore={() => router.push("/")} />
      ) : (
        <>
          <Text style={styles.subtitle}>{products.length} items saved</Text>

          <View style={styles.grid}>
            {products.map((p) => (
              <View key={p.id} style={styles.card}>
                <TouchableOpacity
                  style={styles.heartBadge}
                  onPress={() => handleRemove(p.id)}
                  disabled={removingId === p.id}
                >
                  {removingId === p.id ? (
                    <ActivityIndicator size="small" color={theme.rust} />
                  ) : (
                    <Text style={{ color: theme.rust }}>♥</Text>
                  )}
                </TouchableOpacity>

                {p.images?.[0] ? (
                  <Image
                    source={{ uri: p.images[0] }}
                    style={styles.imageBox}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.imageBox} />
                )}

                <View style={styles.content}>
                  <Text style={styles.brand}>{p.brand}</Text>
                  <Text style={styles.name} numberOfLines={1}>
                    {p.productName}
                  </Text>
                  <Text style={styles.price}>Rs {p.price}</Text>

                  <TouchableOpacity
                    style={styles.btn}
                    onPress={() => handleAddToCart(p)}
                    disabled={addingToCart}
                  >
                    <Text style={styles.btnText}>
                      {addingToCart ? "ADDING..." : "ADD TO CART"}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        </>
      )}

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

/* ---------------- EMPTY STATE (inline, no navigation) ---------------- */

function EmptyWishlist({ onExplore }: { onExplore: () => void }) {
  return (
    <View style={styles.emptyContent}>
      <View style={styles.iconCircle}>
        <Feather name="heart" size={36} color={theme.gray} />
      </View>

      <Text style={styles.emptyTitle}>No items saved yet</Text>

      <Text style={styles.emptyBody}>
        Tap the heart icon on any product to save it here for later.
      </Text>

      <TouchableOpacity style={styles.emptyButton} onPress={onExplore}>
        <Text style={styles.emptyButtonText}>EXPLORE PRODUCTS</Text>
      </TouchableOpacity>
    </View>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.bone },
  centered: { alignItems: "center", justifyContent: "center" },

  subtitle: {
    fontSize: 12.5,
    color: theme.gray,
    paddingHorizontal: 20,
    marginTop: 6,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginTop: 10,
  },

  card: {
    width: "48%",
    backgroundColor: theme.white,
    borderWidth: 1,
    borderColor: theme.line,
    marginBottom: 12,
    position: "relative",
  },

  heartBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.white,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },

  imageBox: {
    height: 140,
    backgroundColor: "#ddd",
  },

  content: { padding: 10 },

  brand: {
    fontSize: 10,
    color: theme.gray,
    textTransform: "uppercase",
    fontWeight: "600",
  },

  name: {
    fontSize: 13,
    fontWeight: "600",
    color: theme.ink,
    marginTop: 3,
  },

  price: {
    fontSize: 13.5,
    fontWeight: "700",
    color: theme.ink,
    marginTop: 6,
  },

  btn: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: theme.line,
    paddingVertical: 8,
    alignItems: "center",
  },

  btnText: {
    fontSize: 11,
    fontWeight: "600",
    color: theme.ink,
  },

  header: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingTop: 20,
    alignItems: "center",
  },

  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  title: {
    fontSize: 18,
    fontWeight: "700",
    color: theme.ink,
  },

  emptyContent: {
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 80,
  },

  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: theme.bone,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: theme.line,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },

  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: theme.ink,
    textAlign: "center",
  },

  emptyBody: {
    marginTop: 10,
    fontSize: 13,
    color: theme.olive,
    textAlign: "center",
    lineHeight: 22,
    paddingHorizontal: 20,
  },

  emptyButton: {
    width: "100%",
    marginTop: 26,
    backgroundColor: theme.rust,
    paddingVertical: 15,
    borderRadius: 4,
    alignItems: "center",
  },

  emptyButtonText: {
    color: theme.bone,
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
});
