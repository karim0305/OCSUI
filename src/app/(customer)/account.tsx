import { router } from "expo-router/build/global-state/router";
import { useState } from "react";

import {
  Alert,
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

const stats = [
  { label: "Orders", value: "18" },
  { label: "Wishlist", value: "5" },
  { label: "Reviews", value: "3" },
];

const orders = [
  {
    id: "#TW-48217",
    date: "Jun 23, 2026",
    status: "In Transit",
    color: "#B5532A",
  },
  {
    id: "#TW-48109",
    date: "Jun 10, 2026",
    status: "Delivered",
    color: "#5C5F4D",
  },
];

export default function AccountScreen() {
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = () => {
    Alert.alert(
      "Log Out",
      "Are you sure you want to log out?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Log Out",
          style: "destructive",
          onPress: async () => {
            try {
              setLoggingOut(true);

              // TODO: yahan real auth clear logic aayega
              // e.g. await AsyncStorage.removeItem("authToken");
              // ya auth context se logout() call karein

              // TODO: clear admin session/token here
              router.replace("/login");
              // apni actual login route se replace karein
            } catch (err: any) {
              console.error("❌ Error logging out:", err.message);
              Alert.alert("Error", "Something went wrong while logging out.");
            } finally {
              setLoggingOut(false);
            }
          },
        },
      ],
      { cancelable: true },
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.title}>My Account</Text>
        <Text
          style={styles.settings}
          onPress={() => router.push("/ccomponents/accountsetting")}
        >
          ⚙️
        </Text>
      </View>

      {/* PROFILE */}
      <View style={styles.profile}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>A</Text>
        </View>

        <View>
          <Text style={styles.name}>Amelia Cross</Text>
          <Text style={styles.email}>amelia.cross@mail.com</Text>

          <View style={styles.badge}>
            <Text style={styles.badgeText}>GOLD MEMBER</Text>
          </View>
        </View>
      </View>

      {/* STATS */}
      <View style={styles.statsRow}>
        {stats.map((s, i) => (
          <View key={i} style={styles.statCard}>
            <Text style={styles.statValue}>{s.value}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      {/* RECENT ORDERS */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent Orders</Text>
        <Text style={styles.viewAll}>View all</Text>
      </View>

      {orders.map((o, i) => (
        <View key={i} style={styles.orderCard}>
          <View>
            <Text style={styles.orderId}>{o.id}</Text>
            <Text style={styles.orderDate}>{o.date}</Text>
          </View>

          <View style={[styles.status, { backgroundColor: o.color + "20" }]}>
            <Text style={[styles.statusText, { color: o.color }]}>
              {o.status}
            </Text>
          </View>
        </View>
      ))}

      {/* MENU */}
      <View style={styles.menu}>
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => router.push("/ccomponents/accountsetting")}
        >
          <Text style={styles.menuIcon}>👤</Text>
          <Text style={styles.menuText}>Account Settings</Text>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => router.push("/")}
        >
          <Text style={styles.menuIcon}>📍</Text>
          <Text style={styles.menuText}>Saved Addresses</Text>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => router.push("/")}
        >
          <Text style={styles.menuIcon}>💳</Text>
          <Text style={styles.menuText}>Payment Methods</Text>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => router.push("/")}
        >
          <Text style={styles.menuIcon}>🔔</Text>
          <Text style={styles.menuText}>Notifications</Text>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={handleLogout}
          disabled={loggingOut}
        >
          <Text style={styles.menuIcon}>🚪</Text>
          <Text style={[styles.menuText, { color: theme.rust }]}>
            {loggingOut ? "Logging out..." : "Log Out"}
          </Text>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bone,
    paddingHorizontal: 22,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 18,
    alignItems: "center",
  },

  title: {
    fontSize: 19,
    fontWeight: "700",
    color: theme.ink,
  },

  settings: {
    fontSize: 18,
  },

  profile: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginTop: 22,
  },

  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.ink,
    alignItems: "center",
    justifyContent: "center",
  },

  avatarText: {
    color: theme.bone,
    fontSize: 22,
    fontWeight: "600",
  },

  name: {
    fontSize: 18,
    fontWeight: "700",
    color: theme.ink,
  },

  email: {
    fontSize: 12,
    color: theme.gray,
    marginTop: 2,
  },

  badge: {
    marginTop: 6,
    backgroundColor: "#e6decb",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    alignSelf: "flex-start",
  },

  badgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: theme.olive,
  },

  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
    gap: 8,
  },

  statCard: {
    flex: 1,
    backgroundColor: theme.white,
    borderWidth: 1,
    borderColor: theme.line,
    paddingVertical: 14,
    alignItems: "center",
    borderRadius: 8,
  },

  statValue: {
    fontSize: 18,
    fontWeight: "700",
    color: theme.ink,
  },

  statLabel: {
    fontSize: 10.5,
    color: theme.gray,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 22,
  },

  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: theme.ink,
  },

  viewAll: {
    fontSize: 11.5,
    color: theme.rust,
    fontWeight: "600",
  },

  orderCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: theme.white,
    borderWidth: 1,
    borderColor: theme.line,
    padding: 13,
    borderRadius: 8,
    marginTop: 10,
  },

  orderId: {
    fontSize: 13,
    fontWeight: "700",
    color: theme.ink,
  },

  orderDate: {
    fontSize: 11,
    color: theme.gray,
    marginTop: 2,
  },

  status: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    justifyContent: "center",
  },

  statusText: {
    fontSize: 10.5,
    fontWeight: "600",
  },

  menu: {
    marginTop: 24,
    marginBottom: 30,
  },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: theme.line,
  },

  menuIcon: {
    width: 28,
    fontSize: 16,
  },

  menuText: {
    flex: 1,
    fontSize: 13.5,
    color: theme.ink,
  },

  chevron: {
    fontSize: 18,
    color: theme.gray,
  },
});
