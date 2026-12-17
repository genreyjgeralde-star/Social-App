<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ProfileController extends Controller
{
    /**
     * Update user's profile information (hometown, birthdate, bio)
     */
    public function update(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'hometown' => 'nullable|string|max:255',
            'birthdate' => 'nullable|date',
            'bio' => 'nullable|string|max:500',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => 'Validation failed',
                'details' => $validator->errors(),
            ], 422);
        }

        $user = $request->user();
        $user->update([
            'hometown' => $request->hometown,
            'birthdate' => $request->birthdate,
            'bio' => $request->bio,
        ]);

        return response()->json([
            'message' => 'Profile updated successfully',
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'profile_picture_url' => $user->profile_picture_url,
                'hometown' => $user->hometown,
                'birthdate' => $user->birthdate ? optional($user->birthdate)->format('Y-m-d') : null,
                'bio' => $user->bio,
            ],
        ]);
    }
}