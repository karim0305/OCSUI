import { StyleSheet, Text, View } from "react-native";

export const toastConfig = {
  error: ({ text1, text2 }: any) => (
    <View style={styles.deleteToast}>
      <Text style={styles.title}>{text1}</Text>
      <Text style={styles.message}>{text2}</Text>
    </View>
  ),

  success: ({ text1, text2 }: any) => (
    <View style={styles.successToast}>
      <Text style={styles.title}>{text1}</Text>
      <Text style={styles.message}>{text2}</Text>
    </View>
  ),
};

const styles = StyleSheet.create({
  deleteToast: {
    width: "90%",
    backgroundColor: "#B5532A", // delete/rust color
    padding: 15,
    borderRadius: 10,
    borderLeftWidth: 6,
    borderLeftColor: "#7A2E12",
  },

  successToast: {
    width: "90%",
    backgroundColor: "#5C5F4D",
    padding: 15,
    borderRadius: 10,
    borderLeftWidth: 6,
    borderLeftColor: "#3F412F",
  },

  title: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },

  message: {
    color: "#F2EDE4",
    marginTop: 3,
    fontSize: 12,
  },
});
