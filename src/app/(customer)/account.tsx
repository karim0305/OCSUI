// app/(customer)/account.tsx  (ya jo bhi actual path hai)
import { useAuthStore } from "@/assets/store/authStore";
import { useWishlist } from "@/hooks/userWhishlist";
import axios from "axios";
import { router } from "expo-router/build/global-state/router";
import { useCallback, useEffect, useState } from "react";
import { OrderApi } from "../../../api/apis"; // adjust path

import {
  ActivityIndicator,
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

const STATUS_COLOR: Record<string, string> = {
  pending: "#A8825C",
  confirmed: "#3B4A63",
  processing: "#3B4A63",
  shipped: "#B5532A",
  delivered: "#5C5F4D",
  cancelled: "#943f1c",
};

const formatStatus = (s: string) =>
  s ? s.charAt(0).toUpperCase() + s.slice(1) : s;

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export default function AccountScreen() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const { getWishlist } = useWishlist();

  const [loggingOut, setLoggingOut] = useState(false);
  const [loading, setLoading] = useState(true);
  const [allOrders, setAllOrders] = useState<any[]>([]);
  const [wishlistCount, setWishlistCount] = useState(0);

  const loadData = useCallback(async () => {
    if (!user?._id) return;

    try {
      setLoading(true);

      const [ordersRes, wishlistRes] = await Promise.allSettled([
        axios.get(OrderApi.getOrders),
        getWishlist(),
      ]);

      if (ordersRes.status === "fulfilled" && ordersRes.value.data.success) {
        const userOrders = ordersRes.value.data.data.filter((o: any) => {
          const orderUserId =
            typeof o.userId === "object" ? o.userId?._id : o.userId;
          return orderUserId === user._id;
        });
        setAllOrders(userOrders);
      }

      if (wishlistRes.status === "fulfilled" && wishlistRes.value) {
        setWishlistCount(wishlistRes.value.products?.length || 0);
      }
    } catch (err: any) {
      console.error("❌ Error loading account data:", err.message);
    } finally {
      setLoading(false);
    }
  }, [user?._id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // 👇 stats — real data se
  const totalOrders = allOrders.length;
  const stats = [
    { label: "Orders", value: `${totalOrders}` },
    { label: "Wishlist", value: `${wishlistCount}` },
    { label: "Reviews", value: "0" }, // review API abhi connected nahi
  ];

  // 👇 recent orders jo abhi deliver nahi hue
  const pendingOrders = [...allOrders]
    .filter(
      (o) => o.orderStatus !== "delivered" && o.orderStatus !== "cancelled",
    )
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 5)
    .map((o) => ({
      id: o.orderNumber,
      date: formatDate(o.createdAt),
      status: formatStatus(o.orderStatus),
      color: STATUS_COLOR[o.orderStatus] || theme.gray,
    }));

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
              logout(); // 👈 authStore se user + token clear
              router.replace("/login");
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

  const displayName = user?.name || "Guest";
  const displayEmail = user?.email || "";
  const avatarLetter = displayName.charAt(0).toUpperCase();

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={theme.rust} />
      </View>
    );
  }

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

      {/* PROFILE — real user */}
      <View style={styles.profile}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{avatarLetter}</Text>
        </View>

        <View>
          <Text style={styles.name}>{displayName}</Text>
          <Text style={styles.email}>{displayEmail}</Text>

          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {(user?.role || "MEMBER").toUpperCase()}
            </Text>
          </View>
        </View>
      </View>

      {/* STATS — real data */}
      <View style={styles.statsRow}>
        {stats.map((s, i) => (
          <View key={i} style={styles.statCard}>
            <Text style={styles.statValue}>{s.value}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      {/* RECENT (UNDELIVERED) ORDERS */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent Orders</Text>
        <TouchableOpacity
          onPress={() => router.push("/ccomponents/trackorder")}
        >
          <Text style={styles.viewAll}>View all</Text>
        </TouchableOpacity>
      </View>

      {pendingOrders.length === 0 ? (
        <Text style={{ color: theme.gray, fontSize: 12, marginTop: 10 }}>
          No pending orders 🎉
        </Text>
      ) : (
        pendingOrders.map((o, i) => (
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
        ))
      )}

      {/* MENU — static rakha hua hai */}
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
  container: { flex: 1, backgroundColor: theme.bone, paddingHorizontal: 22 },
  centered: { alignItems: "center", justifyContent: "center" },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 18,
    alignItems: "center",
  },
  title: { fontSize: 19, fontWeight: "700", color: theme.ink },
  settings: { fontSize: 18 },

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
  avatarText: { color: theme.bone, fontSize: 22, fontWeight: "600" },
  name: { fontSize: 18, fontWeight: "700", color: theme.ink },
  email: { fontSize: 12, color: theme.gray, marginTop: 2 },
  badge: {
    marginTop: 6,
    backgroundColor: "#e6decb",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    alignSelf: "flex-start",
  },
  badgeText: { fontSize: 10, fontWeight: "700", color: theme.olive },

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
  statValue: { fontSize: 18, fontWeight: "700", color: theme.ink },
  statLabel: { fontSize: 10.5, color: theme.gray },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 22,
  },
  sectionTitle: { fontSize: 15, fontWeight: "700", color: theme.ink },
  viewAll: { fontSize: 11.5, color: theme.rust, fontWeight: "600" },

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
  orderId: { fontSize: 13, fontWeight: "700", color: theme.ink },
  orderDate: { fontSize: 11, color: theme.gray, marginTop: 2 },
  status: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    justifyContent: "center",
  },
  statusText: { fontSize: 10.5, fontWeight: "600" },

  menu: { marginTop: 24, marginBottom: 30 },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: theme.line,
  },
  menuIcon: { width: 28, fontSize: 16 },
  menuText: { flex: 1, fontSize: 13.5, color: theme.ink },
  chevron: { fontSize: 18, color: theme.gray },
});
