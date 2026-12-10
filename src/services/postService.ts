import { authApi, api } from '../api';
import { Platform } from 'react-native';

// Types
export interface User {
  id: number;
  name: string;
  email: string;
  profile_picture_path?: string | null;
  profile_picture_url?: string | null;
}

export interface Post {
  id: number;
  title: string;
  description: string;
  image_path: string | null;
  image_url: string | null;
  user_id: number;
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
};

export default postService;