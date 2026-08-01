import Product from "@/types"; // adjust path to your actual types file
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ProductApi } from "../../../api/apis"; // adjust path to your actual constants file
import { useCart } from "../../hooks/useCart"; // adjust path to where you saved useCart

const theme = {
  ink: "#1C1B1A",
  bone: "#F2EDE4",
  rust: "#B5532A",
  gray: "#8A8680",
  white: "#FFFFFF",
  line: "rgba(28,27,26,0.12)",
  olive: "#5B5A4E",
};

/* ---------------- API CALL ---------------- */

const GetProductById = async (id: string): Promise<Product | null> => {
  try {
    const res = await axios.get(ProductApi.getProductById(id));

    if (res.data.success) {
      const match = res.data.data;
      if (!match) return null;

      return {
        id: match._id || id,
        productName: match.productName || "",
        brand: match.brand || "",
        category: match.category || "",
        description: match.description || "",
        price: match.price || 0,
        stockQty: match.stockQty || 0,
        sizes: Array.isArray(match.sizes) ? match.sizes : [],
        colors: Array.isArray(match.colors) ? match.colors : [],
        images: Array.isArray(match.images) ? match.images : [],
        isNewArrival: match.isNewArrival ?? false,
        isFeatured: match.isFeatured ?? false,
        isPublished: match.isPublished ?? false,
        createdAt: match.createdAt || "",
        updatedAt: match.updatedAt || "",
      };
    }

    return null;
  } catch (err: any) {
    console.error("❌ Error fetching product:", err.message);
    return null;
  }
};

/* ---------------- COMPONENT ---------------- */

export default function ProductDetailScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { addToCart, addingToCart } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    (async () => {
      if (!id) {
        setLoading(false);
        return;
      }
      setLoading(true);
      const data = await GetProductById(id);
      setProduct(data);

      if (data?.sizes?.length) setSelectedSize(data.sizes[0]);
      if (data?.colors?.length) setSelectedColor(data.colors[0]);

      setLoading(false);
    })();
  }, [id]);

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={theme.rust} />
      </View>
    );
  }

  if (!product) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={{ color: theme.gray, fontSize: 14 }}>
          Product not found.
        </Text>
        <TouchableOpacity
          onPress={() => router.back()}
          style={{ marginTop: 12 }}
        >
          <Text style={{ color: theme.rust, fontWeight: "700" }}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleAddToCart = () => {
    addToCart({
      productId: product.id,
      productName: product.productName,
      price: product.price,
      quantity: 1,
      size: selectedSize || undefined,
      color: selectedColor || undefined,
    });
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Product Image Area */}
        <View style={styles.hero}>
          {product.images?.[activeImageIndex] ? (
            <Image
              source={{ uri: product.images[activeImageIndex] }}
              style={styles.heroImage}
              resizeMode="cover"
            />
          ) : (
            <Text style={styles.heroPlaceholder}>🧥</Text>
          )}

          <View style={[styles.topActions, { top: insets.top + 10 }]}>
            <TouchableOpacity
              style={styles.circleBtn}
              onPress={() => router.back()}
            >
              <Ionicons name="arrow-back" size={18} color={theme.ink} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.circleBtn}>
              <Ionicons name="heart-outline" size={18} color={theme.ink} />
            </TouchableOpacity>
          </View>

          {product.isNewArrival && (
            <View style={[styles.newTag, { top: insets.top + 10 }]}>
              <Text style={styles.newText}>NEW</Text>
            </View>
          )}

          {product.images?.length > 1 && (
            <View style={styles.dots}>
              {product.images.map((_, i) => (
                <TouchableOpacity
                  key={i}
                  onPress={() => setActiveImageIndex(i)}
                >
                  <View
                    style={[
                      styles.dot,
                      i === activeImageIndex && styles.activeDot,
                    ]}
                  />
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Content */}
        <View style={styles.content}>
          <View style={styles.titleRow}>
            <View style={{ flex: 1 }}>
              {!!product.brand && (
                <Text style={styles.brand}>{product.brand}</Text>
              )}
              <Text style={styles.productName}>{product.productName}</Text>
            </View>

            <Text style={styles.price}>Rs {product.price}</Text>
          </View>

          {/* Sizes */}
          {product.sizes?.length > 0 && (
            <>
              <View style={styles.divider} />
              <Text style={styles.sectionLabel}>SELECT SIZE</Text>
              <View style={styles.sizeRow}>
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <TouchableOpacity
                      key={size}
                      onPress={() => setSelectedSize(size)}
                      style={[styles.sizeBtn, active && styles.activeSizeBtn]}
                    >
                      <Text
                        style={[
                          styles.sizeText,
                          active && styles.activeSizeText,
                        ]}
                      >
                        {size}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </>
          )}

          {/* Colors */}
          {product.colors?.length > 0 && (
            <>
              <Text style={[styles.sectionLabel, { marginTop: 20 }]}>
                SELECT COLOR
              </Text>
              <View style={styles.colorRow}>
                {product.colors.map((color) => (
                  <TouchableOpacity
                    key={color}
                    onPress={() => setSelectedColor(color)}
                    style={[
                      styles.colorOuter,
                      selectedColor === color && {
                        borderColor: theme.rust,
                      },
                    ]}
                  >
                    <View
                      style={[styles.colorCircle, { backgroundColor: color }]}
                    />
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

          {/* Description */}
          {!!product.description && (
            <View style={{ marginTop: 22 }}>
              <Text style={styles.sectionLabel}>DESCRIPTION</Text>
              <Text style={styles.description}>{product.description}</Text>
            </View>
          )}

          {/* Stock */}
          <View style={{ marginTop: 14 }}>
            <Text
              style={{
                fontSize: 12,
                color: product.stockQty > 0 ? theme.olive : theme.rust,
                fontWeight: "600",
              }}
            >
              {product.stockQty > 0
                ? `In stock (${product.stockQty} available)`
                : "Out of stock"}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom CTA */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <TouchableOpacity
          style={styles.cartBtn}
          onPress={() => router.push("/(customer)/cart")}
        >
          <Ionicons name="bag-outline" size={22} color={theme.ink} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.addToCart,
            (product.stockQty === 0 || addingToCart) && {
              backgroundColor: theme.gray,
            },
          ]}
          disabled={product.stockQty === 0 || addingToCart}
          onPress={handleAddToCart}
        >
          {addingToCart ? (
            <ActivityIndicator size="small" color={theme.white} />
          ) : (
            <Text style={styles.addToCartText}>
              {product.stockQty === 0
                ? "OUT OF STOCK"
                : `ADD TO CART · Rs ${product.price}`}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bone,
  },

  centered: { alignItems: "center", justifyContent: "center" },

  hero: {
    height: 380,
    backgroundColor: "#3B4A63",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },

  heroImage: {
    width: "100%",
    height: "100%",
  },

  heroPlaceholder: {
    fontSize: 70,
    opacity: 0.4,
  },

  topActions: {
    position: "absolute",
    left: 18,
    right: 18,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  circleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: theme.white,
    alignItems: "center",
    justifyContent: "center",
  },

  newTag: {
    position: "absolute",
    right: 65,
    backgroundColor: theme.rust,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },

  newText: {
    color: theme.white,
    fontSize: 11,
    fontWeight: "700",
  },

  dots: {
    position: "absolute",
    bottom: 14,
    flexDirection: "row",
    gap: 6,
  },

  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.5)",
  },

  activeDot: {
    width: 16,
    backgroundColor: theme.white,
  },

  content: {
    padding: 22,
  },

  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  brand: {
    fontSize: 11,
    color: theme.rust,
    fontWeight: "700",
    textTransform: "uppercase",
  },

  productName: {
    fontSize: 21,
    fontWeight: "700",
    color: theme.ink,
    marginTop: 4,
  },

  price: {
    fontSize: 20,
    fontWeight: "700",
    color: theme.ink,
    marginLeft: 10,
  },

  divider: {
    height: 1,
    backgroundColor: theme.line,
    marginVertical: 18,
  },

  sectionLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: theme.olive,
    letterSpacing: 0.5,
  },

  sizeRow: {
    flexDirection: "row",
    marginTop: 10,
    flexWrap: "wrap",
  },

  sizeBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1.5,
    borderColor: theme.line,
    backgroundColor: theme.white,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
    marginBottom: 10,
  },

  activeSizeBtn: {
    backgroundColor: theme.ink,
    borderColor: theme.ink,
  },

  sizeText: {
    fontWeight: "700",
    color: theme.ink,
  },

  activeSizeText: {
    color: theme.white,
  },

  colorRow: {
    flexDirection: "row",
    marginTop: 10,
    flexWrap: "wrap",
  },

  colorOuter: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: "transparent",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
    marginBottom: 10,
  },

  colorCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },

  description: {
    marginTop: 8,
    fontSize: 13,
    lineHeight: 21,
    color: theme.olive,
  },

  footer: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 22,
    paddingTop: 22,
    borderTopWidth: 1,
    borderTopColor: theme.line,
    backgroundColor: theme.white,
  },

  cartBtn: {
    width: 54,
    height: 54,
    borderWidth: 1.5,
    borderColor: theme.ink,
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
  },

  addToCart: {
    flex: 1,
    backgroundColor: theme.rust,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },

  addToCartText: {
    color: theme.white,
    fontWeight: "700",
    fontSize: 13,
  },
});
