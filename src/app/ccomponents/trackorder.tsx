// app/ccomponents/trackorder.tsx (ya jo bhi actual path hai)
import { useAuthStore } from "@/assets/store/authStore";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { useCallback, useEffect, useState } from "react";

import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { OrderApi } from "../../../api/apis"; // adjust path

const theme = {
  ink: "#1C1B1A",
  bone: "#F2EDE4",
  rust: "#B5532A",
  gray: "#8A8680",
  white: "#FFFFFF",
  line: "rgba(28,27,26,0.12)",
  olive: "#5C5F4D",
};

type OrderItem = {
  productName: string;
  quantity: number;
  price: number;
};

type ShippingAddress = {
  fullName: string;
  city: string;
};

type OrderData = {
  _id: string;
  orderNumber: string;
  orderStatus: string;
  totalAmount: number;
  createdAt: string;
  shippingAddress: ShippingAddress;
  items: OrderItem[];
  userId: string | { _id: string };
};

// 👇 backend status values ("pending","confirmed","processing","shipped","delivered")
// display ke liye title case mein map kar rahe hain
const STATUS_FLOW = ["confirmed", "processing", "shipped", "delivered"];

const formatStatusLabel = (s: string) => {
  const map: Record<string, string> = {
    confirmed: "Confirmed",
    processing: "Processing",
    shipped: "In Transit",
    delivered: "Delivered",
  };
  return map[s] || s;
};

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export default function OrdersScreen() {
  const user = useAuthStore((state) => state.user);

  const [orders, setOrders] = useState<OrderData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    if (!user?._id) {
      setOrders([]);
      return;
    }
    try {
      const res = await axios.get(OrderApi.getOrders);
      if (res.data.success) {
        // 👇 sirf logged-in user ke orders
        const userOrders = res.data.data.filter((o: any) => {
          const orderUserId =
            typeof o.userId === "object" ? o.userId?._id : o.userId;
          return orderUserId === user._id;
        });

        // latest order pehle
        userOrders.sort(
          (a: any, b: any) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );

        setOrders(userOrders);
      }
    } catch (err: any) {
      console.error("❌ Error fetching orders:", err.message);
    }
  }, [user?._id]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await loadOrders();
      setLoading(false);
    })();
  }, [loadOrders]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadOrders();
    setRefreshing(false);
  };

  // 👇 sirf single order expand ho — dobara click se close, doosre pe click se pehla band + naya khule
  const toggleOrder = (id: string) => {
    setExpandedOrder((prev) => (prev === id ? null : id));
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={theme.rust} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Orders</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {orders.length === 0 ? (
          <View style={{ alignItems: "center", paddingTop: 80 }}>
            <Ionicons name="receipt-outline" size={36} color={theme.gray} />
            <Text style={{ color: theme.gray, marginTop: 10, fontSize: 13 }}>
              No orders yet
            </Text>
          </View>
        ) : (
          orders.map((order) => {
            const isExpanded = expandedOrder === order._id;
            const isCancelled = order.orderStatus === "cancelled";

            return (
              <View key={order._id}>
                {/* Summary Card — click karne se yehi order expand hota hai */}
                <TouchableOpacity
                  activeOpacity={0.9}
                  style={styles.orderCard}
                  onPress={() => toggleOrder(order._id)}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.orderLabel}>
                      Order #
                      {order.orderNumber?.slice(-6) || order._id.slice(-6)}
                    </Text>

                    <Text style={styles.orderStatus}>
                      {formatStatusLabel(order.orderStatus)}
                    </Text>

                    <Text style={styles.orderDate}>
                      {formatDate(order.createdAt)}
                    </Text>

                    <Text style={styles.totalText}>
                      Total : Rs {order.totalAmount}
                    </Text>
                  </View>

                  <Ionicons
                    name={isExpanded ? "chevron-up" : "chevron-down"}
                    size={22}
                    color={theme.white}
                  />
                </TouchableOpacity>

                {/* Expanded Content — sirf isi order ki tracking neeche dikhti hai */}
                {isExpanded && (
                  <>
                    {!isCancelled ? (
                      <View style={styles.timelineCard}>
                        {STATUS_FLOW.map((status, index) => {
                          const currentIndex = STATUS_FLOW.indexOf(
                            order.orderStatus,
                          );
                          const done = index <= currentIndex;
                          const last = index === STATUS_FLOW.length - 1;

                          return (
                            <View key={status} style={styles.stepRow}>
                              <View style={styles.stepLeft}>
                                <View
                                  style={[styles.dot, done && styles.activeDot]}
                                >
                                  {done && (
                                    <Ionicons
                                      name="checkmark"
                                      color="white"
                                      size={12}
                                    />
                                  )}
                                </View>

                                {!last && (
                                  <View
                                    style={[
                                      styles.line,
                                      done && styles.activeLine,
                                    ]}
                                  />
                                )}
                              </View>

                              <View style={styles.stepText}>
                                <Text
                                  style={[
                                    styles.stepTitle,
                                    done && { color: theme.ink },
                                  ]}
                                >
                                  {formatStatusLabel(status)}
                                </Text>

                                <Text style={styles.stepDate}>
                                  {done
                                    ? formatDate(order.createdAt)
                                    : "Pending"}
                                </Text>
                              </View>
                            </View>
                          );
                        })}
                      </View>
                    ) : (
                      <View style={styles.timelineCard}>
                        <Text
                          style={{
                            color: theme.rust,
                            fontWeight: "700",
                            fontSize: 13,
                          }}
                        >
                          This order was cancelled.
                        </Text>
                      </View>
                    )}

                    {/* Shipment Details */}
                    <View style={styles.detailsCard}>
                      <Text style={styles.detailsTitle}>Shipment Details</Text>

                      <View style={styles.detailsRow}>
                        <Text style={styles.detailsLabel}>Deliver To</Text>
                        <Text style={styles.detailsValue}>
                          {order.shippingAddress?.fullName}
                        </Text>
                      </View>

                      <View style={styles.detailsRow}>
                        <Text style={styles.detailsLabel}>City</Text>
                        <Text style={styles.detailsValue}>
                          {order.shippingAddress?.city}
                        </Text>
                      </View>

                      <View style={styles.detailsRow}>
                        <Text style={styles.detailsLabel}>Tracking ID</Text>
                        <View style={styles.priceTag}>
                          <Text style={styles.priceTagText}>
                            {order.orderNumber?.slice(-6) ||
                              order._id.slice(-6)}
                          </Text>
                        </View>
                      </View>
                    </View>

                    {/* Items */}
                    <View style={styles.detailsCard}>
                      <Text style={styles.detailsTitle}>Items</Text>

                      {order.items.map((item, index) => (
                        <View key={index} style={styles.detailsRow}>
                          <Text style={styles.detailsLabel}>
                            {item.productName} × {item.quantity}
                          </Text>
                          <Text style={styles.detailsValue}>
                            Rs {item.price * item.quantity}
                          </Text>
                        </View>
                      ))}

                      <View
                        style={[
                          styles.detailsRow,
                          {
                            marginTop: 10,
                            borderTopWidth: 1,
                            borderTopColor: theme.line,
                            paddingTop: 10,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.detailsLabel,
                            { fontWeight: "700", color: theme.ink },
                          ]}
                        >
                          Total
                        </Text>
                        <Text
                          style={[
                            styles.detailsValue,
                            { color: theme.rust, fontWeight: "700" },
                          ]}
                        >
                          Rs {order.totalAmount}
                        </Text>
                      </View>
                    </View>
                  </>
                )}
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bone,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  centered: { alignItems: "center", justifyContent: "center" },
  header: { paddingVertical: 15, alignItems: "center" },
  headerTitle: { fontSize: 20, fontWeight: "700", color: theme.ink },
  orderCard: {
    backgroundColor: theme.ink,
    borderRadius: 10,
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  orderLabel: {
    color: "#9C988E",
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  orderStatus: {
    color: theme.white,
    fontSize: 17,
    fontWeight: "700",
    marginTop: 4,
  },
  orderDate: { color: "#D2CEC7", fontSize: 12, marginTop: 4 },
  totalText: {
    color: "#F2EDE4",
    marginTop: 6,
    fontWeight: "600",
    fontSize: 13,
  },
  timelineCard: {
    backgroundColor: theme.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.line,
    padding: 15,
    marginBottom: 14,
  },
  stepRow: { flexDirection: "row" },
  stepLeft: { alignItems: "center", marginRight: 14 },
  dot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: theme.line,
    backgroundColor: theme.white,
    alignItems: "center",
    justifyContent: "center",
  },
  activeDot: { backgroundColor: theme.rust, borderColor: theme.rust },
  line: { width: 2, flex: 1, minHeight: 40, backgroundColor: theme.line },
  activeLine: { backgroundColor: theme.rust },
  stepText: { paddingBottom: 24 },
  stepTitle: { fontSize: 14, fontWeight: "700", color: theme.gray },
  stepDate: { marginTop: 3, color: theme.gray, fontSize: 11 },
  detailsCard: {
    backgroundColor: theme.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.line,
    padding: 15,
    marginBottom: 14,
  },
  detailsTitle: {
    fontSize: 11,
    fontWeight: "700",
    color: theme.olive,
    textTransform: "uppercase",
    marginBottom: 10,
  },
  detailsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  detailsLabel: { color: theme.gray, fontSize: 13 },
  detailsValue: { color: theme.ink, fontWeight: "600", fontSize: 13 },
  priceTag: {
    backgroundColor: theme.bone,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  priceTagText: { color: theme.ink, fontWeight: "700", fontSize: 12 },
});
