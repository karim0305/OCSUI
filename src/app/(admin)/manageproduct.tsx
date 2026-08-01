import Loader from "@/components/Loader";
import Product from "@/types";
import axios from "axios";
import { useEffect, useState } from "react";
import {
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { ProductApi } from "../../../api/apis";
import AdminAddProductScreen from "../acomponents/editprduct";
import AdminUpdateProductScreen from "../acomponents/updateprduct";

const theme = {
  ink: "#1C1B1A",
  bone: "#F2EDE4",
  rust: "#B5532A",
  olive: "#5C5F4D",
  gray: "#8A8680",
  white: "#FFFFFF",
  line: "rgba(28,27,26,0.12)",
};

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showUpdateProduct, setShowUpdateProduct] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const GetProducts = async () => {
    try {
      const res = await axios.get(
        "https://ocsb-brown.vercel.app/ocsapi/products",
      );

      if (res.data.success) {
        console.log("✅ Products fetched successfully:", res.data.data);
        return res.data.data.map((p: any, index: number) => ({
          id: p._id || index.toString(),
          productName: p.productName || "",
          productCode: p.productCode || "",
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
          status: p.status || "inactive",
          createdAt: p.createdAt || "",
          updatedAt: p.updatedAt || "",
        }));
      }

      return [];
    } catch (err: any) {
      console.log("=== FULL ERROR DEBUG ===");
      console.log("message:", err?.message);
      console.log("code:", err?.code);
      console.log("name:", err?.name);
      console.log("toString:", err?.toString());
      console.log("stack:", err?.stack);
      console.log("isAxiosError:", err?.isAxiosError);
      console.log("config url:", err?.config?.url);
      console.log("request exists:", !!err?.request);
      console.log("=========================");
      return [];
    }
  };
  const fetchProducts = async () => {
    try {
      setLoading(true);

      const data = await GetProducts();
      setProducts(data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };
  const categories = [
    "All",
    ...Array.from(
      new Set(
        products.map((p) => p.category).filter((category) => category?.trim()),
      ),
    ),
  ];

  // DELETE PRODUCT
  const DeleteProduct = async (id: string) => {
    try {
      const res = await axios.delete(ProductApi.deleteProduct(id));

      if (res.data.success) {
        setProducts((prev) => prev.filter((item) => item.id !== id));

        Toast.show({
          type: "success",
          text1: "Product Deleted",
          text2: res.data.message,
        });
      }
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Delete Failed",
        text2: error.message,
      });
    }
  };

  // Filter products based on selected category and search query

  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategory === "All" || product.category === selectedCategory;

    const matchesSearch =
      product.productName.toLowerCase().includes(search.toLowerCase()) ||
      product.brand.toLowerCase().includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {loading ? (
        <Loader />
      ) : (
        <View style={styles.container}>
          {/* HEADER */}
          <Text style={styles.header}>Manage Products</Text>

          {/* SEARCH */}
          <View style={styles.searchBox}>
            <TextInput
              placeholder="Search products..."
              placeholderTextColor={theme.gray}
              style={styles.input}
              value={search}
              onChangeText={setSearch}
            />
          </View>

          {/* FILTERS */}
          <View
            style={{
              backgroundColor: theme.bone,
              marginTop: 12,
              paddingBottom: 4,
            }}
          >
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filtersContainer}
            >
              {categories.map((category) => (
                <TouchableOpacity
                  key={category}
                  onPress={() => setSelectedCategory(category)}
                  style={[
                    styles.filter,
                    selectedCategory === category && {
                      backgroundColor: theme.ink,
                      borderColor: theme.ink,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.filterText,
                      selectedCategory === category && {
                        color: theme.bone,
                      },
                    ]}
                  >
                    {category}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <Text style={styles.meta}>
            {filteredProducts.length} products · {categories.length - 1}{" "}
            categories
          </Text>

          {/* LIST */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 100 }}
          >
            {filteredProducts.map((p) => {
              const isActive = p.status === "active";

              return (
                <View key={p.id}>
                  {/* CARD */}
                  <View style={styles.card}>
                    <Image
                      source={{
                        uri: p.images?.[0],
                      }}
                      style={styles.image}
                      resizeMode="cover"
                    />

                    <View style={{ flex: 1 }}>
                      <View style={styles.rowTop}>
                        <View>
                          <Text style={styles.brand}>{p.brand}</Text>
                          {!!p.productCode && (
                            <Text style={styles.code}>{p.productCode}</Text>
                          )}
                          <Text style={styles.name}>{p.productName}</Text>
                        </View>

                        <View
                          style={[
                            styles.pill,
                            {
                              backgroundColor: isActive
                                ? theme.olive + "22"
                                : theme.rust + "22",
                            },
                          ]}
                        >
                          <Text
                            style={{
                              color: isActive ? theme.olive : theme.rust,
                              fontSize: 10,
                              textTransform: "capitalize",
                            }}
                          >
                            {p.status || "inactive"}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.rowBottom}>
                        <Text style={styles.price}>${p.price}</Text>
                        <Text style={styles.stock}>
                          Stock:{" "}
                          <Text style={{ color: theme.ink, fontWeight: "700" }}>
                            {p.stockQty}
                          </Text>
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* ACTIONS */}
                  <View style={styles.actions}>
                    <TouchableOpacity
                      style={styles.editBtn}
                      onPress={() => {
                        setSelectedProduct(p);
                        setShowUpdateProduct(true);
                      }}
                    >
                      <Text style={styles.actionText}>✏ Edit</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.deleteBtn}
                      onPress={() => DeleteProduct(p.id)}
                    >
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
              onPress={() => setShowAddProduct(true)}
            >
              ＋
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* ADD PRODUCT MODAL */}
      <Modal
        visible={showAddProduct}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setShowAddProduct(false)}
      >
        <AdminAddProductScreen
          onClose={() => setShowAddProduct(false)}
          fetchProducts={fetchProducts}
        />
      </Modal>
      {/* UPDATE PRODUCT MODAL */}
      <Modal
        visible={showUpdateProduct}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setShowUpdateProduct(false)}
      >
        <AdminUpdateProductScreen
          product={selectedProduct}
          onClose={() => {
            setShowUpdateProduct(false);
            setSelectedProduct(null);
          }}
          fetchProducts={fetchProducts}
        />
      </Modal>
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
    paddingHorizontal: 4,
    alignItems: "center",
    paddingVertical: 0,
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

  code: {
    fontSize: 10.5,
    color: theme.rust,
    fontWeight: "600",
    marginTop: 2,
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
