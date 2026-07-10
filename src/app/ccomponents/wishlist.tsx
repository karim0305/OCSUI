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

const PRODUCTS = [
  {
    id: "1",
    name: "Oversized Jacket",
    brand: "Wolfgang",
    price: "6,500",
  },
  {
    id: "2",
    name: "Classic Denim",
    brand: "Heron & Co.",
    price: "4,200",
  },
  {
    id: "3",
    name: "Street Hoodie",
    brand: "Northfolk",
    price: "5,100",
  },
  {
    id: "4",
    name: "Minimal Shirt",
    brand: "Wolfgang",
    price: "3,000",
  },
];

export default function WishlistScreen() {
  return (
    <ScrollView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        {/* BACK + TITLE */}
        <View style={styles.left}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color="#1C1B1A" />
          </TouchableOpacity>

          <Text style={styles.title}>Wishlist</Text>
        </View>
      </View>

      {/* SUBTITLE */}
      <Text style={styles.subtitle}>5 items saved</Text>

      {/* GRID */}
      <View style={styles.grid}>
        {PRODUCTS.map((p) => (
          <View key={p.id} style={styles.card}>
            {/* HEART BADGE */}
            <View style={styles.heartBadge}>
              <Text style={{ color: theme.rust }}>♥</Text>
            </View>

            {/* IMAGE */}
            <View style={styles.imageBox} />

            {/* INFO */}
            <View style={styles.content}>
              <Text style={styles.brand}>{p.brand}</Text>
              <Text style={styles.name}>{p.name}</Text>
              <Text style={styles.price}>Rs {p.price}</Text>

              <TouchableOpacity
                style={styles.btn}
                onPress={() => router.push("/ccomponents/emptywishlist")}
              >
                <Text style={styles.btnText}>ADD TO CART</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bone,
  },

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

  content: {
    padding: 10,
  },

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
    color: "#1C1B1A",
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
