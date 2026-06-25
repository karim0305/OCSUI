import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const theme = {
  ink: "#1C1B1A",
  bone: "#F2EDE4",
  rust: "#B5532A",
  olive: "#5C5F4D",
  gray: "#8A8680",
  white: "#FFFFFF",
  line: "rgba(28,27,26,0.12)",
};

export default function AdminAddProductScreen() {
  const [sizes] = useState(["S", "M", "L", "XL"]);
  const [colors] = useState(["#3B4A63", "#373733", "#8B6F4E"]);
  const [toggle, setToggle] = useState({
    newArrival: true,
    feature: true,
    active: false,
  });

  const ToggleRow = ({ label, value, onChange }) => (
    <View style={styles.toggleRow}>
      <Text style={styles.toggleLabel}>{label}</Text>

      <TouchableOpacity
        onPress={onChange}
        style={[
          styles.toggle,
          { backgroundColor: value ? theme.ink : theme.line },
        ]}
      >
        <View
          style={[
            styles.toggleCircle,
            { alignSelf: value ? "flex-end" : "flex-start" },
          ]}
        />
      </TouchableOpacity>
    </View>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* HEADER */}
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={theme.ink} />
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>Add Product</Text>

        <View style={{ width: 22 }} />
        {/* right spacer for center alignment */}
      </View>

      {/* IMAGES */}
      <Text style={styles.label}>Product Images</Text>

      <View style={styles.uploadBox}>
        <Text style={styles.uploadText}>Tap to upload images</Text>

        <View style={styles.imageRow}>
          {colors.map((c, i) => (
            <View key={i} style={[styles.imageBox, { backgroundColor: c }]} />
          ))}
          <View style={styles.addBox}>
            <Text style={{ color: theme.gray, fontSize: 20 }}>+</Text>
          </View>
        </View>
      </View>

      {/* BASIC INFO */}
      <Text style={styles.label}>Basic Information</Text>

      <View style={styles.form}>
        <Input label="Product Name" value="Selvedge Raw Denim Jacket" />
        <View style={{ flexDirection: "row", gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Input label="Brand" value="Wolfgang" />
          </View>
          <View style={{ flex: 1 }}>
            <Input label="Category" value="Outerwear" />
          </View>
        </View>

        <Input
          label="Description"
          value="Crafted from 13oz Japanese selvedge denim..."
          multiline
        />

        <View style={{ flexDirection: "row", gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Input label="Price ($)" value="112.00" />
          </View>
          <View style={{ flex: 1 }}>
            <Input label="Stock Qty" value="8" />
          </View>
        </View>

        {/* SIZES */}
        <Text style={styles.label}>Available Sizes</Text>

        <View style={styles.row}>
          {sizes.map((s) => (
            <View key={s} style={styles.sizeBox}>
              <Text style={styles.sizeText}>{s}</Text>
            </View>
          ))}
        </View>

        {/* COLORS */}
        <Text style={styles.label}>Available Colors</Text>

        <View style={styles.row}>
          {colors.map((c, i) => (
            <View
              key={i}
              style={[
                styles.colorCircle,
                {
                  backgroundColor: c,
                  borderColor: i === 0 ? theme.rust : "transparent",
                },
              ]}
            />
          ))}
        </View>

        {/* VISIBILITY */}
        <Text style={styles.label}>Visibility</Text>

        <ToggleRow
          label="Mark as New Arrival"
          value={toggle.newArrival}
          onChange={() =>
            setToggle({ ...toggle, newArrival: !toggle.newArrival })
          }
        />

        <ToggleRow
          label="Feature on Home"
          value={toggle.feature}
          onChange={() => setToggle({ ...toggle, feature: !toggle.feature })}
        />

        <ToggleRow
          label="Active / Published"
          value={toggle.active}
          onChange={() => setToggle({ ...toggle, active: !toggle.active })}
        />

        {/* BUTTONS */}
        <TouchableOpacity style={styles.primaryBtn}>
          <Text style={styles.btnText}>SAVE PRODUCT</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.outlineBtn}>
          <Text style={[styles.btnText, { color: theme.rust }]}>
            SAVE AS DRAFT
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

/* ---------------- INPUT ---------------- */

function Input({ label, ...props }) {
  return (
    <View>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput style={styles.input} {...props} />
    </View>
  );
}

/* ---------------- STYLES ---------------- */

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
    gap: 8,
  },

  imageBox: {
    width: 50,
    height: 50,
    borderRadius: 6,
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
    gap: 8,
  },

  sizeBox: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    backgroundColor: theme.ink,
    borderRadius: 4,
  },

  sizeText: {
    color: theme.bone,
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
    backgroundColor: "#fff",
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
