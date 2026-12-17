<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Comment;
use App\Models\Post;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class CommentController extends Controller
{
    /**
     * Get all comments for a post
     */
    public function index(Request $request, Post $post)
    {
        $comments = Comment::with('user:id,name,email,profile_picture_path')
            ->where('post_id', $post->id)
            ->orderBy('created_at', 'asc')
            ->get()
            ->map(function ($comment) {
                return [
                    'id' => $comment->id,
                    'content' => $comment->content,
                    'user_id' => $comment->user_id,
                    'user' => [
                        'id' => $comment->user->id,
                        'name' => $comment->user->name,
                        'email' => $comment->user->email,
                        'profile_picture_url' => $comment->user->profile_picture_url,
                        'followers_count' => $comment->user->followers_count,
                        'following_count' => $comment->user->following_count,
                    ],
                    'created_at' => $comment->created_at,
                    'updated_at' => $comment->updated_at,
                ];
            });

        return response()->json($comments);
    }

    /**
     * Store a new comment
     */
    public function store(Request $request, Post $post)
    {
        $validator = Validator::make($request->all(), [
            'content' => 'required|string|max:1000',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => 'Validation failed',
                'details' => $validator->errors(),
            ], 422);
        }

        $comment = Comment::create([
            'post_id' => $post->id,
            'user_id' => $request->user()->id,
            'content' => $request->content,
        ]);

        $comment->load('user:id,name,profile_picture_path');

        return response()->json([
            'id' => $comment->id,
            'content' => $comment->content,
            'user_id' => $comment->user_id,
            'user' => [
                'id' => $comment->user->id,
                'name' => $comment->user->name,
                'profile_picture_url' => $comment->user->profile_picture_url,
                'followers_count' => $comment->user->followers_count,
                'following_count' => $comment->user->following_count,
            ],
            'created_at' => $comment->created_at,
            'updated_at' => $comment->updated_at,
        ], 201);
    }

    /**
     * Delete a comment
     */
    public function destroy(Comment $comment)
    {
        // Check ownership
        if ($comment->user_id !== request()->user()->id) {
            return response()->json([
                'error' => 'Unauthorized. You can only delete your own comments.',
            ], 403);
        }

        $comment->delete();

        return response()->json(['message' => 'Comment deleted successfully']);
    }
}