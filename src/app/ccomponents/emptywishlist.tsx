import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const theme = {
  ink: "#1C1B1A",
  bone: "#F2EDE4",
  rust: "#B5532A",
  olive: "#5C5F4D",
  gray: "#8A8680",
  white: "#FFFFFF",
  line: "rgba(28,27,26,0.12)",
};

export default function EmptyWishlistScreen() {
  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => router.back()} style={styles.left}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Wishlist</Text>

        <View style={styles.right} />
      </View>

      {/* Empty State */}
      <View style={styles.content}>
        <View style={styles.iconCircle}>
          <Feather name="heart" size={36} color={theme.gray} />
        </View>

        <Text style={styles.title}>No items saved yet</Text>

        <Text style={styles.body}>
          Tap the heart icon on any product to save it here for later.
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={() => router.push("/")}
        >
          <Text style={styles.buttonText}>EXPLORE PRODUCTS</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bone,
    paddingHorizontal: 22,
    paddingTop: 10,
  },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
  },

  left: {
    width: 40,
    alignItems: "flex-start",
  },

  right: {
    width: 40,
  },

  backIcon: {
    fontSize: 24,
    color: theme.ink,
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: theme.ink,
  },

  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 40,
  },

  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: theme.bone,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: theme.line,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },

  title: {
    fontSize: 20,
    fontWeight: "700",
    color: theme.ink,
    textAlign: "center",
  },

  body: {
    marginTop: 10,
    fontSize: 13,
    color: theme.olive,
    textAlign: "center",
    lineHeight: 22,
    paddingHorizontal: 20,
  },

  button: {
    width: "100%",
    marginTop: 26,
    backgroundColor: theme.rust,
    paddingVertical: 15,
    borderRadius: 4,
    alignItems: "center",
  },

  buttonText: {
    color: theme.bone,
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
});
