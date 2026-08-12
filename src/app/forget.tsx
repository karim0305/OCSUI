import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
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

import { AuthApi } from "../../api/apis"; // adjust path if different in your project
import api from "../../api/axiosInstance"; // adjust path if different in your project

const theme = {
  ink: "#1C1B1A",
  bone: "#F2EDE4",
  rust: "#B5532A",
  olive: "#5C5F4D",
  white: "#FFFFFF",
  gray: "#8A8680",
  line: "rgba(28,27,26,0.12)",
};

const OTP_LENGTH = 6;
const RESEND_SECONDS = 300; // 5:00, matches the "04:52" style countdown in the original design

type Step = "email" | "otp";

export default function ForgotPasswordScreen() {
  const [step, setStep] = useState<Step>("email");

  // ---------------- EMAIL STEP ----------------
  const [email, setEmail] = useState("");
  const [sendingOtp, setSendingOtp] = useState(false);

  // ---------------- OTP STEP ----------------
  const [otpDigits, setOtpDigits] = useState<string[]>(
    Array(OTP_LENGTH).fill(""),
  );
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const otpRefs = useRef<Array<TextInput | null>>([]);

  // ---------------- RESET PASSWORD MODAL ----------------
  const [resetModalVisible, setResetModalVisible] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetting, setResetting] = useState(false);

  // countdown timer, only while on the OTP step
  useEffect(() => {
    if (step !== "otp") return;
    if (secondsLeft <= 0) return;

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

  // ---------------- SEND OTP ----------------
  const handleSendOtp = async () => {
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      Toast.show({ type: "error", text1: "Email is required" });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      Toast.show({ type: "error", text1: "Enter a valid email address" });
      return;
    }

    try {
      setSendingOtp(true);

      const response = await api.post(AuthApi.ForgotPasswordSendOtp, {
        email: trimmedEmail,
      });

      Toast.show({
        type: "success",
        text1: "OTP Sent",
        text2: response.data?.message || `Check ${trimmedEmail} for the code`,
      });

      setOtpDigits(Array(OTP_LENGTH).fill(""));
      setSecondsLeft(RESEND_SECONDS);
      setStep("otp");
    } catch (error: any) {
      const message =
        error.response?.data?.message || "Failed to send OTP. Try again.";
      Toast.show({ type: "error", text1: "Error", text2: message });
    } finally {
      setSendingOtp(false);
    }
  };

  const handleResendOtp = async () => {
    if (secondsLeft > 0) return;
    await handleSendOtp();
  };

  // ---------------- OTP INPUT HANDLING ----------------
  const handleOtpChange = (text: string, index: number) => {
    // only allow single digits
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

  // ---------------- VERIFY OTP ----------------
  const handleVerifyOtp = async () => {
    const otp = otpDigits.join("");

    if (otp.length !== OTP_LENGTH) {
      Toast.show({
        type: "error",
        text1: `Enter the ${OTP_LENGTH}-digit code`,
      });
      return;
    }

    try {
      setVerifyingOtp(true);

      const response = await api.post(AuthApi.ForgotPasswordVerifyOtp, {
        email: email.trim(),
        otp,
      });

      Toast.show({
        type: "success",
        text1: "OTP Verified",
        text2: response.data?.message,
      });

      // open the password reset dialog
      setPassword("");
      setConfirmPassword("");
      setResetModalVisible(true);
    } catch (error: any) {
      const message = error.response?.data?.message || "Invalid or expired OTP";
      Toast.show({
        type: "error",
        text1: "Verification Failed",
        text2: message,
      });
    } finally {
      setVerifyingOtp(false);
    }
  };

  // ---------------- RESET PASSWORD ----------------
  const handleResetPassword = async () => {
    if (!password || !confirmPassword) {
      Toast.show({ type: "error", text1: "Both fields are required" });
      return;
    }

    if (password.length < 6) {
      Toast.show({
        type: "error",
        text1: "Password too short",
        text2: "Use at least 6 characters",
      });
      return;
    }

    if (password !== confirmPassword) {
      Toast.show({ type: "error", text1: "Passwords do not match" });
      return;
    }

    try {
      setResetting(true);

      const response = await api.post(AuthApi.ForgotPasswordReset, {
        email: email.trim(),
        password,
      });

      Toast.show({
        type: "success",
        text1: "Password Updated",
        text2: response.data?.message || "You can now log in",
      });

      setResetModalVisible(false);
      router.replace("/login");
    } catch (error: any) {
      const message =
        error.response?.data?.message || "Failed to reset password";
      Toast.show({ type: "error", text1: "Error", text2: message });
    } finally {
      setResetting(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Back */}
      <TouchableOpacity
        style={styles.backBtn}
        onPress={() => {
          if (step === "otp") {
            setStep("email");
          } else {
            router.back();
          }
        }}
      >
        <Text style={styles.backIcon}>←</Text>
      </TouchableOpacity>

      {/* Icon Circle */}
      <View style={styles.iconCircle}>
        <Text style={styles.lock}>🔒</Text>
      </View>

      {/* Title */}
      <Text style={styles.title}>Reset your password</Text>

      <Text style={styles.subtitle}>
        {step === "email"
          ? "Enter the email linked to your account — we’ll send a 6-digit verification code to reset access."
          : `Enter the 6-digit code we sent to ${email.trim()}.`}
      </Text>

      {step === "email" ? (
        <>
          {/* Email */}
          <Text style={styles.label}>Email Address</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor={theme.gray}
            style={styles.input}
            autoCapitalize="none"
            keyboardType="email-address"
            editable={!sendingOtp}
          />

          {/* Button */}
          <TouchableOpacity
            style={[styles.button, sendingOtp && { opacity: 0.6 }]}
            onPress={handleSendOtp}
            disabled={sendingOtp}
          >
            {sendingOtp ? (
              <ActivityIndicator color={theme.bone} />
            ) : (
              <Text style={styles.buttonText}>SEND RESET CODE</Text>
            )}
          </TouchableOpacity>
        </>
      ) : (
        <>
          {/* Divider line (stitch effect placeholder) */}
          <View style={styles.stitch} />

          {/* OTP Boxes */}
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
                editable={!verifyingOtp}
              />
            ))}
          </View>

          {/* Timer / Resend */}
          {secondsLeft > 0 ? (
            <Text style={styles.timer}>
              Code expires in{" "}
              <Text style={styles.highlight}>{formatTime(secondsLeft)}</Text>
            </Text>
          ) : (
            <TouchableOpacity onPress={handleResendOtp}>
              <Text style={[styles.timer, styles.resendLink]}>
                Didn't get it? Resend code
              </Text>
            </TouchableOpacity>
          )}

          {/* Verify Button */}
          <TouchableOpacity
            style={[styles.button, verifyingOtp && { opacity: 0.6 }]}
            onPress={handleVerifyOtp}
            disabled={verifyingOtp}
          >
            {verifyingOtp ? (
              <ActivityIndicator color={theme.bone} />
            ) : (
              <Text style={styles.buttonText}>VERIFY CODE</Text>
            )}
          </TouchableOpacity>
        </>
      )}

      {/* ---------------- RESET PASSWORD DIALOG ---------------- */}
      <Modal
        visible={resetModalVisible}
        animationType="fade"
        transparent
        onRequestClose={() => {
          if (!resetting) setResetModalVisible(false);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalIconCircle}>
              <Text style={styles.lock}>🔑</Text>
            </View>

            <Text style={styles.modalTitle}>Set a new password</Text>
            <Text style={styles.modalSubtitle}>
              Choose a strong password you haven't used before.
            </Text>

            <Text style={styles.label}>New Password</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              placeholderTextColor={theme.gray}
              style={styles.input}
              secureTextEntry
              editable={!resetting}
            />

            <Text style={styles.label}>Confirm Password</Text>
            <TextInput
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="••••••••"
              placeholderTextColor={theme.gray}
              style={styles.input}
              secureTextEntry
              editable={!resetting}
            />

            <TouchableOpacity
              style={[styles.button, resetting && { opacity: 0.6 }]}
              onPress={handleResetPassword}
              disabled={resetting}
            >
              {resetting ? (
                <ActivityIndicator color={theme.bone} />
              ) : (
                <Text style={styles.buttonText}>UPDATE PASSWORD</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalCancelBtn}
              onPress={() => setResetModalVisible(false)}
              disabled={resetting}
            >
              <Text style={styles.modalCancelText}>CANCEL</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bone,
    padding: 26,
    justifyContent: "center",
  },

  backBtn: {
    position: "absolute",
    top: 50,
    left: 20,
    zIndex: 10,
  },

  backIcon: {
    fontSize: 24,
    color: "#1C1B1A",
  },

  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: theme.ink,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },

  lock: {
    fontSize: 22,
    color: theme.bone,
  },

  title: {
    fontSize: 26,
    fontWeight: "700",
    color: theme.ink,
  },

  subtitle: {
    marginTop: 10,
    fontSize: 13.5,
    color: theme.olive,
    lineHeight: 20,
  },

  label: {
    marginTop: 28,
    fontSize: 12,
    color: theme.olive,
  },

  input: {
    marginTop: 6,
    borderWidth: 1,
    borderColor: theme.line,
    backgroundColor: theme.white,
    padding: 12,
    borderRadius: 4,
    color: theme.ink,
  },

  button: {
    marginTop: 22,
    backgroundColor: theme.rust,
    padding: 14,
    alignItems: "center",
    borderRadius: 4,
  },

  buttonText: {
    color: theme.bone,
    fontWeight: "700",
  },

  stitch: {
    marginVertical: 34,
    height: 1,
    backgroundColor: theme.line,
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
    marginTop: 18,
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

  /* ---- Reset password modal ---- */

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(28,27,26,0.5)",
    alignItems: "center",
    justifyContent: "center",
    padding: 26,
  },

  modalCard: {
    width: "100%",
    backgroundColor: theme.bone,
    borderRadius: 10,
    padding: 24,
    alignItems: "center",
  },

  modalIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: theme.ink,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },

  modalTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: theme.ink,
    textAlign: "center",
  },

  modalSubtitle: {
    marginTop: 6,
    fontSize: 12.5,
    color: theme.olive,
    textAlign: "center",
    lineHeight: 18,
  },

  modalCancelBtn: {
    marginTop: 12,
    padding: 12,
    alignItems: "center",
    width: "100%",
  },

  modalCancelText: {
    color: theme.gray,
    fontWeight: "700",
    fontSize: 12.5,
  },
});
