<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Like;
use App\Models\Post;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class LikeController extends Controller
{
    /**
     * Toggle like on a post
     */
    public function toggle(Request $request, Post $post)
    {
        $user = $request->user();

        $existingLike = Like::where('post_id', $post->id)
            ->where('user_id', Auth::id())
            ->first();

        if ($existingLike) {
            // Unlike
            $existingLike->delete();
            $liked = false;
        } else {
            // Like
            Like::create([
                'post_id' => $post->id,
                'user_id' => Auth::id(),
            ]);
            $liked = true;
        }

        return response()->json([
            'liked' => $liked,
            'likes_count' => $post->likes()->count(),
        ]);
    }

    /**
     * Get like status for a post
     */
    public function status(Post $post)
    {
        $liked = false;
        if (Auth::check()) {
            $liked = $post->isLikedBy(Auth::user());
        }

        return response()->json([
            'liked' => $liked,
            'likes_count' => $post->likes_count,
        ]);
    }
}