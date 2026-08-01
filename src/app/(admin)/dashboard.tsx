import axios from "axios";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { OrderApi, ProductApi } from "../../../api/apis";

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
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      setLoading(true);

      const [ordersRes, productsRes] = await Promise.all([
        axios.get(OrderApi.getOrders),
        axios.get(ProductApi.getProducts),
      ]);

      if (ordersRes.data.success) setOrders(ordersRes.data.data);
      if (productsRes.data.success) setProducts(productsRes.data.data);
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

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* HEADER */}
      <View style={styles.header}>
        <View>
          <Text style={styles.small}>Welcome back,</Text>
          <Text style={styles.name}>Daniel ✦</Text>
        </View>
        <View style={styles.circle} />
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

      <View style={{ paddingBottom: 30 }}>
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
    </ScrollView>
  );
}

/* ---------------- STYLES (unchanged) ---------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bone,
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
  circle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: theme.ink,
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
});
