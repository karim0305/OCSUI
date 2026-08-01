import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import Product from "@/types";
import Toast from "react-native-toast-message";
import { ProductApi } from "../../../api/apis";

const theme = {
  ink: "#1C1B1A",
  bone: "#F2EDE4",
  rust: "#B5532A",
  olive: "#5C5F4D",
  gray: "#8A8680",
  white: "#FFFFFF",
  line: "rgba(28,27,26,0.12)",
};

const SIZE_OPTIONS = ["XS", "S", "M", "L", "XL", "XXL"];

const COLOR_OPTIONS = [
  "#3B4A63",
  "#373733",
  "#8B6F4E",
  "#B5532A",
  "#5C5F4D",
  "#1C1B1A",
];

const MAX_IMAGES = 5;

interface ProductForm {
  productName: string;
  productCode: string;
  brand: string;
  category: string;
  description: string;
  price: string;
  stockQty: string;
  status: "active" | "inactive";
}

interface ToggleState {
  newArrival: boolean;
  feature: boolean;
  active: boolean;
}

interface ImageAsset {
  uri: string;
  mimeType?: string;
  fileName?: string | null;
}
interface Props {
  product: Product | null;
  onClose: () => void;
  fetchProducts: () => void;
}

export default function AdminUpdateProductScreen({
  onClose,
  fetchProducts,
  product,
}: Props) {
  const [form, setForm] = useState<ProductForm>({
    productName: "",
    productCode: "",
    brand: "",
    category: "",
    description: "",
    price: "",
    stockQty: "",
    status: "inactive",
  });

  const [images, setImages] = useState<ImageAsset[]>([]);

  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);

  const [selectedColors, setSelectedColors] = useState<string[]>([]);

  const [toggle, setToggle] = useState<ToggleState>({
    newArrival: true,
    feature: true,
    active: false,
  });

  const [saving, setSaving] = useState(false);

  const updateField = (field: keyof ProductForm, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // ---------------- IMAGE PICKER ----------------

  const pickImages = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        "Permission required",
        "Allow gallery access to upload images",
      );
      return;
    }

    const remaining = MAX_IMAGES - images.length;

    if (remaining <= 0) {
      Alert.alert("Limit reached", `Maximum ${MAX_IMAGES} images allowed`);
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],

      allowsMultipleSelection: true,

      selectionLimit: remaining,

      quality: 0.8,
    });

    if (!result.canceled) {
      const selected = result.assets.map((item) => ({
        uri: item.uri,
        mimeType: item.mimeType,
        fileName: item.fileName,
      }));

      setImages((prev) => [...prev, ...selected].slice(0, MAX_IMAGES));
    }
  };

  const removeImage = (uri: string) => {
    setImages((prev) => prev.filter((item) => item.uri !== uri));
  };

  // ---------------- CLOUDINARY ----------------
  const CLOUDINARY_UPLOAD_PRESET = "tailorImages";
  const CLOUDINARY_CLOUD_NAME = "dzfqgziwl";
  const CLOUDINARY_API = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;

  const uploadToCloudinary = async (image: ImageAsset) => {
    if (!image?.uri) return null;

    const formData = new FormData();

    formData.append("file", {
      uri: image.uri,
      type: image.mimeType ?? "image/jpeg",
      name: image.fileName ?? `image-${Date.now()}.jpg`,
    } as any);

    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

    try {
      const response = await axios.post(CLOUDINARY_API, formData, {
        transformRequest: (data) => data,
        headers: {
          Accept: "application/json",
          "Content-Type": "multipart/form-data",
        },
      });

      console.log("Cloudinary Success:", response.data);

      return response.data.secure_url;
    } catch (error: any) {
      console.log("Cloudinary Error:", error.response?.data || error.message);

      return null;
    }
  };

  // ---------------- SIZE / COLOR ----------------

  const toggleSize = (size: string) => {
    setSelectedSizes((prev) =>
      prev.includes(size)
        ? prev.filter((item) => item !== size)
        : [...prev, size],
    );
  };

  const toggleColor = (color: string) => {
    setSelectedColors((prev) =>
      prev.includes(color)
        ? prev.filter((item) => item !== color)
        : [...prev, color],
    );
  };

  useEffect(() => {
    if (!product) return;

    setForm({
      productName: product.productName,
      productCode: product.productCode ?? "",
      brand: product.brand,
      category: product.category,
      description: product.description,
      price: String(product.price),
      stockQty: String(product.stockQty),
      status: product.status === "active" ? "active" : "inactive",
    });

    setSelectedSizes(product.sizes);
    setSelectedColors(product.colors);

    setToggle({
      newArrival: product.isNewArrival,
      feature: product.isFeatured,
      active: product.isPublished,
    });

    setImages(product.images.map((uri) => ({ uri })));
  }, [product]);

  // ---------------- UPDATE PRODUCT ----------------

  const updateProduct = async (publish: boolean) => {
    if (!product) {
      Alert.alert("Error", "No product selected");
      return;
    }

    try {
      setSaving(true);

      const uploadedImages = await Promise.all(
        images.map(async (item) => {
          // Agar image pehle se Cloudinary URL hai to dobara upload na karein
          if (item.uri.startsWith("http")) {
            return item.uri;
          }

          return await uploadToCloudinary(item);
        }),
      );

      const payload = {
        productName: form.productName,
        productCode: form.productCode,
        brand: form.brand,
        category: form.category,
        description: form.description,
        price: Number(form.price),
        stockQty: Number(form.stockQty),
        sizes: selectedSizes,
        colors: selectedColors,
        images: uploadedImages,
        isNewArrival: toggle.newArrival,
        isFeatured: toggle.feature,
        isPublished: publish,
        status: form.status,
      };

      const response = await axios.patch(
        ProductApi.updateProduct(product.id),
        payload,
      );

      if (response.data.success) {
        await fetchProducts();

        Toast.show({
          type: "success",
          text1: "Product Updated",
          text2: response.data.message,
        });

        onClose();
      }
    } catch (error: any) {
      console.log(error.response?.data || error.message);

      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to update product",
      );
    } finally {
      setSaving(false);
    }
  };

  const ToggleRow = ({
    label,
    value,
    onChange,
  }: {
    label: string;
    value: boolean;
    onChange: () => void;
  }) => (
    <View style={styles.toggleRow}>
      <Text style={styles.toggleLabel}>{label}</Text>

      <TouchableOpacity
        onPress={onChange}
        style={[
          styles.toggle,
          {
            backgroundColor: value ? theme.ink : theme.line,
          },
        ]}
      >
        <View
          style={[
            styles.toggleCircle,
            {
              alignSelf: value ? "flex-end" : "flex-start",
            },
          ]}
        />
      </TouchableOpacity>
    </View>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* HEADER */}

      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => onClose()}>
          <Ionicons name="arrow-back" size={22} color={theme.ink} />
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>Update Product</Text>

        <View style={{ width: 22 }} />
      </View>

      {/* IMAGES */}

      <Text style={styles.label}>Product Images</Text>

      <TouchableOpacity style={styles.uploadBox} onPress={pickImages}>
        <Text style={styles.uploadText}>
          {images.length}/{MAX_IMAGES} images selected
        </Text>

        <View style={styles.imageRow}>
          {images.map((image) => (
            <View key={image.uri} style={styles.imageWrapper}>
              <Image
                source={{
                  uri: image.uri,
                }}
                style={styles.imageBox}
              />

              <TouchableOpacity
                style={styles.removeBadge}
                onPress={() => removeImage(image.uri)}
              >
                <Ionicons name="close" size={12} color={theme.white} />
              </TouchableOpacity>
            </View>
          ))}

          {images.length < MAX_IMAGES && (
            <View style={styles.addBox}>
              <Text
                style={{
                  color: theme.gray,
                  fontSize: 20,
                }}
              >
                +
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>

      {/* BASIC INFORMATION */}

      <Text style={styles.label}>Basic Information</Text>

      <View style={styles.form}>
        <Input
          label="Product Name"
          value={form.productName}
          onChangeText={(text) => updateField("productName", text)}
          placeholder="e.g. Selvedge Raw Denim Jacket"
        />

        <Input
          label="Product Code"
          value={form.productCode}
          onChangeText={(text) => updateField("productCode", text)}
          placeholder="e.g. SEL-001"
        />

        <View
          style={{
            flexDirection: "row",
            gap: 10,
          }}
        >
          <View style={{ flex: 1 }}>
            <Input
              label="Brand"
              value={form.brand}
              onChangeText={(text) => updateField("brand", text)}
              placeholder="Wolfgang"
            />
          </View>

          <View style={{ flex: 1 }}>
            <Input
              label="Category"
              value={form.category}
              onChangeText={(text) => updateField("category", text)}
              placeholder="Outerwear"
            />
          </View>
        </View>

        <Input
          label="Description"
          value={form.description}
          onChangeText={(text) => updateField("description", text)}
          placeholder="Describe product..."
          multiline
        />

        <View
          style={{
            flexDirection: "row",
            gap: 10,
          }}
        >
          <View style={{ flex: 1 }}>
            <Input
              label="Price ($)"
              value={form.price}
              keyboardType="decimal-pad"
              onChangeText={(text) => updateField("price", text)}
              placeholder="112"
            />
          </View>

          <View style={{ flex: 1 }}>
            <Input
              label="Stock Qty"
              value={form.stockQty}
              keyboardType="number-pad"
              onChangeText={(text) => updateField("stockQty", text)}
              placeholder="8"
            />
          </View>
        </View>

        {/* SIZES */}

        <Text style={styles.label}>Available Sizes</Text>

        <View style={styles.row}>
          {SIZE_OPTIONS.map((size) => {
            const active = selectedSizes.includes(size);

            return (
              <TouchableOpacity
                key={size}
                onPress={() => toggleSize(size)}
                style={[
                  styles.sizeBox,
                  {
                    backgroundColor: active ? theme.ink : theme.white,

                    borderWidth: active ? 0 : 1,

                    borderColor: theme.line,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.sizeText,
                    {
                      color: active ? theme.bone : theme.ink,
                    },
                  ]}
                >
                  {size}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* COLORS */}

        <Text style={styles.label}>Available Colors</Text>

        <View style={styles.row}>
          {COLOR_OPTIONS.map((color) => {
            const active = selectedColors.includes(color);

            return (
              <TouchableOpacity
                key={color}
                onPress={() => toggleColor(color)}
                style={[
                  styles.colorCircle,
                  {
                    backgroundColor: color,

                    borderColor: active ? theme.rust : "transparent",
                  },
                ]}
              />
            );
          })}
        </View>

        {/* VISIBILITY */}

        <Text style={styles.label}>Visibility</Text>

        <ToggleRow
          label="Mark as New Arrival"
          value={toggle.newArrival}
          onChange={() =>
            setToggle((prev) => ({
              ...prev,
              newArrival: !prev.newArrival,
            }))
          }
        />

        <ToggleRow
          label="Feature on Home"
          value={toggle.feature}
          onChange={() =>
            setToggle((prev) => ({
              ...prev,
              feature: !prev.feature,
            }))
          }
        />

        <ToggleRow
          label="Active / Published"
          value={toggle.active}
          onChange={() =>
            setToggle((prev) => ({
              ...prev,
              active: !prev.active,
            }))
          }
        />

        {/* NEW: STATUS TOGGLE -> passes "active" | "inactive" to backend */}
        <ToggleRow
          label="Status"
          value={form.status === "active"}
          onChange={() =>
            setForm((prev) => ({
              ...prev,
              status: prev.status === "active" ? "inactive" : "active",
            }))
          }
        />

        {/* BUTTONS */}

        <TouchableOpacity
          style={[
            styles.primaryBtn,
            saving && {
              opacity: 0.6,
            },
          ]}
          disabled={saving}
          onPress={() => updateProduct(toggle.active)}
        >
          {saving ? (
            <ActivityIndicator color={theme.bone} />
          ) : (
            <Text style={styles.btnText}>UPDATE PRODUCT</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.outlineBtn,
            saving && {
              opacity: 0.6,
            },
          ]}
          disabled={saving}
          onPress={() => onClose()}
        >
          {saving ? (
            <ActivityIndicator color={theme.rust} />
          ) : (
            <Text
              style={[
                styles.btnText,
                {
                  color: theme.rust,
                },
              ]}
            >
              CANCEL
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

// ---------------- INPUT COMPONENT ----------------

function Input({ label, ...props }: { label: string; [key: string]: any }) {
  return (
    <View>
      <Text style={styles.inputLabel}>{label}</Text>

      <TextInput
        style={[
          styles.input,

          props.multiline && {
            height: 90,
            textAlignVertical: "top",
          },
        ]}
        placeholderTextColor={theme.gray}
        {...props}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bone,
    padding: 20,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: theme.ink,
    marginBottom: 10,
  },

  label: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    color: theme.olive,
    marginTop: 18,
    marginBottom: 10,
  },

  uploadBox: {
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: theme.line,
    backgroundColor: theme.white,
    borderRadius: 10,
    padding: 20,
    alignItems: "center",
  },

  uploadText: {
    color: theme.gray,
    fontSize: 13,
    marginBottom: 12,
  },

  imageRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  imageWrapper: {
    position: "relative",
  },

  imageBox: {
    width: 50,
    height: 50,
    borderRadius: 6,
  },

  removeBadge: {
    position: "absolute",
    top: -6,
    right: -6,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: theme.ink,
    alignItems: "center",
    justifyContent: "center",
  },

  addBox: {
    width: 50,
    height: 50,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: theme.line,
    alignItems: "center",
    justifyContent: "center",
  },

  form: {
    gap: 14,
  },

  inputLabel: {
    fontSize: 12,
    color: theme.gray,
    marginBottom: 4,
  },

  input: {
    borderWidth: 1,
    borderColor: theme.line,
    backgroundColor: theme.white,
    padding: 12,
    borderRadius: 6,
    color: theme.ink,
  },

  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  sizeBox: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 4,
  },

  sizeText: {
    fontWeight: "700",
    fontSize: 12,
  },

  colorCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
  },

  toggleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.line,
  },

  toggleLabel: {
    fontSize: 13.5,
    color: theme.ink,
  },

  toggle: {
    width: 38,
    height: 22,
    borderRadius: 12,
    justifyContent: "center",
    padding: 2,
  },

  toggleCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#FFFFFF",
  },

  primaryBtn: {
    backgroundColor: theme.rust,
    padding: 14,
    marginTop: 24,
    alignItems: "center",
    borderRadius: 6,
  },

  outlineBtn: {
    borderWidth: 1.5,
    borderColor: theme.rust,
    padding: 14,
    marginTop: 12,
    alignItems: "center",
    borderRadius: 6,
  },

  btnText: {
    fontWeight: "700",
    color: theme.bone,
  },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
});
