import { authApi, api } from '../api';
import { Platform } from 'react-native';

// Types
export interface User {
  id: number;
  name: string;
  email: string;
  profile_picture_path?: string | null;
  profile_picture_url?: string | null;
  followers_count?: number;
  following_count?: number;
}

export interface Post {
  id: number;
  title: string;
  description: string;
  image_path: string | null;
  image_url: string | null;
  user_id: number;
  comments_count: number;
  likes_count: number;
  liked: boolean;
  user: User;
  created_at: string;
  updated_at: string;
}

export interface CreatePostData {
  title: string;
  description: string;
  image?: {
    uri: string;
    name?: string;
    type?: string;
  };
}

export interface UpdatePostData {
  title: string;
  description: string;
  image?: {
    uri: string;
    name?: string;
    type?: string;
  };
}

export interface ProfilePictureData {
  image: {
    uri: string;
    name?: string;
    type?: string;
  };
}

export interface ProfilePictureResponse {
  message: string;
  profile_picture_url: string | null;
}

export interface Comment {
  id: number;
  content: string;
  user_id: number;
  user: User;
  created_at: string;
  updated_at: string;
}

export interface CommentData {
  content: string;
}

export interface LikeResponse {
  liked: boolean;
  likes_count: number;
}

export interface FollowResponse {
  message: string;
  following: boolean;
  followers_count: number;
}

export interface FollowStatusResponse {
  following: boolean;
  followers_count: number;
  following_count: number;
}

export interface ProfileUpdateData {
  hometown?: string;
  birthdate?: string;
  bio?: string;
}

export interface ProfileUpdateResponse {
  message: string;
  user: User;
}

export interface ProfileUpdateData {
  hometown?: string;
  birthdate?: string;
  bio?: string;
}

export interface ProfileUpdateResponse {
  message: string;
  user: User;
}

const postService = {
  // Get all posts for feed
  async getPosts(): Promise<Post[]> {
    const response = await api.get('/posts');
    return response.data;
  },

  // Create a new post with optional image
  async createPost(data: CreatePostData): Promise<Post> {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('description', data.description);

    if (data.image) {
      formData.append('image', {
        uri: data.image.uri,
        name: data.image.name || 'post.jpg',
        type: data.image.type || 'image/jpeg',
      } as any);
    }

    // Use api directly for FormData to avoid interceptor issues
    const response = await api.post('/posts', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Get single post
  async getPost(id: number): Promise<Post> {
    const response = await api.get(`/posts/${id}`);
    return response.data;
  },

  // Update post
  async updatePost(id: number, data: UpdatePostData): Promise<Post> {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('description', data.description);
    // For Laravel, we need to send _method=PUT for FormData
    formData.append('_method', 'PUT');

    if (data.image) {
      formData.append('image', {
        uri: data.image.uri,
        name: data.image.name || 'post.jpg',
        type: data.image.type || 'image/jpeg',
      } as any);
    }

    const response = await api.post(`/posts/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Delete post
  async deletePost(id: number): Promise<void> {
    await api.delete(`/posts/${id}`);
  },

  // Update profile picture
  async updateProfilePicture(data: ProfilePictureData): Promise<ProfilePictureResponse> {
    const formData = new FormData();
    formData.append('image', {
      uri: data.image.uri,
      name: data.image.name || 'profile.jpg',
      type: data.image.type || 'image/jpeg',
    } as any);

    const response = await api.post('/profile-picture', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Remove profile picture
  async removeProfilePicture(): Promise<{ message: string }> {
    const response = await api.delete('/profile-picture');
    return response.data;
  },

  // Update profile info (hometown, birthdate)
  async updateProfile(data: ProfileUpdateData): Promise<ProfileUpdateResponse> {
    const response = await api.post('/profile', data);
    return response.data;
  },

  // Get comments for a post
  async getComments(postId: number): Promise<Comment[]> {
    try {
      console.log(`Loading comments for post ${postId}`);
      const response = await api.get(`/posts/${postId}/comments`);
      console.log("Comments loaded successfully:", response.data.length);
      return response.data;
    } catch (error: any) {
      console.error("Error loading comments:", error.message);
      throw error;
    }
  },

  // Add a comment to a post
  async addComment(postId: number, content: string): Promise<Comment> {
    try {
      console.log(`Adding comment to post ${postId}:`, content);
      const response = await api.post(`/posts/${postId}/comments`, { content });
      console.log("Comment added successfully:", response.data);
      return response.data;
    } catch (error: any) {
      console.error("Error adding comment:", error.message);
      throw error;
    }
  },

  // Delete a comment
  async deleteComment(commentId: number): Promise<void> {
    await api.delete(`/comments/${commentId}`);
  },

  // Toggle like on a post
 async toggleLike(postId: number): Promise<{ liked: boolean; likes_count: number }> {
  const response = await api.post(`/posts/${postId}/like`);
  return response.data;
},

// Follow a user
async followUser(userId: number): Promise<FollowResponse> {
  const response = await api.post(`/users/${userId}/follow`);
  return response.data;
},

// Unfollow a user
async unfollowUser(userId: number): Promise<FollowResponse> {
  const response = await api.delete(`/users/${userId}/follow`);
  return response.data;
},

// Toggle follow status
async toggleFollow(userId: number): Promise<FollowResponse> {
  const response = await api.post(`/users/${userId}/follow/toggle`);
  return response.data;
},

// Get follow status
async getFollowStatus(userId: number): Promise<FollowStatusResponse> {
  const response = await api.get(`/users/${userId}/follow/status`);
  return response.data;
},

// Send password reset link
async sendPasswordResetLink(email: string): Promise<{ message: string; reset_token?: string }> {
  const response = await api.post('/password/reset-link', { email });
  return response.data;
},

// Reset password with token
async resetPassword(data: { token: string; email: string; password: string; password_confirmation: string }): Promise<{ message: string }> {
  const response = await api.post('/password/reset', data);
  return response.data;
},
};

export default postService;