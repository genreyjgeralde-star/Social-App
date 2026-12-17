import { colors } from "../../../../theme/colors";
import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useAuth } from "../../../../context/AuthContext";
import postService, { Post, Comment } from "../../../../services/postService";

const formatTime = (dateString: string) => {
  if (!dateString) return "";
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

interface CommentInputProps {
  newComment: string;
  setNewComment: (text: string) => void;
  handleSubmitComment: () => void;
  submitting: boolean;
}

const CommentInput = React.memo(function CommentInput({
  newComment,
  setNewComment,
  handleSubmitComment,
  submitting,
}: CommentInputProps) {
  return (
    <View style={styles.inputContainer}>
      <TextInput
        style={styles.commentInput}
        placeholder="Write a comment..."
        value={newComment}
        onChangeText={setNewComment}
        maxLength={1000}
        multiline
        placeholderTextColor={colors.textMuted}
      />
      <Pressable
        style={styles.sendButton}
        onPress={handleSubmitComment}
        disabled={!newComment.trim() || submitting}
      >
        <Ionicons
          name={submitting ? "hourglass-outline" : "send-outline"}
          size={22}
          color={submitting ? colors.textMuted : colors.purpleLight}
        />
      </Pressable>
    </View>
  );
});

export default function CommentsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const postId = parseInt(params.id as string, 10);
  const { user } = useAuth();

  const handleProfilePress = (userId: number) => {
    router.push(`/profile/${userId}`);
  };

  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      try {
        setLoading(true);
        const [postData, commentsData] = await Promise.allSettled([
          postService.getPost(postId),
          postService.getComments(postId),
        ]);

        if (!isMounted) return;

        if (postData.status === "fulfilled") {
          setPost(postData.value);
        } else {
          Alert.alert(
            "Error",
            postData.reason?.response?.data?.message || "Failed to load post",
          );
          router.back();
          return;
        }

        if (commentsData.status === "fulfilled") {
          setComments(commentsData.value);
        } else {
          setComments([]);
        }
      } catch (error: any) {
        if (isMounted) {
          Alert.alert(
            "Error",
            error.response?.data?.message || "Failed to load post",
          );
          router.back();
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, [postId, router]);

  const handleSubmitComment = useCallback(async () => {
    if (!newComment.trim()) return;

    try {
      setSubmitting(true);
      const newCommentData = await postService.addComment(
        postId,
        newComment.trim(),
      );
      setComments((prev) => [...prev, newCommentData]);
      setNewComment("");
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to add comment",
      );
    } finally {
      setSubmitting(false);
    }
  }, [postId, newComment]);

  const handleDeleteComment = useCallback((commentId: number) => {
    Alert.alert(
      "Delete Comment",
      "Are you sure you want to delete this comment?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await postService.deleteComment(commentId);
              setComments((prev) => prev.filter((c) => c.id !== commentId));
            } catch (error: any) {
              Alert.alert(
                "Error",
                error.response?.data?.message || "Failed to delete comment",
              );
            }
          },
        },
      ],
    );
  }, []);

  const handleToggleLike = useCallback(async () => {
    if (!post) return;

    try {
      const response = await postService.toggleLike(postId);
      setPost((prev) => (prev ? { ...prev, ...response } : null));
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to update like",
      );
    }
  }, [postId]);

  const renderPost = (currentPost: Post) => (
    <View style={styles.postCard}>
      <View style={styles.postHeader}>
        <Pressable
          style={styles.postAvatarContainer}
          onPress={() => handleProfilePress(currentPost.user_id)}
          hitSlop={10}
        >
          {currentPost.user?.profile_picture_url ? (
            <Image
              source={{ uri: currentPost.user.profile_picture_url }}
              style={styles.postAvatar}
            />
          ) : (
            <View style={styles.postAvatar} />
          )}
        </Pressable>
        <Pressable
          style={{ flex: 1 }}
          onPress={() => handleProfilePress(currentPost.user_id)}
        >
          <Text style={styles.postAuthorName}>{currentPost.user.name}</Text>
          <Text style={styles.postMeta}>
            @{currentPost.user.email?.split("@")[0] || "user"} ·{" "}
            {formatTime(currentPost.created_at)}
          </Text>
        </Pressable>
      </View>

      <Text style={styles.postTitle}>{currentPost.title}</Text>
      <Text style={styles.postDescription}>{currentPost.description}</Text>

      {currentPost.image_url && (
        <View style={styles.postImageContainer}>
          <Image
            source={{ uri: currentPost.image_url }}
            style={styles.postImage}
            resizeMode="cover"
          />
        </View>
      )}
    </View>
  );

  const renderComment = useCallback(
    (comment: Comment) => (
      <View style={styles.comment}>
        <View style={styles.commentHeader}>
          <Pressable
            style={styles.commentAvatarContainer}
            onPress={() => handleProfilePress(comment.user_id)}
            hitSlop={10}
          >
            {comment.user?.profile_picture_url ? (
              <Image
                source={{ uri: comment.user.profile_picture_url }}
                style={styles.commentAvatar}
              />
            ) : (
              <View style={styles.commentAvatar} />
            )}
          </Pressable>
          <Pressable
            style={{ flex: 1 }}
            onPress={() => handleProfilePress(comment.user_id)}
          >
            <Text style={styles.commentAuthorName}>{comment.user.name}</Text>
            <Text style={styles.commentMeta}>
              @{comment.user.email?.split("@")[0] || "user"} ·{" "}
              {formatTime(comment.created_at)}
            </Text>
          </Pressable>
          {comment.user_id === user?.id && (
            <Pressable
              style={styles.deleteButton}
              onPress={() => handleDeleteComment(comment.id)}
            >
              <Ionicons name="trash-outline" size={16} color={colors.danger} />
            </Pressable>
          )}
        </View>
        <Text style={styles.commentText}>{comment.content}</Text>
      </View>
    ),
    [user?.id, handleDeleteComment],
  );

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

  const headerElement = (
    <>
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back-outline" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Comments</Text>
        <View style={{ width: 44 }} />
      </View>
      {renderPost(post)}
      <View style={styles.commentsHeader}>
        <Text style={styles.commentsTitle}>Comments ({comments.length})</Text>
      </View>
    </>
  );

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        <FlatList
          data={comments}
          keyExtractor={(c) => c.id.toString()}
          renderItem={({ item }) => renderComment(item)}
          ListHeaderComponent={headerElement}
          ListEmptyComponent={
            <View style={styles.emptyComments}>
              <Text style={styles.emptyCommentsText}>No comments yet</Text>
              <Text style={styles.emptyCommentsSubtext}>
                Be the first to comment!
              </Text>
            </View>
          }
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 16 }}
          keyboardShouldPersistTaps="handled"
        />

        <CommentInput
          newComment={newComment}
          setNewComment={setNewComment}
          handleSubmitComment={handleSubmitComment}
          submitting={submitting}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  keyboardContainer: { flex: 1 },
  loading: { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingText: { color: colors.textMuted, fontSize: 16 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  backButton: { padding: 4 },
  headerTitle: { color: colors.text, fontSize: 20, fontWeight: "700" },
  postCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    margin: 16,
    marginBottom: 20,
  },
  postHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  postAvatarContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    overflow: "hidden",
  },
  postAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.purpleBorder,
  },
  postAuthorName: { color: colors.text, fontSize: 14, fontWeight: "700" },
  postMeta: { color: colors.textMuted, fontSize: 12, marginTop: 1 },
  postTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 8,
  },
  postDescription: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 12,
  },
  postImageContainer: {
    width: "100%",
    height: 220,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  postImage: {
    width: "100%",
    height: "100%",
  },
  commentsHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  commentsTitle: { color: colors.text, fontSize: 18, fontWeight: "700" },
  emptyComments: {
    paddingVertical: 24,
    alignItems: "center",
    paddingHorizontal: 16,
  },
  emptyCommentsText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  emptyCommentsSubtext: { color: colors.textMuted, fontSize: 14 },
  comment: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  commentHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 6,
  },
  commentAvatarContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    overflow: "hidden",
  },
  commentAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.purpleBorder,
  },
  commentAuthorName: { color: colors.text, fontSize: 14, fontWeight: "700" },
  commentMeta: { color: colors.textMuted, fontSize: 11, marginTop: 1 },
  deleteButton: { padding: 4 },
  commentText: { color: colors.text, fontSize: 14, lineHeight: 20 },
  inputContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  commentInput: {
    flex: 1,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    color: colors.text,
    fontSize: 15,
    maxHeight: 100,
    paddingRight: 44,
  },
  sendButton: {
    position: "absolute",
    right: 16,
    bottom: 12,
    padding: 8,
  },
});
