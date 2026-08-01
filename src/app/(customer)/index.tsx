import { NotificationSheet } from "@/components/NotificationSheet";
import { useNotificationSheet } from "@/hooks/useNotificationSheet";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { router } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ProductApi } from "../../../api/apis"; // adjust path to your actual constants file

import { useCart } from "@/hooks/useCart";
import { useWishlist } from "@/hooks/userWhishlist";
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

const theme = {
  ink: "#1C1B1A",
  bone: "#F2EDE4",
  rust: "#B5532A",
  gray: "#8A8680",
  white: "#FFFFFF",
  line: "rgba(28,27,26,0.12)",
};

/* ---------------- TYPES ---------------- */

type Product = {
  id: string;
  productName: string;
  brand: string;
  category: string;
  description: string;
  price: number;
  stockQty: number;
  sizes: string[];
  colors: string[];
  images: string[];
  isNewArrival: boolean;
  isFeatured: boolean;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
};

/* ---------------- STATIC FALLBACK COLORS FOR CATEGORIES ---------------- */

const categoryColors = [
  "#A8825C",
  "#3B4A63",
  "#7C8060",
  "#5C3A2E",
  "#373733",
  "#8A8680",
];

/* ---------------- API CALL ---------------- */

const GetProducts = async (): Promise<Product[]> => {
  try {
    const res = await axios.get(ProductApi.getProducts);

    if (res.data.success) {
      return res.data.data.map((p: any, index: number) => ({
        id: p._id || index.toString(),
        productName: p.productName || "",
        brand: p.brand || "",
        category: p.category || "",
        description: p.description || "",
        price: p.price || 0,
        stockQty: p.stockQty || 0,
        sizes: Array.isArray(p.sizes) ? p.sizes : [],
        colors: Array.isArray(p.colors) ? p.colors : [],
        images: Array.isArray(p.images) ? p.images : [],
        isNewArrival: p.isNewArrival ?? false,
        isFeatured: p.isFeatured ?? false,
        isPublished: p.isPublished ?? false,
        createdAt: p.createdAt || "",
        updatedAt: p.updatedAt || "",
      }));
    }

    return [];
  } catch (err: any) {
    console.error("❌ Error fetching products:", err.message);
    return [];
  }
};

/* ---------------- COMPONENT ---------------- */

export default function HomeScreen() {
  const notif = useNotificationSheet();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadProducts = useCallback(async () => {
    const data = await GetProducts();
    setProducts(data);
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await loadProducts();
      setLoading(false);
    })();
  }, [loadProducts]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadProducts();
    setRefreshing(false);
  };

  // ✅ Dynamic categories derived from fetched products (hooks must live inside component)
  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(products.map((p) => p.category).filter(Boolean)),
    );
    return unique.map((name, i) => {
      // Pehla product jo is category ka ho, uski image le lo
      const sample = products.find((p) => p.category === name && p.images?.[0]);
      return {
        name,
        color: categoryColors[i % categoryColors.length], // fallback agar image na ho
        image: sample?.images?.[0] || null,
      };
    });
  }, [products]);
  // ✅ Dynamic brands derived from fetched products
  const brands = useMemo(() => {
    return Array.from(new Set(products.map((p) => p.brand).filter(Boolean)));
  }, [products]);

  // Derived slices from the live data instead of dummy `products`
  const published = products.filter((p) => p.isPublished);
  const featured = published.filter((p) => p.isFeatured).slice(0, 2);
  const newArrivals = published.filter((p) => p.isNewArrival).slice(0, 2);
  const bestSellers = published.slice(0, 2); // swap for a real "bestSeller" flag if you add one

  if (loading) {
    return (
      <View style={[styles.screen, styles.centered]}>
        <ActivityIndicator size="large" color={theme.rust} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View>
            <Text style={styles.small}>Good morning,</Text>
            <Text style={styles.name}>Amelia ✦</Text>
          </View>

          <View style={styles.iconRow}>
            <TouchableOpacity
              onPress={() => router.push("/ccomponents/wishlist")}
              style={styles.iconCircle}
            >
              <Ionicons name="heart-outline" size={20} color="#F2EDE4" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={notif.openSheet}
              style={styles.iconCircle}
            >
              <Ionicons
                name="notifications-outline"
                size={22}
                color="#F2EDE4"
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* SEARCH */}
        <TouchableOpacity onPress={() => router.push("/ccomponents/search")}>
          <View style={styles.searchBox}>
            <Text style={styles.searchText}>
              Search jackets, denim, brands…
            </Text>
          </View>
        </TouchableOpacity>

        {/* PROMO */}
        <View style={styles.promo}>
          <Text style={styles.promoTag}>END OF SEASON</Text>
          <Text style={styles.promoTitle}>Up to 40% off{"\n"}outerwear</Text>
          <TouchableOpacity style={styles.saleBtn}>
            <Text style={styles.saleText}>SHOP THE SALE</Text>
          </TouchableOpacity>
        </View>

        {/* CATEGORIES */}
        <SectionTitle title="Categories" />
        {categories.length === 0 ? (
          <EmptyState label="No categories yet" />
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.row}>
              {categories.map((c, i) => (
                <TouchableOpacity
                  key={i}
                  style={styles.category}
                  onPress={() => router.push("/ccomponents/categorylisting")}
                >
                  {c.image ? (
                    <Image
                      source={{ uri: c.image }}
                      style={styles.categoryCircle}
                      resizeMode="cover"
                    />
                  ) : (
                    <View
                      style={[
                        styles.categoryCircle,
                        { backgroundColor: c.color },
                      ]}
                    />
                  )}
                  <Text style={styles.catText}>{c.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        )}

        {/* BRANDS */}
        <SectionTitle title="Brands" />
        {brands.length === 0 ? (
          <EmptyState label="No brands yet" />
        ) : (
          <View style={styles.brandRow}>
            {brands.map((b, i) => (
              <View key={i} style={styles.brandCard}>
                <Text style={styles.brandText}>{b}</Text>
              </View>
            ))}
          </View>
        )}
        {/* FEATURED PRODUCTS */}
        <SectionTitle title="Featured Products" />
        {featured.length === 0 ? (
          <EmptyState label="No featured products yet" />
        ) : (
          <View style={styles.grid}>
            {featured.map((p) => (
              <TouchableOpacity
                key={p.id}
                style={{ width: "48%" }}
                onPress={() =>
                  router.push({
                    pathname: "/ccomponents/productdetail",
                    params: { id: p.id },
                  })
                }
              >
                <ProductCard item={p} />
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* NEW ARRIVALS */}
        <SectionTitle title="New Arrivals" />
        {newArrivals.length === 0 ? (
          <EmptyState label="No new arrivals yet" />
        ) : (
          <View style={styles.grid}>
            {newArrivals.map((p) => (
              <TouchableOpacity
                key={p.id}
                style={{ width: "48%" }}
                onPress={() =>
                  router.push({
                    pathname: "/ccomponents/productdetail",
                    params: { id: p.id },
                  })
                }
              >
                <ProductCard item={p} />
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* BEST SELLERS */}
        <SectionTitle title="Best Sellers" />
        {bestSellers.length === 0 ? (
          <EmptyState label="No products yet" />
        ) : (
          <View style={styles.grid}>
            {bestSellers.map((p) => (
              <TouchableOpacity
                key={p.id}
                style={{ width: "48%" }}
                onPress={() =>
                  router.push({
                    pathname: "/ccomponents/productdetail",
                    params: { id: p.id },
                  })
                }
              >
                <ProductCard item={p} />
              </TouchableOpacity>
            ))}
          </View>
        )}
        <View style={{ height: 30 }} />
      </ScrollView>

      <NotificationSheet visible={notif.visible} onClose={notif.closeSheet} />
    </View>
  );
}

/* ---------------- SUB COMPONENTS ---------------- */

function SectionTitle({ title }: { title: string }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.viewAll}>View all</Text>
    </View>
  );
}

function EmptyState({ label }: { label: string }) {
  return (
    <View style={{ paddingHorizontal: 20, marginTop: 10 }}>
      <Text style={{ color: theme.gray, fontSize: 12 }}>{label}</Text>
    </View>
  );
}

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

        {/* WISHLIST ICON - top right */}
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

        {/* ADD TO CART ICON - bottom right */}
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

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.bone },
  centered: { alignItems: "center", justifyContent: "center" },
  container: { flex: 1 },
  contentContainer: { paddingBottom: 40 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 20,
  },
  small: { color: theme.gray, fontSize: 11 },
  name: { color: theme.ink, fontSize: 19, fontWeight: "700" },
  iconRow: { flexDirection: "row", gap: 10 },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: theme.ink,
    alignItems: "center",
    justifyContent: "center",
  },
  searchBox: {
    marginHorizontal: 20,
    borderWidth: 1,
    borderColor: theme.line,
    backgroundColor: theme.white,
    padding: 12,
    borderRadius: 8,
  },
  searchText: { color: theme.gray, fontSize: 13 },
  promo: {
    margin: 20,
    backgroundColor: theme.ink,
    padding: 18,
    borderRadius: 10,
  },
  promoTag: { color: "#d8a98e", fontSize: 11, fontWeight: "700" },
  promoTitle: {
    color: theme.bone,
    fontSize: 21,
    fontWeight: "700",
    marginTop: 6,
  },
  saleBtn: {
    marginTop: 12,
    backgroundColor: theme.rust,
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  saleText: { color: "white", fontSize: 11, fontWeight: "700" },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginTop: 20,
  },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: theme.ink },
  viewAll: { fontSize: 11, color: theme.rust, fontWeight: "600" },
  row: { flexDirection: "row", paddingHorizontal: 20, gap: 12 },
  category: { alignItems: "center", marginRight: 12 },
  categoryCircle: { width: 62, height: 62, borderRadius: 31, marginBottom: 6 },
  catText: { fontSize: 11, fontWeight: "600" },
  brandRow: { flexDirection: "row", paddingHorizontal: 20, gap: 10 },
  brandCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: theme.line,
    backgroundColor: theme.white,
    padding: 12,
    alignItems: "center",
  },
  brandText: { fontSize: 12, fontWeight: "600" },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 20,
    justifyContent: "space-between",
    marginTop: 10,
  },
  card: {
    width: "100%",
    backgroundColor: theme.white,
    borderWidth: 1,
    borderColor: theme.line,
    padding: 10,
    marginBottom: 12,
  },
  imageBox: { height: 90, backgroundColor: "#ddd", borderRadius: 6 },
  productName: { fontSize: 12, fontWeight: "600", color: theme.ink },
  price: { fontSize: 11, color: theme.gray, marginTop: 4 },
  imageWrapper: {
    position: "relative",
    marginBottom: 8,
  },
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
  wishlistBtn: {
    top: 6,
    right: 6,
  },
  cartBtn: {
    bottom: 6,
    right: 6,
  },
});
