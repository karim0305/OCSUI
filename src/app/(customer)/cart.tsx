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

/* ---------------- DUMMY DATA ---------------- */

const PRODUCTS = [
  {
    id: "1",
    name: "Oversized Jacket",
    brand: "Heron",
    price: 120,
    color: "#A8825C",
  },
  {
    id: "2",
    name: "Classic Denim",
    brand: "Wolfgang",
    price: 90,
    color: "#3B4A63",
  },
  {
    id: "3",
    name: "Street Hoodie",
    brand: "Northfolk",
    price: 110,
    color: "#5C3A2E",
  },
];

export default function CartScreen() {
  const [cart, setCart] = useState([
    { ...PRODUCTS[0], qty: 1 },
    { ...PRODUCTS[1], qty: 2 },
    { ...PRODUCTS[2], qty: 1 },
  ]);

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.headerRow}>
        {/* LEFT: BACK */}
        <TouchableOpacity onPress={() => router.back()} style={styles.left}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>

        {/* CENTER: TITLE */}
        <Text style={styles.headerTitle}>Shopping Cart</Text>

        {/* RIGHT: BALANCE */}
        <View style={styles.right} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
      >
        {/* CART ITEMS */}
        <View style={styles.list}>
          {cart.map((item) => (
            <CartRow key={item.id} item={item} />
          ))}
        </View>

        {/* PROMO */}
        <View style={styles.promo}>
          <TextInput
            placeholder="Promo code"
            placeholderTextColor={theme.gray}
            style={styles.input}
          />
          <TouchableOpacity style={styles.applyBtn}>
            <Text style={styles.applyText}>APPLY</Text>
          </TouchableOpacity>
        </View>

        {/* SUMMARY */}
        <View style={styles.summary}>
          <Row label="Subtotal" value="$298.00" />
          <Row label="Discount" value="-$18.00" color={theme.rust} />
          <Row label="Shipping" value="$6.00" />
          <View style={styles.divider} />
          <Row label="Total" value="$286.00" bold />
        </View>

        {/* CHECKOUT */}
        <TouchableOpacity
          style={styles.checkoutBtn}
          onPress={() => router.push("/ccomponents/emptycart")}
        >
          <Text style={styles.checkoutText}>PROCEED TO CHECKOUT</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

/* ---------------- CART ROW ---------------- */

function CartRow({ item }: any) {
  return (
    <View style={styles.cartRow}>
      {/* IMAGE */}
      <View style={[styles.image, { backgroundColor: item.color }]} />

      {/* DETAILS */}
      <View style={{ flex: 1 }}>
        <View style={styles.rowTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.brand}>{item.brand}</Text>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.meta}>Size: M · Color: Indigo</Text>
          </View>

          <Text style={styles.trash}>🗑️</Text>
        </View>

        {/* QTY + PRICE */}
        <View style={styles.rowBottom}>
          <View style={styles.qtyBox}>
            <Text style={styles.qtyBtn}>-</Text>
            <Text style={styles.qty}>{item.qty}</Text>
            <Text style={styles.qtyBtn}>+</Text>
          </View>

          <Text style={styles.price}>${item.price}</Text>
        </View>
      </View>
    </View>
  );
}

/* ---------------- ROW COMPONENT ---------------- */

function Row({ label, value, color, bold }: any) {
  return (
    <View style={styles.summaryRow}>
      <Text style={[styles.summaryText, bold && styles.bold]}>{label}</Text>
      <Text style={[styles.summaryText, { color: color || theme.ink }]}>
        {value}
      </Text>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bone,
    paddingHorizontal: 22,
    paddingTop: 10,
  },

  header: {
    fontSize: 18,
    fontWeight: "700",
    color: theme.ink,
    marginVertical: 10,
  },

  list: {
    marginTop: 10,
  },

  cartRow: {
    flexDirection: "row",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: theme.line,
    gap: 12,
  },

  image: {
    width: 74,
    height: 88,
    borderRadius: 6,
  },

  rowTop: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  brand: {
    fontSize: 10,
    color: theme.gray,
    textTransform: "uppercase",
    fontWeight: "600",
  },

  name: {
    fontSize: 13.5,
    fontWeight: "600",
    color: theme.ink,
    marginTop: 2,
  },

  meta: {
    fontSize: 11.5,
    color: theme.gray,
    marginTop: 3,
  },

  trash: {
    fontSize: 16,
    color: theme.gray,
  },

  rowBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    alignItems: "center",
  },

  qtyBox: {
    flexDirection: "row",
    borderWidth: 1.5,
    borderColor: theme.line,
    borderRadius: 20,
    alignItems: "center",
    paddingHorizontal: 6,
  },

  qtyBtn: {
    width: 26,
    height: 26,
    textAlign: "center",
    textAlignVertical: "center",
    fontSize: 16,
    color: theme.ink,
  },

  qty: {
    width: 20,
    textAlign: "center",
    fontWeight: "700",
  },

  price: {
    fontSize: 14.5,
    fontWeight: "600",
    color: theme.ink,
  },

  promo: {
    flexDirection: "row",
    marginTop: 16,
    gap: 8,
  },

  input: {
    flex: 1,
    backgroundColor: theme.white,
    borderWidth: 1,
    borderColor: theme.line,
    padding: 12,
    borderRadius: 4,
    color: theme.ink,
  },

  applyBtn: {
    paddingHorizontal: 18,
    justifyContent: "center",
    borderWidth: 1,
    borderColor: theme.line,
    backgroundColor: theme.white,
  },

  applyText: {
    fontWeight: "600",
    color: theme.ink,
  },

  summary: {
    marginTop: 18,
    paddingTop: 16,
    borderTopWidth: 1.5,
    borderStyle: "dashed",
    borderColor: theme.line,
  },

  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },

  summaryText: {
    fontSize: 13,
    color: theme.olive,
  },

  bold: {
    fontSize: 17,
    fontWeight: "700",
    color: theme.ink,
  },

  divider: {
    height: 1,
    backgroundColor: theme.line,
    marginVertical: 10,
  },

  checkoutBtn: {
    marginTop: 16,
    backgroundColor: theme.rust,
    padding: 14,
    alignItems: "center",
    borderRadius: 4,
    marginBottom: 20,
  },

  checkoutText: {
    color: theme.bone,
    fontWeight: "700",
  },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    marginBottom: 10,
  },

  left: {
    width: 40,
    alignItems: "flex-start",
  },

  right: {
    width: 40,
  },

  backIcon: {
    fontSize: 24,
    color: "#1C1B1A",
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1C1B1A",
  },
});
