import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

const theme = {
  rust: "#B5532A",
  gray: "#8A8680",
};

export default function Loader() {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={theme.rust} />

      <Text style={styles.text}>Loading...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  text: {
    marginTop: 12,
    fontSize: 14,
    color: theme.gray,
  },
});
