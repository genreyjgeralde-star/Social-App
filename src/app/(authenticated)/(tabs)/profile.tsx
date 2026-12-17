import React, { useState, useEffect, useCallback } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import Button from "../../../components/Button";
import { colors } from "../../../theme/colors";
import { useAuth } from "../../../context/AuthContext";
import postService, { Post } from "../../../services/postService";

export default function Profile() {
  const router = useRouter();
  const { user, logout, refreshUser } = useAuth();
  const [userPosts, setUserPosts] = useState<Post[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [profilePicture, setProfilePicture] = useState<{
    uri: string;
    name?: string;
    type?: string;
  } | null>(null);
  const [uploadingProfilePic, setUploadingProfilePic] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const loadUserPosts = useCallback(async () => {
    if (!user) return;
    try {
      setLoadingPosts(true);
      const allPosts = await postService.getPosts();
      const posts = allPosts.filter((post) => post.user_id === user.id);
      setUserPosts(posts);
    } catch (error: any) {
      console.error("Error loading user posts:", error);
    } finally {
      setLoadingPosts(false);
    }
  }, [user]);

  const onRefresh = async () => {
    try {
      setRefreshing(true);
      await refreshUser();
      await loadUserPosts();
    } catch (error: any) {
      console.error("Error refreshing profile:", error);
    } finally {
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadUserPosts();
    }, [loadUserPosts]),
  );

  useEffect(() => {
    loadUserPosts();
  }, [user]);

  const details: { icon: keyof typeof Ionicons.glyphMap; label: string }[] = [
    { icon: "mail-outline", label: user?.email || "" },
    { icon: "location-outline", label: user?.hometown || "Not set" },
    {
      icon: "calendar-outline",
      label: user?.birthdate ? formatBirthdate(user.birthdate) : "Not set",
    },
  ];

  const stats = [
    { label: "Posts", value: userPosts.length },
    { label: "Followers", value: user?.followers_count || 0 },
    { label: "Following", value: user?.following_count || 0 },
  ];

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      router.replace("/login");
    } finally {
      setLoggingOut(false);
    }
  };

  const handleEditProfile = async () => {
    router.push("/edit-profile");
  };

  const handleEditPost = (postId: number) => {
    // TODO: navigate to edit post screen, e.g. router.push(`/edit-post/${postId}`)
    console.log("Edit post:", postId);
  };

  const handleDeletePost = async (postId: number) => {
    Alert.alert(
      "Delete Post",
      "Are you sure you want to delete this post? This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await postService.deletePost(postId);
              setUserPosts((prev) => prev.filter((p) => p.id !== postId));
              Alert.alert("Success", "Post deleted successfully");
            } catch (error: any) {
              console.log("Delete post error:", error);
              Alert.alert(
                "Error",
                error.response?.data?.message || "Failed to delete post",
              );
            }
          },
        },
      ],
    );
  };

  const pickProfilePicture = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Permission needed",
        "Please allow access to your photos to upload a profile picture.",
      );
      return;
    }

    setUploadingProfilePic(true);

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        const imageData = {
          uri: asset.uri,
          name: asset.fileName || "profile.jpg",
          type: asset.mimeType || "image/jpeg",
        };

        setProfilePicture(imageData);
        await uploadProfilePicture(imageData);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to pick image. Please try again.");
    } finally {
      setUploadingProfilePic(false);
    }
  };

  const uploadProfilePicture = async (imageData?: {
    uri: string;
    name?: string;
    type?: string;
  }) => {
    const imageToUpload = imageData || profilePicture;
    if (!imageToUpload) return;

    try {
      setUploadingProfilePic(true);
      await postService.updateProfilePicture({ image: imageToUpload });
      await refreshUser();
      Alert.alert("Success", "Profile picture updated successfully");
      setProfilePicture(null);
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to update profile picture",
      );
    } finally {
      setUploadingProfilePic(false);
    }
  };

  const removeProfilePicture = async () => {
    Alert.alert(
      "Remove Profile Picture",
      "Are you sure you want to remove your profile picture?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              await postService.removeProfilePicture();
              await refreshUser();
              Alert.alert("Success", "Profile picture removed");
            } catch (error: any) {
              Alert.alert(
                "Error",
                error.response?.data?.message ||
                  "Failed to remove profile picture",
              );
            }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.purple]}
          />
        }
      >
        <View style={styles.banner} />

        <View style={styles.body}>
          <View style={styles.avatarContainer}>
            {user?.profile_picture_url ? (
              <Image
                source={{ uri: user.profile_picture_url }}
                style={styles.avatar}
              />
            ) : profilePicture ? (
              <Image
                source={{ uri: profilePicture.uri }}
                style={styles.avatar}
              />
            ) : (
              <Image source={user?.avatar} style={styles.avatar} />
            )}
            <Pressable
              style={styles.avatarOverlay}
              onPress={pickProfilePicture}
            >
              <Ionicons name="camera-outline" size={28} color="#fff" />
            </Pressable>

            {uploadingProfilePic && (
              <View style={styles.loadingOverlay}>
                <View style={styles.loadingContent}>
                  <ActivityIndicator size="large" color="#fff" />
                  <Text style={styles.overlayText}>Uploading...</Text>
                </View>
              </View>
            )}
          </View>

          <Text style={styles.name}>{user?.name || "User"}</Text>
          <Text style={styles.username}>@{user?.email?.split("@")[0] || "username"}</Text>
          <Text style={styles.bio}>{user?.bio || "No bio yet."}</Text>

          <View style={{ marginTop: 16 }}>
            <Button
              title="Edit profile"
              variant="outline"
              onPress={handleEditProfile}
            />
          </View>

          <View style={styles.stats}>
            {stats.map((s, i) => (
              <View
                key={s.label}
                style={[styles.stat, i > 0 && styles.statDivider]}
              >
                <Text style={styles.statValue}>{s.value}</Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </View>
            ))}
          </View>

          <View style={styles.card}>
            {details.map((d, i) => (
              <View
                key={i}
                style={[styles.detailRow, i > 0 && styles.detailBorder]}
              >
                <Ionicons name={d.icon} size={18} color={colors.purpleLight} />
                <Text style={styles.detailText}>{d.label}</Text>
              </View>
            ))}
          </View>

          <View style={styles.postsSection}>
            <View style={styles.postsHeader}>
              <Text style={styles.postsTitle}>Your Posts</Text>
              <Text style={styles.postsCount}>
                {userPosts.length} post{userPosts.length !== 1 ? "s" : ""}
              </Text>
            </View>

            {loadingPosts ? (
              <View style={styles.loadingPosts}>
                <Text style={styles.loadingText}>Loading posts...</Text>
              </View>
            ) : userPosts.length === 0 ? (
              <View style={styles.emptyPosts}>
                <Ionicons
                  name="images-outline"
                  size={48}
                  color={colors.textMuted}
                />
                <Text style={styles.emptyPostsText}>No posts yet</Text>
                <Text style={styles.emptyPostsSubtext}>
                  Create your first post!
                </Text>
              </View>
            ) : (
              <View style={styles.postsList}>
                {userPosts.map((post, index) => (
                  <Pressable
                    key={`${post.id}-${index}`}
                    style={styles.postItem}
                    onPress={() => handleEditPost(post.id)}
                  >
                    <View style={styles.postItemContent}>
                      <View style={styles.postItemLeft}>
                        {post.image_url && (
                          <Image
                            source={{ uri: post.image_url }}
                            style={styles.postItemImage}
                            resizeMode="cover"
                          />
                        )}
                        <View style={styles.postItemText}>
                          <Text style={styles.postItemTitle} numberOfLines={1}>
                            {post.title}
                          </Text>
                          <Text
                            style={styles.postItemDescription}
                            numberOfLines={2}
                          >
                            {post.description}
                          </Text>
                          <Text style={styles.postItemDate}>
                            {formatTime(post.created_at)}
                          </Text>
                        </View>
                      </View>
                      <Ionicons
                        name="create-outline"
                        size={20}
                        color={colors.purpleLight}
                      />
                    </View>
                    <Pressable
                      style={styles.deleteButton}
                      onPress={() => handleDeletePost(post.id)}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={18}
                        color={colors.danger}
                      />
                    </Pressable>
                  </Pressable>
                ))}
              </View>
            )}
          </View>

          <Pressable
            style={styles.logout}
            onPress={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut ? (
              <ActivityIndicator size="small" color={colors.danger} />
            ) : (
              <Ionicons
                name="log-out-outline"
                size={18}
                color={colors.danger}
              />
            )}
            <Text style={styles.logoutText}>
              {loggingOut ? "Logging out..." : "Log out"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const formatTime = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "now";
  if (diffMins < 60) return `${diffMins}m`;
  if (diffHours < 24) return `${diffHours}h`;
  return `${diffDays}d`;
};

const formatBirthdate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  banner: {
    height: 120,
    backgroundColor: colors.purpleSoft,
    borderBottomWidth: 1,
    borderBottomColor: colors.purpleBorder,
  },
  body: { paddingHorizontal: 20, paddingBottom: 32 },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    marginTop: -48,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 4,
    borderColor: colors.bg,
  },
  avatarContainer: {
    position: "relative",
    marginBottom: 16,
  },
  avatarOverlay: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.purple,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.bg,
  },
  avatarActions: {
    position: "absolute",
    bottom: 8,
    right: 8,
    flexDirection: "row",
    gap: 8,
  },
  avatarAction: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(0,0,0,0.6)",
    alignItems: "center",
    justifyContent: "center",
  },
  name: { color: colors.text, fontSize: 24, fontWeight: "700", marginTop: 12 },
  username: { color: colors.textMuted, fontSize: 15, marginTop: 2 },
  bio: { color: colors.text, fontSize: 15, lineHeight: 22, marginTop: 12 },
  stats: {
    flexDirection: "row",
    marginTop: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingVertical: 14,
  },
  stat: { flex: 1, alignItems: "center" },
  statDivider: { borderLeftWidth: 1, borderLeftColor: colors.border },
  statValue: { color: colors.text, fontSize: 18, fontWeight: "700" },
  statLabel: { color: colors.textMuted, fontSize: 13, marginTop: 2 },
  card: {
    marginTop: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
  },
  detailBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  detailText: { color: colors.text, fontSize: 15 },
  logout: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 24,
    padding: 12,
  },
  logoutText: { color: colors.danger, fontSize: 15, fontWeight: "600" },
  postsSection: {
    marginTop: 24,
  },
  postsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  postsTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "700",
  },
  postsCount: {
    color: colors.textMuted,
    fontSize: 14,
  },
  loadingPosts: {
    paddingVertical: 20,
    alignItems: "center",
  },
  loadingText: {
    color: colors.textMuted,
    fontSize: 14,
  },
  emptyPosts: {
    paddingVertical: 24,
    alignItems: "center",
    gap: 8,
  },
  emptyPostsText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
  },
  emptyPostsSubtext: {
    color: colors.textMuted,
    fontSize: 14,
  },
  postsList: {
    gap: 12,
  },
  postItem: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
  },
  postItemContent: {
    flex: 1,
    flexDirection: "row",
    gap: 12,
  },
  postItemLeft: {
    flex: 1,
    flexDirection: "row",
    gap: 12,
  },
  postItemImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: colors.surfaceRaised,
  },
  postItemText: {
    flex: 1,
    justifyContent: "center",
    gap: 4,
  },
  postItemTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "600",
  },
  postItemDescription: {
    color: colors.textMuted,
    fontSize: 13,
  },
  postItemDate: {
    color: colors.textMuted,
    fontSize: 11,
  },
  deleteButton: {
    padding: 8,
    marginLeft: 8,
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  loadingContent: {
    alignItems: "center",
    gap: 12,
  },
  overlayText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
