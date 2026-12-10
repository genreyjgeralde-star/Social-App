<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class ProfilePictureController extends Controller
{
    /**
     * Update user's profile picture
     */
    public function update(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'image' => 'required|image|mimes:jpeg,png,jpg,gif,webp|max:5120', // 5MB max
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
            // Delete old profile picture if exists
            if ($user->profile_picture_path && Storage::disk('public')->exists($user->profile_picture_path)) {
                Storage::disk('public')->delete($user->profile_picture_path);
            }

            $image = $request->file('image');
            $filename = Str::uuid() . '.' . $image->getClientOriginalExtension();
            $imagePath = $image->storeAs('profile-pictures', $filename, 'public');
        }

        $user->update([
            'profile_picture_path' => $imagePath,
        ]);

        return response()->json([
            'message' => 'Profile picture updated successfully',
            'profile_picture_url' => $user->profile_picture_url,
        ]);
    }

    /**
     * Remove user's profile picture
     */
    public function destroy(Request $request)
    {
        $user = $request->user();

        if ($user->profile_picture_path && Storage::disk('public')->exists($user->profile_picture_path)) {
            Storage::disk('public')->delete($user->profile_picture_path);
        }

        $user->update([
            'profile_picture_path' => null,
        ]);

        return response()->json(['message' => 'Profile picture removed successfully']);
    }
}