<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Post;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class PostController extends Controller
{
    /**
     * Get all posts for the feed (newest first, with author info)
     */
    public function index(Request $request)
    {
        $userId = $request->user()?->id;

        $posts = Post::with(['user:id,name,email,profile_picture_path'])
            ->withCount(['comments', 'likes'])
            ->when($userId, function ($query) use ($userId) {
                $query->withExists([
                    'likes as liked' => function ($q) use ($userId) {
                        $q->where('user_id', $userId);
                    },
                ]);
            })
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($post) {
                return [
                    'id' => $post->id,
                    'title' => $post->title,
                    'description' => $post->description,
                    'image_path' => $post->image_path,
                    'image_url' => $post->image_url,
                    'user_id' => $post->user_id,
                    'comments_count' => (int) ($post->comments_count ?? 0),
                    'likes_count' => (int) ($post->likes_count ?? 0),
                    'liked' => (bool) ($post->liked ?? false),
                    'user' => [
                        'id' => $post->user->id,
                        'name' => $post->user->name,
                        'email' => $post->user->email,
                        'profile_picture_url' => $post->user->profile_picture_url,
                        'followers_count' => $post->user->followers_count,
                        'following_count' => $post->user->following_count,
                    ],
                    'created_at' => $post->created_at,
                    'updated_at' => $post->updated_at,
                ];
            });

        return response()->json($posts);
    }

    /**
     * Store a new post with optional image upload
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:5120', // 5MB max
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => 'Validation failed',
                'details' => $validator->errors(),
            ], 422);
        }

        $user = $request->user();
        $imagePath = null;

        if ($request->hasFile('image')) {
            $image = $request->file('image');
            $filename = Str::uuid() . '.' . $image->getClientOriginalExtension();
            $imagePath = $image->storeAs('posts', $filename, 'public');
        }

        $post = Post::create([
            'title' => $request->title,
            'description' => $request->description,
            'image_path' => $imagePath,
            'user_id' => $user->id,
        ]);

        $post->load('user:id,name,email,profile_picture_path');

        return response()->json([
            'id' => $post->id,
            'title' => $post->title,
            'description' => $post->description,
            'image_path' => $post->image_path,
            'image_url' => $post->image_url,
            'user_id' => $post->user_id,
            'comments_count' => 0,
            'likes_count' => 0,
            'liked' => false,
            'user' => [
                'id' => $post->user->id,
                'name' => $post->user->name,
                'email' => $post->user->email,
                'profile_picture_url' => $post->user->profile_picture_url,
                'followers_count' => $post->user->followers_count,
                'following_count' => $post->user->following_count,
            ],
            'created_at' => $post->created_at,
            'updated_at' => $post->updated_at,
        ], 201);
    }

    /**
     * Get a single post by ID
     */
    public function show(Request $request, Post $post)
    {
        $userId = $request->user()?->id;
        $post->load('user:id,name,email,profile_picture_path');
        $post->loadCount(['comments', 'likes']);

        $liked = $userId
            ? $post->likes()->where('user_id', $userId)->exists()
            : false;

        return response()->json([
            'id' => $post->id,
            'title' => $post->title,
            'description' => $post->description,
            'image_path' => $post->image_path,
            'image_url' => $post->image_url,
            'user_id' => $post->user_id,
            'comments_count' => (int) ($post->comments_count ?? 0),
            'likes_count' => (int) ($post->likes_count ?? 0),
            'liked' => $liked,
            'user' => [
                'id' => $post->user->id,
                'name' => $post->user->name,
                'email' => $post->user->email,
                'profile_picture_url' => $post->user->profile_picture_url,
                'followers_count' => $post->user->followers_count,
                'following_count' => $post->user->following_count,
            ],
            'created_at' => $post->created_at,
            'updated_at' => $post->updated_at,
        ]);
    }

    /**
     * Update a post (with optional new image)
     */
    public function update(Request $request, Post $post)
    {
        // Check ownership
        if ($post->user_id !== $request->user()->id) {
            return response()->json([
                'error' => 'Unauthorized. You can only edit your own posts.',
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:5120',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => 'Validation failed',
                'details' => $validator->errors(),
            ], 422);
        }

        $imagePath = $post->image_path;

        if ($request->hasFile('image')) {
            // Delete old image if exists
            if ($post->image_path && Storage::disk('public')->exists($post->image_path)) {
                Storage::disk('public')->delete($post->image_path);
            }

            $image = $request->file('image');
            $filename = Str::uuid() . '.' . $image->getClientOriginalExtension();
            $imagePath = $image->storeAs('posts', $filename, 'public');
        }

        $post->update([
            'title' => $request->title,
            'description' => $request->description,
            'image_path' => $imagePath,
        ]);

        $post->load('user:id,name,email,profile_picture_path');
        $post->loadCount(['comments', 'likes']);

        $userId = $request->user()?->id;
        $liked = $userId
            ? $post->likes()->where('user_id', $userId)->exists()
            : false;

        return response()->json([
            'id' => $post->id,
            'title' => $post->title,
            'description' => $post->description,
            'image_path' => $post->image_path,
            'image_url' => $post->image_url,
            'user_id' => $post->user_id,
            'comments_count' => (int) ($post->comments_count ?? 0),
            'likes_count' => (int) ($post->likes_count ?? 0),
            'liked' => $liked,
            'user' => [
                'id' => $post->user->id,
                'name' => $post->user->name,
                'email' => $post->user->email,
                'profile_picture_url' => $post->user->profile_picture_url,
                'followers_count' => $post->user->followers_count,
                'following_count' => $post->user->following_count,
            ],
            'created_at' => $post->created_at,
            'updated_at' => $post->updated_at,
        ]);
    }

    /**
     * Delete a post
     */
    public function destroy(Request $request, Post $post)
    {
        // Check ownership
        if ($post->user_id !== $request->user()->id) {
            return response()->json([
                'error' => 'Unauthorized. You can only delete your own posts.',
            ], 403);
        }

        // Delete image file if exists
        if ($post->image_path && Storage::disk('public')->exists($post->image_path)) {
            Storage::disk('public')->delete($post->image_path);
        }

        $post->delete();

        return response()->json(['message' => 'Post deleted successfully']);
    }
}
