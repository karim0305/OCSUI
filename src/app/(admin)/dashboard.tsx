import { ScrollView, StyleSheet, Text, View } from "react-native";

const theme = {
  ink: "#1C1B1A",
  bone: "#F2EDE4",
  rust: "#B5532A",
  olive: "#5C5F4D",
  gray: "#8A8680",
  white: "#FFFFFF",
  line: "rgba(28,27,26,0.12)",
};

const stats = [
  { title: "Revenue (MTD)", value: "$84,210", change: "12.4%", up: true },
  { title: "Orders", value: "1,248", change: "8.1%", up: true },
  { title: "New Customers", value: "326", change: "4.6%", up: true },
  { title: "Avg. Order", value: "$67.50", change: "2.1%", up: false },
];

const bars = [40, 65, 50, 80, 60, 95, 72];
const months = ["J", "F", "M", "A", "M", "J", "J"];

const categories = [
  { name: "Outerwear", val: 38, color: "#B5532A" },
  { name: "Denim", val: 27, color: "#3B4A63" },
  { name: "Knitwear", val: 19, color: "#7C8060" },
  { name: "Footwear", val: 16, color: "#8B6F4E" },
];

const orders = [
  {
    id: "#TW-48217",
    name: "Amelia Cross",
    status: "In Transit",
    color: "#B5532A",
    amount: "286.00",
  },
  {
    id: "#TW-48216",
    name: "James Okoye",
    status: "Processing",
    color: "#A8825C",
    amount: "142.00",
  },
  {
    id: "#TW-48215",
    name: "Priya Nair",
    status: "Delivered",
    color: "#5C5F4D",
    amount: "89.00",
  },
];

export default function AdminDashboard() {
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
                    height: `${h}%`,
                    backgroundColor: i === 5 ? theme.rust : theme.bone,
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
        {categories.map((c, i) => (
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
        ))}
      </View>

      {/* ORDERS */}
      <Text style={styles.section}>Recent Orders</Text>

      <View style={{ paddingBottom: 30 }}>
        {orders.map((o, i) => (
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
        ))}
      </View>
    </ScrollView>
  );
}

/* ---------------- STYLES ---------------- */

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
