import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useState } from "react";

import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import Toast from "react-native-toast-message";
import { UserApi } from "../../api/apis";

const theme = {
  ink: "#1C1B1A",
  bone: "#F2EDE4",
  rust: "#B5532A",
  olive: "#5C5F4D",
  gray: "#8A8680",
  white: "#FFFFFF",
  line: "rgba(28,27,26,0.12)",
};

// same Cloudinary account used across the app
const CLOUDINARY_UPLOAD_PRESET = "tailorImages";
const CLOUDINARY_CLOUD_NAME = "dzfqgziwl";
const CLOUDINARY_API = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;

export default function RegisterScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [cnic, setCnic] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [address, setAddress] = useState("");

  const [imageUri, setImageUri] = useState<string | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [saving, setSaving] = useState(false);

  // ---------------- IMAGE PICKER ----------------

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Toast.show({
        type: "error",
        text1: "Permission required",
        text2: "Allow gallery access to upload a photo",
      });
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const uploadToCloudinary = async (uri: string) => {
    const formData = new FormData();
    formData.append("file", {
      uri,
      type: "image/jpeg",
      name: `customer-${Date.now()}.jpg`,
    } as any);
    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

    try {
      const response = await axios.post(CLOUDINARY_API, formData, {
        transformRequest: (data) => data,
        headers: {
          Accept: "application/json",
          "Content-Type": "multipart/form-data",
        },
      });
      return response.data.secure_url as string;
    } catch (error: any) {
      console.log("Cloudinary Error:", error.response?.data || error.message);
      return null;
    }
  };

  // ---------------- REGISTER ----------------

  const handleRegister = async () => {
    if (!name || !email || !phone || !password || !confirm) {
      Toast.show({
        type: "error",
        text1: "Missing information",
        text2: "Please fill in name, email, phone, and password",
      });
      return;
    }

    if (password.length < 6) {
      Toast.show({
        type: "error",
        text1: "Weak password",
        text2: "Password must be at least 6 characters",
      });
      return;
    }

    if (password !== confirm) {
      Toast.show({
        type: "error",
        text1: "Passwords don't match",
        text2: "Please re-check your password fields",
      });
      return;
    }

    if (!agreed) {
      Toast.show({
        type: "error",
        text1: "Terms required",
        text2: "Please accept the Terms of Service to continue",
      });
      return;
    }

    try {
      setSaving(true);

      let imageUrl: string | null = null;
      if (imageUri) {
        imageUrl = await uploadToCloudinary(imageUri);
      }

      // cnic is required + unique in the schema — if the user skipped it,
      // generate a unique dummy value instead of sending an empty string
      const finalCnic =
        cnic.trim() || `CNIC-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

      const payload = {
        name,
        email,
        phone,
        password,
        cnic: finalCnic,
        address: address.trim() || "Not provided",
        role: "Customer", // fixed in code — never shown/editable in the UI
        ...(imageUrl ? { image: imageUrl } : {}),
      };

      const response = await axios.post(UserApi.addUser, payload);

      Toast.show({
        type: "success",
        text1: "Account created",
        text2: response.data?.message || "Please sign in to continue",
      });

      router.replace("/login");
    } catch (error: any) {
      console.log("Register Error:", error.response?.data || error.message);
      Toast.show({
        type: "error",
        text1: "Registration failed",
        text2: error.response?.data?.message || "Something went wrong",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <Text style={styles.eyebrow}>Join the club</Text>

      <Text style={styles.title}>Create your account</Text>

      {/* Profile Photo */}
      <View style={styles.avatarWrap}>
        <TouchableOpacity onPress={pickImage} activeOpacity={0.8}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.avatarImg} />
          ) : (
            <View style={styles.avatarEmpty}>
              <Ionicons name="camera-outline" size={26} color={theme.gray} />
            </View>
          )}
          <View style={styles.avatarBadge}>
            <Ionicons name="add" size={14} color={theme.bone} />
          </View>
        </TouchableOpacity>
        <Text style={styles.avatarLabel}>Upload Photo</Text>
        <Text style={styles.avatarSub}>JPG or PNG, max 5MB</Text>
      </View>

      {/* Inputs */}
      <View style={styles.form}>
        <Text style={styles.label}>Full Name</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="e.g. Amelia Cross"
          placeholderTextColor={theme.gray}
        />

        <Text style={styles.label}>Email Address</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          placeholderTextColor={theme.gray}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Text style={styles.label}>Phone Number</Text>
        <TextInput
          style={styles.input}
          value={phone}
          onChangeText={setPhone}
          placeholder="+92 300 1234567"
          placeholderTextColor={theme.gray}
          keyboardType="phone-pad"
        />

        <Text style={styles.label}>CNIC (Optional)</Text>
        <TextInput
          style={styles.input}
          value={cnic}
          onChangeText={setCnic}
          placeholder="42101-1234567-1"
          placeholderTextColor={theme.gray}
          keyboardType="number-pad"
        />

        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholderTextColor={theme.gray}
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Confirm</Text>
            <TextInput
              style={styles.input}
              value={confirm}
              onChangeText={setConfirm}
              secureTextEntry
              placeholderTextColor={theme.gray}
            />
          </View>
        </View>

        <Text style={styles.label}>Shipping Address</Text>
        <TextInput
          style={styles.input}
          value={address}
          onChangeText={setAddress}
          placeholder="House #, Street, City"
          placeholderTextColor={theme.gray}
        />
      </View>

      {/* Terms */}
      <TouchableOpacity
        style={styles.terms}
        activeOpacity={0.8}
        onPress={() => setAgreed((prev) => !prev)}
      >
        <View style={[styles.checkbox, agreed && styles.checkboxActive]}>
          {agreed && <Ionicons name="checkmark" size={12} color={theme.bone} />}
        </View>
        <Text style={styles.termsText}>
          I agree to the <Text style={styles.bold}>Terms of Service</Text>,{" "}
          <Text style={styles.bold}>Privacy Policy</Text>, and the store's{" "}
          <Text style={styles.bold}>Returns & Exchange Policy</Text>. I confirm
          the sizing, shipping address, and order details I provide are
          accurate.
        </Text>
      </TouchableOpacity>

      {/* Button */}
      <TouchableOpacity
        style={[styles.button, saving && { opacity: 0.7 }]}
        onPress={handleRegister}
        disabled={saving}
      >
        {saving ? (
          <ActivityIndicator color={theme.bone} />
        ) : (
          <Text style={styles.buttonText}>CREATE ACCOUNT</Text>
        )}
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

  avatarWrap: {
    alignItems: "center",
    marginBottom: 10,
  },

  avatarEmpty: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: theme.white,
    borderWidth: 1.5,
    borderColor: theme.line,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
  },

  avatarImg: {
    width: 84,
    height: 84,
    borderRadius: 42,
  },

  avatarBadge: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.rust,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: theme.bone,
  },

  avatarLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: theme.ink,
    marginTop: 10,
  },

  avatarSub: {
    fontSize: 11,
    color: theme.gray,
    marginTop: 2,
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
    backgroundColor: theme.white,
    borderWidth: 1.5,
    borderColor: theme.line,
    borderRadius: 3,
    marginTop: 2,
    alignItems: "center",
    justifyContent: "center",
  },

  checkboxActive: {
    backgroundColor: theme.ink,
    borderColor: theme.ink,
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
