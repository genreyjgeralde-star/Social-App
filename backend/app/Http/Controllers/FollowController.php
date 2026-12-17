<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class FollowController extends Controller
{
    /**
     * Follow a user
     */
    public function follow(Request $request, User $user)
    {
        $follower = $request->user();

        if ($follower->id === $user->id) {
            return response()->json([
                'error' => 'You cannot follow yourself',
            ], 422);
        }

        $follower->follow($user);

        return response()->json([
            'message' => 'Successfully followed user',
            'following' => true,
            'followers_count' => $user->followers_count,
        ]);
    }

    /**
     * Unfollow a user
     */
    public function unfollow(Request $request, User $user)
    {
        $follower = $request->user();

        if ($follower->id === $user->id) {
            return response()->json([
                'error' => 'You cannot unfollow yourself',
            ], 422);
        }

        $follower->unfollow($user);

        return response()->json([
            'message' => 'Successfully unfollowed user',
            'following' => false,
            'followers_count' => $user->followers_count,
        ]);
    }

    /**
     * Toggle follow status
     */
    public function toggle(Request $request, User $user)
    {
        $follower = $request->user();

        if ($follower->id === $user->id) {
            return response()->json([
                'error' => 'You cannot follow yourself',
            ], 422);
        }

        $isFollowing = $follower->isFollowing($user);

        if ($isFollowing) {
            $follower->unfollow($user);
            return response()->json([
                'message' => 'Successfully unfollowed user',
                'following' => false,
                'followers_count' => $user->followers_count,
            ]);
        } else {
            $follower->follow($user);
            return response()->json([
                'message' => 'Successfully followed user',
                'following' => true,
                'followers_count' => $user->followers_count,
            ]);
        }
    }

    /**
     * Check if current user is following a user
     */
    public function status(Request $request, User $user)
    {
        $follower = $request->user();
        $following = $follower->isFollowing($user);

        return response()->json([
            'following' => $following,
            'followers_count' => $user->followers_count,
            'following_count' => $user->following_count,
        ]);
    }

    /**
     * Get user's followers
     */
    public function followers(Request $request, User $user)
    {
        $followers = $user->followers()
            ->select('users.id', 'users.name', 'users.email', 'users.profile_picture_path')
            ->paginate(20);

        return response()->json($followers);
    }

    /**
     * Get users that user is following
     */
    public function following(Request $request, User $user)
    {
        $following = $user->following()
            ->select('users.id', 'users.name', 'users.email', 'users.profile_picture_path')
            ->paginate(20);

        return response()->json($following);
    }
}
