import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";

import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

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
  orderStatus: string;
  totalAmount: number;
  createdAt: string;
  shippingAddress: ShippingAddress;
  items: OrderItem[];
};

const orders: OrderData[] = [
  {
    _id: "ORD123456",
    orderStatus: "Processing",
    totalAmount: 4200,
    createdAt: "Jul 28, 2026",
    shippingAddress: {
      fullName: "Muhammad Ali",
      city: "Lahore",
    },
    items: [
      {
        productName: "Leather Jacket",
        quantity: 1,
        price: 2500,
      },
      {
        productName: "Sneakers",
        quantity: 1,
        price: 1700,
      },
    ],
  },
  {
    _id: "ORD123457",
    orderStatus: "Delivered",
    totalAmount: 5800,
    createdAt: "Jul 20, 2026",
    shippingAddress: {
      fullName: "Muhammad Ali",
      city: "Karachi",
    },
    items: [
      {
        productName: "Hoodie",
        quantity: 2,
        price: 2900,
      },
    ],
  },
  {
    _id: "ORD123458",
    orderStatus: "Confirmed",
    totalAmount: 2100,
    createdAt: "Jul 30, 2026",
    shippingAddress: {
      fullName: "Muhammad Ali",
      city: "Islamabad",
    },
    items: [
      {
        productName: "T-Shirt",
        quantity: 3,
        price: 700,
      },
    ],
  },
];

const STATUS_FLOW = ["Confirmed", "Processing", "In Transit", "Delivered"];

export default function OrdersScreen() {
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  const toggleOrder = (id: string) => {
    setExpandedOrder(expandedOrder === id ? null : id);
  };

  return (
    <View style={styles.container}>
      {/* Header */}

      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Orders</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
      >
        {orders.map((order) => {
          const isExpanded = expandedOrder === order._id;

          return (
            <View key={order._id}>
              {/* Summary Card */}

              <TouchableOpacity
                activeOpacity={0.9}
                style={styles.orderCard}
                onPress={() => toggleOrder(order._id)}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.orderLabel}>
                    Order #{order._id.slice(-6)}
                  </Text>

                  <Text style={styles.orderStatus}>{order.orderStatus}</Text>

                  <Text style={styles.orderDate}>{order.createdAt}</Text>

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

              {/* Expanded Content */}

              {isExpanded && (
                <>
                  {/* Timeline */}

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
                                style={[styles.line, done && styles.activeLine]}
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
                              {status}
                            </Text>

                            <Text style={styles.stepDate}>
                              {done ? order.createdAt : "Pending"}
                            </Text>
                          </View>
                        </View>
                      );
                    })}
                  </View>

                  {/* Shipment + Items */}

                  <View style={styles.detailsCard}>
                    <Text style={styles.detailsTitle}>Shipment Details</Text>

                    <View style={styles.detailsRow}>
                      <Text style={styles.detailsLabel}>Deliver To</Text>
                      <Text style={styles.detailsValue}>
                        {order.shippingAddress.fullName}
                      </Text>
                    </View>

                    <View style={styles.detailsRow}>
                      <Text style={styles.detailsLabel}>City</Text>
                      <Text style={styles.detailsValue}>
                        {order.shippingAddress.city}
                      </Text>
                    </View>

                    <View style={styles.detailsRow}>
                      <Text style={styles.detailsLabel}>Tracking ID</Text>

                      <View style={styles.priceTag}>
                        <Text style={styles.priceTagText}>
                          {order._id.slice(-6)}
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
                          {
                            fontWeight: "700",
                            color: theme.ink,
                          },
                        ]}
                      >
                        Total
                      </Text>

                      <Text
                        style={[
                          styles.detailsValue,
                          {
                            color: theme.rust,
                            fontWeight: "700",
                          },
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
        })}
      </ScrollView>
    </View>
  );
}
{
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bone,
    paddingHorizontal: 20,
    paddingTop: 10,
  },

  header: {
    paddingVertical: 15,
    alignItems: "center",
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: theme.ink,
  },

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

  orderDate: {
    color: "#D2CEC7",
    fontSize: 12,
    marginTop: 4,
  },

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

  stepRow: {
    flexDirection: "row",
  },

  stepLeft: {
    alignItems: "center",
    marginRight: 14,
  },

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

  activeDot: {
    backgroundColor: theme.rust,
    borderColor: theme.rust,
  },

  line: {
    width: 2,
    flex: 1,
    minHeight: 40,
    backgroundColor: theme.line,
  },

  activeLine: {
    backgroundColor: theme.rust,
  },

  stepText: {
    paddingBottom: 24,
  },

  stepTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: theme.gray,
  },

  stepDate: {
    marginTop: 3,
    color: theme.gray,
    fontSize: 11,
  },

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

  detailsLabel: {
    color: theme.gray,
    fontSize: 13,
  },

  detailsValue: {
    color: theme.ink,
    fontWeight: "600",
    fontSize: 13,
  },

  priceTag: {
    backgroundColor: theme.bone,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },

  priceTagText: {
    color: theme.ink,
    fontWeight: "700",
    fontSize: 12,
  },
});
