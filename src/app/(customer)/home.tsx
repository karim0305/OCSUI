import { useNotificationSheet } from "@/components/useNotificationSheet";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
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

/* ---------------- DUMMY DATA ---------------- */

const categories = [
  { name: "Shirts", color: "#A8825C" },
  { name: "Denim", color: "#3B4A63" },
  { name: "Knitwear", color: "#7C8060" },
  { name: "Outerwear", color: "#5C3A2E" },
  { name: "Footwear", color: "#373733" },
];

const brands = ["Heron & Co.", "Wolfgang", "Northfolk"];

const products = [
  {
    id: "1",
    name: "Oversized Jacket",
    price: "Rs 6,500",
  },
  {
    id: "2",
    name: "Classic Denim",
    price: "Rs 4,200",
  },
  {
    id: "3",
    name: "Street Hoodie",
    price: "Rs 5,100",
  },
  {
    id: "4",
    name: "Minimal Shirt",
    price: "Rs 3,000",
  },
];

/* ---------------- COMPONENT ---------------- */

export default function HomeScreen() {
  const notif = useNotificationSheet();
  return (
    <View>
      <ScrollView style={styles.container}>
        {/* HEADER */}
        <View style={styles.header}>
          {/* LEFT SIDE */}
          <View>
            <Text style={styles.small}>Good morning,</Text>
            <Text style={styles.name}>Amelia ✦</Text>
          </View>

          {/* RIGHT SIDE ICONS */}
          <View style={styles.iconRow}>
            {/* WISHLIST */}
            <TouchableOpacity
              onPress={() => router.push("/ccomponents/wishlist")}
              style={styles.iconCircle}
            >
              <Ionicons name="heart-outline" size={20} color="#F2EDE4" />
            </TouchableOpacity>

            {/* NOTIFICATION */}
            <View style={styles.icons}>
              <TouchableOpacity
                onPress={() => {
                  console.log("clicked");
                  notif.openSheet();
                }}
              >
                <Ionicons
                  name="notifications-outline"
                  size={22}
                  color="#1C1B1A"
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* SEARCH */}
        <View style={styles.searchBox}>
          <Text style={styles.searchText}>Search jackets, denim, brands…</Text>
        </View>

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

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.row}>
            {categories.map((c, i) => (
              <TouchableOpacity
                key={i}
                style={styles.category}
                onPress={() => router.push("/ccomponents/categorylisting")}
              >
                <View
                  style={[styles.categoryCircle, { backgroundColor: c.color }]}
                />
                <Text style={styles.catText}>{c.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {/* BRANDS */}
        <SectionTitle title="Brands" />

        <View style={styles.brandRow}>
          {brands.map((b, i) => (
            <View key={i} style={styles.brandCard}>
              <Text style={styles.brandText}>{b}</Text>
            </View>
          ))}
        </View>

        {/* FEATURED */}
        <SectionTitle title="Featured Products" />

        <View style={styles.grid}>
          {products.slice(0, 2).map((p) => (
            <ProductCard key={p.id} item={p} />
          ))}
        </View>

        {/* NEW ARRIVALS */}
        <SectionTitle title="New Arrivals" />

        <View style={styles.grid}>
          {products.slice(0, 2).map((p) => (
            <TouchableOpacity
              key={p.id}
              activeOpacity={0.8}
              onPress={() => router.push("/ccomponents/productdetail")}
              style={{ width: "48%" }}
            >
              <ProductCard item={p} />
            </TouchableOpacity>
          ))}
        </View>
        {/* BEST SELLERS */}
        <SectionTitle title="Best Sellers" />

        <View style={styles.grid}>
          {products.slice(1, 3).map((p) => (
            <ProductCard key={p.id} item={p} />
          ))}
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
      {notif.SheetComponent}
    </View>
  );
}

/* ---------------- COMPONENTS ---------------- */

function SectionTitle({ title }: { title: string }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.viewAll}>View all</Text>
    </View>
  );
}

export function ProductCard({ item }: any) {
  return (
    <View style={styles.card}>
      <View style={styles.imageBox} />
      <Text style={styles.productName}>{item.name}</Text>
      <Text style={styles.price}>{item.price}</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bone,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 20,
  },

  small: {
    color: theme.gray,
    fontSize: 11,
  },

  name: {
    color: theme.ink,
    fontSize: 19,
    fontWeight: "700",
  },

  icons: {
    flexDirection: "row",
    alignItems: "center",
  },

  circle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: theme.ink,
  },

  searchBox: {
    marginHorizontal: 20,
    borderWidth: 1,
    borderColor: theme.line,
    backgroundColor: theme.white,
    padding: 12,
    borderRadius: 8,
  },

  searchText: {
    color: theme.gray,
    fontSize: 13,
  },

  promo: {
    margin: 20,
    backgroundColor: theme.ink,
    padding: 18,
    borderRadius: 10,
  },

  promoTag: {
    color: "#d8a98e",
    fontSize: 11,
    fontWeight: "700",
  },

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

  saleText: {
    color: "white",
    fontSize: 11,
    fontWeight: "700",
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginTop: 20,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.ink,
  },

  viewAll: {
    fontSize: 11,
    color: theme.rust,
    fontWeight: "600",
  },

  row: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 12,
  },

  category: {
    alignItems: "center",
    marginRight: 12,
  },

  categoryCircle: {
    width: 62,
    height: 62,
    borderRadius: 31,
    marginBottom: 6,
  },

  catText: {
    fontSize: 11,
    fontWeight: "600",
  },

  brandRow: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 10,
  },

  brandCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: theme.line,
    backgroundColor: theme.white,
    padding: 12,
    alignItems: "center",
  },

  brandText: {
    fontSize: 12,
    fontWeight: "600",
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 20,
    justifyContent: "space-between",
    marginTop: 10,
  },

  card: {
    width: "48%",
    backgroundColor: theme.white,
    borderWidth: 1,
    borderColor: theme.line,
    padding: 10,
    marginBottom: 12,
  },

  imageBox: {
    height: 90,
    backgroundColor: "#ddd",
    marginBottom: 8,
  },

  productName: {
    fontSize: 12,
    fontWeight: "600",
    color: theme.ink,
  },

  price: {
    fontSize: 11,
    color: theme.gray,
    marginTop: 4,
  },
  gridItem: {
    width: "48%",
  },
  iconRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#1C1B1A",
    alignItems: "center",
    justifyContent: "center",
  },
});
