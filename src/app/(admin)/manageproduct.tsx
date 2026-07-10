import { router } from "expo-router";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const theme = {
  ink: "#1C1B1A",
  bone: "#F2EDE4",
  rust: "#B5532A",
  olive: "#5C5F4D",
  gray: "#8A8680",
  white: "#FFFFFF",
  line: "rgba(28,27,26,0.12)",
};

const PRODUCTS = [
  {
    id: 1,
    name: "Oversized Jacket",
    brand: "Heron",
    price: 120,
    color: "#A8825C",
  },
  {
    id: 2,
    name: "Classic Denim",
    brand: "Wolfgang",
    price: 90,
    color: "#3B4A63",
  },
  {
    id: 3,
    name: "Street Hoodie",
    brand: "Northfolk",
    price: 110,
    color: "#5C3A2E",
  },
  { id: 4, name: "Minimal Shirt", brand: "Heron", price: 80, color: "#7C8060" },
  {
    id: 5,
    name: "Cargo Pants",
    brand: "Wolfgang",
    price: 95,
    color: "#373733",
  },
];

export default function AdminProducts() {
  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.container}>
        {/* HEADER */}
        <Text style={styles.header}>Manage Products</Text>

        {/* SEARCH */}
        <View style={styles.searchBox}>
          <TextInput
            placeholder="Search products…"
            placeholderTextColor={theme.gray}
            style={styles.input}
          />
        </View>

        {/* FILTERS */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContainer}
        >
          {["All", "Outerwear", "Denim", "Knitwear", "Bottoms"].map((f, i) => (
            <TouchableOpacity
              key={i}
              style={[
                styles.filter,
                i === 0 && {
                  backgroundColor: theme.ink,
                  borderColor: theme.ink,
                },
              ]}
            >
              <Text
                style={[styles.filterText, i === 0 && { color: theme.bone }]}
              >
                {f}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.meta}>128 products · 6 categories</Text>

        {/* LIST */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
        >
          {PRODUCTS.map((p, i) => {
            const stock = [24, 8, 3, 41, 17, 0][i];
            const isOut = stock === 0;

            return (
              <View key={p.id}>
                {/* CARD */}
                <View style={styles.card}>
                  <View style={[styles.image, { backgroundColor: p.color }]} />

                  <View style={{ flex: 1 }}>
                    <View style={styles.rowTop}>
                      <View>
                        <Text style={styles.brand}>{p.brand}</Text>
                        <Text style={styles.name}>{p.name}</Text>
                      </View>

                      <View
                        style={[
                          styles.pill,
                          {
                            backgroundColor: isOut
                              ? theme.rust + "22"
                              : theme.olive + "22",
                          },
                        ]}
                      >
                        <Text
                          style={{
                            color: isOut ? theme.rust : theme.olive,
                            fontSize: 10,
                          }}
                        >
                          {isOut ? "Out of Stock" : "Active"}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.rowBottom}>
                      <Text style={styles.price}>${p.price}</Text>
                      <Text style={styles.stock}>
                        Stock:{" "}
                        <Text style={{ color: theme.ink, fontWeight: "700" }}>
                          {stock}
                        </Text>
                      </Text>
                    </View>
                  </View>
                </View>

                {/* ACTIONS */}
                <View style={styles.actions}>
                  <TouchableOpacity style={styles.editBtn}>
                    <Text style={styles.actionText}>✏ Edit</Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.deleteBtn}>
                    <Text style={styles.deleteText}>🗑 Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </ScrollView>

        {/* FLOAT ADD BUTTON */}
        <TouchableOpacity style={styles.fab}>
          <Text
            style={{ fontSize: 26, color: theme.white }}
            onPress={() => router.push("/acomponents/editprduct")}
          >
            ＋
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bone,
    paddingHorizontal: 10,
    paddingTop: 12,
  },

  header: {
    fontSize: 18,
    fontWeight: "700",
    color: theme.ink,
    marginTop: 12,
  },

  searchBox: {
    marginTop: 10,
    backgroundColor: theme.white,
    borderWidth: 1,
    borderColor: theme.line,
    borderRadius: 8,
    paddingHorizontal: 12,
  },

  input: {
    padding: 10,
    color: theme.ink,
  },

  filters: {
    marginTop: 12,
  },

  filtersContainer: {
    marginVertical: 12,
    paddingHorizontal: 4,
    paddingRight: 16,
    alignItems: "center",
  },

  filter: {
    minHeight: 38,
    paddingHorizontal: 18,
    marginRight: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: theme.line,
    backgroundColor: theme.white,

    justifyContent: "center",
    alignItems: "center",
  },

  filterText: {
    fontSize: 12,
    color: theme.ink,
    fontWeight: "500",

    // Remove these if present
    // includeFontPadding: false,
    // textAlignVertical: "center",

    lineHeight: 18,
  },
  meta: {
    fontSize: 12,
    color: theme.gray,
    marginTop: 8,
  },

  card: {
    flexDirection: "row",
    gap: 12,
    backgroundColor: theme.white,
    borderWidth: 1,
    borderColor: theme.line,
    padding: 12,
    marginTop: 12,
  },

  image: {
    width: 52,
    height: 62,
    borderRadius: 5,
  },

  rowTop: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  brand: {
    fontSize: 10,
    color: theme.gray,
    fontWeight: "700",
    textTransform: "uppercase",
  },

  name: {
    fontSize: 13.5,
    fontWeight: "600",
    color: theme.ink,
    marginTop: 2,
  },

  pill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    alignSelf: "flex-start",
  },

  rowBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },

  price: {
    fontSize: 14,
    fontWeight: "700",
    color: theme.ink,
  },

  stock: {
    fontSize: 11,
    color: theme.gray,
  },

  actions: {
    flexDirection: "row",
    gap: 8,
    marginTop: 6,
    marginLeft: 64,
  },

  editBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: theme.line,
    padding: 8,
    alignItems: "center",
  },

  deleteBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: theme.line,
    padding: 8,
    alignItems: "center",
  },

  actionText: {
    fontSize: 11,
    fontWeight: "600",
    color: theme.ink,
  },

  deleteText: {
    fontSize: 11,
    fontWeight: "600",
    color: theme.rust,
  },

  fab: {
    position: "absolute",
    bottom: 90,
    right: 20,
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: theme.rust,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
});
