import React, { useState, useEffect } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import DodoLogo from "../components/DodoLogo";
import Field from "../components/Field";
import Button from "../components/Button";
import { colors } from "../theme/colors";
import { useAuth } from "../context/AuthContext";
import postService from "../services/postService";

export default function EditProfile() {
  const router = useRouter();
  const { user } = useAuth();
  const [hometown, setHometown] = useState("");
  const [birthdate, setBirthdate] = useState("");
  const [bio, setBio] = useState("");
  const [loading, setLoading] = useState(false);

  // Initialize user data on mount
  useEffect(() => {
    if (user) {
      setHometown(user.hometown || "");
      setBirthdate(user.birthdate || "");
      setBio(user.bio || "");
    }
  }, [user]);

  const handleSubmit = async () => {
    try {
      setLoading(true);
      // Call the actual API endpoint to update profile
      const response = await postService.updateProfile({
        hometown: hometown.trim(),
        birthdate: birthdate.trim(),
        bio: bio.trim(),
      });

      // Update local user data
      router.push("/profile");
      Alert.alert("Success", "Profile updated successfully");
    } catch (error: any) {
      console.log("Failed to update profile:", error.response);
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to update profile",
      );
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
          <View style={styles.header}>
            <DodoLogo size={36} animate={true} />
          </View>

          <View style={styles.card}>
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Hometown</Text>
              <TextInput
                style={styles.fieldInput}
                placeholder="Your hometown"
                placeholderTextColor={colors.textMuted}
                value={hometown}
                onChangeText={setHometown}
                autoComplete="hometown"
              />
              <Text style={styles.fieldLabel}>Birthdate</Text>
              <TextInput
                style={styles.fieldInput}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={colors.textMuted}
                value={birthdate}
                onChangeText={setBirthdate}
                autoComplete="date"
              />
              <Text style={styles.fieldLabel}>Bio</Text>
              <TextInput
                style={[styles.fieldInput, styles.bioInput]}
                placeholder="Tell us about yourself"
                placeholderTextColor={colors.textMuted}
                value={bio}
                onChangeText={setBio}
                multiline
                numberOfLines={4}
                maxLength={500}
              />
            </View>

            <Button
              title={loading ? "Saving..." : "Save Changes"}
              onPress={handleSubmit}
            />
          </View>

          <View style={{ padding: 10 }}>
            <Button title="Cancel" onPress={() => router.back()} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: 16 },
  header: {
    paddingBottom: 20,
  },
  headerTitle: {
    color: colors.text,
    fontSize: 26,
    fontWeight: "700",
    textAlign: "center",
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  fieldContainer: {
    gap: 12,
    marginBottom: 16,
  },
  fieldLabel: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
  },
  fieldInput: {
    width: "100%",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 12,
    color: colors.text,
  },
  bioInput: {
    minHeight: 100,
    textAlignVertical: "top",
  },
  footer: {
    paddingHorizontal: 16,
    paddingBottom: 20,
    borderWidth: 1,
    borderColor: colors.purpleBorder,
    borderRadius: 12,
    backgroundColor: colors.purpleSoft,
  },
  footerText: { color: colors.textMuted, fontSize: 14 },
});
