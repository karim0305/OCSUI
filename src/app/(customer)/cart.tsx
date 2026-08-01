import { Feather, Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";

import {
  ActivityIndicator,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { CartApi } from "../../../api/apis"; // adjust path to your actual constants file

const theme = {
  ink: "#1C1B1A",
  bone: "#F2EDE4",
  rust: "#B5532A",
  olive: "#5C5F4D",
  gray: "#8A8680",
  white: "#FFFFFF",
  line: "rgba(28,27,26,0.12)",
};

const USER_ID = "65f123456789abcd12345671"; // TODO: real logged-in user id se replace karein

/* ---------------- TYPES ---------------- */

type CartItem = {
  _id: string;
  productId:
    | {
        _id: string;
        productName: string;
        images?: string[];
        price?: number;
      }
    | string;
  productName: string;
  price: number;
  quantity: number;
  size?: string;
  color?: string;
};

type CartData = {
  _id: string;
  userId: string;
  items: CartItem[];
  totalAmount: number;
};

/* ---------------- API CALLS ---------------- */

const GetCartByUser = async (userId: string): Promise<CartData | null> => {
  try {
    const res = await axios.get(CartApi.getCartByUser(userId));
    if (res.data.success) {
      return res.data.data;
    }
    return null;
  } catch (err: any) {
    console.error("❌ Error fetching cart:", err.message);
    return null;
  }
};

const UpdateCartItems = async (cartId: string, items: CartItem[]) => {
  try {
    const res = await axios.patch(CartApi.updateCart(cartId), { items });
    return res.data.success ? res.data.data : null;
  } catch (err: any) {
    console.error("❌ Error updating cart:", err.message);
    return null;
  }
};

/* ---------------- COMPONENT ---------------- */

export default function CartScreen() {
  const [cart, setCart] = useState<CartData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingItemId, setUpdatingItemId] = useState<string | null>(null);

  const loadCart = useCallback(async () => {
    const data = await GetCartByUser(USER_ID);
    setCart(data);
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await loadCart();
      setLoading(false);
    })();
  }, [loadCart]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadCart();
    setRefreshing(false);
  };

  const changeQuantity = async (itemId: string, delta: number) => {
    if (!cart) return;

    const updatedItems = cart.items
      .map((item) =>
        item._id === itemId
          ? { ...item, quantity: item.quantity + delta }
          : item,
      )
      .filter((item) => item.quantity > 0); // 0 ho jaye to remove ho jaye

    setUpdatingItemId(itemId);

    // Optimistic update: turant UI update karo, phir backend confirm karega
    const newTotal = updatedItems.reduce(
      (sum, i) => sum + i.price * i.quantity,
      0,
    );
    setCart({ ...cart, items: updatedItems, totalAmount: newTotal });

    const result = await UpdateCartItems(cart._id, updatedItems);
    if (result) {
      setCart(result);
    } else {
      // Fail ho to purana state wapas laao
      await loadCart();
    }

    setUpdatingItemId(null);
  };

  const removeItem = async (itemId: string) => {
    if (!cart) return;

    setUpdatingItemId(itemId);

    const updatedItems = cart.items.filter((item) => item._id !== itemId);
    const newTotal = updatedItems.reduce(
      (sum, i) => sum + i.price * i.quantity,
      0,
    );
    setCart({ ...cart, items: updatedItems, totalAmount: newTotal });

    const result = await UpdateCartItems(cart._id, updatedItems);
    if (result) {
      setCart(result);
    } else {
      await loadCart();
    }

    setUpdatingItemId(null);
  };

  const subtotal =
    cart?.items.reduce((s, i) => s + i.price * i.quantity, 0) || 0;
  const shipping = subtotal > 0 ? 6 : 0;
  const discount = 0; // promo code logic baad me
  const total = subtotal - discount + shipping;

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={theme.rust} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => router.back()} style={styles.left}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Shopping Cart</Text>

        <View style={styles.right} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* CART ITEMS */}
        {!cart || cart.items.length === 0 ? (
          <EmptyState
            icon="shopping-bag"
            title="Your cart is empty"
            body="Looks like you haven't added anything yet. Browse the new collection and find something you'll love."
            buttonText="START SHOPPING"
            onPress={() => router.push("/")}
          />
        ) : (
          <>
            <View style={styles.list}>
              {cart.items.map((item) => (
                <CartRow
                  key={item._id}
                  item={item}
                  updating={updatingItemId === item._id}
                  onIncrease={() => changeQuantity(item._id, 1)}
                  onDecrease={() => changeQuantity(item._id, -1)}
                  onRemove={() => removeItem(item._id)}
                />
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
              <Row label="Subtotal" value={`Rs ${subtotal}`} />
              {discount > 0 && (
                <Row
                  label="Discount"
                  value={`-Rs ${discount}`}
                  color={theme.rust}
                />
              )}
              <Row label="Shipping" value={`Rs ${shipping}`} />
              <View style={styles.divider} />
              <Row label="Total" value={`Rs ${total}`} bold />
            </View>
            {/* CHECKOUT    // In CartScreen, update the checkout button: */}

            <TouchableOpacity
              style={styles.checkoutBtn}
              onPress={() =>
                router.push({
                  pathname: "/ccomponents/checkout",
                  params: {
                    cartId: cart?._id,
                    items: JSON.stringify(cart?.items),
                    totalAmount: String(total),
                  },
                })
              }
            >
              <Text style={styles.checkoutText}>PROCEED TO CHECKOUT</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </View>
  );
}

/* ---------------- CART ROW ---------------- */

function CartRow({ item, updating, onIncrease, onDecrease, onRemove }: any) {
  const product = typeof item.productId === "object" ? item.productId : null;
  const image = product?.images?.[0];

  return (
    <View style={[styles.cartRow, updating && { opacity: 0.5 }]}>
      {/* IMAGE */}
      {image ? (
        <Image
          source={{ uri: image }}
          style={styles.image}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.image, { backgroundColor: theme.line }]} />
      )}

      {/* DETAILS */}
      <View style={{ flex: 1 }}>
        <View style={styles.rowTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{item.productName}</Text>
            <Text style={styles.meta}>
              {item.size ? `Size: ${item.size}` : ""}
              {item.size && item.color ? " · " : ""}
              {item.color ? `Color: ${item.color}` : ""}
            </Text>
          </View>

          <TouchableOpacity onPress={onRemove} disabled={updating}>
            <Ionicons name="trash-outline" size={18} color={theme.gray} />
          </TouchableOpacity>
        </View>

        {/* QTY + PRICE */}
        <View style={styles.rowBottom}>
          <View style={styles.qtyBox}>
            <TouchableOpacity onPress={onDecrease} disabled={updating}>
              <Text style={styles.qtyBtn}>-</Text>
            </TouchableOpacity>
            <Text style={styles.qty}>{item.quantity}</Text>
            <TouchableOpacity onPress={onIncrease} disabled={updating}>
              <Text style={styles.qtyBtn}>+</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.price}>Rs {item.price * item.quantity}</Text>
        </View>
      </View>
    </View>
  );
}
/* ---------------- EMPTY STATE ---------------- */

type EmptyStateProps = {
  icon: keyof typeof Feather.glyphMap;
  title: string;
  body: string;
  buttonText: string;
  onPress: () => void;
};

function EmptyState({
  icon,
  title,
  body,
  buttonText,
  onPress,
}: EmptyStateProps) {
  return (
    <View style={styles.emptyContent}>
      <View style={styles.iconCircle}>
        <Feather name={icon} size={36} color={theme.gray} />
      </View>

      <Text style={styles.emptyTitle}>{title}</Text>

      <Text style={styles.emptyBody}>{body}</Text>

      <TouchableOpacity style={styles.emptyButton} onPress={onPress}>
        <Text style={styles.emptyButtonText}>{buttonText}</Text>
      </TouchableOpacity>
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

  centered: { alignItems: "center", justifyContent: "center" },

  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 80,
  },

  emptyText: {
    fontSize: 14,
    color: theme.gray,
    marginBottom: 10,
  },

  emptyLink: {
    fontSize: 13,
    color: theme.rust,
    fontWeight: "700",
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
  emptyContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 60,
  },

  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: theme.line,
    backgroundColor: theme.bone,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },

  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: theme.ink,
    textAlign: "center",
  },

  emptyBody: {
    marginTop: 10,
    fontSize: 13,
    color: theme.olive,
    textAlign: "center",
    lineHeight: 22,
    paddingHorizontal: 12,
  },

  emptyButton: {
    marginTop: 28,
    width: "100%",
    backgroundColor: theme.rust,
    paddingVertical: 15,
    borderRadius: 4,
    alignItems: "center",
  },

  emptyButtonText: {
    color: theme.bone,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
});
