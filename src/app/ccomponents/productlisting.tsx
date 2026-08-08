// app/ccomponents/productlisting.tsx
import { getProducts, Product } from "@/../api/products";
import { ProductCard } from "@/components/ProductCard";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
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

type FilterType =
  | "all"
  | "category"
  | "brand"
  | "newArrival"
  | "featured"
  | "bestSeller";

export default function ProductListingScreen() {
  const params = useLocalSearchParams<{
    type?: string;
    value?: string;
    title?: string;
  }>();

  const filterType = (params.type as FilterType) || "all";
  const filterValue = params.value || "";
  const screenTitle = params.title || "Products";

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadProducts = useCallback(async () => {
    const data = await getProducts();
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

  // 👇 sirf ek jagah — jo bhi filterType aaye, usi ke hisaab se filter ho jata hai
  const filtered = products.filter((p) => {
    if (!p.isPublished) return false;

    switch (filterType) {
      case "category":
        return p.category === filterValue;
      case "brand":
        return p.brand === filterValue;
      case "newArrival":
        return p.isNewArrival === true;
      case "featured":
        return p.isFeatured === true;
      case "bestSeller":
        return p.isPublished === true;
      default:
        return true; // "all"
    }
  });

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={theme.ink} />
        </TouchableOpacity>
        <Text style={styles.title}>{screenTitle}</Text>
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={theme.rust} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ paddingBottom: 40 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          <Text style={styles.subtitle}>{filtered.length} items</Text>

          {filtered.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons name="pricetags-outline" size={36} color={theme.gray} />
              <Text style={styles.emptyText}>No products found</Text>
            </View>
          ) : (
            <View style={styles.grid}>
              {filtered.map((p) => (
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
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.bone },
  centered: { flex: 1, alignItems: "center", justifyContent: "center" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  backBtn: { padding: 4 },
  title: { fontSize: 18, fontWeight: "700", color: theme.ink },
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
  emptyBox: { alignItems: "center", paddingTop: 80 },
  emptyText: { marginTop: 10, color: theme.gray, fontSize: 13 },
});
