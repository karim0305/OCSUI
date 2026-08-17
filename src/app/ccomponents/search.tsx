import { getProducts, Product } from "@/../api/products";
import { ProductCard } from "@/components/ProductCard";
import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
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

type FilterKey = "brand" | "price" | "size" | "color";

const PRICE_RANGES = [
  { label: "Under Rs 2,000", min: 0, max: 2000 },
  { label: "Rs 2,000 – 5,000", min: 2000, max: 5000 },
  { label: "Rs 5,000 – 10,000", min: 5000, max: 10000 },
  { label: "Above Rs 10,000", min: 10000, max: Infinity },
];

export default function SearchScreen() {
  const { query } = useLocalSearchParams<{ query?: string }>();

  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState(query || "");

  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  const [selectedPriceRange, setSelectedPriceRange] = useState<
    (typeof PRICE_RANGES)[number] | null
  >(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);

  const [openFilter, setOpenFilter] = useState<FilterKey | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const data = await getProducts();
      setAllProducts(data);
      setLoading(false);
    })();
  }, []);

  // ---------------- DERIVE FILTER OPTIONS FROM REAL PRODUCT DATA ----------------
  const brandOptions = useMemo(
    () => Array.from(new Set(allProducts.map((p) => p.brand).filter(Boolean))),
    [allProducts],
  );
  const sizeOptions = useMemo(
    () =>
      Array.from(new Set(allProducts.flatMap((p) => p.sizes || []))).filter(
        Boolean,
      ),
    [allProducts],
  );
  const colorOptions = useMemo(
    () =>
      Array.from(new Set(allProducts.flatMap((p) => p.colors || []))).filter(
        Boolean,
      ),
    [allProducts],
  );

  // ---------------- APPLY SEARCH + FILTERS ----------------
  const filteredProducts = useMemo(() => {
    const q = searchText.trim().toLowerCase();

    return allProducts.filter((p) => {
      if (!p.isPublished) return false;

      if (q) {
        const haystack =
          `${p.productName} ${p.brand} ${p.category}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      if (selectedBrand && p.brand !== selectedBrand) return false;
      if (selectedSize && !p.sizes?.includes(selectedSize)) return false;
      if (selectedColor && !p.colors?.includes(selectedColor)) return false;

      if (selectedPriceRange) {
        const price = p.price || 0;
        if (price < selectedPriceRange.min || price >= selectedPriceRange.max) {
          return false;
        }
      }

      return true;
    });
  }, [
    allProducts,
    searchText,
    selectedBrand,
    selectedSize,
    selectedColor,
    selectedPriceRange,
  ]);

  const activeFilterCount = [
    selectedBrand,
    selectedPriceRange,
    selectedSize,
    selectedColor,
  ].filter(Boolean).length;

  const clearAllFilters = () => {
    setSelectedBrand(null);
    setSelectedPriceRange(null);
    setSelectedSize(null);
    setSelectedColor(null);
  };

  const handleCloseSearch = () => {
    if (searchText) {
      setSearchText("");
    } else {
      router.back();
    }
  };

  const FILTERS: { key: "all" | FilterKey; label: string }[] = [
    { key: "all", label: "All" },
    { key: "brand", label: selectedBrand || "Brand" },
    { key: "price", label: selectedPriceRange?.label || "Price" },
    { key: "size", label: selectedSize || "Size" },
    { key: "color", label: selectedColor || "Color" },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.container}>
        {/* Search Bar */}
        <View style={styles.searchBox}>
          <Feather name="search" size={18} color={theme.ink} />

          <TextInput
            value={searchText}
            onChangeText={setSearchText}
            placeholder="Search jackets, denim, brands…"
            placeholderTextColor={theme.gray}
            style={styles.searchInput}
            autoFocus
          />

          <TouchableOpacity onPress={handleCloseSearch}>
            <Text style={styles.close}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >
          {FILTERS.map((item, index) => {
            const isActive =
              item.key === "all"
                ? activeFilterCount === 0
                : item.key === "brand"
                  ? !!selectedBrand
                  : item.key === "price"
                    ? !!selectedPriceRange
                    : item.key === "size"
                      ? !!selectedSize
                      : !!selectedColor;

            return (
              <TouchableOpacity
                key={item.key}
                onPress={() => {
                  if (item.key === "all") {
                    clearAllFilters();
                  } else {
                    setOpenFilter(item.key);
                  }
                }}
                style={[styles.filter, isActive && styles.activeFilter]}
              >
                <Text
                  style={[
                    styles.filterText,
                    isActive && styles.activeFilterText,
                  ]}
                >
                  {item.label}
                </Text>

                {item.key !== "all" && (
                  <Text
                    style={[
                      styles.chevron,
                      isActive && styles.activeFilterText,
                    ]}
                  >
                    ›
                  </Text>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.resultRow}>
          <Text style={styles.resultText}>
            {loading
              ? "Searching…"
              : `${filteredProducts.length} results found`}
          </Text>

          {activeFilterCount > 0 && (
            <TouchableOpacity onPress={clearAllFilters}>
              <Text style={styles.clearText}>Clear filters</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Products Grid */}
        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator color={theme.rust} />
          </View>
        ) : filteredProducts.length === 0 ? (
          <View style={styles.centered}>
            <Feather name="search" size={32} color={theme.gray} />
            <Text style={styles.emptyText}>No products match your search</Text>
          </View>
        ) : (
          <FlatList
            data={filteredProducts}
            numColumns={2}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            columnWrapperStyle={{ gap: 12 }}
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingBottom: 30,
            }}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={{ width: "48%", marginBottom: 16 }}
                onPress={() =>
                  router.push({
                    pathname: "/ccomponents/productdetail",
                    params: { id: item.id },
                  })
                }
              >
                <ProductCard item={item} />
              </TouchableOpacity>
            )}
          />
        )}
      </View>

      {/* ---------------- FILTER MODALS ---------------- */}

      <FilterModal
        visible={openFilter === "brand"}
        title="Select Brand"
        options={brandOptions}
        selected={selectedBrand}
        onSelect={(v) => {
          setSelectedBrand(v);
          setOpenFilter(null);
        }}
        onClose={() => setOpenFilter(null)}
      />

      <Modal
        visible={openFilter === "price"}
        animationType="slide"
        transparent
        onRequestClose={() => setOpenFilter(null)}
      >
        <View style={modalStyles.overlay}>
          <View style={modalStyles.card}>
            <View style={modalStyles.header}>
              <Text style={modalStyles.title}>Select Price Range</Text>
              <TouchableOpacity onPress={() => setOpenFilter(null)} hitSlop={8}>
                <Text style={modalStyles.close}>✕</Text>
              </TouchableOpacity>
            </View>

            {PRICE_RANGES.map((range) => (
              <TouchableOpacity
                key={range.label}
                style={modalStyles.option}
                onPress={() => {
                  setSelectedPriceRange(
                    selectedPriceRange?.label === range.label ? null : range,
                  );
                  setOpenFilter(null);
                }}
              >
                <Text
                  style={[
                    modalStyles.optionText,
                    selectedPriceRange?.label === range.label &&
                      modalStyles.optionTextActive,
                  ]}
                >
                  {range.label}
                </Text>
                {selectedPriceRange?.label === range.label && (
                  <Feather name="check" size={16} color={theme.rust} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      <FilterModal
        visible={openFilter === "size"}
        title="Select Size"
        options={sizeOptions}
        selected={selectedSize}
        onSelect={(v) => {
          setSelectedSize(v);
          setOpenFilter(null);
        }}
        onClose={() => setOpenFilter(null)}
      />

      <FilterModal
        visible={openFilter === "color"}
        title="Select Color"
        options={colorOptions}
        selected={selectedColor}
        onSelect={(v) => {
          setSelectedColor(v);
          setOpenFilter(null);
        }}
        onClose={() => setOpenFilter(null)}
      />
    </SafeAreaView>
  );
}

/* ---------------- REUSABLE SIMPLE OPTION-LIST MODAL ---------------- */

function FilterModal({
  visible,
  title,
  options,
  selected,
  onSelect,
  onClose,
}: {
  visible: boolean;
  title: string;
  options: string[];
  selected: string | null;
  onSelect: (value: string | null) => void;
  onClose: () => void;
}) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={modalStyles.overlay}>
        <View style={modalStyles.card}>
          <View style={modalStyles.header}>
            <Text style={modalStyles.title}>{title}</Text>
            <TouchableOpacity onPress={onClose} hitSlop={8}>
              <Text style={modalStyles.close}>✕</Text>
            </TouchableOpacity>
          </View>

          {options.length === 0 ? (
            <Text
              style={{ color: theme.gray, fontSize: 13, paddingVertical: 12 }}
            >
              No options available
            </Text>
          ) : (
            options.map((opt) => (
              <TouchableOpacity
                key={opt}
                style={modalStyles.option}
                onPress={() => onSelect(selected === opt ? null : opt)}
              >
                <Text
                  style={[
                    modalStyles.optionText,
                    selected === opt && modalStyles.optionTextActive,
                  ]}
                >
                  {opt}
                </Text>
                {selected === opt && (
                  <Feather name="check" size={16} color={theme.rust} />
                )}
              </TouchableOpacity>
            ))
          )}
        </View>
      </View>
    </Modal>
  );
}

const modalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(28,27,26,0.5)",
    justifyContent: "flex-end",
  },
  card: {
    backgroundColor: theme.bone,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 22,
    maxHeight: "70%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  title: { fontSize: 16, fontWeight: "700", color: theme.ink },
  close: { fontSize: 18, color: theme.ink },
  option: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: theme.line,
  },
  optionText: { fontSize: 14, color: theme.ink },
  optionTextActive: { fontWeight: "700", color: theme.rust },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bone,
  },

  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingBottom: 100,
  },

  emptyText: { color: theme.gray, fontSize: 13 },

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
    paddingBottom: 6,
  },

  filter: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    height: 38,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: theme.line,
    backgroundColor: theme.white,
    flexShrink: 0,
    alignSelf: "flex-start",
    marginRight: 10,
    marginBottom: 20,
  },

  activeFilter: {
    backgroundColor: theme.ink,
    borderColor: theme.ink,
  },

  filterText: {
    fontSize: 12,
    fontWeight: "600",
    color: theme.ink,
    letterSpacing: 0.2,
    marginRight: 5,
    flexShrink: 0,
  },

  chevron: {
    fontSize: 16,
    color: theme.gray,
    lineHeight: 16,
  },

  activeFilterText: {
    color: theme.white,
  },

  resultRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 8,
  },

  resultText: {
    fontSize: 12.5,
    color: theme.gray,
  },

  clearText: {
    fontSize: 12,
    color: theme.rust,
    fontWeight: "700",
  },
});
