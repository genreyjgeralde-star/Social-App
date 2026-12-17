import React, { useState, useEffect } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Link, useRouter, useLocalSearchParams } from "expo-router";
import { colors } from "../../../theme/colors";
import postService, { Post } from "../../../services/postService";
import { useAuth } from "../../../context/AuthContext";

export default function PostDetails() {
  const router = useRouter();
  const { user } = useAuth();
  const params = useLocalSearchParams();
  const postId = parseInt(params.id as string, 10);

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  const handleProfilePress = (userId: number) => {
    router.push(`/profile/${userId}`);
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'now';
    if (diffMins < 60) return `${diffMins}m`;
    if (diffHours < 24) return `${diffHours}h`;
    return `${diffDays}d`;
  };

  const isOwner = post && user && post.user_id === user.id;

  const loadPost = async () => {
    try {
      const data = await postService.getPost(postId);
      setPost(data);
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to load post');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    Alert.alert(
      'Delete Post',
      'Are you sure you want to delete this post? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              setDeleting(true);
              await postService.deletePost(postId);
              router.replace("/(authenticated)/(tabs)/home");
            } catch (error: any) {
              Alert.alert('Error', error.response?.data?.message || 'Failed to delete post');
            } finally {
              setDeleting(false);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <View style={styles.loading}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!post) {
    return (
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <View style={styles.loading}>
          <Text style={styles.loadingText}>Post not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="chevron-back-outline" size={24} color={colors.text} />
          </Pressable>
          <Text style={styles.headerTitle}>Post</Text>
          {isOwner && (
            <Pressable style={styles.editButton} onPress={() => router.push(`/edit-post/${postId}`)}>
              <Ionicons name="create-outline" size={24} color={colors.purpleLight} />
            </Pressable>
          )}
        </View>

        <View style={styles.card}>
          <View style={styles.authorRow}>
            <Pressable
              style={styles.avatarContainer}
              onPress={() => handleProfilePress(post.user.id)}
              hitSlop={10}
            >
              {post.user.profile_picture_url ? (
                <Image
                  source={{ uri: post.user.profile_picture_url }}
                  style={styles.avatar}
                />
              ) : (
                <View style={styles.avatar} />
              )}
            </Pressable>
            <Pressable
              style={{ flex: 1 }}
              onPress={() => handleProfilePress(post.user.id)}
            >
              <Text style={styles.authorName}>{post.user.name}</Text>
              <Text style={styles.authorMeta}>
                @{post.user.email.split('@')[0]} · {formatTime(post.created_at)}
              </Text>
            </Pressable>
          </View>

          <Text style={styles.postTitle}>{post.title}</Text>
          <Text style={styles.postDescription}>{post.description}</Text>

          {post.image_url && (
            <View style={styles.imageContainer}>
              <Image source={{ uri: post.image_url }} style={styles.postImage} resizeMode="cover" />
            </View>
          )}

          {isOwner && (
            <Pressable style={styles.deleteButton} onPress={handleDelete}>
              <Ionicons name="trash-outline" size={18} color={colors.danger} />
              <Text style={styles.deleteButtonText}>Delete Post</Text>
            </Pressable>
          )}
          <Pressable style={styles.commentButton} onPress={() => router.push(`/post/${postId}/comments`)}>
            <Ionicons name="chatbubble-outline" size={18} color={colors.purpleLight} />
            <Text style={styles.commentButtonText}>{post.comments_count || 0}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: 16, paddingBottom: 40 },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: colors.textMuted, fontSize: 16 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  backButton: { padding: 4 },
  headerTitle: { color: colors.text, fontSize: 20, fontWeight: "700" },
  editButton: { padding: 4 },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  avatarContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.purpleBorder,
  },
  authorName: { color: colors.text, fontSize: 15, fontWeight: "700" },
  authorMeta: { color: colors.textMuted, fontSize: 13, marginTop: 1 },
  postTitle: { color: colors.text, fontSize: 22, fontWeight: "700", marginBottom: 8 },
  postDescription: { color: colors.text, fontSize: 15, lineHeight: 22, marginBottom: 16 },
  imageContainer: {
    width: "100%",
    height: 280,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
    marginBottom: 16,
  },
  postImage: {
    width: "100%",
    height: "100%",
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: 8,
  },
  deleteButtonText: { color: colors.danger, fontSize: 15, fontWeight: "600" },
  commentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.purpleLight,
    borderRadius: 8,
  },
  commentButtonText: { color: colors.purpleLight, fontSize: 15, fontWeight: "600" },
});