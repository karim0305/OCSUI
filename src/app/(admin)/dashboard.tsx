import { useAuthStore } from "@/assets/store/authStore";
import { useNotificationStore } from "@/assets/store/notificationStore";
import { NotificationSheet } from "@/components/NotificationSheet";
import { useNotificationSheet } from "@/hooks/useNotificationSheet";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { OrderApi, ProductApi, ReviewApi } from "../../../api/apis"; // ⚠️ ReviewApi assumed — see note below
import api from "../../../api/axiosInstance"; // adjust path to your actual axios instance

const theme = {
  ink: "#1C1B1A",
  bone: "#F2EDE4",
  rust: "#B5532A",
  olive: "#5C5F4D",
  gray: "#8A8680",
  white: "#FFFFFF",
  line: "rgba(28,27,26,0.12)",
};

const CATEGORY_COLORS = [
  "#B5532A",
  "#3B4A63",
  "#7C8060",
  "#8B6F4E",
  "#5C5F4D",
  "#A8825C",
];

const ORDER_STATUS_COLOR: Record<string, string> = {
  pending: "#A8825C",
  processing: "#3B4A63",
  shipped: "#5C5F4D",
  "in transit": "#B5532A",
  delivered: theme.olive,
  cancelled: theme.rust,
};

const monthLetters = [
  "J",
  "F",
  "M",
  "A",
  "M",
  "J",
  "J",
  "A",
  "S",
  "O",
  "N",
  "D",
];

const monthKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}`;

const formatStatus = (s: string) =>
  s ? s.charAt(0).toUpperCase() + s.slice(1) : s;

export default function AdminDashboard() {
  const notif = useNotificationSheet();
  const user = useAuthStore((state) => state.user);
  const unreadCount = useNotificationStore((state) => state.unreadCount);
  const fetchUnreadCount = useNotificationStore(
    (state) => state.fetchUnreadCount,
  );

  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAll();
    fetchUnreadCount(); // 👈 dashboard load hote hi bell badge ke liye count le aao
  }, []);

  const fetchAll = async () => {
    try {
      setLoading(true);

      const [ordersRes, productsRes, reviewsRes] = await Promise.allSettled([
        api.get(OrderApi.getOrders),
        api.get(ProductApi.getProducts),
        api.get(ReviewApi.getReviews),
      ]);

      if (ordersRes.status === "fulfilled" && ordersRes.value.data.success) {
        setOrders(ordersRes.value.data.data);
      }
      if (
        productsRes.status === "fulfilled" &&
        productsRes.value.data.success
      ) {
        setProducts(productsRes.value.data.data);
      }
      if (reviewsRes.status === "fulfilled" && reviewsRes.value.data.success) {
        setReviews(reviewsRes.value.data.data);
      }
    } catch (error: any) {
      console.log(error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View
        style={[
          styles.container,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <ActivityIndicator color={theme.rust} />
      </View>
    );
  }

  const now = new Date();
  const thisMonthKey = monthKey(now);

  const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthKey = monthKey(lastMonthDate);

  const ordersThisMonth = orders.filter(
    (o) => monthKey(new Date(o.createdAt)) === thisMonthKey,
  );
  const ordersLastMonth = orders.filter(
    (o) => monthKey(new Date(o.createdAt)) === lastMonthKey,
  );

  const sumAmount = (list: any[]) =>
    list.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  const revenueThisMonth = sumAmount(ordersThisMonth);
  const revenueLastMonth = sumAmount(ordersLastMonth);

  const pctChange = (curr: number, prev: number) => {
    if (prev === 0) return curr > 0 ? 100 : 0;
    return ((curr - prev) / prev) * 100;
  };

  const revenueChange = pctChange(revenueThisMonth, revenueLastMonth);
  const ordersChange = pctChange(
    ordersThisMonth.length,
    ordersLastMonth.length,
  );

  const newCustomersThisMonth = new Set(ordersThisMonth.map((o) => o.userId))
    .size;
  const newCustomersLastMonth = new Set(ordersLastMonth.map((o) => o.userId))
    .size;
  const customersChange = pctChange(
    newCustomersThisMonth,
    newCustomersLastMonth,
  );

  const avgOrderThisMonth =
    ordersThisMonth.length > 0 ? revenueThisMonth / ordersThisMonth.length : 0;
  const avgOrderLastMonth =
    ordersLastMonth.length > 0 ? revenueLastMonth / ordersLastMonth.length : 0;
  const avgOrderChange = pctChange(avgOrderThisMonth, avgOrderLastMonth);

  const stats = [
    {
      title: "Revenue (MTD)",
      value: `$${revenueThisMonth.toFixed(2)}`,
      change: `${Math.abs(revenueChange).toFixed(1)}%`,
      up: revenueChange >= 0,
    },
    {
      title: "Orders",
      value: `${ordersThisMonth.length}`,
      change: `${Math.abs(ordersChange).toFixed(1)}%`,
      up: ordersChange >= 0,
    },
    {
      title: "New Customers",
      value: `${newCustomersThisMonth}`,
      change: `${Math.abs(customersChange).toFixed(1)}%`,
      up: customersChange >= 0,
    },
    {
      title: "Avg. Order",
      value: `$${avgOrderThisMonth.toFixed(2)}`,
      change: `${Math.abs(avgOrderChange).toFixed(1)}%`,
      up: avgOrderChange >= 0,
    },
  ];

  // ---- SALES OVERVIEW: last 7 months revenue ----
  const monthBuckets: { key: string; label: string; total: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    monthBuckets.push({
      key: monthKey(d),
      label: monthLetters[d.getMonth()],
      total: 0,
    });
  }
  orders.forEach((o) => {
    const k = monthKey(new Date(o.createdAt));
    const bucket = monthBuckets.find((b) => b.key === k);
    if (bucket) bucket.total += o.totalAmount || 0;
  });
  const maxTotal = Math.max(...monthBuckets.map((b) => b.total), 1);
  const bars = monthBuckets.map((b) => Math.round((b.total / maxTotal) * 100));
  const months = monthBuckets.map((b) => b.label);
  const currentMonthIndex = monthBuckets.length - 1;

  // ---- TOP CATEGORIES: from products ----
  const categoryCounts: Record<string, number> = {};
  products.forEach((p) => {
    const cat = p.category || "Uncategorized";
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
  });
  const totalProducts = products.length || 1;
  const categories = Object.entries(categoryCounts)
    .map(([name, count], i) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      val: Math.round((count / totalProducts) * 100),
      color: CATEGORY_COLORS[i % CATEGORY_COLORS.length],
    }))
    .sort((a, b) => b.val - a.val)
    .slice(0, 4);

  // ---- RECENT ORDERS ----
  // NOTE: is mapped object ke andar field ka naam "status" hai, "orderStatus" nahi.
  // Raw backend field "orderStatus" sirf yahan (upar) use hota hai — mapping ke
  // baad neeche JSX me hamesha "status" hi use karna hai.
  const recentOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 5)
    .map((o) => ({
      id: o.orderNumber,
      name:
        o.shippingAddress?.fullName || `User #${o.userId?.slice(-6) ?? "N/A"}`,
      status: formatStatus(o.orderStatus),
      color: ORDER_STATUS_COLOR[o.orderStatus] || theme.gray,
      amount: (o.totalAmount || 0).toFixed(2),
    }));

  // ---- RECENT REVIEWS ----
  const recentReviews = [...reviews]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 4)
    .map((r) => ({
      id: r._id,
      name:
        r.userName || r.user?.name || `User #${r.userId?.slice?.(-6) ?? "N/A"}`,
      rating: r.rating || 0,
      comment: r.comment || r.review || "",
      product: r.productName || r.product?.productName || "",
    }));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bone }}>
      <View style={styles.screen}>
        <ScrollView
          style={styles.container}
          showsVerticalScrollIndicator={false}
        >
          {/* HEADER */}
          <View style={styles.header}>
            <View>
              <Text style={styles.small}>Welcome back,</Text>
              <Text style={styles.name}>{user?.name || "Admin"} ✦</Text>
            </View>

            <View style={styles.iconRow}>
              <TouchableOpacity
                onPress={() => router.push("/")}
                style={styles.iconCircle}
              >
                <Ionicons
                  name="settings-outline"
                  size={20}
                  color={theme.bone}
                />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={notif.openSheet}
                style={styles.iconCircle}
              >
                <Ionicons
                  name="notifications-outline"
                  size={22}
                  color={theme.bone}
                />
                {unreadCount > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>

              {user?.image ? (
                <Image source={{ uri: user.image }} style={styles.avatar} />
              ) : (
                <View style={styles.iconCircle}>
                  <Ionicons name="person" size={20} color={theme.bone} />
                </View>
              )}
            </View>
          </View>

          {/* STATS */}
          <View style={styles.grid}>
            {stats.map((s, i) => (
              <View key={i} style={styles.card}>
                <Text style={styles.cardTitle}>{s.title}</Text>
                <Text style={styles.cardValue}>{s.value}</Text>
                <Text
                  style={[
                    styles.cardChange,
                    { color: s.up ? theme.olive : theme.rust },
                  ]}
                >
                  {s.up ? "▲" : "▼"} {s.change} vs last month
                </Text>
              </View>
            ))}
          </View>

          {/* SALES OVERVIEW */}
          <Text style={styles.section}>Sales Overview</Text>

          <View style={styles.chartBox}>
            <View style={styles.chart}>
              {bars.map((h, i) => (
                <View key={i} style={styles.barWrap}>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: `${Math.max(h, 4)}%`,
                        backgroundColor:
                          i === currentMonthIndex ? theme.rust : theme.bone,
                      },
                    ]}
                  />
                  <Text style={styles.month}>{months[i]}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* TOP CATEGORIES */}
          <Text style={styles.section}>Top Categories</Text>

          <View style={styles.box}>
            {categories.length === 0 ? (
              <Text style={{ color: theme.gray, fontSize: 12 }}>
                No products found.
              </Text>
            ) : (
              categories.map((c, i) => (
                <View key={i} style={{ marginBottom: 14 }}>
                  <View style={styles.row}>
                    <Text style={styles.bold}>{c.name}</Text>
                    <Text style={styles.percent}>{c.val}%</Text>
                  </View>

                  <View style={styles.track}>
                    <View
                      style={{
                        width: `${c.val * 2}%`,
                        height: 6,
                        backgroundColor: c.color,
                        borderRadius: 4,
                      }}
                    />
                  </View>
                </View>
              ))
            )}
          </View>

          {/* ORDERS */}
          <Text style={styles.section}>Recent Orders</Text>

          <View>
            {recentOrders.length === 0 ? (
              <Text style={{ color: theme.gray, fontSize: 12 }}>
                No recent orders.
              </Text>
            ) : (
              recentOrders.map((o, i) => (
                <View key={i} style={styles.orderRow}>
                  <View>
                    <Text style={styles.orderId}>{o.id}</Text>
                    <Text style={styles.orderName}>{o.name}</Text>
                  </View>

                  <Text
                    style={[
                      styles.pill,
                      { backgroundColor: o.color + "22", color: o.color },
                    ]}
                  >
                    {o.status}
                  </Text>

                  <Text style={styles.amount}>${o.amount}</Text>
                </View>
              ))
            )}
          </View>

          {/* REVIEWS */}
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.section}>Customer Reviews</Text>
            <TouchableOpacity onPress={() => router.push("/")}>
              <Text style={styles.viewAll}>View all</Text>
            </TouchableOpacity>
          </View>

          <View style={{ paddingBottom: 30 }}>
            {recentReviews.length === 0 ? (
              <Text style={{ color: theme.gray, fontSize: 12 }}>
                No reviews yet.
              </Text>
            ) : (
              recentReviews.map((r) => (
                <View key={r.id} style={styles.reviewCard}>
                  <View style={styles.reviewTopRow}>
                    <Text style={styles.reviewName}>{r.name}</Text>
                    <View style={styles.starsRow}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Ionicons
                          key={i}
                          name={i < r.rating ? "star" : "star-outline"}
                          size={12}
                          color={theme.rust}
                          style={{ marginLeft: 1 }}
                        />
                      ))}
                    </View>
                  </View>

                  {!!r.product && (
                    <Text style={styles.reviewProduct}>{r.product}</Text>
                  )}

                  {!!r.comment && (
                    <Text style={styles.reviewComment} numberOfLines={3}>
                      {r.comment}
                    </Text>
                  )}
                </View>
              ))
            )}
          </View>
        </ScrollView>

        <NotificationSheet visible={notif.visible} onClose={notif.closeSheet} />
      </View>
    </SafeAreaView>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.bone },
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 16,
  },
  small: {
    fontSize: 11,
    color: theme.gray,
  },
  name: {
    fontSize: 19,
    fontWeight: "700",
    color: theme.ink,
  },
  iconRow: {
    flexDirection: "row",
    gap: 10,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: theme.ink,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    top: -2,
    right: -2,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: theme.rust,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: theme.bone,
  },
  badgeText: {
    color: theme.white,
    fontSize: 9,
    fontWeight: "700",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 10,
  },
  card: {
    width: "48%",
    backgroundColor: theme.white,
    padding: 14,
    borderWidth: 1,
    borderColor: theme.line,
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 10,
    color: theme.gray,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  cardValue: {
    fontSize: 20,
    fontWeight: "700",
    marginTop: 8,
    color: theme.ink,
  },
  cardChange: {
    fontSize: 11,
    marginTop: 6,
    fontWeight: "600",
  },
  section: {
    fontSize: 16,
    fontWeight: "700",
    marginTop: 20,
    marginBottom: 10,
    color: theme.ink,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginTop: 20,
  },
  viewAll: {
    fontSize: 11,
    color: theme.rust,
    fontWeight: "600",
  },
  chartBox: {
    backgroundColor: theme.white,
    borderWidth: 1,
    borderColor: theme.line,
    padding: 14,
  },
  chart: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: 120,
    gap: 10,
  },
  barWrap: {
    flex: 1,
    alignItems: "center",
  },
  bar: {
    width: "100%",
    borderRadius: 4,
  },
  month: {
    fontSize: 10,
    color: theme.gray,
    marginTop: 6,
  },
  box: {
    backgroundColor: theme.white,
    borderWidth: 1,
    borderColor: theme.line,
    padding: 14,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  bold: {
    fontWeight: "600",
  },
  percent: {
    fontWeight: "700",
    color: theme.ink,
  },
  track: {
    height: 6,
    backgroundColor: theme.bone,
    borderRadius: 4,
    marginTop: 5,
  },
  orderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: theme.white,
    borderWidth: 1,
    borderColor: theme.line,
    padding: 12,
    marginBottom: 10,
  },
  orderId: {
    fontSize: 13,
    fontWeight: "700",
  },
  orderName: {
    fontSize: 11,
    color: theme.gray,
    marginTop: 2,
  },
  pill: {
    fontSize: 11,
    fontWeight: "600",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  amount: {
    fontWeight: "700",
    fontSize: 13,
  },
  reviewCard: {
    backgroundColor: theme.white,
    borderWidth: 1,
    borderColor: theme.line,
    padding: 12,
    marginBottom: 10,
  },
  reviewTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  reviewName: {
    fontSize: 12.5,
    fontWeight: "700",
    color: theme.ink,
  },
  starsRow: {
    flexDirection: "row",
  },
  reviewProduct: {
    fontSize: 11,
    color: theme.rust,
    fontWeight: "600",
    marginTop: 4,
  },
  reviewComment: {
    fontSize: 11.5,
    color: theme.gray,
    marginTop: 6,
    lineHeight: 16,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
  },
});
