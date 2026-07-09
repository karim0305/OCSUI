import { router } from "expo-router";
import { useState } from "react";
import {
    Alert,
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
  rustDark: "#943f1c",
  olive: "#5C5F4D",
  gray: "#8A8680",
  line: "rgba(28,27,26,0.12)",
  white: "#FFFFFF",
};

export default function LoginScreen() {
  const [email, setEmail] = useState("customer@gmail.com");
  const [password, setPassword] = useState("customer123");

  const handleLogin = () => {
    // Dummy Admin
    if (email === "admin@gmail.com" && password === "admin123") {
      router.replace("/(admin)/dashboard"); // home screen
      return;
    }

    // Dummy Customer
    if (email === "customer@gmail.com" && password === "customer123") {
      router.replace("/(customer)");
      return;
    }

    Alert.alert("Login Failed", "Invalid email or password");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>Welcome back</Text>

      <Text style={styles.title}>Sign in to{"\n"}your closet</Text>

      {/* Tabs */}
      <View style={styles.tabs}>
        <View style={styles.activeTab}>
          <Text style={styles.activeTabText}>CUSTOMER</Text>
        </View>
        <View style={styles.tab}>
          <Text style={styles.tabText}>ADMIN</Text>
        </View>
      </View>

      {/* Email */}
      <Text style={styles.label}>Email Address</Text>
      <TextInput
        value={email}
        onChangeText={setEmail}
        style={styles.input}
        placeholderTextColor={theme.gray}
      />

      {/* Password */}
      <Text style={styles.label}>Password</Text>
      <TextInput
        value={password}
        onChangeText={setPassword}
        style={styles.input}
        secureTextEntry
        placeholderTextColor={theme.gray}
      />

      <Text style={styles.forgot} onPress={() => router.push("/forget")}>
        Forgot Password?
      </Text>

      {/* Button */}
      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>SIGN IN</Text>
      </TouchableOpacity>

      {/* Divider */}
      <View style={styles.dividerRow}>
        <View style={styles.line} />
        <Text style={styles.dividerText}>OR CONTINUE WITH</Text>
        <View style={styles.line} />
      </View>

      {/* Social */}
      <View style={styles.row}>
        <TouchableOpacity style={styles.outlineBtn}>
          <Text style={styles.outlineText}>Google</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.outlineBtn}>
          <Text style={styles.outlineText}>Phone</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.footer}>
        Don’t have an account?{" "}
        <Text style={styles.link} onPress={() => router.push("/register")}>
          Create one
        </Text>
      </Text>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bone, // cream background
    padding: 24,
    justifyContent: "center",
  },

  eyebrow: {
    color: theme.gray,
    fontSize: 12,
    letterSpacing: 2,
    textTransform: "uppercase",
  },

  title: {
    color: theme.ink,
    fontSize: 30,
    fontWeight: "700",
    marginTop: 10,
    lineHeight: 38,
  },

  tabs: {
    flexDirection: "row",
    marginTop: 26,
    borderWidth: 1,
    borderColor: theme.line,
  },

  activeTab: {
    flex: 1,
    backgroundColor: theme.ink,
    padding: 12,
    alignItems: "center",
  },

  tab: {
    flex: 1,
    padding: 12,
    alignItems: "center",
  },

  activeTabText: {
    color: theme.bone,
    fontWeight: "700",
    fontSize: 13,
  },

  tabText: {
    color: theme.ink,
    fontWeight: "700",
    fontSize: 13,
  },

  label: {
    marginTop: 18,
    color: theme.olive,
    fontSize: 12,
  },

  input: {
    borderWidth: 1,
    borderColor: theme.line,
    padding: 12,
    marginTop: 6,
    borderRadius: 4,
    color: theme.ink,
    backgroundColor: theme.white,
  },

  forgot: {
    textAlign: "right",
    marginTop: 10,
    color: theme.rust,
    fontSize: 12,
    fontWeight: "600",
  },

  button: {
    backgroundColor: theme.rust,
    padding: 14,
    marginTop: 24,
    alignItems: "center",
    borderRadius: 4,
  },

  buttonText: {
    color: theme.bone,
    fontWeight: "700",
  },

  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 26,
  },

  line: {
    flex: 1,
    height: 1,
    backgroundColor: theme.line,
  },

  dividerText: {
    marginHorizontal: 10,
    fontSize: 11,
    color: theme.gray,
  },

  row: {
    flexDirection: "row",
    gap: 12,
  },

  outlineBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: theme.line,
    padding: 12,
    alignItems: "center",
    backgroundColor: theme.white,
  },

  outlineText: {
    color: theme.ink,
    fontSize: 13,
  },

  footer: {
    textAlign: "center",
    marginTop: 34,
    color: theme.olive,
    fontSize: 13,
  },

  link: {
    color: theme.rust,
    fontWeight: "700",
  },
});
