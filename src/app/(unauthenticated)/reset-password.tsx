import React, { useState, useEffect } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link, useRouter, useLocalSearchParams } from "expo-router";
import Field from "../../components/Field";
import Button from "../../components/Button";
import { colors } from "../../theme/colors";
import DodoLogo from "../../components/DodoLogo";
import postService from "../../services/postService";

export default function ResetPassword() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const email = params.email as string;
  const resetToken = params.reset_token as string;

  const [token, setToken] = useState(resetToken || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!token.trim() || !password.trim() || !confirmPassword.trim()) {
      Alert.alert("Error", "Please fill in all fields.");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      Alert.alert("Error", "Password must be at least 8 characters.");
      return;
    }

    try {
      setLoading(true);
      await postService.resetPassword({
        token: token.trim(),
        email: email,
        password: password,
        password_confirmation: confirmPassword,
      });
      Alert.alert("Success", "Password has been reset successfully. You can now log in.");
      router.replace("/login");
    } catch (error: any) {
      console.log("Reset password error:", error);
      const message =
        error.response?.data?.message ||
        "Failed to reset password. Please try again.";
      Alert.alert("Error", message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.logo}>
            <DodoLogo size={56} animate={true} />
            <Text style={styles.logoText}>dobo</Text>
          </View>
          <Text style={styles.title}>Reset Password</Text>
          <Text style={styles.subtitle}>
            Enter the reset token and your new password.
          </Text>

          <View style={styles.card}>
            <Field
              label="Reset Token"
              icon="key-outline"
              placeholder="Enter reset token"
              value={token}
              onChangeText={setToken}
              autoCapitalize="none"
            />
            <Field
              label="New Password"
              icon="lock-closed-outline"
              placeholder="Enter new password (min 8 chars)"
              value={password}
              onChangeText={setPassword}
              secure
              autoCapitalize="none"
              autoComplete="new-password"
            />
            <Field
              label="Confirm Password"
              icon="lock-closed-outline"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secure
              autoCapitalize="none"
              autoComplete="new-password"
            />
            <Button
              title={loading ? "Resetting..." : "Reset Password"}
              onPress={handleSubmit}
            />
          </View>

          <View style={styles.footer}>
            <Link href="/login" style={styles.link}>
              Back to Login
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { flexGrow: 1, justifyContent: "center", padding: 24 },
  logo: {
    alignItems: "center",
    marginBottom: 10,
  },
  logoText: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "700",
    marginTop: 8,
  },
  title: {
    color: colors.text,
    fontSize: 26,
    fontWeight: "700",
    textAlign: "center",
    marginTop: 20,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 15,
    textAlign: "center",
    marginTop: 6,
    marginBottom: 28,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 20,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 20,
  },
  link: { color: colors.purpleLight, fontSize: 14, fontWeight: "700" },
});