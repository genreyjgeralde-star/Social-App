import React, { useState, useEffect, useCallback } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";
import { colors } from "../../../theme/colors";
import postService, { Post, FollowStatusResponse, FollowResponse } from "../../../services/postService";
import { useAuth } from "../../../context/AuthContext";

export default function ViewProfile() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const userId = parseInt(params.id as string, 10);
  const { user: currentUser } = useAuth();

  const [profile, setProfile] = useState<any>(null);
  const [userPosts, setUserPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [following, setFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      // Fetch the user's profile data - we'll use the posts API and filter by user
      // The API returns user info in each post
      const allPosts = await postService.getPosts();
      const userPost = allPosts.find((post) => post.user_id === userId);
      if (userPost) {
        setProfile(userPost.user);
      }

      // Load follow status if viewing another user's profile
      if (currentUser && currentUser.id !== userId) {
        try {
          const followStatus = await postService.getFollowStatus(userId);
          setFollowing(followStatus.following);
        } catch (error) {
          console.error("Error loading follow status:", error);
        }
      }
    } catch (error: any) {
      console.error("Error loading profile:", error);
    } finally {
      setLoading(false);
    }
  }, [userId, currentUser]);

  const loadUserPosts = useCallback(async () => {
    try {
      const allPosts = await postService.getPosts();
      const posts = allPosts.filter((post) => post.user_id === userId);
      setUserPosts(posts);
    } catch (error: any) {
      console.error("Error loading user posts:", error);
    }
  }, [userId]);

  const handleFollow = async () => {
    if (!currentUser || currentUser.id === userId) return;

    setFollowLoading(true);
    try {
      const response = await postService.toggleFollow(userId);
      setFollowing(response.following);

      // Update the followers count in profile
      setProfile((prev: any) => prev ? {
        ...prev,
        followers_count: response.followers_count
      } : null);
    } catch (error: any) {
      console.error("Error toggling follow:", error);
      Alert.alert("Error", error.response?.data?.message || "Failed to update follow status");
    } finally {
      setFollowLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([loadProfile(), loadUserPosts()]);
    setRefreshing(false);
  };

  useEffect(() => {
    loadProfile();
    loadUserPosts();
  }, [loadProfile, loadUserPosts]);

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

  const formatBirthdate = (dateString: string | null | undefined) => {
    if (!dateString) return "Not set";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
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

  if (!profile) {
    return (
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <View style={styles.loading}>
          <Text style={styles.loadingText}>User not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const stats = [
    { label: "Posts", value: userPosts.length },
    { label: "Followers", value: profile.followers_count || 0 },
    { label: "Following", value: profile.following_count || 0 },
  ];

  const details = [
    { icon: "mail-outline" as keyof typeof Ionicons.glyphMap, label: profile.email || "" },
    { icon: "location-outline" as keyof typeof Ionicons.glyphMap, label: profile.hometown || "Not set" },
    { icon: "calendar-outline" as keyof typeof Ionicons.glyphMap, label: formatBirthdate(profile.birthdate) },
  ];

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
            {profile.profile_picture_url ? (
              <Image
                source={{ uri: profile.profile_picture_url }}
                style={styles.avatar}
              />
            ) : (
              <View style={styles.avatar} />
            )}
          </View>

          <Text style={styles.name}>{profile.name || "User"}</Text>
          <Text style={styles.username}>@{profile.email?.split("@")[0] || "username"}</Text>
          {profile.bio && <Text style={styles.bio}>{profile.bio}</Text>}

          {/* Follow button - only show when viewing another user's profile */}
          {currentUser && currentUser.id !== userId && (
            <Pressable
              style={[
                styles.followButton,
                following && styles.followButtonFollowing,
              ]}
              onPress={handleFollow}
              disabled={followLoading}
            >
              <Text
                style={[
                  styles.followButtonText,
                  following && styles.followButtonTextFollowing,
                ]}
              >
                {followLoading ? "..." : following ? "Following" : "Follow"}
              </Text>
            </Pressable>
          )}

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
              <Text style={styles.postsTitle}>Posts</Text>
              <Text style={styles.postsCount}>
                {userPosts.length} post{userPosts.length !== 1 ? "s" : ""}
              </Text>
            </View>

            {userPosts.length === 0 ? (
              <View style={styles.emptyPosts}>
                <Ionicons
                  name="images-outline"
                  size={48}
                  color={colors.textMuted}
                />
                <Text style={styles.emptyPostsText}>No posts yet</Text>
              </View>
            ) : (
              <View style={styles.postsList}>
                {userPosts.map((post, index) => (
                  <Pressable
                    key={`${post.id}-${index}`}
                    style={styles.postItem}
                    onPress={() => router.push(`/post/${post.id}`)}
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
                    </View>
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  loading: { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingText: { color: colors.textMuted, fontSize: 16 },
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
  followButton: {
    marginTop: 16,
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: colors.purple,
    borderRadius: 8,
    alignItems: "center",
  },
  followButtonFollowing: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  followButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  followButtonTextFollowing: {
    color: colors.text,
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
});