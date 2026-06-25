import { useState } from "react";
import {
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

const theme = {
  ink: "#1C1B1A",
  bone: "#F2EDE4",
  rust: "#B5532A",
  olive: "#5C5F4D",
  white: "#FFFFFF",
  gray: "#8A8680",
  line: "rgba(28,27,26,0.12)",
};

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");

  return (
    <View style={styles.container}>
      {/* Back */}
      <TouchableOpacity style={styles.backBtn}>
        <Text style={styles.backIcon}>←</Text>
      </TouchableOpacity>

      {/* Icon Circle */}
      <View style={styles.iconCircle}>
        <Text style={styles.lock}>🔒</Text>
      </View>

      {/* Title */}
      <Text style={styles.title}>Reset your password</Text>

      <Text style={styles.subtitle}>
        Enter the email linked to your account — we’ll send a 6-digit
        verification code to reset access.
      </Text>

      {/* Email */}
      <Text style={styles.label}>Email Address</Text>
      <TextInput
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        placeholderTextColor={theme.gray}
        style={styles.input}
      />

      {/* Button */}
      <TouchableOpacity style={styles.button}>
        <Text style={styles.buttonText}>SEND RESET CODE</Text>
      </TouchableOpacity>

      {/* Divider line (stitch effect placeholder) */}
      <View style={styles.stitch} />

      {/* OTP Boxes UI */}
      <View style={styles.otpRow}>
        {["4", "9", "2", "", "", ""].map((item, index) => (
          <View key={index} style={styles.otpBox}>
            <Text style={styles.otpText}>{item}</Text>
          </View>
        ))}
      </View>

      {/* Timer */}
      <Text style={styles.timer}>
        Code expires in <Text style={styles.highlight}>04:52</Text>
      </Text>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bone,
    padding: 26,
    justifyContent: "center",
  },

  backBtn: {
    position: "absolute",
    top: 50, // adjust for status bar
    left: 20,
    zIndex: 10,
  },

  backIcon: {
    fontSize: 24,
    color: "#1C1B1A", // ink color
  },

  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: theme.ink,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },

  lock: {
    fontSize: 22,
    color: theme.bone,
  },

  title: {
    fontSize: 26,
    fontWeight: "700",
    color: theme.ink,
  },

  subtitle: {
    marginTop: 10,
    fontSize: 13.5,
    color: theme.olive,
    lineHeight: 20,
  },

  label: {
    marginTop: 28,
    fontSize: 12,
    color: theme.olive,
  },

  input: {
    marginTop: 6,
    borderWidth: 1,
    borderColor: theme.line,
    backgroundColor: theme.white,
    padding: 12,
    borderRadius: 4,
    color: theme.ink,
  },

  button: {
    marginTop: 22,
    backgroundColor: theme.rust,
    padding: 14,
    alignItems: "center",
    borderRadius: 4,
  },

  buttonText: {
    color: theme.bone,
    fontWeight: "700",
  },

  stitch: {
    marginVertical: 34,
    height: 1,
    backgroundColor: theme.line,
  },

  otpRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  otpBox: {
    width: 42,
    height: 52,
    borderWidth: 1,
    borderColor: theme.line,
    backgroundColor: theme.white,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 4,
  },

  otpText: {
    fontSize: 18,
    fontWeight: "600",
    fontFamily: "monospace",
    color: theme.ink,
  },

  timer: {
    textAlign: "center",
    marginTop: 18,
    fontSize: 12.5,
    color: theme.gray,
  },

  highlight: {
    color: theme.rust,
    fontWeight: "700",
  },
});
