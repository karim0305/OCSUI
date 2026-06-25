import { router } from "expo-router";
import { useState } from "react";
import {
    ScrollView,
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
  line: "rgba(28,27,26,0.12)",
};

export default function RegisterScreen() {
  const [name, setName] = useState("Amelia Cross");
  const [email, setEmail] = useState("amelia.cross@mail.com");
  const [phone, setPhone] = useState("+92 300 1234567");
  const [password, setPassword] = useState("12345678");
  const [confirm, setConfirm] = useState("12345678");
  const [address, setAddress] = useState("221B Garden Town, Multan");

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <Text style={styles.eyebrow}>Join the club</Text>

      <Text style={styles.title}>Create your account</Text>

      {/* Inputs */}
      <View style={styles.form}>
        <Text style={styles.label}>Full Name</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} />

        <Text style={styles.label}>Email Address</Text>
        <TextInput style={styles.input} value={email} onChangeText={setEmail} />

        <Text style={styles.label}>Phone Number</Text>
        <TextInput style={styles.input} value={phone} onChangeText={setPhone} />

        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Confirm</Text>
            <TextInput
              style={styles.input}
              value={confirm}
              onChangeText={setConfirm}
              secureTextEntry
            />
          </View>
        </View>

        <Text style={styles.label}>Shipping Address</Text>
        <TextInput
          style={styles.input}
          value={address}
          onChangeText={setAddress}
        />
      </View>

      {/* Terms */}
      <View style={styles.terms}>
        <View style={styles.checkbox} />
        <Text style={styles.termsText}>
          I agree to the <Text style={styles.bold}>Terms of Service</Text> and{" "}
          <Text style={styles.bold}>Privacy Policy</Text>
        </Text>
      </View>

      {/* Button */}
      <TouchableOpacity style={styles.button}>
        <Text style={styles.buttonText}>CREATE ACCOUNT</Text>
      </TouchableOpacity>

      {/* Footer */}
      <Text style={styles.footer} onPress={() => router.push("/login")}>
        Already a member? <Text style={styles.link}>Sign in</Text>
      </Text>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bone,
  },

  content: {
    padding: 24,
    paddingBottom: 40,
  },

  eyebrow: {
    color: theme.olive,
    fontSize: 12,
    letterSpacing: 2,
    textTransform: "uppercase",
    marginBottom: 10,
  },

  title: {
    color: theme.ink,
    fontSize: 27,
    fontWeight: "700",
    marginBottom: 20,
  },

  form: {
    gap: 10,
  },

  label: {
    color: theme.olive,
    fontSize: 12,
    marginTop: 12,
  },

  input: {
    backgroundColor: theme.white,
    borderWidth: 1,
    borderColor: theme.line,
    padding: 12,
    borderRadius: 4,
    color: theme.ink,
    marginTop: 6,
  },

  row: {
    flexDirection: "row",
    gap: 10,
  },

  terms: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginTop: 18,
    gap: 10,
  },

  checkbox: {
    width: 17,
    height: 17,
    backgroundColor: theme.ink,
    borderRadius: 3,
    marginTop: 2,
  },

  termsText: {
    color: theme.olive,
    fontSize: 12,
    lineHeight: 18,
    flex: 1,
  },

  bold: {
    color: theme.ink,
    fontWeight: "700",
  },

  button: {
    backgroundColor: theme.rust,
    padding: 14,
    marginTop: 22,
    alignItems: "center",
    borderRadius: 4,
  },

  buttonText: {
    color: theme.bone,
    fontWeight: "700",
  },

  footer: {
    textAlign: "center",
    marginTop: 20,
    color: theme.olive,
    fontSize: 13,
  },

  link: {
    color: theme.rust,
    fontWeight: "700",
  },
});
