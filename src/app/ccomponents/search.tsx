import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
    FlatList,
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

/* Dummy Products */

const PRODUCTS = [
  {
    id: "1",
    name: "Denim Jacket",
    brand: "Heron",
    price: "$120",
    color: "#7A6855",
  },
  {
    id: "2",
    name: "Classic Denim",
    brand: "Wolfgang",
    price: "$90",
    color: "#3D4B65",
  },
  {
    id: "3",
    name: "Street Hoodie",
    brand: "Northfolk",
    price: "$110",
    color: "#5C3A2E",
  },
  {
    id: "4",
    name: "Oversized Coat",
    brand: "Atelier",
    price: "$150",
    color: "#A18A6A",
  },
];

const FILTERS = ["All", "Brand", "Price", "Size", "Color", "Rating"];

export default function SearchScreen() {
  const [activeFilter, setActiveFilter] = useState(0);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.container}>
        {/* Search Bar */}

        <View style={styles.searchBox}>
          <Feather name="search" size={18} color={theme.ink} />

          <TextInput
            value="denim jacket"
            style={styles.searchInput}
            editable={false}
          />

          <TouchableOpacity>
            <Text style={styles.close}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Filters */}

        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={FILTERS}
          contentContainerStyle={styles.filters}
          keyExtractor={(item) => item}
          renderItem={({ item, index }) => (
            <TouchableOpacity
              onPress={() => setActiveFilter(index)}
              style={[
                styles.filter,
                activeFilter === index && styles.activeFilter,
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  activeFilter === index && styles.activeFilterText,
                ]}
              >
                {item}
              </Text>

              {index > 0 && (
                <Feather
                  name="chevron-right"
                  size={11}
                  color={activeFilter === index ? theme.white : theme.ink}
                />
              )}
            </TouchableOpacity>
          )}
        />

        <Text style={styles.resultText}>24 results found</Text>

        {/* Products Grid */}

        <FlatList
          data={PRODUCTS}
          numColumns={2}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          columnWrapperStyle={{
            gap: 12,
          }}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingBottom: 30,
          }}
          renderItem={({ item }) => <ProductCard item={item} />}
        />
      </View>
    </SafeAreaView>
  );
}

/* Product Card */

function ProductCard({ item }: any) {
  return (
    <TouchableOpacity style={styles.card} onPress={() => router.push("/")}>
      <View
        style={[
          styles.productImage,
          {
            backgroundColor: item.color,
          },
        ]}
      />

      <Text style={styles.brand}>{item.brand}</Text>

      <Text style={styles.name}>{item.name}</Text>

      <Text style={styles.price}>{item.price}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bone,
  },

  /* Search */

  searchBox: {
    marginHorizontal: 20,
    marginTop: 16,
    backgroundColor: theme.white,
    borderWidth: 1.5,
    borderColor: theme.ink,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  searchInput: {
    flex: 1,
    color: theme.ink,
    fontSize: 13,
    fontWeight: "600",
  },

  close: {
    fontSize: 12,
    color: theme.gray,
  },

  /* Filters */

  filters: {
    paddingHorizontal: 20,
    paddingTop: 16,
    gap: 8,
  },

  filter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: theme.line,
    backgroundColor: theme.white,
  },

  activeFilter: {
    backgroundColor: theme.ink,
    borderColor: theme.ink,
  },

  filterText: {
    fontSize: 11.5,
    fontWeight: "600",
    color: theme.ink,
  },

  activeFilterText: {
    color: theme.white,
  },

  resultText: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
    fontSize: 12.5,
    color: theme.gray,
  },

  /* Product Card */

  card: {
    flex: 1,
    marginBottom: 16,
  },

  productImage: {
    width: "100%",
    height: 180,
    borderRadius: 8,
    marginBottom: 10,
  },

  brand: {
    fontSize: 10,
    color: theme.gray,
    fontWeight: "700",
    textTransform: "uppercase",
  },

  name: {
    fontSize: 13.5,
    color: theme.ink,
    fontWeight: "600",
    marginTop: 3,
  },

  price: {
    marginTop: 5,
    fontSize: 14,
    fontWeight: "700",
    color: theme.rust,
  },
});
