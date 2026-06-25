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
  olive: "#5C5F4D",
  gray: "#8A8680",
  white: "#FFFFFF",
  line: "rgba(28,27,26,0.12)",
};

const payments = [
  ["#TW-48217", "Amelia Cross", "Credit Card", "286.00", "Paid", "#5C5F4D"],
  ["#TW-48216", "James Okoye", "Stripe", "142.00", "Paid", "#5C5F4D"],
  ["#TW-48215", "Priya Nair", "PayPal", "89.00", "Pending", "#A8825C"],
  ["#TW-48214", "Marco Silva", "COD", "64.00", "Unpaid", "#B5532A"],
  ["#TW-48213", "Lena Fischer", "Credit Card", "312.00", "Refunded", "#8A8680"],
];

export default function AdminPaymentsMobile() {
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
            ["Total Collected", "$74,310", "9.8%", true],
            ["Pending", "$1,260", "—", false],
            ["Refunded", "$612", "—", false],
            ["COD Outstanding", "$2,140", "—", false],
          ].map((s, i) => (
            <View key={i} style={styles.card}>
              <Text style={styles.cardLabel}>{s[0]}</Text>
              <Text style={styles.cardValue}>{s[1]}</Text>

              <Text
                style={[
                  styles.cardChange,
                  { color: s[3] ? theme.olive : theme.gray },
                ]}
              >
                {s[3] ? `▲ ${s[2]} vs last month` : s[2]}
              </Text>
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

        {/* PAYMENTS LIST */}
        <View style={styles.list}>
          {payments.map((p, i) => (
            <View key={i} style={styles.paymentCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.orderId}>{p[0]}</Text>
                <Text style={styles.name}>{p[1]}</Text>
                <Text style={styles.method}>{p[2]}</Text>
              </View>

              <View style={{ alignItems: "flex-end" }}>
                <Text style={styles.amount}>${p[3]}</Text>

                <View
                  style={[
                    styles.pill,
                    { backgroundColor: p[5] + "1a", borderColor: p[5] },
                  ]}
                >
                  <Text style={[styles.pillText, { color: p[5] }]}>{p[4]}</Text>
                </View>

                {p[4] === "Pending" && (
                  <Text style={styles.verify}>Verify Now →</Text>
                )}
              </View>
            </View>
          ))}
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

  cardChange: {
    fontSize: 11,
    fontWeight: "600",
    marginTop: 6,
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
