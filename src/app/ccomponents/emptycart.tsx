import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

const theme = {
  ink: "#1C1B1A",
  bone: "#F2EDE4",
  rust: "#B5532A",
  olive: "#5C5F4D",
  gray: "#8A8680",
  white: "#FFFFFF",
  line: "rgba(28,27,26,0.12)",
};

export default function EmptyCartScreen() {
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => router.back()} style={styles.left}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Shopping Cart</Text>

        <View style={styles.right} />
      </View>

      {/* Empty State */}
      <EmptyState
        icon="shopping-bag"
        title="Your cart is empty"
        body="Looks like you haven't added anything yet. Browse the new collection and find something you'll love."
        buttonText="START SHOPPING"
        onPress={() => router.push("/")}
      />
    </View>
  );
}

/* ---------- EMPTY STATE COMPONENT ---------- */

type EmptyStateProps = {
  icon: keyof typeof Feather.glyphMap;
  title: string;
  body: string;
  buttonText: string;
  onPress: () => void;
};

function EmptyState({
  icon,
  title,
  body,
  buttonText,
  onPress,
}: EmptyStateProps) {
  return (
    <View style={styles.content}>
      <View style={styles.iconCircle}>
        <Feather name={icon} size={36} color={theme.gray} />
      </View>

      <Text style={styles.title}>{title}</Text>

      <Text style={styles.body}>{body}</Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => router.push("/ccomponents/checkout")}
      >
        <Text style={styles.buttonText}>{buttonText}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bone,
    paddingHorizontal: 22,
    paddingTop: 10,
  },

  /* Header */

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

  /* Empty State */

  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },

  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: theme.line,
    backgroundColor: theme.bone,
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
    paddingHorizontal: 12,
  },

  button: {
    marginTop: 28,
    width: "100%",
    backgroundColor: theme.rust,
    paddingVertical: 15,
    borderRadius: 4,
    alignItems: "center",
  },

  buttonText: {
    color: theme.bone,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
});
