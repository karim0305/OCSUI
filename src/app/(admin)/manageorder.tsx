import { useState } from "react";
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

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

export default function AdminOrdersScreen() {
  const [active, setActive] = useState("All");

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.container}>
        {/* HEADER */}
        <Text style={styles.title}>Manage Orders</Text>

        <Text style={styles.subText}>
          1,248 total orders · 42 require action
        </Text>

        {/* FILTERS */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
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
          data={ORDERS}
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

                <TouchableOpacity style={styles.dropdown}>
                  <Text style={styles.dropdownText}>Update Status ▾</Text>
                </TouchableOpacity>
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
    paddingHorizontal: 10,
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
    paddingVertical: 10,
  },

  filterChip: {
    minHeight: 36,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: theme.line,
    backgroundColor: theme.white,
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 4,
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
    borderWidth: 1.5,
    borderColor: theme.line,
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 5,
    backgroundColor: theme.bone,
  },

  dropdownText: {
    fontSize: 11.5,
    fontWeight: "600",
    color: theme.ink,
  },
});
