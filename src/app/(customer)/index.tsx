// app/(customer)/index.tsx
import { getProducts, Product } from "@/../api/products";
import { useAuthStore } from "@/assets/store/authStore";
import { NotificationSheet } from "@/components/NotificationSheet";
import { ProductCard } from "@/components/ProductCard";
import { useNotificationSheet } from "@/hooks/useNotificationSheet";
import { Offer } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { router } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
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
import { OfferApi } from "../../../api/apis";

const theme = {
  ink: "#1C1B1A",
  bone: "#F2EDE4",
  rust: "#B5532A",
  gray: "#8A8680",
  white: "#FFFFFF",
  line: "rgba(28,27,26,0.12)",
};

const categoryColors = [
  "#A8825C",
  "#3B4A63",
  "#7C8060",
  "#5C3A2E",
  "#373733",
  "#8A8680",
];

export default function HomeScreen() {
  const notif = useNotificationSheet();
  const user = useAuthStore((state) => state.user); // 👈 real user auth se

  const [products, setProducts] = useState<Product[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadProducts = useCallback(async () => {
    const data = await getProducts();
    setProducts(data);
  }, []);

  const loadOffers = useCallback(async () => {
    const data = await getOffers();

    const activeOffers = data.filter((offer) => offer.isActive === true);

    console.log("ALL OFFERS:", data);
    console.log("ACTIVE OFFERS:", activeOffers);

    setOffers(activeOffers);
  }, []);
  useEffect(() => {
    (async () => {
      setLoading(true);
      await Promise.all([loadProducts(), loadOffers()]);
      setLoading(false);
    })();
  }, [loadProducts, loadOffers]);

  async function getOffers(): Promise<Offer[]> {
    try {
      const response = await axios.get(OfferApi.getOffers);
      console.log("OFFER API RESPONSE:", response.data);

      const data =
        response.data?.data || response.data?.offers || response.data || [];

      return Array.isArray(data) ? data : [];
    } catch (error: any) {
      console.log("Get Offers Error:", error.response?.data || error.message);

      return [];
    }
  }

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([loadProducts(), loadOffers()]);
    setRefreshing(false);
  };

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(products.map((p) => p.category).filter(Boolean)),
    );
    return unique.map((name, i) => {
      const sample = products.find((p) => p.category === name && p.images?.[0]);
      return {
        name,
        color: categoryColors[i % categoryColors.length],
        image: sample?.images?.[0] || null,
      };
    });
  }, [products]);

  const brands = useMemo(() => {
    return Array.from(new Set(products.map((p) => p.brand).filter(Boolean)));
  }, [products]);

  const published = products.filter((p) => p.isPublished);
  const featured = published.filter((p) => p.isFeatured).slice(0, 2);
  const newArrivals = published.filter((p) => p.isNewArrival).slice(0, 2);
  const bestSellers = published.slice(0, 2);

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
        {/* HEADER — real user data */}
        <View style={styles.header}>
          <View>
            <Text style={styles.small}>Good morning,</Text>
            <Text style={styles.name}>{user?.name || "Guest"} ✦</Text>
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

            {user?.image ? (
              <Image source={{ uri: user.image }} style={styles.avatar} />
            ) : (
              <View style={styles.iconCircle}>
                <Ionicons name="person" size={18} color="#F2EDE4" />
              </View>
            )}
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

        {/* ACTIVE OFFERS */}
        {offers.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.offerSliderContent}
            style={styles.offerSlider}
          >
            {offers
              .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
              .map((offer) => (
                <View
                  key={offer._id}
                  style={[
                    styles.promo,
                    {
                      backgroundColor: offer.backgroundColor || theme.ink,
                    },
                  ]}
                >
                  {/* BANNER IMAGE */}
                  {offer.bannerImage ? (
                    <>
                      <Image
                        source={{ uri: offer.bannerImage }}
                        style={styles.promoImage}
                        resizeMode="cover"
                      />

                      <View style={styles.promoOverlay} />
                    </>
                  ) : null}

                  {/* CONTENT */}
                  <View style={styles.promoContent}>
                    {/* SMALL TITLE */}
                    {!!offer.smallTitle && (
                      <Text
                        style={[
                          styles.promoTag,
                          {
                            color: offer.textColor || "#D8A98E",
                          },
                        ]}
                      >
                        {offer.smallTitle}
                      </Text>
                    )}

                    {/* HEADING */}
                    {!!offer.heading && (
                      <Text
                        style={[
                          styles.promoTitle,
                          {
                            color: offer.textColor || theme.bone,
                          },
                        ]}
                        numberOfLines={2}
                      >
                        {offer.heading}
                      </Text>
                    )}

                    {/* BUTTON */}
                    {!!offer.buttonText && (
                      <TouchableOpacity
                        activeOpacity={0.8}
                        style={[
                          styles.saleBtn,
                          {
                            backgroundColor: offer.buttonColor || theme.rust,
                          },
                        ]}
                        onPress={() => {
                          if (offer.buttonLink) {
                            router.push(offer.buttonLink as any);
                          }
                        }}
                      >
                        <Text style={styles.saleText}>{offer.buttonText}</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              ))}
          </ScrollView>
        )}

        {/* CATEGORIES */}
        <SectionTitle
          title="Categories"
          onViewAll={() =>
            router.push({
              pathname: "/ccomponents/productlisting",
              params: { type: "all", title: "All Products" },
            })
          }
        />
        {categories.length === 0 ? (
          <EmptyState label="No categories yet" />
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.row}>
              {categories.map((c, i) => (
                <TouchableOpacity
                  key={i}
                  style={styles.category}
                  onPress={() =>
                    router.push({
                      pathname: "/ccomponents/productlisting",
                      params: {
                        type: "category",
                        value: c.name,
                        title: c.name,
                      },
                    })
                  }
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
        <SectionTitle
          title="Brands"
          onViewAll={() =>
            router.push({
              pathname: "/ccomponents/productlisting",
              params: { type: "all", title: "All Products" },
            })
          }
        />
        {brands.length === 0 ? (
          <EmptyState label="No brands yet" />
        ) : (
          // 🐛 FIX: pehle ye ek plain View (bina scroll) me flex:1 cards ke
          // sath the — 10 brands ek screen-width row me squeeze ho ke itne
          // patle ho jate the ke text fit hi nahi hota tha (khaali white
          // patti dikhti thi). Ab Categories jaisa horizontal ScrollView hai.
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.brandRow}>
              {brands.map((b, i) => (
                <TouchableOpacity
                  key={i}
                  style={styles.brandCard}
                  onPress={() =>
                    router.push({
                      pathname: "/ccomponents/productlisting",
                      params: { type: "brand", value: b, title: b },
                    })
                  }
                >
                  <Text style={styles.brandText} numberOfLines={1}>
                    {b}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        )}

        {/* FEATURED PRODUCTS */}
        <SectionTitle
          title="Featured Products"
          onViewAll={() =>
            router.push({
              pathname: "/ccomponents/productlisting",
              params: { type: "featured", title: "Featured Products" },
            })
          }
        />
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
        <SectionTitle
          title="New Arrivals"
          onViewAll={() =>
            router.push({
              pathname: "/ccomponents/productlisting",
              params: { type: "newArrival", title: "New Arrivals" },
            })
          }
        />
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
        <SectionTitle
          title="Best Sellers"
          onViewAll={() =>
            router.push({
              pathname: "/ccomponents/productlisting",
              params: { type: "bestSeller", title: "Best Sellers" },
            })
          }
        />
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

function SectionTitle({
  title,
  onViewAll,
}: {
  title: string;
  onViewAll?: () => void;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>

      <TouchableOpacity onPress={onViewAll}>
        <Text style={styles.viewAll}>View all</Text>
      </TouchableOpacity>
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

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.bone },
  centered: { alignItems: "center", justifyContent: "center" },
  container: { flex: 1 },
  contentContainer: { paddingBottom: 40 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
  },
  small: { color: theme.gray, fontSize: 11 },
  name: { color: theme.ink, fontSize: 19, fontWeight: "700" },
  iconRow: { flexDirection: "row", gap: 10, alignItems: "center" },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: theme.ink,
    alignItems: "center",
    justifyContent: "center",
  },
  avatar: { width: 38, height: 38, borderRadius: 19 },
  searchBox: {
    marginHorizontal: 20,
    borderWidth: 1,
    borderColor: theme.line,
    backgroundColor: theme.white,
    padding: 12,
    borderRadius: 8,
  },
  searchText: { color: theme.gray, fontSize: 13 },

  offerSlider: {
    marginTop: 20,
  },

  offerSliderContent: {
    paddingHorizontal: 20,
  },

  promo: {
    width: 350,
    minHeight: 190,
    marginRight: 12,
    borderRadius: 12,
    overflow: "hidden",
    position: "relative",
  },

  promoImage: {
    position: "absolute",
    width: "100%",
    height: "100%",
    top: 0,
    left: 0,
  },

  promoOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.45)",
  },

  promoContent: {
    minHeight: 190,
    paddingHorizontal: 20,
    paddingVertical: 20,
    justifyContent: "center",
    zIndex: 2,
  },

  promoTag: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 7,
  },

  promoTitle: {
    fontSize: 23,
    lineHeight: 29,
    fontWeight: "800",
    maxWidth: 290,
  },

  saleBtn: {
    marginTop: 16,
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignSelf: "flex-start",
  },

  saleText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  // ✅ YE MISSING THAY
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 10,
  },

  sectionTitle: { fontSize: 16, fontWeight: "700", color: theme.ink },
  viewAll: { fontSize: 11, color: theme.rust, fontWeight: "600" },
  row: { flexDirection: "row", paddingHorizontal: 20, gap: 12 },
  category: { alignItems: "center", marginRight: 12 },
  categoryCircle: { width: 62, height: 62, borderRadius: 31, marginBottom: 6 },
  catText: { fontSize: 11, fontWeight: "600" },
  // 🐛 FIX: flex:1 hataya (jo cards ko squeeze kar raha tha), fixed
  // paddingHorizontal + borderRadius add kiya taake content ke hisaab se size ho
  brandRow: { flexDirection: "row", paddingHorizontal: 20, gap: 10 },
  brandCard: {
    borderWidth: 1,
    borderColor: theme.line,
    backgroundColor: theme.white,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  brandText: { fontSize: 12, fontWeight: "600", color: theme.ink },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 20,
    justifyContent: "space-between",
    marginTop: 10,
  },
});
