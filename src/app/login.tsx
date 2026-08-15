import { useAuthStore } from "@/assets/store/authStore";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import api from "../../api/axiosInstance";

import * as Google from "expo-auth-session/providers/google";
import * as WebBrowser from "expo-web-browser";

import {
  ActivityIndicator,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import Toast from "react-native-toast-message";
import { AuthApi } from "../../api/apis";

// Required once at module scope so the Google auth popup closes correctly
WebBrowser.maybeCompleteAuthSession();

const theme = {
  ink: "#1C1B1A",
  bone: "#F2EDE4",
  rust: "#B5532A",
  rustDark: "#943f1c",
  olive: "#5C5F4D",
  gray: "#8A8680",
  line: "rgba(28,27,26,0.12)",
  white: "#FFFFFF",
};

const OTP_LENGTH = 6;
const RESEND_SECONDS = 300;

// 👇 Google Cloud Console se banaye hue Client IDs yahan daalein
const GOOGLE_CLIENT_IDS = {
  expoClientId: "YOUR_EXPO_CLIENT_ID.apps.googleusercontent.com",
  iosClientId: "YOUR_IOS_CLIENT_ID.apps.googleusercontent.com",
  androidClientId: "YOUR_ANDROID_CLIENT_ID.apps.googleusercontent.com",
  webClientId: "YOUR_WEB_CLIENT_ID.apps.googleusercontent.com",
};

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false); // 👈 naya
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore((state) => state.setAuth);

  const [googleLoading, setGoogleLoading] = useState(false);
  const [phoneModalVisible, setPhoneModalVisible] = useState(false);

  // ---------------- GOOGLE ----------------
  const [request, response, promptAsync] =
    Google.useIdTokenAuthRequest(GOOGLE_CLIENT_IDS);

  useEffect(() => {
    if (response?.type === "success") {
      const idToken = response.params?.id_token;
      if (idToken) handleGoogleLogin(idToken);
    } else if (response?.type === "error") {
      Toast.show({ type: "error", text1: "Google sign-in cancelled" });
    }
  }, [response]);

  const routeAfterAuth = (user: any) => {
    const role = (user?.role || "").toLowerCase();
    if (role === "admin") {
      router.replace("/(admin)/dashboard");
    } else {
      router.replace("/(customer)");
    }
  };

  const handleGoogleLogin = async (idToken: string) => {
    try {
      setGoogleLoading(true);

      const response = await api.post(AuthApi.Login, { idToken });
      const { access_token, user } = response.data;

      setAuth(user, access_token);

      Toast.show({
        type: "success",
        text1: "Welcome!",
        text2: `Signed in as ${user?.name || user?.email}`,
      });

      routeAfterAuth(user);
    } catch (error: any) {
      const backendMessage = error.response?.data?.message;
      Toast.show({
        type: "error",
        text1: "Google Sign-In Failed",
        text2: backendMessage || "Please try again",
      });
    } finally {
      setGoogleLoading(false);
    }
  };

  // ---------------- EMAIL/PASSWORD LOGIN (unchanged) ----------------
  const handleLogin = async () => {
    if (!email || !password) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Please enter both email and password",
      });
      return;
    }

    try {
      setLoading(true);

      const response = await api.post(AuthApi.Login, { email, password });
      const { access_token, user } = response.data;

      if (!access_token) {
        Toast.show({
          type: "error",
          text1: "Login Failed",
          text2: "Invalid email or password",
        });
        return;
      }

      setAuth(user, access_token);
      routeAfterAuth(user);
    } catch (error: any) {
      const backendMessage = error.response?.data?.message;
      Toast.show({
        type: "error",
        text1: "Login Failed",
        text2: backendMessage || "Invalid email or password",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>Welcome back</Text>

      <Text style={styles.title}>Sign in to{"\n"}your closet</Text>

      {/* Tabs */}
      <View style={styles.tabs}>
        <View style={styles.activeTab}>
          <Text style={styles.activeTabText}>CUSTOMER</Text>
        </View>
        <View style={styles.tab}>
          <Text style={styles.tabText}>ADMIN</Text>
        </View>
      </View>

      {/* Email */}
      <Text style={styles.label}>Email Address</Text>
      <TextInput
        value={email}
        onChangeText={setEmail}
        style={styles.input}
        placeholder="you@example.com"
        placeholderTextColor={theme.gray}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      {/* Password */}
      <Text style={styles.label}>Password</Text>
      <View style={styles.passwordWrapper}>
        <TextInput
          value={password}
          onChangeText={setPassword}
          style={styles.passwordInput}
          placeholder="Enter your password"
          placeholderTextColor={theme.gray}
          secureTextEntry={!showPassword}
        />
        <TouchableOpacity
          style={styles.eyeButton}
          onPress={() => setShowPassword((prev) => !prev)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Feather
            name={showPassword ? "eye-off" : "eye"}
            size={18}
            color={theme.gray}
          />
        </TouchableOpacity>
      </View>

      <Text style={styles.forgot} onPress={() => router.push("/forget")}>
        Forgot Password?
      </Text>

      {/* Button */}
      <TouchableOpacity
        style={[styles.button, loading && { opacity: 0.7 }]}
        onPress={handleLogin}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color={theme.bone} />
        ) : (
          <Text style={styles.buttonText}>SIGN IN</Text>
        )}
      </TouchableOpacity>

      {/* Divider */}
      <View style={styles.dividerRow}>
        <View style={styles.line} />
        <Text style={styles.dividerText}>OR CONTINUE WITH</Text>
        <View style={styles.line} />
      </View>

      {/* Social */}
      <View style={styles.row}>
        <TouchableOpacity
          style={[styles.outlineBtn, googleLoading && { opacity: 0.6 }]}
          onPress={() => promptAsync()}
          disabled={!request || googleLoading}
        >
          {googleLoading ? (
            <ActivityIndicator color={theme.ink} />
          ) : (
            <Text style={styles.outlineText}>Google</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.outlineBtn}
          onPress={() => setPhoneModalVisible(true)}
        >
          <Text style={styles.outlineText}>Phone</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.footer}>
        Don’t have an account?{" "}
        <Text style={styles.link} onPress={() => router.push("/register")}>
          Create one
        </Text>
      </Text>

      <PhoneAuthModal
        visible={phoneModalVisible}
        onClose={() => setPhoneModalVisible(false)}
        onSuccess={(user, token) => {
          setAuth(user, token);
          setPhoneModalVisible(false);
          routeAfterAuth(user);
        }}
      />
    </View>
  );
}

/* ---------------- PHONE OTP MODAL ---------------- */

function PhoneAuthModal({
  visible,
  onClose,
  onSuccess,
}: {
  visible: boolean;
  onClose: () => void;
  onSuccess: (user: any, token: string) => void;
}) {
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);

  const [otpDigits, setOtpDigits] = useState<string[]>(
    Array(OTP_LENGTH).fill(""),
  );
  const otpRefs = useRef<Array<TextInput | null>>([]);

  useEffect(() => {
    if (!visible) {
      setStep("phone");
      setPhone("");
      setName("");
      setOtpDigits(Array(OTP_LENGTH).fill(""));
    }
  }, [visible]);

  useEffect(() => {
    if (step !== "otp" || secondsLeft <= 0) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => Math.max(prev - 1, 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [step, secondsLeft]);

  const formatTime = (totalSeconds: number) => {
    const m = Math.floor(totalSeconds / 60)
      .toString()
      .padStart(2, "0");
    const s = (totalSeconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const handleSendOtp = async () => {
    const trimmed = phone.trim();
    if (!trimmed) {
      Toast.show({ type: "error", text1: "Phone number is required" });
      return;
    }

    try {
      setSending(true);
      const res = await api.post(AuthApi.ForgotPasswordSendOtp, {
        phone: trimmed,
      });

      Toast.show({
        type: "success",
        text1: "OTP Sent",
        text2: res.data?.message || `Check SMS on ${trimmed}`,
      });

      setOtpDigits(Array(OTP_LENGTH).fill(""));
      setSecondsLeft(RESEND_SECONDS);
      setStep("otp");
    } catch (error: any) {
      const message = error.response?.data?.message || "Failed to send OTP";
      Toast.show({ type: "error", text1: "Error", text2: message });
    } finally {
      setSending(false);
    }
  };

  const handleOtpChange = (text: string, index: number) => {
    const digit = text.replace(/[^0-9]/g, "").slice(-1);
    const next = [...otpDigits];
    next[index] = digit;
    setOtpDigits(next);

    if (digit && index < OTP_LENGTH - 1) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyPress = (
    e: { nativeEvent: { key: string } },
    index: number,
  ) => {
    if (e.nativeEvent.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const otp = otpDigits.join("");
    if (otp.length !== OTP_LENGTH) {
      Toast.show({
        type: "error",
        text1: `Enter the ${OTP_LENGTH}-digit code`,
      });
      return;
    }

    try {
      setVerifying(true);
      const res = await api.post(AuthApi.ForgotPasswordVerifyOtp, {
        phone: phone.trim(),
        otp,
        name: name.trim() || undefined,
      });

      Toast.show({
        type: "success",
        text1: "Phone Verified",
        text2: `Welcome ${res.data.user?.name || ""}`,
      });

      onSuccess(res.data.user, res.data.access_token);
    } catch (error: any) {
      const message = error.response?.data?.message || "Invalid or expired OTP";
      Toast.show({
        type: "error",
        text1: "Verification Failed",
        text2: message,
      });
    } finally {
      setVerifying(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {step === "phone"
                ? "Continue with Phone"
                : "Enter Verification Code"}
            </Text>
            <TouchableOpacity onPress={onClose} hitSlop={8}>
              <Text style={styles.closeIcon}>✕</Text>
            </TouchableOpacity>
          </View>

          {step === "phone" ? (
            <>
              <Text style={styles.label}>Full Name</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="e.g. Bilal Khan"
                placeholderTextColor={theme.gray}
                style={styles.input}
                editable={!sending}
              />

              <Text style={styles.label}>Phone Number</Text>
              <TextInput
                value={phone}
                onChangeText={setPhone}
                placeholder="+92 300 1234567"
                placeholderTextColor={theme.gray}
                style={styles.input}
                keyboardType="phone-pad"
                editable={!sending}
              />

              <TouchableOpacity
                style={[styles.button, sending && { opacity: 0.6 }]}
                onPress={handleSendOtp}
                disabled={sending}
              >
                {sending ? (
                  <ActivityIndicator color={theme.bone} />
                ) : (
                  <Text style={styles.buttonText}>SEND CODE</Text>
                )}
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={styles.modalSubtitle}>
                Code sent to {phone.trim()}
              </Text>

              <View style={styles.otpRow}>
                {otpDigits.map((digit, index) => (
                  <TextInput
                    key={index}
                    ref={(ref) => {
                      otpRefs.current[index] = ref;
                    }}
                    value={digit}
                    onChangeText={(text) => handleOtpChange(text, index)}
                    onKeyPress={(e) => handleOtpKeyPress(e, index)}
                    keyboardType="number-pad"
                    maxLength={1}
                    style={styles.otpBox}
                    editable={!verifying}
                  />
                ))}
              </View>

              {secondsLeft > 0 ? (
                <Text style={styles.timer}>
                  Code expires in{" "}
                  <Text style={styles.highlight}>
                    {formatTime(secondsLeft)}
                  </Text>
                </Text>
              ) : (
                <TouchableOpacity onPress={handleSendOtp}>
                  <Text style={[styles.timer, styles.resendLink]}>
                    Didn't get it? Resend code
                  </Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={[styles.button, verifying && { opacity: 0.6 }]}
                onPress={handleVerify}
                disabled={verifying}
              >
                {verifying ? (
                  <ActivityIndicator color={theme.bone} />
                ) : (
                  <Text style={styles.buttonText}>VERIFY & CONTINUE</Text>
                )}
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bone,
    padding: 24,
    justifyContent: "center",
  },

  eyebrow: {
    color: theme.gray,
    fontSize: 12,
    letterSpacing: 2,
    textTransform: "uppercase",
  },

  title: {
    color: theme.ink,
    fontSize: 30,
    fontWeight: "700",
    marginTop: 10,
    lineHeight: 38,
  },

  tabs: {
    flexDirection: "row",
    marginTop: 26,
    borderWidth: 1,
    borderColor: theme.line,
  },

  activeTab: {
    flex: 1,
    backgroundColor: theme.ink,
    padding: 12,
    alignItems: "center",
  },

  tab: {
    flex: 1,
    padding: 12,
    alignItems: "center",
  },

  activeTabText: {
    color: theme.bone,
    fontWeight: "700",
    fontSize: 13,
  },

  tabText: {
    color: theme.ink,
    fontWeight: "700",
    fontSize: 13,
  },

  label: {
    marginTop: 18,
    color: theme.olive,
    fontSize: 12,
  },

  input: {
    borderWidth: 1,
    borderColor: theme.line,
    padding: 12,
    marginTop: 6,
    borderRadius: 4,
    color: theme.ink,
    backgroundColor: theme.white,
  },

  // 👇 naya: password field ke around wrapper, taake eye icon overlay ho sake
  passwordWrapper: {
    position: "relative",
    justifyContent: "center",
    marginTop: 6,
  },

  passwordInput: {
    borderWidth: 1,
    borderColor: theme.line,
    padding: 12,
    paddingRight: 44,
    borderRadius: 4,
    color: theme.ink,
    backgroundColor: theme.white,
  },

  eyeButton: {
    position: "absolute",
    right: 12,
    height: "100%",
    justifyContent: "center",
  },

  forgot: {
    textAlign: "right",
    marginTop: 10,
    color: theme.rust,
    fontSize: 12,
    fontWeight: "600",
  },

  button: {
    backgroundColor: theme.rust,
    padding: 14,
    marginTop: 24,
    alignItems: "center",
    borderRadius: 4,
  },

  buttonText: {
    color: theme.bone,
    fontWeight: "700",
  },

  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 26,
  },

  line: {
    flex: 1,
    height: 1,
    backgroundColor: theme.line,
  },

  dividerText: {
    marginHorizontal: 10,
    fontSize: 11,
    color: theme.gray,
  },

  row: {
    flexDirection: "row",
    gap: 12,
  },

  outlineBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: theme.line,
    padding: 12,
    alignItems: "center",
    backgroundColor: theme.white,
  },

  outlineText: {
    color: theme.ink,
    fontSize: 13,
  },

  footer: {
    textAlign: "center",
    marginTop: 34,
    color: theme.olive,
    fontSize: 13,
  },

  link: {
    color: theme.rust,
    fontWeight: "700",
  },

  /* ---- Phone OTP modal ---- */

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(28,27,26,0.5)",
    justifyContent: "flex-end",
  },

  modalCard: {
    backgroundColor: theme.bone,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 22,
  },

  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },

  modalTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: theme.ink,
  },

  closeIcon: {
    fontSize: 18,
    color: theme.ink,
  },

  modalSubtitle: {
    fontSize: 13,
    color: theme.olive,
    marginBottom: 16,
  },

  otpRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  otpBox: {
    width: 42,
    height: 52,
    borderWidth: 1,
    borderColor: theme.line,
    backgroundColor: theme.white,
    textAlign: "center",
    fontSize: 18,
    fontWeight: "600",
    fontFamily: "monospace",
    color: theme.ink,
    borderRadius: 4,
  },

  timer: {
    textAlign: "center",
    marginTop: 16,
    fontSize: 12.5,
    color: theme.gray,
  },

  highlight: {
    color: theme.rust,
    fontWeight: "700",
  },

  resendLink: {
    color: theme.rust,
    fontWeight: "700",
    textDecorationLine: "underline",
  },
});
