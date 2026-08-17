import { useAuthStore } from "@/assets/store/authStore";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { UserApi } from "../../../api/apis"; // adjust path to match your project
import api from "../../../api/axiosInstance"; // adjust path if different in your project

import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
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
  gray: "#8A8680",
  white: "#FFFFFF",
  line: "rgba(28,27,26,0.12)",
};

interface AdminUser {
  _id?: string;
  id?: string;
  name?: string;
  email: string;
  phone?: string;
  cnic?: string;
  address?: string;
  adminId?: string;
  role?: string;
  image?: string;
}

export default function AdminAccountSettings() {
  const authUser = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const [profile, setProfile] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [notif, setNotif] = useState(true);
  const [email, setEmail] = useState(true);
  const [security, setSecurity] = useState(true);
  const [dark, setDark] = useState(false);

  // ---------------- LOAD USER (same simple pattern as AddEditUserModal) ----------------
  // authStore ka "user" object login response se aata hai aur usme already
  // pura data hota hai (_id, name, email, phone, cnic, address, role, image...).
  // Isliye seedha yahin se form fill kar dete hain — jaisa Edit User modal
  // editingUser prop se seedha form populate karta hai, koi extra fetch chahiye nahi.
  const userId = (authUser as any)?._id ?? authUser?.id;

  useEffect(() => {
    if (authUser) {
      setProfile(authUser as AdminUser);
    }
    setLoading(false);
  }, [authUser]);

  // Optional: background refresh taake latest data mile (agar dusri jagah se
  // profile update hua ho). Fail ho to bhi authStore wala data screen pe rehta hai.
  useEffect(() => {
    if (!userId) return;

    const refreshUser = async () => {
      try {
        const response = await api.get(UserApi.getUser(userId));
        const raw = response.data;
        const userData = raw?.data ?? raw; // wrapped {success,data} ya raw document, dono chalega

        if (userData && (userData._id || userData.id)) {
          setProfile(userData);
        }
      } catch (error: any) {
        console.log(error.response?.data || error.message);
        // silently ignore — authStore wala data already dikh raha hai
      }
    };

    refreshUser();
  }, [userId]);

  const updateField = (field: keyof AdminUser, value: string) => {
    setProfile((prev) => (prev ? { ...prev, [field]: value } : prev));
  };

  // ---------------- SAVE ----------------
  const handleSave = async () => {
    if (!userId) return;

    try {
      setSaving(true);

      // Backend agar PUT expect kare to api.patch ko api.put kar dena
      const response = await api.patch(UserApi.updateUser(userId), {
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
      });

      if (response.data.success) {
        Alert.alert("Saved", "Account information updated successfully");
      }
    } catch (error: any) {
      console.log(error.response?.data || error.message);
      Alert.alert("Error", "Failed to save changes");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color={theme.rust} size="large" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>←</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Admin Settings</Text>
        <View style={{ width: 30 }} />
      </View>

      {/* PROFILE */}
      {/* <View style={styles.profileRow}>
        <View style={styles.avatar}>
          <Text style={{ color: theme.bone, fontSize: 20, fontWeight: "700" }}>
            {profile?.name?.charAt(0)?.toUpperCase() || "A"}
          </Text>
        </View>

        <View>
          <Text style={styles.h1}>Change Photo</Text>
          <Text style={styles.sub}>JPG or PNG, max 5MB</Text>
        </View>
      </View> */}

      {/* INPUTS */}
      <Text style={styles.section}>Admin Information</Text>

      <Input
        label="Full Name"
        value={profile?.name ?? ""}
        onChangeText={(text) => updateField("name", text)}
      />
      <Input
        label="Email Address"
        value={profile?.email ?? ""}
        onChangeText={(text) => updateField("email", text)}
        keyboardType="email-address"
      />
      <Input
        label="Phone Number"
        value={profile?.phone ?? ""}
        onChangeText={(text) => updateField("phone", text)}
        keyboardType="phone-pad"
      />
      <Input
        label="Admin ID"
        value={profile?.adminId ?? "—"}
        editable={false}
      />
      <Input
        label="Role / Department"
        value={profile?.role ?? "—"}
        editable={false}
      />

      {/* TOGGLES */}
      <Text style={styles.section}>Preferences</Text>

      <Toggle
        label="Push Notifications"
        sub="System alerts & reports"
        value={notif}
        setValue={setNotif}
      />
      <Toggle
        label="Email Reports"
        sub="Weekly analytics & summaries"
        value={email}
        setValue={setEmail}
      />
      <Toggle
        label="Security Alerts"
        sub="Suspicious login attempts"
        value={security}
        setValue={setSecurity}
      />
      <Toggle
        label="Dark Mode"
        sub="Match system setting"
        value={dark}
        setValue={setDark}
      />

      <Row
        label="Manage offwers & promotions"
        icon="pricetag-outline"
        color={theme.rust}
        onPress={() => router.push("/acomponents/offers")}
      />

      {/* SECURITY */}
      <Text style={styles.section}>Security</Text>

      <Row
        label="Change Password"
        onPress={() => router.push("../../forget")}
      />

      <Row
        label="Manage Admin Access"
        icon="lock-closed-outline"
        color={theme.rust}
        onPress={() => router.push("/acomponents/access")}
      />

      <Row
        label="Logout"
        icon="log-out-outline"
        color={theme.rust}
        onPress={handleLogout}
      />

      {/* BUTTONS */}
      <TouchableOpacity
        style={[styles.saveBtn, saving && { opacity: 0.6 }]}
        onPress={handleSave}
        disabled={saving}
      >
        {saving ? (
          <ActivityIndicator color={theme.bone} />
        ) : (
          <Text style={styles.saveText}>SAVE CHANGES</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={styles.deleteBtn}>
        <Text style={styles.deleteText}>DELETE ACCOUNT</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

/* ---------- COMPONENTS ---------- */

function Input({
  label,
  value,
  onChangeText,
  editable = true,
  keyboardType,
}: {
  label: string;
  value: string;
  onChangeText?: (text: string) => void;
  editable?: boolean;
  keyboardType?: any;
}) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, !editable && { color: theme.gray }]}
        value={value}
        onChangeText={onChangeText}
        editable={editable}
        keyboardType={keyboardType}
      />
    </View>
  );
}

function Toggle({ label, sub, value, setValue }) {
  return (
    <View style={styles.toggleRow}>
      <View style={{ flex: 1 }}>
        <Text style={styles.toggleTitle}>{label}</Text>
        {sub && <Text style={styles.toggleSub}>{sub}</Text>}
      </View>

      <Switch
        value={value}
        onValueChange={setValue}
        trackColor={{ false: theme.line, true: theme.ink }}
        thumbColor={theme.white}
      />
    </View>
  );
}

function Row({ label, icon, color, onPress }) {
  return (
    <TouchableOpacity
      style={styles.simpleRow}
      onPress={onPress}
      activeOpacity={onPress ? 0.6 : 1}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        {icon && <Ionicons name={icon} size={16} color={color || theme.ink} />}
        <Text style={[styles.rowText, color && { color }]}>{label}</Text>
      </View>
      <Text style={{ color: theme.gray }}>›</Text>
    </TouchableOpacity>
  );
}

/* ---------- STYLES ---------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bone,
    paddingHorizontal: 22,
  },

  loadingContainer: {
    flex: 1,
    backgroundColor: theme.bone,
    alignItems: "center",
    justifyContent: "center",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
  },

  back: {
    fontSize: 24,
    color: theme.ink,
  },

  title: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.ink,
  },

  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    gap: 12,
  },

  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.ink,
    alignItems: "center",
    justifyContent: "center",
  },

  h1: {
    fontSize: 15,
    fontWeight: "700",
    color: theme.ink,
  },

  sub: {
    fontSize: 11,
    color: theme.gray,
    marginTop: 2,
  },

  section: {
    marginTop: 22,
    marginBottom: 10,
    fontSize: 12,
    fontWeight: "700",
    color: theme.olive,
    textTransform: "uppercase",
  },

  label: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 6,
    color: theme.ink,
  },

  input: {
    borderWidth: 1,
    borderColor: theme.line,
    backgroundColor: theme.white,
    padding: 12,
    borderRadius: 6,
    color: theme.ink,
  },

  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: theme.line,
  },

  toggleTitle: {
    fontSize: 13.5,
    fontWeight: "600",
    color: theme.ink,
  },

  toggleSub: {
    fontSize: 11,
    color: theme.gray,
    marginTop: 2,
  },

  simpleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: theme.line,
  },

  rowText: {
    fontSize: 13.5,
    fontWeight: "500",
    color: theme.ink,
  },

  saveBtn: {
    backgroundColor: theme.rust,
    padding: 14,
    marginTop: 26,
    borderRadius: 6,
    alignItems: "center",
  },

  saveText: {
    color: theme.bone,
    fontWeight: "700",
  },

  deleteBtn: {
    borderWidth: 1,
    borderColor: theme.rust,
    padding: 14,
    marginTop: 12,
    borderRadius: 6,
    alignItems: "center",
    marginBottom: 30,
  },

  deleteText: {
    color: theme.rust,
    fontWeight: "700",
  },
});
