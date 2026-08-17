import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import * as ImagePicker from "expo-image-picker";
import { useCallback, useEffect, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { useAuthStore } from "@/assets/store/authStore";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { UserApi } from "../../../api/apis";

const theme = {
  ink: "#1C1B1A",
  bone: "#F2EDE4",
  rust: "#B5532A",
  olive: "#5C5F4D",
  gray: "#8A8680",
  white: "#FFFFFF",
  line: "rgba(28,27,26,0.12)",
  green: "#4E7A51",
  greenBg: "rgba(78,122,81,0.12)",
};

// Access tab removed — only Admin & Clients remain
const TABS = ["Admin", "Clients"] as const;
type Tab = (typeof TABS)[number];

const ROLE_OPTIONS = ["Admin", "Customer"] as const;
type Role = (typeof ROLE_OPTIONS)[number];

// ---------------- CLOUDINARY (same account as product screen) ----------------
const CLOUDINARY_UPLOAD_PRESET = "tailorImages";
const CLOUDINARY_CLOUD_NAME = "dzfqgziwl";
const CLOUDINARY_API = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;

// ---------------- TYPES (mirrors the Mongoose User schema) ----------------

interface UserItem {
  _id: string;
  name: string;
  email: string;
  phone: string;
  cnic: string;
  address?: string;
  role: string;
  image?: string;
  status: "Active" | "Inactive";
}

interface UserForm {
  name: string;
  email: string;
  phone: string;
  cnic: string;
  address: string;
  role: Role;
  status: "Active" | "Inactive";
  password: string;
}

const EMPTY_FORM: UserForm = {
  name: "",
  email: "",
  phone: "",
  cnic: "",
  address: "",
  role: "Customer",
  status: "Active",
  password: "",
};

export default function AdminUsersScreen() {
  const [activeTab, setActiveTab] = useState<Tab>("Admin");
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<UserItem | null>(null);

  const [viewingUser, setViewingUser] = useState<UserItem | null>(null);
  const user = useAuthStore((state) => state.user);

  const currentUserName = user?.name || "User";

  // ---------------- FETCH USERS ----------------

  const fetchUsers = useCallback(async () => {
    try {
      const response = await axios.get(UserApi.getUsers);
      const list: UserItem[] =
        response.data?.data || response.data?.users || response.data || [];
      setUsers(list);
    } catch (error: any) {
      console.log("Fetch Users Error:", error.response?.data || error.message);
      Toast.show({
        type: "error",
        text1: "Failed to load users",
        text2: "Pull down to try again",
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchUsers();
  };

  // ---------------- DERIVED LISTS ----------------

  const adminUsers = users.filter(
    (u) => (u.role || "").toLowerCase() === "admin",
  );
  const clientUsers = users.filter(
    (u) => (u.role || "").toLowerCase() === "customer",
  );

  const listData = activeTab === "Admin" ? adminUsers : clientUsers;

  // ---------------- MODAL HANDLERS ----------------

  const handleAddUser = () => {
    setEditingUser(null);
    setEditModalVisible(true);
  };

  const openEditFromView = () => {
    if (!viewingUser) return;
    setEditingUser(viewingUser);
    setViewingUser(null);
    setEditModalVisible(true);
  };

  const openEditDirect = (user: UserItem) => {
    setEditingUser(user);
    setEditModalVisible(true);
  };

  const closeEditModal = () => {
    setEditModalVisible(false);
    setEditingUser(null);
  };

  const handleSaved = () => {
    closeEditModal();
    fetchUsers();
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <View style={styles.container}>
        {/* HEADER */}
        <View style={styles.header}>
          <View>
            <Text style={styles.hello}>Welcome back</Text>
            <Text style={styles.title}>{currentUserName}</Text>
          </View>

          <TouchableOpacity style={styles.addBtn} onPress={handleAddUser}>
            <Ionicons name="add" size={22} color={theme.bone} />
          </TouchableOpacity>
        </View>

        {/* TABS — full width, 2 tabs only */}
        <View style={styles.tabsRow}>
          {TABS.map((tab) => {
            const active = tab === activeTab;
            return (
              <TouchableOpacity
                key={tab}
                onPress={() => setActiveTab(tab)}
                style={[styles.tab, active && styles.tabActive]}
                activeOpacity={0.8}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>
                  {tab}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* CONTENT */}
        {loading ? (
          <View style={styles.emptyState}>
            <ActivityIndicator color={theme.rust} />
            <Text style={styles.emptyText}>Loading users...</Text>
          </View>
        ) : (
          <FlatList
            data={listData}
            keyExtractor={(item) => item._id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={theme.rust}
              />
            }
            renderItem={({ item }) => (
              <UserRow
                user={item}
                onView={() => setViewingUser(item)}
                onEdit={() => openEditDirect(item)}
              />
            )}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Ionicons name="people-outline" size={26} color={theme.gray} />
                <Text style={styles.emptyText}>
                  No {activeTab.toLowerCase()} found
                </Text>
              </View>
            }
          />
        )}

        {/* PROFILE VIEW MODAL */}
        <UserProfileModal
          user={viewingUser}
          onClose={() => setViewingUser(null)}
          onEdit={openEditFromView}
        />

        {/* ADD / EDIT USER MODAL */}
        <AddEditUserModal
          visible={editModalVisible}
          onClose={closeEditModal}
          onSaved={handleSaved}
          editingUser={editingUser}
          defaultRole={activeTab === "Clients" ? "Customer" : "Admin"}
        />
      </View>
    </SafeAreaView>
  );
}

/* ---------- USER PROFILE VIEW MODAL ---------- */

function UserProfileModal({
  user,
  onClose,
  onEdit,
}: {
  user: UserItem | null;
  onClose: () => void;
  onEdit: () => void;
}) {
  if (!user) return null;
  const isActive = user.status === "Active";

  return (
    <Modal
      visible={!!user}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalCardWrap}>
          <View style={styles.modalCard}>
            {/* HEADER */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>User Profile</Text>
              <TouchableOpacity onPress={onClose} hitSlop={8}>
                <Ionicons name="close" size={22} color={theme.ink} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* AVATAR */}
              <View style={styles.avatarPickWrap}>
                {user.image ? (
                  <Image
                    source={{ uri: user.image }}
                    style={styles.avatarPickImg}
                  />
                ) : (
                  <View style={styles.avatarPickEmpty}>
                    <Text style={styles.avatarInitialLg}>
                      {user.name?.charAt(0)?.toUpperCase() || "?"}
                    </Text>
                  </View>
                )}
                <Text style={styles.avatarPickLabel}>{user.name}</Text>

                <View
                  style={[
                    styles.statusBadge,
                    { marginTop: 8, marginRight: 0 },
                    isActive ? styles.statusActive : styles.statusInactive,
                  ]}
                >
                  <View
                    style={[
                      styles.statusDot,
                      { backgroundColor: isActive ? theme.green : theme.gray },
                    ]}
                  />
                  <Text
                    style={[
                      styles.statusText,
                      { color: isActive ? theme.green : theme.gray },
                    ]}
                  >
                    {user.status}
                  </Text>
                </View>
              </View>

              {/* DETAILS */}
              <Text style={styles.section}>Details</Text>

              <DetailRow icon="person-outline" label="Role" value={user.role} />
              <DetailRow icon="mail-outline" label="Email" value={user.email} />
              <DetailRow icon="call-outline" label="Phone" value={user.phone} />
              <DetailRow icon="card-outline" label="CNIC" value={user.cnic} />
              <DetailRow
                icon="location-outline"
                label="Address"
                value={user.address || "—"}
              />

              {/* ACTIONS */}
              <TouchableOpacity style={styles.saveBtn} onPress={onEdit}>
                <Text style={styles.saveText}>EDIT</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
                <Text style={styles.cancelText}>CANCEL</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: any;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailIconWrap}>
        <Ionicons name={icon} size={16} color={theme.olive} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue}>{value}</Text>
      </View>
    </View>
  );
}

/* ---------- ADD / EDIT USER MODAL ---------- */

function AddEditUserModal({
  visible,
  onClose,
  onSaved,
  editingUser,
  defaultRole,
}: {
  visible: boolean;
  onClose: () => void;
  onSaved: () => void;
  editingUser: UserItem | null;
  defaultRole: Role;
}) {
  const isEditing = !!editingUser;

  const [form, setForm] = useState<UserForm>({
    ...EMPTY_FORM,
    role: defaultRole,
  });
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);
  const [newImageUri, setNewImageUri] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // populate / reset the form whenever the modal opens
  useEffect(() => {
    if (!visible) return;

    if (editingUser) {
      setForm({
        name: editingUser.name || "",
        email: editingUser.email || "",
        phone: editingUser.phone || "",
        cnic: editingUser.cnic || "",
        address: editingUser.address || "",
        role: (editingUser.role as Role) || defaultRole,
        status: editingUser.status || "Active",
        password: "", // never pre-fill — password is hashed; blank = keep unchanged
      });
      setExistingImageUrl(editingUser.image || null);
    } else {
      setForm({ ...EMPTY_FORM, role: defaultRole });
      setExistingImageUrl(null);
    }
    setNewImageUri(null);
  }, [visible, editingUser, defaultRole]);

  const update = (key: keyof UserForm, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const resetAndClose = () => {
    setForm({ ...EMPTY_FORM, role: defaultRole });
    setExistingImageUrl(null);
    setNewImageUri(null);
    onClose();
  };

  // ---------------- IMAGE PICKER ----------------

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Permission required",
        "Allow gallery access to upload a photo",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setNewImageUri(result.assets[0].uri);
    }
  };

  // ---------------- CLOUDINARY ----------------

  const uploadToCloudinary = async (uri: string) => {
    const formData = new FormData();
    formData.append("file", {
      uri,
      type: "image/jpeg",
      name: `user-${Date.now()}.jpg`,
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

  // ---------------- SAVE (CREATE / UPDATE) ----------------

  const handleSave = async () => {
    if (!form.name || !form.email || !form.phone || !form.cnic) {
      Alert.alert("Missing fields", "Name, Email, Phone and CNIC are required");
      return;
    }

    try {
      setSaving(true);

      let imageUrl = existingImageUrl;
      if (newImageUri) {
        imageUrl = await uploadToCloudinary(newImageUri);
      }

      const payload = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        cnic: form.cnic,
        address: form.address,
        role: form.role,
        status: form.status,
        ...(imageUrl ? { image: imageUrl } : {}),
        // blank password: add -> backend default ("123456") applies;
        // edit -> keep the user's existing (hashed) password unchanged
        ...(form.password ? { password: form.password } : {}),
      };

      if (isEditing && editingUser) {
        const response = await axios.patch(
          UserApi.updateUser(editingUser._id),
          payload,
        );
        Toast.show({
          type: "success",
          text1: "User Updated",
          text2: response.data?.message || `${form.name} was updated`,
        });
      } else {
        const response = await axios.post(UserApi.addUser, payload);
        Toast.show({
          type: "success",
          text1: "User Created",
          text2: response.data?.message || `${form.name} was added`,
        });
      }

      onSaved();
    } catch (error: any) {
      console.log("Save User Error:", error.response?.data || error.message);
      Alert.alert("Error", "Failed to save user");
    } finally {
      setSaving(false);
    }
  };

  const avatarUri = newImageUri || existingImageUrl;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={resetAndClose}
    >
      <View style={styles.modalOverlay}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.modalCardWrap}
        >
          <View style={styles.modalCard}>
            {/* MODAL HEADER */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {isEditing ? "Edit User" : "Add User"}
              </Text>
              <TouchableOpacity onPress={resetAndClose} hitSlop={8}>
                <Ionicons name="close" size={22} color={theme.ink} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* AVATAR PICKER — first & largest */}
              <View style={styles.avatarPickWrap}>
                <TouchableOpacity onPress={pickImage} activeOpacity={0.8}>
                  {avatarUri ? (
                    <Image
                      source={{ uri: avatarUri }}
                      style={styles.avatarPickImg}
                    />
                  ) : (
                    <View style={styles.avatarPickEmpty}>
                      <Ionicons
                        name="camera-outline"
                        size={26}
                        color={theme.gray}
                      />
                    </View>
                  )}
                  <View style={styles.avatarPickBadge}>
                    <Ionicons name="add" size={14} color={theme.bone} />
                  </View>
                </TouchableOpacity>
                <Text style={styles.avatarPickLabel}>Upload Photo</Text>
                <Text style={styles.sub}>JPG or PNG, max 5MB</Text>
              </View>

              {/* REQUIRED FIELDS */}
              <Text style={styles.section}>Required Information</Text>

              <FormInput
                label="Full Name *"
                value={form.name}
                onChangeText={(v: string) => update("name", v)}
                placeholder="e.g. Bilal Khan"
              />
              <FormInput
                label="Email Address *"
                value={form.email}
                onChangeText={(v: string) => update("email", v)}
                placeholder="name@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <FormInput
                label="Phone Number *"
                value={form.phone}
                onChangeText={(v: string) => update("phone", v)}
                placeholder="+92 300 1234567"
                keyboardType="phone-pad"
              />
              <FormInput
                label="CNIC *"
                value={form.cnic}
                onChangeText={(v: string) => update("cnic", v)}
                placeholder="42101-1234567-1"
                keyboardType="number-pad"
              />
              <FormInput
                label={isEditing ? "Reset Password" : "Password"}
                value={form.password}
                onChangeText={(v: string) => update("password", v)}
                placeholder={
                  isEditing
                    ? "Leave blank to keep current password"
                    : "Default: 123456"
                }
                secureTextEntry
              />

              {/* OPTIONAL FIELDS */}
              <Text style={styles.section}>Additional Details</Text>

              <FormInput
                label="Address"
                value={form.address}
                onChangeText={(v: string) => update("address", v)}
                placeholder="House #, Street, City"
              />

              {/* ROLE DROPDOWN (chips, matches product screen style) */}
              <Text style={styles.label}>Role</Text>
              <View style={styles.roleRow}>
                {ROLE_OPTIONS.map((role) => {
                  const active = form.role === role;
                  return (
                    <TouchableOpacity
                      key={role}
                      onPress={() => update("role", role)}
                      style={[styles.roleChip, active && styles.roleChipActive]}
                    >
                      <Text
                        style={[
                          styles.roleChipText,
                          active && styles.roleChipTextActive,
                        ]}
                      >
                        {role}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={styles.toggleRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.toggleTitle}>Active Status</Text>
                  <Text style={styles.toggleSub}>
                    Inactive users can't log in
                  </Text>
                </View>
                <Switch
                  value={form.status === "Active"}
                  onValueChange={(v) =>
                    update("status", v ? "Active" : "Inactive")
                  }
                  trackColor={{ false: theme.line, true: theme.ink }}
                  thumbColor={theme.white}
                />
              </View>

              {/* ACTIONS */}
              <TouchableOpacity
                style={[styles.saveBtn, saving && { opacity: 0.6 }]}
                onPress={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color={theme.bone} />
                ) : (
                  <Text style={styles.saveText}>
                    {isEditing ? "UPDATE USER" : "SAVE USER"}
                  </Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.cancelBtn, saving && { opacity: 0.6 }]}
                onPress={resetAndClose}
                disabled={saving}
              >
                <Text style={styles.cancelText}>CANCEL</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

function FormInput({ label, ...rest }: { label: string; [key: string]: any }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        placeholderTextColor={theme.gray}
        {...rest}
      />
    </View>
  );
}

/* ---------- LIST ROW ---------- */

function UserRow({
  user,
  onView,
  onEdit,
}: {
  user: UserItem;
  onView: () => void;
  onEdit: () => void;
}) {
  const isActive = user.status === "Active";

  return (
    <TouchableOpacity
      style={styles.userRow}
      onPress={onView}
      activeOpacity={0.7}
    >
      {user.image ? (
        <Image source={{ uri: user.image }} style={styles.avatar} />
      ) : (
        <View style={styles.avatarFallback}>
          <Text style={styles.avatarInitial}>
            {user.name?.charAt(0)?.toUpperCase() || "?"}
          </Text>
        </View>
      )}

      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={styles.userName}>{user.name}</Text>
        <Text style={styles.userRole}>{user.role}</Text>
      </View>

      <View
        style={[
          styles.statusBadge,
          isActive ? styles.statusActive : styles.statusInactive,
        ]}
      >
        <View
          style={[
            styles.statusDot,
            { backgroundColor: isActive ? theme.green : theme.gray },
          ]}
        />
        <Text
          style={[
            styles.statusText,
            { color: isActive ? theme.green : theme.gray },
          ]}
        >
          {user.status}
        </Text>
      </View>

      <TouchableOpacity
        style={styles.editBtn}
        onPress={onEdit}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Ionicons name="pencil-outline" size={16} color={theme.ink} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

/* ---------- STYLES ---------- */

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.bone,
  },

  container: {
    flex: 1,
    backgroundColor: theme.bone,
    paddingHorizontal: 22,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 10,
    paddingBottom: 8,
  },

  hello: {
    fontSize: 11,
    color: theme.gray,
    marginBottom: 2,
  },

  title: {
    fontSize: 18,
    fontWeight: "700",
    color: theme.ink,
  },

  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.ink,
    alignItems: "center",
    justifyContent: "center",
  },

  // full-width, 2-tab segmented control (no horizontal scroll needed)
  tabsRow: {
    flexDirection: "row",
    marginTop: 16,
    backgroundColor: theme.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.line,
    padding: 4,
    gap: 4,
  },

  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 7,
    alignItems: "center",
  },

  tabActive: {
    backgroundColor: theme.ink,
  },

  tabText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: theme.olive,
  },

  tabTextActive: {
    color: theme.bone,
  },

  listContent: {
    paddingTop: 18,
    paddingBottom: 30,
    flexGrow: 1,
  },

  userRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: theme.line,
  },

  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },

  avatarFallback: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.ink,
    alignItems: "center",
    justifyContent: "center",
  },

  avatarInitial: {
    color: theme.bone,
    fontSize: 16,
    fontWeight: "700",
  },

  avatarInitialLg: {
    color: theme.bone,
    fontSize: 30,
    fontWeight: "700",
  },

  userName: {
    fontSize: 13.5,
    fontWeight: "700",
    color: theme.ink,
  },

  userRole: {
    fontSize: 11.5,
    color: theme.gray,
    marginTop: 2,
  },

  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 10,
    marginRight: 10,
    gap: 5,
  },

  statusActive: {
    backgroundColor: theme.greenBg,
  },

  statusInactive: {
    backgroundColor: theme.line,
  },

  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },

  statusText: {
    fontSize: 10.5,
    fontWeight: "700",
  },

  editBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: theme.line,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.white,
  },

  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingTop: 60,
    paddingBottom: 80,
  },

  emptyText: {
    fontSize: 12.5,
    color: theme.gray,
  },

  /* ---- MODAL (shared by view/add/edit) ---- */

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(28,27,26,0.45)",
    justifyContent: "flex-end",
  },

  modalCardWrap: {
    maxHeight: "90%",
  },

  modalCard: {
    backgroundColor: theme.bone,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 22,
    paddingTop: 16,
    paddingBottom: 24,
  },

  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },

  modalTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.ink,
  },

  avatarPickWrap: {
    alignItems: "center",
    marginTop: 8,
    marginBottom: 6,
  },

  avatarPickEmpty: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: theme.white,
    borderWidth: 1.5,
    borderColor: theme.line,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
  },

  avatarPickImg: {
    width: 90,
    height: 90,
    borderRadius: 45,
  },

  avatarPickBadge: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: theme.rust,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: theme.bone,
  },

  avatarPickLabel: {
    fontSize: 13.5,
    fontWeight: "700",
    color: theme.ink,
    marginTop: 10,
  },

  sub: {
    fontSize: 11,
    color: theme.gray,
    marginTop: 2,
  },

  section: {
    marginTop: 20,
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

  roleRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 4,
  },

  roleChip: {
    paddingVertical: 9,
    paddingHorizontal: 20,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: theme.line,
    backgroundColor: theme.white,
  },

  roleChipActive: {
    backgroundColor: theme.ink,
    borderColor: theme.ink,
  },

  roleChipText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: theme.ink,
  },

  roleChipTextActive: {
    color: theme.bone,
  },

  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderColor: theme.line,
    marginTop: 16,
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

  saveBtn: {
    backgroundColor: theme.rust,
    padding: 14,
    marginTop: 20,
    borderRadius: 6,
    alignItems: "center",
  },

  saveText: {
    color: theme.bone,
    fontWeight: "700",
  },

  cancelBtn: {
    borderWidth: 1,
    borderColor: theme.line,
    padding: 14,
    marginTop: 12,
    borderRadius: 6,
    alignItems: "center",
    marginBottom: 8,
  },

  cancelText: {
    color: theme.ink,
    fontWeight: "700",
  },

  /* ---- PROFILE VIEW DETAIL ROWS ---- */

  detailRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: theme.line,
    gap: 10,
  },

  detailIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: theme.white,
    borderWidth: 1,
    borderColor: theme.line,
    alignItems: "center",
    justifyContent: "center",
  },

  detailLabel: {
    fontSize: 10.5,
    fontWeight: "700",
    color: theme.gray,
    textTransform: "uppercase",
    marginBottom: 2,
  },

  detailValue: {
    fontSize: 13.5,
    color: theme.ink,
    fontWeight: "500",
  },
});
