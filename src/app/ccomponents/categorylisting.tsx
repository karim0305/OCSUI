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

export default function CategoryScreen() {
  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.back} onPress={() => router.back()}>
          ←
        </Text>
        <Text style={styles.title}>Outerwear</Text>
      </View>

      {/* Hero Banner */}
      <View style={styles.banner}>
        <View>
          <Text style={styles.bannerTag}>42 ITEMS</Text>
          <Text style={styles.bannerTitle}>Built for{"\n"}the cold</Text>
        </View>
      </View>

      {/* Filters */}
      <View style={styles.filterRow}>
        <View style={styles.leftFilters}>
          <TouchableOpacity style={styles.activeChip}>
            <Text style={styles.activeChipText}>Sort: Popular</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.chip}>
            <Text style={styles.chipText}>Filter</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.gridIcon}>⊞</Text>
      </View>

      {/* Products */}
      <View style={styles.grid}>
        {[...products, ...products.slice(0, 2)].map((item) => (
          <ProductCard key={item.id + Math.random()} item={item} />
        ))}
      </View>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

function ProductCard({ item }) {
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
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 4,
  },

  back: {
    fontSize: 22,
    color: theme.ink,
  },

  title: {
    fontSize: 19,
    fontWeight: "700",
    color: theme.ink,
  },

  banner: {
    height: 130,
    backgroundColor: "#5C3A2E",
    marginHorizontal: 20,
    marginVertical: 14,
    borderRadius: 10,
    justifyContent: "center",
    paddingHorizontal: 20,
  },

  bannerTag: {
    color: "#e3b89a",
    fontSize: 11,
    fontWeight: "700",
  },

  bannerTitle: {
    color: theme.bone,
    fontSize: 20,
    fontWeight: "700",
    marginTop: 4,
  },

  filterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
  },

  leftFilters: {
    flexDirection: "row",
    gap: 8,
  },

  activeChip: {
    backgroundColor: theme.ink,
    borderColor: theme.ink,
    borderWidth: 1.5,
    borderRadius: 20,
    paddingVertical: 7,
    paddingHorizontal: 13,
  },

  activeChipText: {
    color: theme.white,
    fontSize: 11.5,
    fontWeight: "600",
  },

  chip: {
    borderWidth: 1.5,
    borderColor: theme.line,
    borderRadius: 20,
    paddingVertical: 7,
    paddingHorizontal: 13,
  },

  chipText: {
    fontSize: 11.5,
    fontWeight: "600",
    color: theme.ink,
  },

  gridIcon: {
    fontSize: 20,
    color: theme.ink,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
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
});
