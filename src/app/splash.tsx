import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";

export default function SplashScreen() {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const dot1 = useRef(new Animated.Value(0.3)).current;
  const dot2 = useRef(new Animated.Value(0.3)).current;
  const dot3 = useRef(new Animated.Value(0.3)).current;

  // Fade-in logo
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1200,
      useNativeDriver: true,
    }).start();
  }, []);

  // Loading dots animation loop
  useEffect(() => {
    const animateDot = (dot: Animated.Value, delay: number) => {
      return Animated.loop(
        Animated.sequence([
          Animated.timing(dot, {
            toValue: 1,
            duration: 400,
            delay,
            useNativeDriver: true,
          }),
          Animated.timing(dot, {
            toValue: 0.3,
            duration: 400,
            useNativeDriver: true,
          }),
        ]),
      );
    };

    animateDot(dot1, 0).start();
    animateDot(dot2, 150).start();
    animateDot(dot3, 300).start();
  }, []);

  // Auto navigate to home after 2.5s
  useEffect(() => {
    const timer = setTimeout(() => {
      // router.replace("/(admin)/dashboard"); // home screen
      router.replace("/login"); // home screen
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <LinearGradient
      colors={["#0f0f0f", "#1a1a1a", "#0f0f0f"]}
      style={styles.container}
    >
      {/* Logo */}
      <Animated.View style={[styles.logoCircle, { opacity: fadeAnim }]}>
        <Text style={styles.logoText}>T</Text>
      </Animated.View>

      {/* Title */}
      <Animated.Text style={[styles.title, { opacity: fadeAnim }]}>
        THREAD<Text style={styles.accent}>WORKS</Text>
      </Animated.Text>

      <Animated.Text style={[styles.subtitle, { opacity: fadeAnim }]}>
        Tailored for the street
      </Animated.Text>

      {/* Loading dots */}
      <View style={styles.dots}>
        <Animated.View style={[styles.dot, { opacity: dot1 }]} />
        <Animated.View style={[styles.dot, { opacity: dot2 }]} />
        <Animated.View style={[styles.dot, { opacity: dot3 }]} />
      </View>

      {/* Footer */}
      <Text style={styles.footer}>v2.4.0 · loading wardrobe…</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  logoCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 2,
    borderColor: "#b35a3c",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 22,
  },

  logoText: {
    color: "#e5e0d6",
    fontSize: 34,
    fontWeight: "600",
  },

  title: {
    color: "#e5e0d6",
    fontSize: 30,
    letterSpacing: 1,
    fontWeight: "700",
  },

  accent: {
    color: "#b35a3c",
  },

  subtitle: {
    marginTop: 8,
    color: "#9c988e",
    fontSize: 11,
    letterSpacing: 3,
    textTransform: "uppercase",
  },

  dots: {
    flexDirection: "row",
    marginTop: 60,
    gap: 8,
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#b35a3c",
  },

  footer: {
    position: "absolute",
    bottom: 50,
    color: "#76726a",
    fontSize: 11,
  },
});
