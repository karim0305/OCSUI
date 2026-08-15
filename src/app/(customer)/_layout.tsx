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
  const { user, isHydrated } = useAuthGuard("customer"); // ya jo bhi role name hai

  if (!isHydrated || !user) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: theme.bone, // 👈 explicit — dark mode me system default (kabhi black) na dikhe
        }}
      >
        <ActivityIndicator color={theme.rust} />
      </View>
    );
  }

  return (
    <Tabs
      initialRouteName="index"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.rust,
        tabBarInactiveTintColor: theme.gray, // 👈 explicit — sirf active hi set hoti to inactive dark mode me invisible ho sakti thi
        tabBarStyle: {
          backgroundColor: theme.bone,
          borderTopWidth: 1,
          borderTopColor: theme.line, // 👈 explicit — warna dark mode me navigator apna default border dikha sakta hai
          height: 60 + (insets.bottom || 10),
          paddingBottom: insets.bottom || 10,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="cart"
        options={{
          title: "Cart",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="cart-outline" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="account"
        options={{
          title: "Account",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
