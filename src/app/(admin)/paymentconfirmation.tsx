import { AdminOrder, Order } from "@/types";
import axios from "axios";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Toast from "react-native-toast-message"; // swap if you use a different toast lib
import { OrderApi } from "../../../api/apis";

const theme = {
  ink: "#1C1B1A",
  bone: "#F2EDE4",
  rust: "#B5532A",
  olive: "#5C5F4D",
  gray: "#8A8680",
  white: "#FFFFFF",
  line: "rgba(28,27,26,0.12)",
};

// backend enum: ['pending', 'paid', 'failed']
const statusColor: Record<string, string> = {
  paid: theme.olive,
  pending: theme.rust, // shown as "Unpaid"
  failed: theme.rust,
};

const statusLabel: Record<string, string> = {
  paid: "Paid",
  pending: "Unpaid",
  failed: "Failed",
};

const methodLabel: Record<string, string> = {
  cod: "COD",
  card: "Credit Card",
  stripe: "Stripe",
  paypal: "PayPal",
};

const capitalize = (s: string) =>
  s ? s.charAt(0).toUpperCase() + s.slice(1) : s;

export default function AdminPaymentsMobile() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);

      const res = await axios.get(OrderApi.getOrders);

      if (res.data.success) {
        const data: AdminOrder[] = res.data.data.map((order: Order) => {
          const displayName =
            order.shippingAddress?.fullName ||
            `User #${order.userId?.slice(-6) ?? "N/A"}`;

          return {
            id: order._id,
            orderNumber: order.orderNumber,
            name: displayName,
            date: new Date(order.createdAt).toLocaleDateString(),
            items: `${order.items?.length ?? 0} items`,
            price: order.totalAmount,
            method:
              methodLabel[order.amountType] || capitalize(order.amountType),
            statusRaw: order.paymentStatus, // 'pending' | 'paid' | 'failed'
          };
        });

        setOrders(data);
      }
    } catch (error: any) {
      console.log(error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  const markAsPaid = async (orderId: string) => {
    try {
      setUpdatingId(orderId);

      const res = await axios.patch(OrderApi.getOrderById(orderId), {
        paymentStatus: "paid",
      });

      if (res.data.success) {
        // update locally without refetching everything
        setOrders((prev) =>
          prev.map((o: any) =>
            o.id === orderId ? { ...o, statusRaw: "paid" } : o,
          ),
        );

        Toast.show({
          type: "success",
          text1: "Payment updated",
        });
      } else {
        Toast.show({
          type: "error",
          text1: "Failed to update payment",
        });
      }
    } catch (error: any) {
      console.log(error.response?.data || error.message);
      Toast.show({
        type: "error",
        text1: "Failed to update payment",
      });
    } finally {
      setUpdatingId(null);
    }
  };

  // derived stats from real data
  const totalCollected = orders
    .filter((o: any) => o.statusRaw === "paid")
    .reduce((sum: number, o: any) => sum + (o.price || 0), 0);

  const pendingAmount = orders
    .filter((o: any) => o.statusRaw === "pending")
    .reduce((sum: number, o: any) => sum + (o.price || 0), 0);

  const failedAmount = orders
    .filter((o: any) => o.statusRaw === "failed")
    .reduce((sum: number, o: any) => sum + (o.price || 0), 0);

  const codOutstanding = orders
    .filter((o: any) => o.method === "COD" && o.statusRaw !== "paid")
    .reduce((sum: number, o: any) => sum + (o.price || 0), 0);

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.title}>Payment Confirmation</Text>
        <Text style={styles.subTitle}>Verify and manage incoming payments</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* STATS */}
        <View style={styles.grid}>
          {[
            ["Total Collected", `$${totalCollected.toFixed(2)}`],
            ["Pending", `$${pendingAmount.toFixed(2)}`],
            ["Failed", `$${failedAmount.toFixed(2)}`],
            ["COD Outstanding", `$${codOutstanding.toFixed(2)}`],
          ].map((s, i) => (
            <View key={i} style={styles.card}>
              <Text style={styles.cardLabel}>{s[0]}</Text>
              <Text style={styles.cardValue}>{s[1]}</Text>
            </View>
          ))}
        </View>

        {/* SECTION TITLE */}
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Payment Records</Text>
          <TouchableOpacity>
            <Text style={styles.export}>Export</Text>
          </TouchableOpacity>
        </View>

        {/* LOADING */}
        {loading && (
          <View style={{ paddingVertical: 40 }}>
            <ActivityIndicator color={theme.rust} />
          </View>
        )}

        {/* EMPTY STATE */}
        {!loading && orders.length === 0 && (
          <Text
            style={{ color: theme.gray, textAlign: "center", marginTop: 30 }}
          >
            No payment records found.
          </Text>
        )}

        {/* PAYMENTS LIST */}
        <View style={styles.list}>
          {orders.map((o: any) => {
            const color = statusColor[o.statusRaw] || theme.gray;
            const label = statusLabel[o.statusRaw] || capitalize(o.statusRaw);
            const isUpdating = updatingId === o.id;

            return (
              <View key={o.id} style={styles.paymentCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.orderId}>{o.orderNumber}</Text>
                  <Text style={styles.name}>{o.name}</Text>
                  <Text style={styles.method}>{o.method}</Text>
                </View>

                <View style={{ alignItems: "flex-end" }}>
                  <Text style={styles.amount}>${o.price?.toFixed(2)}</Text>

                  <TouchableOpacity
                    disabled={o.statusRaw === "paid" || isUpdating}
                    onPress={() => markAsPaid(o.id)}
                    style={[
                      styles.pill,
                      { backgroundColor: color + "1a", borderColor: color },
                    ]}
                  >
                    {isUpdating ? (
                      <ActivityIndicator size="small" color={color} />
                    ) : (
                      <Text style={[styles.pillText, { color }]}>{label}</Text>
                    )}
                  </TouchableOpacity>

                  {o.statusRaw === "pending" && !isUpdating && (
                    <TouchableOpacity onPress={() => markAsPaid(o.id)}>
                      <Text style={styles.verify}>Verify Now →</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          })}
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bone,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  header: {
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: theme.ink,
  },
  subTitle: {
    fontSize: 12.5,
    color: theme.gray,
    marginTop: 4,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 10,
  },
  card: {
    width: "48%",
    backgroundColor: theme.white,
    borderWidth: 1,
    borderColor: theme.line,
    padding: 14,
  },
  cardLabel: {
    fontSize: 10.5,
    color: theme.gray,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  cardValue: {
    fontSize: 19,
    fontWeight: "700",
    color: theme.ink,
    marginTop: 8,
  },
  sectionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginTop: 22,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.ink,
  },
  export: {
    fontSize: 11.5,
    fontWeight: "700",
    color: theme.rust,
  },
  list: {
    marginTop: 4,
  },
  paymentCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: theme.white,
    borderWidth: 1,
    borderColor: theme.line,
    padding: 14,
    marginBottom: 10,
  },
  orderId: {
    fontFamily: "monospace",
    fontSize: 13,
    fontWeight: "700",
    color: theme.ink,
  },
  name: {
    fontSize: 12.5,
    fontWeight: "600",
    marginTop: 4,
  },
  method: {
    fontSize: 11,
    color: theme.gray,
    marginTop: 2,
  },
  amount: {
    fontSize: 14,
    fontWeight: "700",
    color: theme.ink,
  },
  pill: {
    marginTop: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    minWidth: 60,
    alignItems: "center",
    justifyContent: "center",
  },
  pillText: {
    fontSize: 10,
    fontWeight: "700",
  },
  verify: {
    fontSize: 11,
    color: theme.rust,
    fontWeight: "700",
    marginTop: 6,
  },
});
