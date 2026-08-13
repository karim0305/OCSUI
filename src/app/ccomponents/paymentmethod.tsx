import { useAuthStore } from "@/assets/store/authStore";
import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CartApi, OrderApi } from "../../../api/apis";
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

const methods = [
  {
    name: "Credit / Debit Card",
    icon: "credit-card",
    sub: "Visa, Mastercard, Amex",
  },
  { name: "Stripe", icon: "credit-card", sub: "Pay securely via Stripe" },
  { name: "PayPal", icon: "credit-card", sub: "Linked: amelia@mail.com" },
  { name: "Cash on Delivery", icon: "dollar-sign", sub: "Pay when it arrives" },
];

export default function PaymentScreen() {
  const [selected, setSelected] = useState(0);
  const [placing, setPlacing] = useState(false);
  const user = useAuthStore((state) => state.user); // 👈 real logged-in user

  const {
    cartId,
    items,
    totalAmount,
    fullName,
    phone,
    city,
    address,
    postalCode,
  } = useLocalSearchParams<{
    cartId: string;
    items: string;
    totalAmount: string;
    fullName: string;
    phone: string;
    city: string;
    address: string;
    postalCode: string;
  }>();

  const parsedItems = items ? JSON.parse(items) : [];
  const total = Number(totalAmount) || 0;

  const placeOrder = async () => {
    if (placing) return;

    // 👇 confirm karein user logged in hai
    const userId = (user as any)?._id ?? user?.id;
    if (!userId) {
      Alert.alert("Error", "You must be logged in to place an order.");
      return;
    }

    setPlacing(true);

    try {
      const orderItems = parsedItems.map((item: any) => ({
        productId:
          typeof item.productId === "object"
            ? item.productId._id
            : item.productId,
        productName: item.productName,
        price: item.price,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
      }));

      const payload = {
        userId,
        items: orderItems,
        totalAmount: total,
        orderStatus: "pending",
        paymentStatus: "pending",
        shippingAddress: {
          fullName,
          phone,
          city,
          address,
          postalCode,
        },
      };

      const res = await api.post(OrderApi.createOrder, payload);

      if (res.data.success) {
        if (cartId) {
          try {
            await api.patch(CartApi.updateCart(cartId), { items: [] });
          } catch (clearErr: any) {
            console.error("⚠️ Cart clear failed:", clearErr.message);
          }
        }

        router.push({
          pathname: "/ccomponents/orderconfirmation",
          params: {
            orderId: res.data.data._id,
            // 🐛 FIX: pehle yahan res.data.data._id (Mongo ObjectId) pass ho raha
            // tha "orderNumber" ke naam se — ab backend ka asli generated
            // order number (jaise "OCS-1786...-840") pass ho raha hai.
            orderNumber: res.data.data.orderNumber,
            totalAmount: String(total),
          },
        });
      } else {
        console.error("❌ Order failed:", res.data.message);
        Alert.alert("Error", res.data.message || "Failed to place order");
      }
    } catch (err: any) {
      console.error(
        "❌ Error placing order:",
        err.response?.data || err.message,
      );
      Alert.alert("Error", "Something went wrong while placing your order.");
    } finally {
      setPlacing(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.left} onPress={() => router.back()}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Payment Method</Text>
        <View style={styles.right} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
      >
        <View style={styles.progressRow}>
          <Step number="1" title="Address" completed />
          <Line completed />
          <Step number="2" title="Payment" active />
          <Line />
          <Step number="3" title="Review" />
        </View>

        <Text style={styles.sectionTitle}>CHOOSE PAYMENT OPTION</Text>

        {methods.map((item, index) => {
          const active = selected === index;
          return (
            <TouchableOpacity
              key={item.name}
              onPress={() => setSelected(index)}
              style={[styles.methodCard, active && styles.activeCard]}
            >
              <View style={[styles.iconBox, active && styles.activeIconBox]}>
                <Feather
                  name={item.icon as any}
                  size={19}
                  color={active ? theme.white : theme.ink}
                />
              </View>
              <View style={styles.methodInfo}>
                <Text style={[styles.methodName, active && styles.activeText]}>
                  {item.name}
                </Text>
                <Text style={[styles.methodSub, active && styles.activeSub]}>
                  {item.sub}
                </Text>
              </View>
              <View style={[styles.radio, active && styles.activeRadio]}>
                {active && <View style={styles.radioDot} />}
              </View>
            </TouchableOpacity>
          );
        })}

        {selected !== 3 && (
          <View style={styles.inputs}>
            <TextInput
              style={styles.input}
              defaultValue="4242 4242 4242 4242"
            />
            <View style={styles.inputRow}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                defaultValue="08 / 28"
              />
              <TextInput
                style={[styles.input, { flex: 1 }]}
                defaultValue="•••"
              />
            </View>
            <TextInput style={styles.input} defaultValue="AMELIA CROSS" />
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <Text style={styles.totalText}>Total to pay</Text>
          <Text style={styles.price}>Rs {total}</Text>
        </View>

        <TouchableOpacity
          style={[styles.orderButton, placing && { opacity: 0.6 }]}
          onPress={placeOrder}
          disabled={placing}
        >
          {placing ? (
            <ActivityIndicator color={theme.white} />
          ) : (
            <>
              <Text style={styles.orderText}>PLACE ORDER</Text>
              <Feather name="lock" size={14} color={theme.white} />
            </>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

function Step({
  number,
  title,
  active = false,
  completed = false,
}: {
  number: string;
  title: string;
  active?: boolean;
  completed?: boolean;
}) {
  return (
    <View style={styles.step}>
      <View
        style={[
          styles.stepCircle,
          (active || completed) && styles.stepCircleActive,
        ]}
      >
        {completed ? (
          <Feather name="check" size={12} color={theme.white} />
        ) : (
          <Text style={[styles.stepNumber, active && styles.stepNumberActive]}>
            {number}
          </Text>
        )}
      </View>

      <Text
        style={[
          styles.stepText,
          (active || completed) && styles.stepTextActive,
        ]}
      >
        {title}
      </Text>
    </View>
  );
}

function Line({ completed = false }: { completed?: boolean }) {
  return <View style={[styles.line, completed && styles.lineActive]} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bone,
    paddingHorizontal: 22,
    paddingTop: 10,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  left: { width: 40 },
  right: { width: 40 },
  backIcon: { fontSize: 24, color: theme.ink },
  headerTitle: { fontSize: 18, fontWeight: "700", color: theme.ink },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.5,
    color: theme.olive,
    marginBottom: 12,
  },
  methodCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1.5,
    borderColor: theme.line,
    backgroundColor: theme.white,
    borderRadius: 8,
    padding: 14,
    marginBottom: 10,
  },
  activeCard: { backgroundColor: theme.ink, borderColor: theme.ink },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 6,
    backgroundColor: theme.bone,
    justifyContent: "center",
    alignItems: "center",
  },
  activeIconBox: { backgroundColor: "rgba(255,255,255,0.15)" },
  methodInfo: { flex: 1 },
  methodName: { fontSize: 13.5, fontWeight: "700", color: theme.ink },
  activeText: { color: theme.white },
  methodSub: { fontSize: 11, color: theme.gray, marginTop: 2 },
  activeSub: { color: "#CFC9BD" },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: theme.line,
    justifyContent: "center",
    alignItems: "center",
  },
  activeRadio: { borderColor: theme.white },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: theme.rust,
  },
  inputs: { marginTop: 16, gap: 12 },
  inputRow: { flexDirection: "row", gap: 10 },
  input: {
    backgroundColor: theme.white,
    borderWidth: 1,
    borderColor: theme.line,
    borderRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: theme.ink,
    fontSize: 14,
  },
  footer: { paddingVertical: 18 },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  totalText: { fontSize: 16, fontWeight: "700", color: theme.ink },
  price: { fontSize: 16, fontWeight: "700", color: theme.ink },
  orderButton: {
    backgroundColor: theme.rust,
    paddingVertical: 15,
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  orderText: {
    color: theme.white,
    fontWeight: "700",
    fontSize: 14,
    letterSpacing: 0.5,
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
  },
  step: { alignItems: "center" },
  stepCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: theme.line,
    justifyContent: "center",
    alignItems: "center",
  },
  stepCircleActive: { backgroundColor: theme.ink },
  stepNumber: { color: theme.gray, fontWeight: "700", fontSize: 12 },
  stepNumberActive: { color: theme.white },
  stepText: {
    marginTop: 6,
    fontSize: 11,
    color: theme.gray,
    fontWeight: "600",
  },
  stepTextActive: { color: theme.ink },
  line: {
    flex: 1,
    height: 2,
    backgroundColor: theme.line,
    marginHorizontal: 8,
  },
  lineActive: { backgroundColor: theme.ink },
});
