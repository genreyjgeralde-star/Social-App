import React, { useState, useEffect, useCallback } from "react";
import {
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { colors } from "../../../theme/colors";
import postService, { Post } from "../../../services/postService";
import DodoLogo from "../../../components/DodoLogo";

// Format time utility - moved outside component for PostCard access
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

function PostCard({
  post,
  onPress,
  onLikeChange,
  router,
}: {
  post: Post;
  onPress: () => void;
  onLikeChange: (postId: number, liked: boolean, likesCount: number) => void;
  router: any;
}) {
  const handleProfilePress = (userId: number) => {
    router.push(`/profile/${userId}`);
  };
  const [liked, setLiked] = useState(Boolean(post.liked));
  const [likeCount, setLikeCount] = useState(post.likes_count ?? 0);
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    setLiked(Boolean(post.liked));
    setLikeCount(post.likes_count ?? 0);
  }, [post.id, post.liked, post.likes_count]);

  const handleToggleLike = async () => {
    if (toggling) return;

    const prevLiked = liked;
    const prevCount = likeCount;
    const optimisticLiked = !prevLiked;
    const optimisticCount = prevLiked
      ? Math.max(0, prevCount - 1)
      : prevCount + 1;

    // Optimistic update
    setLiked(optimisticLiked);
    setLikeCount(optimisticCount);
    setToggling(true);

    try {
      const res = await postService.toggleLike(post.id);
      const nextLiked = Boolean(res.liked);
      const nextCount = res.likes_count ?? optimisticCount;
      setLiked(nextLiked);
      setLikeCount(nextCount);
      onLikeChange(post.id, nextLiked, nextCount);
    } catch (error: any) {
      console.log("Error toggling like:", error);
      // Revert on failure
      setLiked(prevLiked);
      setLikeCount(prevCount);
      Alert.alert(
        "Error",
        error?.response?.data?.message || "Failed to toggle like",
      );
    } finally {
      setToggling(false);
    }
  };

  return (
    <Pressable onPress={onPress} style={styles.post}>
      <View style={styles.row}>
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
          <Text style={styles.name}>{post.user.name}</Text>
          <Text style={styles.meta}>
            @{post.user.email.split("@")[0]} · {formatTime(post.created_at)}
          </Text>
        </Pressable>
        <Ionicons
          name="ellipsis-horizontal"
          size={18}
          color={colors.textMuted}
        />
      </View>

      <Text style={styles.postTitle}>{post.title}</Text>
      <Text style={styles.postDescription}>{post.description}</Text>

      {post.image_url && (
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: post.image_url }}
            style={styles.image}
            resizeMode="cover"
          />
        </View>
      )}

      <View style={styles.actions}>
        <Pressable
          style={styles.action}
          onPress={handleToggleLike}
          disabled={toggling}
          hitSlop={8}
        >
          <Ionicons
            name={liked ? "heart" : "heart-outline"}
            size={20}
            color={liked ? colors.purpleLight : colors.textMuted}
          />
          <Text
            style={[styles.actionText, liked && { color: colors.purpleLight }]}
          >
            {likeCount}
          </Text>
        </Pressable>
        <Pressable
          style={styles.action}
          onPress={() => router.push(`/post/${post.id}/comments`)}
        >
          <Ionicons
            name="chatbubble-outline"
            size={19}
            color={colors.textMuted}
          />
          <Text style={styles.actionText}>{post.comments_count || 0}</Text>
        </Pressable>
        <View style={styles.action}>
          <Ionicons
            name="arrow-redo-outline"
            size={20}
            color={colors.textMuted}
          />
        </View>
      </View>
    </Pressable>
  );
}

export default function Home() {
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadPosts = useCallback(async () => {
    try {
      const data = await postService.getPosts();
      setPosts(data);
    } catch (error: any) {
      console.error("Error loading posts:", error);
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to load posts",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const handleLikeChange = useCallback(
    (postId: number, liked: boolean, likesCount: number) => {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, liked, likes_count: likesCount } : p,
        ),
      );
    },
    [],
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadPosts();
  };

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const handleCreatePost = () => {
    router.push("/create-post");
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

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <DodoLogo size={40} animate={true} />
          <Text style={styles.logoText}>dobo</Text>
        </View>
      </View>
      <FlatList
        data={posts}
        keyExtractor={(p) => p.id.toString()}
        renderItem={({ item }) => (
          <PostCard
            post={item}
            onPress={() => router.push(`/post/${item.id}`)}
            onLikeChange={handleLikeChange}
            router={router}
          />
        )}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.purple]}
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons
              name="images-outline"
              size={48}
              color={colors.textMuted}
            />
            <Text style={styles.emptyText}>No posts yet</Text>
            <Text style={styles.emptySubtext}>Create the first post!</Text>
            <Pressable style={styles.createButton} onPress={handleCreatePost}>
              <Text style={styles.createButtonText}>Create Post</Text>
            </Pressable>
          </View>
        }
      />
      <Pressable style={styles.fab} onPress={handleCreatePost}>
        <Ionicons name="add" size={28} color="#fff" />
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  loading: { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingText: { color: colors.textMuted, fontSize: 16 },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  logoText: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "700",
  },
  post: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    width: "100%",
    backgroundColor: colors.surface,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.purpleBorder,
  },
  avatarContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: "hidden",
  },
  name: { color: colors.text, fontSize: 15, fontWeight: "700" },
  meta: { color: colors.textMuted, fontSize: 13, marginTop: 1 },
  text: { color: colors.text, fontSize: 15, lineHeight: 22, marginTop: 12 },
  postTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 6,
  },
  postDescription: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 12,
  },
  imageContainer: {
    width: "100%",
    height: 220,
    borderRadius: 12,
    marginTop: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
    maxWidth: "100%",
  },
  actions: { flexDirection: "row", gap: 28, marginTop: 14 },
  action: { flexDirection: "row", alignItems: "center", gap: 6 },
  actionText: { color: colors.textMuted, fontSize: 13, fontWeight: "600" },
  fab: {
    position: "absolute",
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.purple,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
    shadowColor: colors.purple,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  empty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  emptyText: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "600",
    marginTop: 16,
  },
  emptySubtext: {
    color: colors.textMuted,
    fontSize: 14,
    marginTop: 4,
    textAlign: "center",
  },
  createButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: colors.purple,
    borderRadius: 8,
  },
  createButtonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
