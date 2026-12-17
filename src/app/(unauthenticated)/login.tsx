import React, { useState } from "react";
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
import { Link, useRouter } from "expo-router";
import Field from "../../components/Field";
import Button from "../../components/Button";
import { colors } from "../../theme/colors";
import { useAuth } from "../../context/AuthContext";
import DodoLogo from "../../components/DodoLogo";

export default function Login() {
  const router = useRouter();
  const { login, isLoading: authLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please fill in all fields.");
      return;
    }

    try {
      setLoading(true);
      await login(email, password);
      router.replace("/(authenticated)/(tabs)/home");
    } catch (error: any) {
      console.log("Login error:", error);
      const message =
        error.response?.data?.error ||
        error.response?.data?.message ||
        "Invalid credentials";
      Alert.alert("Login Failed", message);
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
          {/* <Text style={styles.title}>Welcome back</Text> */}
          <Text style={styles.subtitle}>
            Log in to see what your team is sharing.
          </Text>

          <View style={styles.card}>
            <Field
              label="Email"
              icon="mail-outline"
              placeholder="you@example.com"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
            />
            <Field
              label="Password"
              icon="lock-closed-outline"
              placeholder="Enter your password"
              value={password}
              onChangeText={setPassword}
              secure
              autoCapitalize="none"
            />
            <Button
              title={loading || authLoading ? "Logging in..." : "Log in"}
              onPress={onLogin}
            />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>New here? </Text>
            <Link href="/register" style={styles.link}>
              Create an account
            </Link>
          </View>
          <View style={styles.forgotPassword}>
            <Link href="/forgot-password" style={styles.link}>
              Forgot Password?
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
    padding: 14,
    borderWidth: 1,
    borderColor: colors.purpleBorder,
    borderRadius: 12,
    backgroundColor: colors.purpleSoft,
  },
  footerText: { color: colors.textMuted, fontSize: 14 },
  link: { color: colors.purpleLight, fontSize: 14, fontWeight: "700" },
  forgotPassword: {
    marginTop: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.purpleBorder,
    borderRadius: 12,
    backgroundColor: colors.purpleSoft,
  },
});
