import { useAuthGuard } from "@/hooks/useAuthGuard";
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const theme = {
  ink: "#1C1B1A",
  bone: "#F2EDE4",
  rust: "#B5532A",
  gray: "#8A8680",
  line: "rgba(28,27,26,0.12)",
};

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const { user, isHydrated } = useAuthGuard("admin");

  if (!isHydrated || !user) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: theme.bone, // 👈 explicit — dark mode me system default na dikhe
        }}
      >
        <ActivityIndicator color={theme.rust} />
      </View>
    );
  }
  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        // 🐛 FIX: ye dono missing the — isi wajah se active/inactive
        // colors OS ke system defaults le rahe the (dark mode me
        // inactive icons/labels invisible ho jate the)
        tabBarActiveTintColor: theme.rust,
        tabBarInactiveTintColor: theme.gray,

        tabBarStyle: {
          backgroundColor: theme.bone,
          borderTopWidth: 1,
          borderTopColor: theme.line, // 👈 explicit border bhi
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
        },
      }}
    >
      {/* DASHBOARD */}
      <Tabs.Screen
        name="dashboard"
        options={{
          title: "Dashboard",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="grid-outline" size={size} color={color} />
          ),
        }}
      />

      {/* PRODUCTS */}
      <Tabs.Screen
        name="manageproduct"
        options={{
          title: "Products",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="pricetags-outline" size={size} color={color} />
          ),
        }}
      />

      {/* EDIT PRODUCT */}

      {/* ORDERS */}
      <Tabs.Screen
        name="manageorder"
        options={{
          title: "Orders",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="receipt-outline" size={size} color={color} />
          ),
        }}
      />

      {/* PAYMENTS */}
      <Tabs.Screen
        name="paymentconfirmation"
        options={{
          title: "Payments",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="card-outline" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="setting"
        options={{
          title: "Setting",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings-outline" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
