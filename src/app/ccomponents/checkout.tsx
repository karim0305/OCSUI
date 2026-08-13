import { useAuthStore } from "@/assets/store/authStore";
import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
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

export default function CheckoutScreen() {
  const { cartId, items, totalAmount } = useLocalSearchParams<{
    cartId: string;
    items: string;
    totalAmount: string;
  }>();

  const parsedItems = items ? JSON.parse(items) : [];
  const subtotal = Number(totalAmount) || 0;
  const shipping = subtotal > 0 ? 6 : 0;
  const total = subtotal + shipping;

  const user = useAuthStore((state) => state.user);

  const [sameAddress, setSameAddress] = useState(true);
  // 👇 hardcoded dummy values hata diye — ab khali/blank se start hote hain,
  // aur neeche useEffect se logged-in user ka real data load hoga
  const [fullName, setFullName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [phone, setPhone] = useState("");

  // 👇 real user data se prefill karo (authStore hydrate hone ke baad bhi
  // user thoda der se available ho sakta hai, isliye useEffect me watch kiya)
  useEffect(() => {
    if (!user) return;

    setFullName((prev) => prev || user.name || "");
    setPhone((prev) => prev || user.phone || "");
    // User schema me address ek hi combined field hai (city/postalCode alag nahi),
    // isliye poora address string yahan daal rahe hain — user chahe to edit kar sakta hai
    setAddress((prev) => prev || user.address || "");
  }, [user]);

  const handleContinue = () => {
    router.push({
      pathname: "/ccomponents/paymentmethod",
      params: {
        cartId,
        items,
        totalAmount: String(total),
        fullName,
        phone,
        city,
        address,
        postalCode,
      },
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.left} onPress={() => router.back()}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout</Text>
        <View style={styles.right} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
      >
        <View style={styles.progressRow}>
          <Step number="1" title="Address" active />
          <Line />
          <Step number="2" title="Payment" />
          <Line />
          <Step number="3" title="Review" />
        </View>

        <Text style={styles.sectionTitle}>SHIPPING INFORMATION</Text>

        <TextInput
          style={styles.input}
          value={fullName}
          onChangeText={setFullName}
          placeholder="Full Name"
          placeholderTextColor={theme.gray}
        />

        <TextInput
          style={styles.input}
          value={address}
          onChangeText={setAddress}
          placeholder="Street Address"
          placeholderTextColor={theme.gray}
        />

        <View style={styles.row}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            value={city}
            onChangeText={setCity}
            placeholder="City"
            placeholderTextColor={theme.gray}
          />

          <TextInput
            style={[styles.input, { flex: 1 }]}
            value={postalCode}
            onChangeText={setPostalCode}
            placeholder="Postal Code"
            placeholderTextColor={theme.gray}
            keyboardType="number-pad"
          />
        </View>

        <TextInput
          style={styles.input}
          value={phone}
          onChangeText={setPhone}
          placeholder="Phone"
          placeholderTextColor={theme.gray}
          keyboardType="phone-pad"
        />

        <Text style={[styles.sectionTitle, { marginTop: 22 }]}>
          BILLING INFORMATION
        </Text>

        <TouchableOpacity
          style={styles.checkboxRow}
          onPress={() => setSameAddress(!sameAddress)}
        >
          <View style={[styles.checkbox, sameAddress && styles.checkboxActive]}>
            {sameAddress && (
              <Feather name="check" size={11} color={theme.bone} />
            )}
          </View>
          <Text style={styles.checkboxText}>Same as shipping address</Text>
        </TouchableOpacity>

        <Text style={[styles.sectionTitle, { marginTop: 22 }]}>
          ORDER SUMMARY
        </Text>

        <View style={styles.summaryCard}>
          <SummaryRow
            label={`${parsedItems.length} items`}
            value={`Rs ${subtotal}`}
          />
          <SummaryRow label="Shipping" value={`Rs ${shipping}`} />
          <View style={styles.dashedDivider} />
          <SummaryRow label="Total" value={`Rs ${total}`} bold />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.button} onPress={handleContinue}>
          <Text style={styles.buttonText}>CONTINUE TO PAYMENT</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

function Step({
  number,
  title,
  active = false,
}: {
  number: string;
  title: string;
  active?: boolean;
}) {
  return (
    <View style={styles.step}>
      <View style={[styles.stepCircle, active && styles.stepCircleActive]}>
        <Text style={[styles.stepNumber, active && styles.stepNumberActive]}>
          {number}
        </Text>
      </View>
      <Text style={[styles.stepText, active && styles.stepTextActive]}>
        {title}
      </Text>
    </View>
  );
}

function Line() {
  return <View style={styles.line} />;
}

function SummaryRow({
  label,
  value,
  bold = false,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <View style={styles.summaryRow}>
      <Text style={[styles.summaryText, bold && styles.summaryBold]}>
        {label}
      </Text>
      <Text style={[styles.summaryValue, bold && styles.summaryBold]}>
        {value}
      </Text>
    </View>
  );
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
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  left: { width: 40 },
  right: { width: 40 },
  backIcon: { fontSize: 24, color: theme.ink },
  headerTitle: { fontSize: 18, fontWeight: "700", color: theme.ink },
  progressRow: { flexDirection: "row", alignItems: "center", marginBottom: 24 },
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
  sectionTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: theme.olive,
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  input: {
    backgroundColor: theme.white,
    borderWidth: 1,
    borderColor: theme.line,
    borderRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 14,
    color: theme.ink,
    marginBottom: 12,
  },
  row: { flexDirection: "row", gap: 10 },
  checkboxRow: { flexDirection: "row", alignItems: "center" },
  checkbox: {
    width: 18,
    height: 18,
    borderWidth: 1.5,
    borderColor: theme.ink,
    borderRadius: 3,
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxActive: { backgroundColor: theme.ink },
  checkboxText: { marginLeft: 10, color: theme.olive, fontSize: 13 },
  summaryCard: {
    backgroundColor: theme.white,
    borderWidth: 1,
    borderColor: theme.line,
    borderRadius: 8,
    padding: 14,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  summaryText: { fontSize: 13, color: theme.olive },
  summaryValue: { fontSize: 13, color: theme.ink, fontWeight: "600" },
  summaryBold: { fontSize: 16, fontWeight: "700", color: theme.ink },
  dashedDivider: {
    borderTopWidth: 1,
    borderStyle: "dashed",
    borderColor: theme.line,
    marginVertical: 10,
  },
  footer: { paddingVertical: 18 },
  button: {
    backgroundColor: theme.rust,
    borderRadius: 4,
    paddingVertical: 15,
    alignItems: "center",
  },
  buttonText: {
    color: theme.bone,
    fontWeight: "700",
    fontSize: 14,
    letterSpacing: 0.5,
  },
});
