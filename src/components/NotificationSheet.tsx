// components/NotificationSheet.tsx
import { useNotificationStore } from "@/assets/store/notificationStore";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  GestureHandlerRootView,
  Swipeable,
} from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const theme = {
  ink: "#1C1B1A",
  bone: "#F2EDE4",
  rust: "#B5532A",
  gray: "#8A8680",
  line: "rgba(28,27,26,0.12)",
  olive: "#5B5A4E",
};

const ICON_MAP: Record<string, keyof typeof Ionicons.glyphMap> = {
  order: "cube",
  promo: "pricetag",
  general: "notifications",
  user: "person-add", // 👈 naya: "New User Registered" notifications ke liye
};

function timeAgo(dateStr: string): string {
  const date = new Date(dateStr);
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);

  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;

  return date.toLocaleDateString();
}

type NotificationSheetProps = {
  visible: boolean;
  onClose: () => void;
  children?: ReactNode;
};

export function NotificationSheet({
  visible,
  onClose,
  children,
}: NotificationSheetProps) {
  const insets = useSafeAreaInsets();
  const screenH = Dimensions.get("window").height;
  const translateY = useRef(new Animated.Value(-screenH)).current;
  const [mounted, setMounted] = useState(visible);

  const {
    notifications,
    loading,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    removeNotification,
  } = useNotificationStore();

  useEffect(() => {
    if (visible) {
      setMounted(true);
      fetchNotifications(); // 👈 sheet khulte hi real data fetch
      Animated.timing(translateY, {
        toValue: 0,
        duration: 280,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(translateY, {
        toValue: -screenH,
        duration: 220,
        useNativeDriver: true,
      }).start(() => setMounted(false));
    }
  }, [visible, translateY, screenH]);

  const handleBackdropPress = () => {
    Animated.timing(translateY, {
      toValue: -screenH,
      duration: 220,
      useNativeDriver: true,
    }).start(() => {
      setMounted(false);
      onClose();
    });
  };

  const handleItemPress = (id: string, isRead: boolean) => {
    if (!isRead) markAsRead(id);
  };

  const renderRightActions = (id: string) => (
    <TouchableOpacity
      style={styles.deleteAction}
      onPress={() => removeNotification(id)}
    >
      <Ionicons name="trash-outline" size={20} color="#fff" />
    </TouchableOpacity>
  );

  if (!mounted) return null;

  return (
    <Modal
      transparent
      visible={mounted}
      animationType="none"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlayTop} onPress={handleBackdropPress} />
      <Animated.View
        style={[
          styles.topSheet,
          { paddingTop: Math.max(insets.top, 8) },
          { transform: [{ translateY }] },
        ]}
      >
        <GestureHandlerRootView>
          <View style={styles.container}>
            <View style={styles.header}>
              <Text style={styles.title}>Notifications</Text>

              <TouchableOpacity onPress={markAllAsRead}>
                <Text style={styles.mark}>Mark all read</Text>
              </TouchableOpacity>
            </View>

            {loading ? (
              <View style={{ paddingVertical: 30 }}>
                <ActivityIndicator color={theme.rust} />
              </View>
            ) : notifications.length === 0 ? (
              <View style={{ paddingVertical: 30, alignItems: "center" }}>
                <Ionicons
                  name="notifications-off-outline"
                  size={28}
                  color={theme.gray}
                />
                <Text style={{ color: theme.gray, marginTop: 8, fontSize: 12 }}>
                  No notifications yet
                </Text>
              </View>
            ) : (
              <View style={styles.list}>
                {notifications.map((n, i) => (
                  <Swipeable
                    key={n._id}
                    renderRightActions={() => renderRightActions(n._id)}
                    overshootRight={false}
                  >
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() => handleItemPress(n._id, n.isRead)}
                      style={[
                        styles.item,
                        !n.isRead && styles.unreadItem,
                        i === notifications.length - 1 && styles.lastItem,
                      ]}
                    >
                      <View
                        style={[
                          styles.iconBox,
                          !n.isRead ? styles.iconBoxUnread : styles.iconBoxRead,
                        ]}
                      >
                        <Ionicons
                          name={ICON_MAP[n.type] || "notifications"}
                          size={18}
                          color={!n.isRead ? theme.rust : theme.olive}
                        />
                      </View>

                      <View style={styles.itemContent}>
                        <View style={styles.itemTopRow}>
                          <Text style={styles.itemTitle}>{n.title}</Text>
                          {!n.isRead ? <View style={styles.dot} /> : null}
                        </View>
                        <Text style={styles.body}>{n.body}</Text>
                        <Text style={styles.time}>{timeAgo(n.createdAt)}</Text>
                      </View>
                    </TouchableOpacity>
                  </Swipeable>
                ))}
              </View>
            )}
            {children}
          </View>
        </GestureHandlerRootView>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlayTop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.35)",
  },

  topSheet: {
    position: "absolute",
    left: 0,
    right: 0,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    backgroundColor: theme.bone,
    maxHeight: "85%",
    zIndex: 50,
  },

  container: { paddingBottom: 8, paddingHorizontal: 16 },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 6,
  },

  title: { fontSize: 19, fontWeight: "700", color: theme.ink },
  mark: { fontSize: 12, color: theme.rust, fontWeight: "700" },

  list: {
    paddingTop: 8,
    paddingBottom: 8,
  },

  item: {
    flexDirection: "row",
    gap: 13,
    paddingVertical: 14,
    backgroundColor: theme.bone,
    borderBottomWidth: 1,
    borderBottomColor: theme.line,
  },
  unreadItem: {
    backgroundColor: "rgba(181, 83, 42, 0.04)",
  },
  lastItem: {
    borderBottomWidth: 0,
  },

  deleteAction: {
    backgroundColor: theme.rust,
    justifyContent: "center",
    alignItems: "center",
    width: 64,
  },

  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    flexShrink: 0,
  },
  iconBoxUnread: {
    backgroundColor: theme.ink,
  },
  iconBoxRead: {
    backgroundColor: theme.bone,
  },

  itemContent: {
    flex: 1,
  },
  itemTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  itemTitle: {
    fontSize: 13.5,
    fontWeight: "700",
    color: theme.ink,
    flex: 1,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.rust,
    marginTop: 4,
    flexShrink: 0,
  },
  body: {
    fontSize: 12,
    color: theme.olive,
    marginTop: 3,
    lineHeight: 18,
  },
  time: {
    fontSize: 11,
    color: theme.gray,
    marginTop: 5,
  },
});
