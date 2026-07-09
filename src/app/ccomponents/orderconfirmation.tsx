import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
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

export default function OrderConfirmationScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Success Icon */}
        <View style={styles.iconCircle}>
          <Feather
            name="check"
            size={38}
            color={theme.rust}
            strokeWidth={2.5}
          />
        </View>

        <Text style={styles.eyebrow}>ORDER PLACED</Text>

        <Text style={styles.title}>
          Thank you,{"\n"}
          Amelia!
        </Text>

        <Text style={styles.description}>
          Your order has been confirmed. A confirmation has been sent to{" "}
          <Text style={styles.bold}>amelia.cross@mail.com</Text> and via SMS.
        </Text>

        {/* Order Card */}

        <View style={styles.orderCard}>
          <View style={styles.row}>
            <Text style={styles.label}>ORDER NUMBER</Text>

            <Text style={styles.orderNumber}>#TW-48217</Text>
          </View>

          <View style={styles.dashedDivider} />

          <View style={styles.row}>
            <Text style={styles.grayText}>Estimated Delivery</Text>

            <Text style={styles.value}>June 28, 2026</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.grayText}>Amount Paid</Text>

            <Text style={styles.amount}>$286.00</Text>
          </View>
        </View>

        {/* Buttons */}

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => router.push("/")}
        >
          <Text style={styles.primaryText}>TRACK MY ORDER</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.outlineButton}
          onPress={() => router.push("/")}
        >
          <Text style={styles.outlineText}>CONTINUE SHOPPING</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bone,
  },

  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 30,
  },

  iconCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: theme.ink,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },

  eyebrow: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
    color: theme.olive,
  },

  title: {
    fontSize: 25,
    lineHeight: 30,
    fontWeight: "700",
    color: theme.ink,
    textAlign: "center",
    marginTop: 8,
  },

  description: {
    fontSize: 13,
    color: theme.olive,
    textAlign: "center",
    lineHeight: 21,
    marginTop: 10,
  },

  bold: {
    fontWeight: "700",
    color: theme.ink,
  },

  orderCard: {
    width: "100%",
    backgroundColor: theme.white,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: theme.line,
    borderRadius: 10,
    padding: 18,
    marginTop: 28,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },

  label: {
    fontSize: 11,
    color: theme.gray,
    fontWeight: "700",
    textTransform: "uppercase",
  },

  orderNumber: {
    fontSize: 14,
    color: theme.rust,
    fontWeight: "700",
  },

  dashedDivider: {
    borderTopWidth: 1,
    borderStyle: "dashed",
    borderColor: theme.line,
    marginVertical: 12,
  },

  grayText: {
    fontSize: 12.5,
    color: theme.gray,
  },

  value: {
    fontSize: 12.5,
    color: theme.ink,
    fontWeight: "600",
  },

  amount: {
    fontSize: 13,
    color: theme.rust,
    fontWeight: "700",
  },

  primaryButton: {
    width: "100%",
    backgroundColor: theme.rust,
    paddingVertical: 15,
    borderRadius: 4,
    alignItems: "center",
    marginTop: 30,
  },

  primaryText: {
    color: theme.bone,
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 0.5,
  },

  outlineButton: {
    width: "100%",
    paddingVertical: 15,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: theme.ink,
    alignItems: "center",
    marginTop: 12,
  },

  outlineText: {
    color: theme.ink,
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
});
