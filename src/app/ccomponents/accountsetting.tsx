import { router } from "expo-router";
import { useState } from "react";
import {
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

export default function AccountSettings() {
  const [notif, setNotif] = useState(true);
  const [email, setEmail] = useState(true);
  const [sms, setSms] = useState(false);
  const [dark, setDark] = useState(false);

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
            A
          </Text>
        </View>

        <View>
          <Text style={styles.h1}>Change Photo</Text>
          <Text style={styles.sub}>JPG or PNG, max 5MB</Text>
        </View>
      </View>

      {/* INPUTS */}
      <Text style={styles.section}>Personal Information</Text>

      <Input label="Full Name" value="Amelia Cross" />
      <Input label="Email Address" value="amelia.cross@mail.com" />
      <Input label="Phone Number" value="+92 300 1234567" />
      <Input label="Shipping Address" value="221B Garden Town, Multan" />

      {/* TOGGLES */}
      <Text style={styles.section}>Preferences</Text>

      <Toggle
        label="Push Notifications"
        sub="Order updates & offers"
        value={notif}
        setValue={setNotif}
      />
      <Toggle
        label="Email Newsletter"
        sub="Weekly drops & promos"
        value={email}
        setValue={setEmail}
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

      <Row label="Change Password" />
      <Row label="Two-Factor Authentication" />

      {/* BUTTONS */}
      <TouchableOpacity style={styles.saveBtn}>
        <Text style={styles.saveText}>SAVE CHANGES</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.deleteBtn}>
        <Text style={styles.deleteText}>DELETE ACCOUNT</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

/* ---------- COMPONENTS ---------- */

function Input({ label, value }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={styles.input} defaultValue={value} />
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

function Row({ label }) {
  return (
    <View style={styles.simpleRow}>
      <Text style={styles.rowText}>{label}</Text>
      <Text style={{ color: theme.gray }}>›</Text>
    </View>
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
