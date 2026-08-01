import { AdminOrder, Order } from "@/types";
import axios from "axios";
import { useEffect, useState } from "react";
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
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

const ORDERS = [
  {
    id: "#TW-48217",
    name: "Amelia Cross",
    date: "Jun 23, 2026",
    items: "3 items",
    price: "286.00",
    status: "In Transit",
    color: "#B5532A",
  },
  {
    id: "#TW-48216",
    name: "James Okoye",
    date: "Jun 23, 2026",
    items: "2 items",
    price: "142.00",
    status: "Processing",
    color: "#A8825C",
  },
  {
    id: "#TW-48215",
    name: "Priya Nair",
    date: "Jun 22, 2026",
    items: "1 item",
    price: "89.00",
    status: "Delivered",
    color: "#5C5F4D",
  },
  {
    id: "#TW-48214",
    name: "Marco Silva",
    date: "Jun 22, 2026",
    items: "1 item",
    price: "64.00",
    status: "Cancelled",
    color: "#8A8680",
  },
  {
    id: "#TW-48213",
    name: "Lena Fischer",
    date: "Jun 21, 2026",
    items: "4 items",
    price: "312.00",
    status: "Confirmed",
    color: "#3B4A63",
  },
];

const FILTERS = [
  "All",
  "Confirmed",
  "Processing",
  "In Transit",
  "Delivered",
  "Cancelled",
];

const STATUS_OPTIONS = [
  { label: "Confirmed", value: "Confirmed" },
  { label: "Processing", value: "Processing" },
  { label: "In Transit", value: "In Transit" },
  { label: "Delivered", value: "Delivered" },
  { label: "Cancelled", value: "Cancelled" },
];

export default function AdminOrdersScreen() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);

  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState("All");

  const formatStatus = (status: string): AdminOrder["status"] => {
    switch (status.toLowerCase()) {
      case "pending":
        return "Confirmed";

      case "processing":
        return "Processing";

      case "shipped":
        return "In Transit";

      case "delivered":
        return "Delivered";

      case "cancelled":
        return "Cancelled";

      default:
        return "Confirmed";
    }
  };

  const getStatusColor = (status: AdminOrder["status"]) => {
    switch (status) {
      case "Confirmed":
        return "#3B4A63";

      case "Processing":
        return "#A8825C";

      case "In Transit":
        return "#B5532A";

      case "Delivered":
        return "#5C5F4D";

      case "Cancelled":
        return "#8A8680";

      default:
        return "#8A8680";
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);

      const res = await axios.get(OrderApi.getOrders);

      if (res.data.success) {
        const data: AdminOrder[] = res.data.data.map((order: Order) => {
          const status = formatStatus(order.orderStatus);

          return {
            id: order._id,
            name: order.shippingAddress.fullName,
            date: new Date(order.createdAt).toLocaleDateString(),
            items: `${order.items.length} items`,
            price: order.totalAmount,
            status,
            color: getStatusColor(status),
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

  const filteredOrders =
    active === "All"
      ? orders
      : orders.filter((order) => order.status === active);

  const updateOrderStatus = async (
    id: string,
    status: AdminOrder["status"],
  ) => {
    try {
      const backendStatus = {
        Confirmed: "pending",
        Processing: "Processing",
        "In Transit": "shipped",
        Delivered: "delivered",
        Cancelled: "cancelled",
      }[status];

      await axios.patch(OrderApi.updateOrder(id), {
        orderStatus: backendStatus,
      });

      setOrders((prev) =>
        prev.map((order) =>
          order.id === id
            ? {
                ...order,
                status,
                color: getStatusColor(status),
              }
            : order,
        ),
      );
      Toast.show({
        type: "success",
        text1: `${status}`,
        text2: `Order status updated successfully.`,
      });
    } catch (error: any) {
      console.log(error.response?.data || error.message);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.container}>
        {/* HEADER */}
        <Text style={styles.title}>Manage Orders</Text>

        <Text style={styles.subText}>
          {orders.length} total orders ·{" "}
          {
            orders.filter(
              (order) =>
                order.status === "Confirmed" || order.status === "Processing",
            ).length
          }{" "}
          require action
        </Text>

        {/* FILTERS */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContainer}
          style={{ maxHeight: 46, marginTop: 6, marginBottom: 10 }} // <-- ye add karein
        >
          <View style={styles.filterRow}>
            {FILTERS.map((f) => (
              <TouchableOpacity
                key={f}
                onPress={() => setActive(f)}
                style={[styles.filterChip, active === f && styles.filterActive]}
              >
                <Text
                  style={[
                    styles.filterText,
                    active === f && styles.filterTextActive,
                  ]}
                >
                  {f}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {/* ORDERS */}
        <FlatList
          data={filteredOrders}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 30 }}
          renderItem={({ item }) => (
            <View style={styles.card}>
              {/* TOP */}
              <View style={styles.row}>
                <Text style={styles.orderId}>{item.id}</Text>

                <View
                  style={[styles.pill, { backgroundColor: item.color + "22" }]}
                >
                  <Text style={[styles.pillText, { color: item.color }]}>
                    {item.status}
                  </Text>
                </View>
              </View>

              {/* NAME */}
              <Text style={styles.name}>{item.name}</Text>

              {/* META */}
              <Text style={styles.meta}>
                {item.date} · {item.items}
              </Text>

              {/* DIVIDER */}
              <View style={styles.divider} />

              {/* BOTTOM */}
              <View style={styles.bottom}>
                <Text style={styles.price}>${item.price}</Text>

                <View>
                  <Dropdown
                    style={styles.dropdown}
                    data={STATUS_OPTIONS}
                    labelField="label"
                    valueField="value"
                    value={item.status}
                    placeholder="Update Status"
                    onChange={(selected) => {
                      updateOrderStatus(item.id, selected.value);
                    }}
                  />
                </View>
              </View>
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bone,
    paddingHorizontal: 5,
    paddingTop: 12,
  },

  title: {
    fontSize: 18,
    fontWeight: "700",
    color: theme.ink,
  },

  subText: {
    fontSize: 12.5,
    color: theme.gray,
    marginTop: 4,
    marginBottom: 10,
  },

  filterRow: {
    flexDirection: "row",
    gap: 8,
    paddingVertical: 0,
    alignItems: "center", // add this
  },

  filterActive: {
    backgroundColor: theme.ink,
    borderColor: theme.ink,
  },

  filterText: {
    fontSize: 12,
    lineHeight: 18,
    color: theme.ink,
    fontWeight: "500",
  },

  filterTextActive: {
    color: theme.bone,
  },

  card: {
    backgroundColor: theme.white,
    borderWidth: 1,
    borderColor: theme.line,
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  orderId: {
    fontSize: 13.5,
    fontWeight: "700",
    color: theme.ink,
  },

  pill: {
    paddingVertical: 3,
    paddingHorizontal: 10,
    borderRadius: 12,
  },

  pillText: {
    fontSize: 10.5,
    fontWeight: "700",
  },

  name: {
    fontSize: 13,
    fontWeight: "600",
    marginTop: 6,
    color: theme.ink,
  },

  meta: {
    fontSize: 11.5,
    color: theme.gray,
    marginTop: 3,
  },

  divider: {
    height: 1,
    backgroundColor: theme.line,
    marginVertical: 12,
  },

  bottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  price: {
    fontSize: 15,
    fontWeight: "700",
    color: theme.ink,
  },

  dropdown: {
    width: 160,
    height: 45,
    borderWidth: 1,
    borderColor: theme.line,
    borderRadius: 6,
    paddingHorizontal: 10,
    backgroundColor: theme.white,
  },

  dropdownText: {
    fontSize: 11.5,
    fontWeight: "600",
    color: theme.ink,
  },
  filterChip: {
    minHeight: 30,
    paddingVertical: 6,
    paddingHorizontal: 18,
    marginRight: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: theme.line,
    backgroundColor: theme.white,

    justifyContent: "center",
    alignItems: "center",
  },
  filtersContainer: {
    paddingHorizontal: 4,
    alignItems: "center",
    paddingVertical: 0,
  },
});
