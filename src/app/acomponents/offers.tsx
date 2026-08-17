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

import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

import { OfferApi } from "../../../api/apis";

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
  red: "#A94442",
  redBg: "rgba(169,68,66,0.10)",
};

const TABS = ["Active Offers", "Inactive Offers"] as const;
type Tab = (typeof TABS)[number];

interface OfferItem {
  _id: string;
  smallTitle: string;
  heading: string;
  buttonText: string;
  buttonLink: string;
  bannerImage?: string | null;
  backgroundColor: string;
  buttonColor: string;
  textColor: string;
  isActive: boolean;
  sortOrder: number;
  startDate?: string | null;
  endDate?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

interface OfferForm {
  smallTitle: string;
  heading: string;
  buttonText: string;
  buttonLink: string;
  backgroundColor: string;
  buttonColor: string;
  textColor: string;
  isActive: boolean;
  sortOrder: string;
  startDate: string;
  endDate: string;
}

const EMPTY_FORM: OfferForm = {
  smallTitle: "",
  heading: "",
  buttonText: "SHOP THE SALE",
  buttonLink: "/sale",
  backgroundColor: "#1B1B1B",
  buttonColor: "#C45127",
  textColor: "#FFFFFF",
  isActive: true,
  sortOrder: "1",
  startDate: "",
  endDate: "",
};

// ---------------- CLOUDINARY ----------------

const CLOUDINARY_UPLOAD_PRESET = "tailorImages";
const CLOUDINARY_CLOUD_NAME = "dzfqgziwl";

const CLOUDINARY_API = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;

export default function AdminOffersScreen() {
  const [activeTab, setActiveTab] = useState<Tab>("Active Offers");

  const [offers, setOffers] = useState<OfferItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingOffer, setEditingOffer] = useState<OfferItem | null>(null);

  const [viewingOffer, setViewingOffer] = useState<OfferItem | null>(null);

  // ---------------- FETCH OFFERS ----------------

  const fetchOffers = useCallback(async () => {
    try {
      const response = await axios.get(OfferApi.getOffers);

      const list: OfferItem[] =
        response.data?.data || response.data?.offers || response.data || [];

      setOffers(Array.isArray(list) ? list : []);
    } catch (error: any) {
      console.log("Fetch Offers Error:", error.response?.data || error.message);

      Toast.show({
        type: "error",
        text1: "Failed to load offers",
        text2: "Pull down to try again",
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchOffers();
  }, [fetchOffers]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchOffers();
  };

  // ---------------- FILTERED LISTS ----------------

  const activeOffers = offers.filter((offer) => offer.isActive === true);

  const inactiveOffers = offers.filter((offer) => offer.isActive === false);

  const listData =
    activeTab === "Active Offers" ? activeOffers : inactiveOffers;

  // ---------------- MODAL HANDLERS ----------------

  const handleAddOffer = () => {
    setEditingOffer(null);
    setEditModalVisible(true);
  };

  const openEditFromView = () => {
    if (!viewingOffer) return;

    setEditingOffer(viewingOffer);
    setViewingOffer(null);
    setEditModalVisible(true);
  };

  const openEditDirect = (offer: OfferItem) => {
    setEditingOffer(offer);
    setEditModalVisible(true);
  };

  const closeEditModal = () => {
    setEditModalVisible(false);
    setEditingOffer(null);
  };

  const handleSaved = () => {
    closeEditModal();
    fetchOffers();
  };

  // ---------------- DELETE ----------------

  const handleDeleteOffer = (offer: OfferItem) => {
    Alert.alert(
      "Delete Offer",
      `Are you sure you want to delete "${offer.heading}"?`,
      [
        {
          text: "CANCEL",
          style: "cancel",
        },
        {
          text: "DELETE",
          style: "destructive",
          onPress: async () => {
            try {
              await axios.delete(OfferApi.deleteOffer(offer._id));

              Toast.show({
                type: "success",
                text1: "Offer Deleted",
                text2: `${offer.heading} was deleted`,
              });

              fetchOffers();
            } catch (error: any) {
              console.log(
                "Delete Offer Error:",
                error.response?.data || error.message,
              );

              Toast.show({
                type: "error",
                text1: "Delete Failed",
                text2: "Could not delete offer",
              });
            }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <View style={styles.container}>
        {/* HEADER */}

        <View style={styles.header}>
          <View>
            <Text style={styles.hello}>Offer Management</Text>

            <Text style={styles.title}>Offers</Text>
          </View>

          <TouchableOpacity style={styles.addBtn} onPress={handleAddOffer}>
            <Ionicons name="add" size={22} color={theme.bone} />
          </TouchableOpacity>
        </View>

        {/* TABS */}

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
                <View style={styles.tabInner}>
                  <Text
                    style={[styles.tabText, active && styles.tabTextActive]}
                  >
                    {tab}
                  </Text>

                  <View
                    style={[
                      styles.countBadge,
                      active && styles.countBadgeActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.countText,
                        active && styles.countTextActive,
                      ]}
                    >
                      {tab === "Active Offers"
                        ? activeOffers.length
                        : inactiveOffers.length}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* CONTENT */}

        {loading ? (
          <View style={styles.emptyState}>
            <ActivityIndicator color={theme.rust} />

            <Text style={styles.emptyText}>Loading offers...</Text>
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
              <OfferRow
                offer={item}
                onView={() => setViewingOffer(item)}
                onEdit={() => openEditDirect(item)}
                onDelete={() => handleDeleteOffer(item)}
              />
            )}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Ionicons
                  name="pricetag-outline"
                  size={30}
                  color={theme.gray}
                />

                <Text style={styles.emptyText}>
                  No {activeTab.toLowerCase()} found
                </Text>

                {activeTab === "Active Offers" && (
                  <TouchableOpacity
                    style={styles.emptyAddBtn}
                    onPress={handleAddOffer}
                  >
                    <Text style={styles.emptyAddText}>ADD OFFER</Text>
                  </TouchableOpacity>
                )}
              </View>
            }
          />
        )}

        {/* VIEW OFFER */}

        <OfferViewModal
          offer={viewingOffer}
          onClose={() => setViewingOffer(null)}
          onEdit={openEditFromView}
          onDelete={() => {
            if (viewingOffer) {
              setViewingOffer(null);
              handleDeleteOffer(viewingOffer);
            }
          }}
        />

        {/* ADD / EDIT */}

        <AddEditOfferModal
          visible={editModalVisible}
          onClose={closeEditModal}
          onSaved={handleSaved}
          editingOffer={editingOffer}
        />
      </View>
    </SafeAreaView>
  );
}

/* =========================================================
   OFFER VIEW MODAL
========================================================= */

function OfferViewModal({
  offer,
  onClose,
  onEdit,
  onDelete,
}: {
  offer: OfferItem | null;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  if (!offer) return null;

  return (
    <Modal
      visible={!!offer}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalCardWrap}>
          <View style={styles.modalCard}>
            {/* HEADER */}

            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Offer Details</Text>

              <TouchableOpacity onPress={onClose} hitSlop={8}>
                <Ionicons name="close" size={22} color={theme.ink} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* BANNER PREVIEW */}

              <OfferPreview offer={offer} />

              {/* STATUS */}

              <View style={styles.viewStatusRow}>
                <View
                  style={[
                    styles.statusBadge,
                    offer.isActive
                      ? styles.statusActive
                      : styles.statusInactive,
                  ]}
                >
                  <View
                    style={[
                      styles.statusDot,
                      {
                        backgroundColor: offer.isActive
                          ? theme.green
                          : theme.gray,
                      },
                    ]}
                  />

                  <Text
                    style={[
                      styles.statusText,
                      {
                        color: offer.isActive ? theme.green : theme.gray,
                      },
                    ]}
                  >
                    {offer.isActive ? "Active" : "Inactive"}
                  </Text>
                </View>
              </View>

              {/* DETAILS */}

              <Text style={styles.section}>Offer Details</Text>

              <DetailRow
                icon="text-outline"
                label="Small Title"
                value={offer.smallTitle}
              />

              <DetailRow
                icon="text-outline"
                label="Heading"
                value={offer.heading}
              />

              <DetailRow
                icon="radio-button-on-outline"
                label="Button Text"
                value={offer.buttonText}
              />

              <DetailRow
                icon="link-outline"
                label="Button Link"
                value={offer.buttonLink}
              />

              <DetailRow
                icon="list-outline"
                label="Sort Order"
                value={String(offer.sortOrder)}
              />

              {offer.startDate && (
                <DetailRow
                  icon="calendar-outline"
                  label="Start Date"
                  value={formatDate(offer.startDate)}
                />
              )}

              {offer.endDate && (
                <DetailRow
                  icon="calendar-outline"
                  label="End Date"
                  value={formatDate(offer.endDate)}
                />
              )}

              {/* COLORS */}

              <Text style={styles.section}>Colors</Text>

              <ColorRow label="Background" color={offer.backgroundColor} />

              <ColorRow label="Button" color={offer.buttonColor} />

              <ColorRow label="Text" color={offer.textColor} />

              {/* ACTIONS */}

              <TouchableOpacity style={styles.saveBtn} onPress={onEdit}>
                <Text style={styles.saveText}>EDIT OFFER</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.deleteBtn} onPress={onDelete}>
                <Text style={styles.deleteText}>DELETE OFFER</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
                <Text style={styles.cancelText}>CLOSE</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </View>
    </Modal>
  );
}

/* =========================================================
   OFFER PREVIEW
========================================================= */

function OfferPreview({ offer }: { offer: OfferItem }) {
  return (
    <View
      style={[
        styles.offerPreview,
        {
          backgroundColor: offer.backgroundColor || "#1B1B1B",
        },
      ]}
    >
      {offer.bannerImage ? (
        <Image
          source={{
            uri: offer.bannerImage,
          }}
          style={styles.previewImage}
        />
      ) : null}

      <View style={styles.previewOverlay}>
        <Text
          style={[
            styles.previewSmallTitle,
            {
              color: offer.textColor || "#FFFFFF",
            },
          ]}
        >
          {offer.smallTitle}
        </Text>

        <Text
          style={[
            styles.previewHeading,
            {
              color: offer.textColor || "#FFFFFF",
            },
          ]}
        >
          {offer.heading}
        </Text>

        <View
          style={[
            styles.previewButton,
            {
              backgroundColor: offer.buttonColor || "#C45127",
            },
          ]}
        >
          <Text
            style={[
              styles.previewButtonText,
              {
                color: offer.textColor || "#FFFFFF",
              },
            ]}
          >
            {offer.buttonText}
          </Text>
        </View>
      </View>
    </View>
  );
}

/* =========================================================
   ADD / EDIT OFFER MODAL
========================================================= */

function AddEditOfferModal({
  visible,
  onClose,
  onSaved,
  editingOffer,
}: {
  visible: boolean;
  onClose: () => void;
  onSaved: () => void;
  editingOffer: OfferItem | null;
}) {
  const isEditing = !!editingOffer;

  const [form, setForm] = useState<OfferForm>(EMPTY_FORM);

  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);

  const [newImageUri, setNewImageUri] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);

  // ---------------- POPULATE ----------------

  useEffect(() => {
    if (!visible) return;

    if (editingOffer) {
      setForm({
        smallTitle: editingOffer.smallTitle || "",

        heading: editingOffer.heading || "",

        buttonText: editingOffer.buttonText || "SHOP THE SALE",

        buttonLink: editingOffer.buttonLink || "/sale",

        backgroundColor: editingOffer.backgroundColor || "#1B1B1B",

        buttonColor: editingOffer.buttonColor || "#C45127",

        textColor: editingOffer.textColor || "#FFFFFF",

        isActive: editingOffer.isActive,

        sortOrder: String(editingOffer.sortOrder ?? 1),

        startDate: editingOffer.startDate
          ? formatDateInput(editingOffer.startDate)
          : "",

        endDate: editingOffer.endDate
          ? formatDateInput(editingOffer.endDate)
          : "",
      });

      setExistingImageUrl(editingOffer.bannerImage || null);
    } else {
      setForm({
        ...EMPTY_FORM,
      });

      setExistingImageUrl(null);
    }

    setNewImageUri(null);
  }, [visible, editingOffer]);

  // ---------------- UPDATE FORM ----------------

  const update = (key: keyof OfferForm, value: string | boolean) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const resetAndClose = () => {
    setForm({
      ...EMPTY_FORM,
    });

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
        "Allow gallery access to upload a banner image",
      );

      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [16, 7],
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
      name: `offer-${Date.now()}.jpg`,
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

  // ---------------- SAVE ----------------

  const handleSave = async () => {
    if (
      !form.smallTitle.trim() ||
      !form.heading.trim() ||
      !form.buttonText.trim() ||
      !form.buttonLink.trim()
    ) {
      Alert.alert(
        "Missing fields",
        "Small Title, Heading, Button Text and Button Link are required",
      );

      return;
    }

    try {
      setSaving(true);

      let imageUrl = existingImageUrl;

      // Upload only when a new image is selected

      if (newImageUri) {
        imageUrl = await uploadToCloudinary(newImageUri);

        if (!imageUrl) {
          Alert.alert("Image upload failed", "Please try again.");

          return;
        }
      }

      const payload: any = {
        smallTitle: form.smallTitle.trim(),

        heading: form.heading.trim(),

        buttonText: form.buttonText.trim(),

        buttonLink: form.buttonLink.trim(),

        backgroundColor: form.backgroundColor.trim(),

        buttonColor: form.buttonColor.trim(),

        textColor: form.textColor.trim(),

        isActive: form.isActive,

        sortOrder: Number(form.sortOrder) || 1,
      };

      // Image

      if (imageUrl) {
        payload.bannerImage = imageUrl;
      } else if (isEditing && editingOffer?.bannerImage) {
        payload.bannerImage = editingOffer.bannerImage;
      }

      // Dates

      if (form.startDate.trim()) {
        payload.startDate = new Date(form.startDate.trim()).toISOString();
      } else {
        payload.startDate = null;
      }

      if (form.endDate.trim()) {
        payload.endDate = new Date(form.endDate.trim()).toISOString();
      } else {
        payload.endDate = null;
      }

      // UPDATE

      if (isEditing && editingOffer) {
        const response = await axios.patch(
          OfferApi.updateOffer(editingOffer._id),
          payload,
        );

        Toast.show({
          type: "success",
          text1: "Offer Updated",
          text2: response.data?.message || `${form.heading} was updated`,
        });
      }

      // CREATE
      else {
        const response = await axios.post(OfferApi.createOffer, payload);

        Toast.show({
          type: "success",
          text1: "Offer Created",
          text2: response.data?.message || `${form.heading} was added`,
        });
      }

      onSaved();
    } catch (error: any) {
      console.log("Save Offer Error:", error.response?.data || error.message);

      const backendMessage = error.response?.data?.message;

      Alert.alert(
        "Error",
        Array.isArray(backendMessage)
          ? backendMessage.join("\n")
          : backendMessage || "Failed to save offer",
      );
    } finally {
      setSaving(false);
    }
  };

  const bannerUri = newImageUri || existingImageUrl;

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
            {/* HEADER */}

            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {isEditing ? "Edit Offer" : "Add Offer"}
              </Text>

              <TouchableOpacity onPress={resetAndClose} hitSlop={8}>
                <Ionicons name="close" size={22} color={theme.ink} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* BANNER IMAGE */}

              <View style={styles.bannerPickWrap}>
                <TouchableOpacity onPress={pickImage} activeOpacity={0.8}>
                  {bannerUri ? (
                    <Image
                      source={{
                        uri: bannerUri,
                      }}
                      style={styles.bannerPickImg}
                    />
                  ) : (
                    <View style={styles.bannerPickEmpty}>
                      <Ionicons
                        name="image-outline"
                        size={32}
                        color={theme.gray}
                      />

                      <Text style={styles.bannerEmptyText}>
                        Add Banner Image
                      </Text>
                    </View>
                  )}

                  <View style={styles.bannerPickBadge}>
                    <Ionicons name="add" size={15} color={theme.bone} />
                  </View>
                </TouchableOpacity>

                <Text style={styles.avatarPickLabel}>Offer Banner</Text>

                <Text style={styles.sub}>JPG or PNG, max 5MB</Text>
              </View>

              {/* TEXT */}

              <Text style={styles.section}>Offer Content</Text>

              <FormInput
                label="Small Title *"
                value={form.smallTitle}
                onChangeText={(v: string) => update("smallTitle", v)}
                placeholder="e.g. END OF SEASON"
              />

              <FormInput
                label="Main Heading *"
                value={form.heading}
                onChangeText={(v: string) => update("heading", v)}
                placeholder="e.g. Up to 40% off outerwear"
              />

              <FormInput
                label="Button Text *"
                value={form.buttonText}
                onChangeText={(v: string) => update("buttonText", v)}
                placeholder="SHOP THE SALE"
              />

              <FormInput
                label="Button Link *"
                value={form.buttonLink}
                onChangeText={(v: string) => update("buttonLink", v)}
                placeholder="/sale"
                autoCapitalize="none"
              />

              {/* COLORS */}

              <Text style={styles.section}>Colors</Text>

              <FormInput
                label="Background Color"
                value={form.backgroundColor}
                onChangeText={(v: string) => update("backgroundColor", v)}
                placeholder="#1B1B1B"
                autoCapitalize="characters"
              />

              <FormInput
                label="Button Color"
                value={form.buttonColor}
                onChangeText={(v: string) => update("buttonColor", v)}
                placeholder="#C45127"
                autoCapitalize="characters"
              />

              <FormInput
                label="Text Color"
                value={form.textColor}
                onChangeText={(v: string) => update("textColor", v)}
                placeholder="#FFFFFF"
                autoCapitalize="characters"
              />

              {/* ORDER */}

              <Text style={styles.section}>Display Settings</Text>

              <FormInput
                label="Sort Order"
                value={form.sortOrder}
                onChangeText={(v: string) => update("sortOrder", v)}
                placeholder="1"
                keyboardType="number-pad"
              />

              {/* DATES */}

              <Text style={styles.section}>Schedule</Text>

              <FormInput
                label="Start Date"
                value={form.startDate}
                onChangeText={(v: string) => update("startDate", v)}
                placeholder="2026-08-01"
              />

              <FormInput
                label="End Date"
                value={form.endDate}
                onChangeText={(v: string) => update("endDate", v)}
                placeholder="2026-08-31"
              />

              {/* ACTIVE */}

              <View style={styles.toggleRow}>
                <View
                  style={{
                    flex: 1,
                  }}
                >
                  <Text style={styles.toggleTitle}>Active Offer</Text>

                  <Text style={styles.toggleSub}>
                    Show this offer on the storefront
                  </Text>
                </View>

                <Switch
                  value={form.isActive}
                  onValueChange={(value) => update("isActive", value)}
                  trackColor={{
                    false: theme.line,
                    true: theme.ink,
                  }}
                  thumbColor={theme.white}
                />
              </View>

              {/* PREVIEW */}

              <Text style={styles.section}>Preview</Text>

              <OfferPreview
                offer={{
                  _id: "",
                  smallTitle: form.smallTitle || "END OF SEASON",
                  heading: form.heading || "Up to 40% off outerwear",
                  buttonText: form.buttonText || "SHOP THE SALE",
                  buttonLink: form.buttonLink || "/sale",
                  bannerImage: bannerUri,
                  backgroundColor: form.backgroundColor || "#1B1B1B",
                  buttonColor: form.buttonColor || "#C45127",
                  textColor: form.textColor || "#FFFFFF",
                  isActive: form.isActive,
                  sortOrder: Number(form.sortOrder) || 1,
                }}
              />

              {/* SAVE */}

              <TouchableOpacity
                style={[
                  styles.saveBtn,
                  saving && {
                    opacity: 0.6,
                  },
                ]}
                onPress={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color={theme.bone} />
                ) : (
                  <Text style={styles.saveText}>
                    {isEditing ? "UPDATE OFFER" : "SAVE OFFER"}
                  </Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.cancelBtn,
                  saving && {
                    opacity: 0.6,
                  },
                ]}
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

/* =========================================================
   OFFER ROW
========================================================= */

function OfferRow({
  offer,
  onView,
  onEdit,
  onDelete,
}: {
  offer: OfferItem;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const isActive = offer.isActive;

  return (
    <TouchableOpacity
      style={styles.offerRow}
      onPress={onView}
      activeOpacity={0.7}
    >
      {/* IMAGE */}

      {offer.bannerImage ? (
        <Image
          source={{
            uri: offer.bannerImage,
          }}
          style={styles.offerThumb}
        />
      ) : (
        <View
          style={[
            styles.offerThumb,
            styles.offerThumbFallback,
            {
              backgroundColor: offer.backgroundColor || theme.ink,
            },
          ]}
        >
          <Ionicons
            name="pricetag-outline"
            size={22}
            color={offer.textColor || theme.bone}
          />
        </View>
      )}

      {/* CONTENT */}

      <View
        style={{
          flex: 1,
          marginLeft: 12,
        }}
      >
        <Text style={styles.offerSmallTitle} numberOfLines={1}>
          {offer.smallTitle}
        </Text>

        <Text style={styles.offerHeading} numberOfLines={2}>
          {offer.heading}
        </Text>

        <Text style={styles.offerButtonText} numberOfLines={1}>
          {offer.buttonText}
        </Text>
      </View>

      {/* STATUS */}

      <View
        style={[
          styles.statusBadge,
          isActive ? styles.statusActive : styles.statusInactive,
        ]}
      >
        <View
          style={[
            styles.statusDot,
            {
              backgroundColor: isActive ? theme.green : theme.gray,
            },
          ]}
        />

        <Text
          style={[
            styles.statusText,
            {
              color: isActive ? theme.green : theme.gray,
            },
          ]}
        >
          {isActive ? "Active" : "Inactive"}
        </Text>
      </View>

      {/* EDIT */}

      <TouchableOpacity
        style={styles.editBtn}
        onPress={onEdit}
        hitSlop={{
          top: 8,
          bottom: 8,
          left: 8,
          right: 8,
        }}
      >
        <Ionicons name="pencil-outline" size={16} color={theme.ink} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

/* =========================================================
   DETAIL ROW
========================================================= */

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

      <View
        style={{
          flex: 1,
        }}
      >
        <Text style={styles.detailLabel}>{label}</Text>

        <Text style={styles.detailValue}>{value || "—"}</Text>
      </View>
    </View>
  );
}

/* =========================================================
   COLOR ROW
========================================================= */

function ColorRow({ label, color }: { label: string; color: string }) {
  return (
    <View style={styles.colorRow}>
      <View
        style={[
          styles.colorPreview,
          {
            backgroundColor: color || "#000000",
          },
        ]}
      />

      <Text style={styles.colorLabel}>{label}</Text>

      <Text style={styles.colorValue}>{color}</Text>
    </View>
  );
}

/* =========================================================
   FORM INPUT
========================================================= */

function FormInput({ label, ...rest }: { label: string; [key: string]: any }) {
  return (
    <View
      style={{
        marginBottom: 14,
      }}
    >
      <Text style={styles.label}>{label}</Text>

      <TextInput
        style={styles.input}
        placeholderTextColor={theme.gray}
        {...rest}
      />
    </View>
  );
}

/* =========================================================
   DATE HELPERS
========================================================= */

function formatDate(date: string) {
  try {
    return new Date(date).toLocaleDateString();
  } catch {
    return date;
  }
}

function formatDateInput(date: string) {
  try {
    return new Date(date).toISOString().split("T")[0];
  } catch {
    return "";
  }
}

/* =========================================================
   STYLES
========================================================= */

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
    paddingVertical: 9,
    borderRadius: 7,
    alignItems: "center",
  },

  tabActive: {
    backgroundColor: theme.ink,
  },

  tabInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  tabText: {
    fontSize: 11.5,
    fontWeight: "700",
    color: theme.olive,
  },

  tabTextActive: {
    color: theme.bone,
  },

  countBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: theme.bone,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 5,
  },

  countBadgeActive: {
    backgroundColor: "rgba(242,237,228,0.15)",
  },

  countText: {
    fontSize: 9.5,
    fontWeight: "800",
    color: theme.ink,
  },

  countTextActive: {
    color: theme.bone,
  },

  listContent: {
    paddingTop: 18,
    paddingBottom: 30,
    flexGrow: 1,
  },

  /* OFFER ROW */

  offerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: theme.line,
  },

  offerThumb: {
    width: 74,
    height: 58,
    borderRadius: 8,
    backgroundColor: theme.ink,
  },

  offerThumbFallback: {
    alignItems: "center",
    justifyContent: "center",
  },

  offerSmallTitle: {
    fontSize: 9.5,
    fontWeight: "800",
    color: theme.gray,
    letterSpacing: 0.5,
    marginBottom: 2,
  },

  offerHeading: {
    fontSize: 13,
    fontWeight: "700",
    color: theme.ink,
    lineHeight: 17,
  },

  offerButtonText: {
    fontSize: 10,
    color: theme.rust,
    fontWeight: "700",
    marginTop: 3,
  },

  /* STATUS */

  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
    paddingHorizontal: 7,
    borderRadius: 10,
    marginRight: 7,
    gap: 4,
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
    fontSize: 9.5,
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

  emptyAddBtn: {
    marginTop: 8,
    backgroundColor: theme.rust,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 6,
  },

  emptyAddText: {
    color: theme.bone,
    fontSize: 11,
    fontWeight: "800",
  },

  /* MODAL */

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(28,27,26,0.45)",
    justifyContent: "flex-end",
  },

  modalCardWrap: {
    maxHeight: "92%",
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

  /* BANNER PICKER */

  bannerPickWrap: {
    alignItems: "center",
    marginTop: 10,
    marginBottom: 6,
  },

  bannerPickEmpty: {
    width: 300,
    height: 125,
    borderRadius: 10,
    backgroundColor: theme.white,
    borderWidth: 1.5,
    borderColor: theme.line,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
  },

  bannerEmptyText: {
    fontSize: 11,
    color: theme.gray,
    marginTop: 6,
    fontWeight: "600",
  },

  bannerPickImg: {
    width: 300,
    height: 125,
    borderRadius: 10,
  },

  bannerPickBadge: {
    position: "absolute",
    right: -5,
    bottom: -5,
    width: 28,
    height: 28,
    borderRadius: 14,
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

  /* PREVIEW */

  offerPreview: {
    width: "100%",
    minHeight: 155,
    borderRadius: 10,
    overflow: "hidden",
    position: "relative",
    marginTop: 4,
  },

  previewImage: {
    ...StyleSheet.absoluteFill,
    width: "100%",
    height: "100%",
    resizeMode: "cover",
    opacity: 0.75,
  },

  previewOverlay: {
    flex: 1,
    padding: 22,
    justifyContent: "center",
  },

  previewSmallTitle: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.3,
    marginBottom: 6,
  },

  previewHeading: {
    fontSize: 21,
    fontWeight: "800",
    maxWidth: "80%",
    marginBottom: 14,
  },

  previewButton: {
    alignSelf: "flex-start",
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 4,
  },

  previewButtonText: {
    fontSize: 9.5,
    fontWeight: "800",
  },

  viewStatusRow: {
    marginTop: 12,
    alignItems: "flex-start",
  },

  /* DETAILS */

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

  /* COLORS */

  colorRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderColor: theme.line,
  },

  colorPreview: {
    width: 28,
    height: 28,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: theme.line,
    marginRight: 10,
  },

  colorLabel: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: "600",
    color: theme.ink,
  },

  colorValue: {
    fontSize: 11,
    color: theme.gray,
    fontWeight: "600",
  },

  /* BUTTONS */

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

  deleteBtn: {
    backgroundColor: theme.redBg,
    padding: 14,
    marginTop: 12,
    borderRadius: 6,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(169,68,66,0.2)",
  },

  deleteText: {
    color: theme.red,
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
});
