import { useAuthStore } from "@/assets/store/authStore";
import { router } from "expo-router";
import { useEffect, useState } from "react";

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
import Toast from "react-native-toast-message";

import { UserApi } from "../../../api/apis"; // adjust path if different in your project
import api from "../../../api/axiosInstance"; // adjust path if different in your project

const theme = {
  ink: "#1C1B1A",
  bone: "#F2EDE4",
  rust: "#B5532A",
  olive: "#5C5F4D",
  gray: "#8A8680",
  white: "#FFFFFF",
  line: "rgba(28,27,26,0.12)",
};

interface CustomerProfile {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  image?: string;
}

export default function AccountSettings() {
  const authUser = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  // authStore ka User object me id field "_id" hai (backend/Mongo se aata hai)
  const userId = (authUser as any)?._id ?? authUser?.id;

  const [profile, setProfile] = useState<CustomerProfile>({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [notif, setNotif] = useState(true);
  const [sms, setSms] = useState(false);
  const [dark, setDark] = useState(false);

  // authStore ka user login ke waqt already pura data rakhta hai — seedha
  // yahin se form fill kar dete hain, jaisa Edit User modal karta hai
  useEffect(() => {
    if (authUser) {
      setProfile({
        name: authUser.name,
        email: authUser.email,
        phone: (authUser as any).phone,
        address: (authUser as any).address,
        image: (authUser as any).image,
      });
    }
  }, [authUser]);

  const updateField = (field: keyof CustomerProfile, value: string) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  // ---------------- SAVE CHANGES ----------------
  const handleSave = async () => {
    if (!userId) return;

    try {
      setSaving(true);

      const response = await api.patch(UserApi.updateUser(userId), {
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
        address: profile.address,
      });

      if (response.data?.success !== false) {
        Toast.show({
          type: "success",
          text1: "Profile Updated",
          text2: "Your changes have been saved.",
        });
      }
    } catch (error: any) {
      const message = error.response?.data?.message || "Failed to save changes";
      Toast.show({ type: "error", text1: "Error", text2: message });
    } finally {
      setSaving(false);
    }
  };

  // ---------------- CHANGE PASSWORD ----------------
  const handleChangePassword = () => {
    // Forgot-password flow reuse kar rahe hain (email OTP se password reset)
    router.push("/forget");
  };

  // ---------------- DELETE ACCOUNT (deactivate, hard delete nahi) ----------------
  const handleDeleteAccount = () => {
    Alert.alert("Account Deleted", "Your account has been deleted.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Deactivate",
        style: "destructive",
        onPress: async () => {
          if (!userId) return;

          try {
            setDeleting(true);

            await api.patch(UserApi.updateUser(userId), {
              status: "Inactive",
            });

            Toast.show({
              type: "success",
              text1: "Account Deleted",
              text2: "You have been logged out.",
            });

            logout();
            router.replace("/login");
          } catch (error: any) {
            const message =
              error.response?.data?.message || "Failed to deactivate account";
            Toast.show({ type: "error", text1: "Error", text2: message });
          } finally {
            setDeleting(false);
          }
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>←</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Account Settings</Text>
        <View style={{ width: 30 }} />
      </View>

      {/* PROFILE */}
      <View style={styles.profileRow}>
        <View style={styles.avatar}>
          <Text style={{ color: theme.bone, fontSize: 20, fontWeight: "700" }}>
            {profile.name?.charAt(0)?.toUpperCase() || "?"}
          </Text>
        </View>

        <View>
          <Text style={styles.h1}>Change Photo</Text>
          <Text style={styles.sub}>JPG or PNG, max 5MB</Text>
        </View>
      </View>

      {/* INPUTS */}
      <Text style={styles.section}>Personal Information</Text>

      <Input
        label="Full Name"
        value={profile.name ?? ""}
        onChangeText={(text) => updateField("name", text)}
      />
      <Input
        label="Email Address"
        value={profile.email ?? ""}
        onChangeText={(text) => updateField("email", text)}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <Input
        label="Phone Number"
        value={profile.phone ?? ""}
        onChangeText={(text) => updateField("phone", text)}
        keyboardType="phone-pad"
      />
      <Input
        label="Shipping Address"
        value={profile.address ?? ""}
        onChangeText={(text) => updateField("address", text)}
      />

      {/* TOGGLES */}
      <Text style={styles.section}>Preferences</Text>

      <Toggle
        label="Push Notifications"
        sub="Order updates & offers"
        value={notif}
        setValue={setNotif}
      />
      <Toggle
        label="SMS Alerts"
        sub="Delivery updates only"
        value={sms}
        setValue={setSms}
      />
      <Toggle
        label="Dark Mode"
        sub="Match system setting"
        value={dark}
        setValue={setDark}
      />

      {/* SECURITY */}
      <Text style={styles.section}>Security</Text>

      <Row label="Change Password" onPress={handleChangePassword} />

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

      <TouchableOpacity
        style={[styles.deleteBtn, deleting && { opacity: 0.6 }]}
        onPress={handleDeleteAccount}
        disabled={deleting}
      >
        {deleting ? (
          <ActivityIndicator color={theme.rust} />
        ) : (
          <Text style={styles.deleteText}>DELETE ACCOUNT</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

/* ---------- COMPONENTS ---------- */

function Input({
  label,
  value,
  onChangeText,
  keyboardType,
  autoCapitalize,
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  keyboardType?: any;
  autoCapitalize?: any;
}) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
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

function Row({ label, onPress }: { label: string; onPress?: () => void }) {
  return (
    <TouchableOpacity
      style={styles.simpleRow}
      onPress={onPress}
      activeOpacity={onPress ? 0.6 : 1}
    >
      <Text style={styles.rowText}>{label}</Text>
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
