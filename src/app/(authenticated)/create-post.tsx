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
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import Field from "../../components/Field";
import Button from "../../components/Button";
import { colors } from "../../theme/colors";
import postService from "../../services/postService";

export default function CreatePost() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState<{
    uri: string;
    name?: string;
    type?: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Permission needed",
        "Please allow access to your photos to upload images.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setImage({
        uri: asset.uri,
        name: asset.fileName || "post.jpg",
        type: asset.mimeType || "image/jpeg",
      });
    }
  };

  const removeImage = () => {
    setImage(null);
  };

  const onCreatePost = async () => {
    if (!title.trim() || !description.trim()) {
      Alert.alert("Error", "Please fill in all fields.");
      return;
    }

    try {
      setLoading(true);
      await postService.createPost({
        title: title.trim(),
        description: description.trim(),
        image: image || undefined,
      });
      router.replace("/(authenticated)/(tabs)/home");
    } catch (error: any) {
      console.log("Create post error:", error);
      const message =
        error.response?.data?.error ||
        error.response?.data?.message ||
        "Failed to create post";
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
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Create Post</Text>
          </View>

          <View style={styles.card}>
            <Field
              label="Title"
              icon="create-outline"
              placeholder="What's your post about?"
              value={title}
              onChangeText={setTitle}
              autoCapitalize="sentences"
              autoComplete="off"
            />
            <Field
              label="Description"
              icon="document-text-outline"
              placeholder="Write your post..."
              value={description}
              onChangeText={setDescription}
              autoCapitalize="sentences"
              autoComplete="off"
            />
          </View>

          <View style={styles.imageSection}>
            <Text style={styles.imageLabel}>Image (optional)</Text>
            {image ? (
              <View style={styles.imagePreview}>
                <Image
                  source={{ uri: image.uri }}
                  style={styles.previewImage}
                  resizeMode="cover"
                />
                <Pressable style={styles.removeButton} onPress={removeImage}>
                  <Ionicons name="close-circle" size={24} color="#fff" />
                </Pressable>
              </View>
            ) : (
              <Pressable style={styles.addImageButton} onPress={pickImage}>
                <Ionicons
                  name="image-outline"
                  size={28}
                  color={colors.purpleLight}
                />
                <Text style={styles.addImageText}>Add Image</Text>
              </Pressable>
            )}
          </View>

          <Button
            title={loading ? "Creating..." : "Create Post"}
            onPress={onCreatePost}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { flexGrow: 1, padding: 24, paddingBottom: 40 },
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
  imageSection: { marginBottom: 20 },
  imageLabel: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 10,
  },
  imagePreview: {
    position: "relative",
    width: "100%",
    height: 200,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  previewImage: {
    width: "100%",
    height: "100%",
  },
  removeButton: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(0,0,0,0.6)",
    alignItems: "center",
    justifyContent: "center",
  },
  addImageButton: {
    width: "100%",
    height: 150,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  addImageText: { color: colors.purpleLight, fontSize: 14, fontWeight: "600" },
});
