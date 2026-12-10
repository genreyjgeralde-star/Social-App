import React, { useState, useEffect } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View, Alert, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import Field from "../../../components/Field";
import Button from "../../../components/Button";
import { colors } from "../../../theme/colors";
import postService, { Post } from "../../../services/postService";

export default function EditPost() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const postId = parseInt(params.id as string, 10);

  const [post, setPost] = useState<Post | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState<{ uri: string; name?: string; type?: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadPost = async () => {
      try {
        const data = await postService.getPost(postId);
        setPost(data);
        setTitle(data.title);
        setDescription(data.description);
      } catch (error: any) {
        Alert.alert('Error', error.response?.data?.message || 'Failed to load post');
        router.back();
      } finally {
        setLoading(false);
      }
    };
    loadPost();
  }, [postId]);

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission needed", "Please allow access to your photos to upload images.");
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
        name: asset.fileName || 'post.jpg',
        type: asset.mimeType || 'image/jpeg',
      });
    }
  };

  const removeImage = () => {
    setImage(null);
  };

  const onUpdatePost = async () => {
    if (!title.trim() || !description.trim()) {
      Alert.alert("Error", "Please fill in all fields.");
      return;
    }

    try {
      setSaving(true);
      await postService.updatePost(postId, {
        title: title.trim(),
        description: description.trim(),
        image: image || undefined,
      });
      Alert.alert("Success", "Post updated successfully");
      router.replace("/(authenticated)/(tabs)/home");
    } catch (error: any) {
      const message = error.response?.data?.error || error.response?.data?.message || "Failed to update post";
      Alert.alert("Error", message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.loading}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Edit Post</Text>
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
            {post?.image_url && !image ? (
              <View style={styles.currentImageContainer}>
                <Text style={styles.currentImageLabel}>Current Image:</Text>
                <Image source={{ uri: post.image_url }} style={styles.currentImage} resizeMode="cover" />
              </View>
            ) : null}
            {image ? (
              <View style={styles.imagePreview}>
                <Image source={{ uri: image.uri }} style={styles.previewImage} resizeMode="cover" />
                <Pressable style={styles.removeButton} onPress={removeImage}>
                  <Ionicons name="close-circle" size={24} color="#fff" />
                </Pressable>
              </View>
            ) : (
              <Pressable style={styles.addImageButton} onPress={pickImage}>
                <Ionicons name="image-outline" size={28} color={colors.purpleLight} />
                <Text style={styles.addImageText}>Add/Change Image</Text>
              </Pressable>
            )}
            {post?.image_url && !image && (
              <Pressable style={styles.removeCurrentButton} onPress={removeImage}>
                <Text style={styles.removeCurrentText}>Remove current image</Text>
              </Pressable>
            )}
          </View>

          <Button title={saving ? "Saving..." : "Save Changes"} onPress={onUpdatePost} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { flexGrow: 1, padding: 24, paddingBottom: 40 },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: colors.textMuted, fontSize: 16 },
  header: {
    paddingBottom: 20,
  },
  headerTitle: { color: colors.text, fontSize: 26, fontWeight: "700", textAlign: "center" },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  imageSection: { marginBottom: 20 },
  imageLabel: { color: colors.text, fontSize: 14, fontWeight: "600", marginBottom: 10 },
  currentImageContainer: {
    marginBottom: 12,
  },
  currentImageLabel: { color: colors.textMuted, fontSize: 13, marginBottom: 6 },
  currentImage: {
    width: "100%",
    height: 180,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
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
  removeCurrentButton: {
    marginTop: 8,
    paddingVertical: 8,
  },
  removeCurrentText: { color: colors.danger, fontSize: 14, fontWeight: "600", textAlign: "center" },
});