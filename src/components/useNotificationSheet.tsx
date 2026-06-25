import { Ionicons } from "@expo/vector-icons";
import BottomSheet from "@gorhom/bottom-sheet";
import { useMemo, useRef } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

const theme = {
  ink: "#1C1B1A",
  bone: "#F2EDE4",
  rust: "#B5532A",
  gray: "#8A8680",
  line: "rgba(28,27,26,0.12)",
  olive: "#5B5A4E",
};

const notifs = [
  {
    icon: "car",
    title: "Your order is out for delivery",
    body: "Order #TW-48217 will arrive today by 6 PM.",
    time: "2m ago",
    unread: true,
  },
  {
    icon: "cube",
    title: "Order shipped",
    body: "Order #TW-48217 has left the warehouse.",
    time: "1h ago",
    unread: true,
  },
];

export function useNotificationSheet() {
  const sheetRef = useRef(null);
  const snapPoints = useMemo(() => ["70%"], []);

  const openSheet = () => sheetRef.current?.snapToIndex(0);
  const closeSheet = () => sheetRef.current?.close();

  const SheetComponent = (
    <BottomSheet
      ref={sheetRef}
      index={-1}
      snapPoints={snapPoints}
      enablePanDownToClose
    >
      <View style={styles.container}>
        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.title}>Notifications</Text>

          <TouchableOpacity>
            <Text style={styles.mark}>Mark all read</Text>
          </TouchableOpacity>
        </View>

        {/* LIST */}
        {notifs.map((n, i) => (
          <View key={i} style={styles.item}>
            <View
              style={[
                styles.iconBox,
                n.unread && { backgroundColor: theme.ink },
              ]}
            >
              <Ionicons
                name={n.icon}
                size={18}
                color={n.unread ? theme.rust : theme.olive}
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>{n.title}</Text>
              <Text style={styles.body}>{n.body}</Text>
              <Text style={styles.time}>{n.time}</Text>
            </View>
          </View>
        ))}
      </View>
    </BottomSheet>
  );

  return { openSheet, SheetComponent };
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 18, backgroundColor: theme.bone },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  title: {
    fontSize: 18,
    fontWeight: "700",
    color: theme.ink,
  },

  mark: {
    fontSize: 12,
    color: theme.rust,
    fontWeight: "700",
  },

  item: {
    flexDirection: "row",
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.line,
  },

  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.bone,
  },

  itemTitle: {
    fontSize: 13.5,
    fontWeight: "700",
    color: theme.ink,
  },

  body: {
    fontSize: 12,
    color: theme.olive,
    marginTop: 3,
  },

  time: {
    fontSize: 11,
    color: theme.gray,
    marginTop: 4,
  },
});
