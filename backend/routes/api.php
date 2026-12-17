<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\RegisterController;
use App\Http\Controllers\Auth\PasswordResetController;
use App\Http\Controllers\PostController;
use App\Http\Controllers\CommentController;
use App\Http\Controllers\ProfilePictureController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\LikeController;
use App\Http\Controllers\FollowController;

// Public auth routes (no auth required)
Route::post('/register', [RegisterController::class, 'register']);
Route::post('/login', [LoginController::class, 'login']);

// Password reset routes
Route::post('/password/reset-link', [PasswordResetController::class, 'sendResetLink']);
Route::post('/password/reset', [PasswordResetController::class, 'reset']);

// Protected routes (require Sanctum auth)
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', function () {
        return auth()->user();
    });

    Route::post('/logout', [LoginController::class, 'logout']);

    // Post routes
    Route::match(['get', 'post'], '/posts', [PostController::class, 'index']);
    Route::post('/posts', [PostController::class, 'store']);
    Route::get('/posts/{post}', [PostController::class, 'show']);
    Route::match(['post', 'put'], '/posts/{post}', [PostController::class, 'update']);
    Route::delete('/posts/{post}', [PostController::class, 'destroy']);

    // Profile picture routes
    Route::post('/profile-picture', [ProfilePictureController::class, 'update']);
    Route::delete('/profile-picture', [ProfilePictureController::class, 'destroy']);

    // Profile routes
    Route::post('/profile', [ProfileController::class, 'update']);
    Route::get('/profile', function () {
        return auth()->user();
    });

    // Comment routes
    Route::get('/posts/{post}/comments', [CommentController::class, 'index']);
    Route::post('/posts/{post}/comments', [CommentController::class, 'store']);
    Route::delete('/comments/{comment}', [CommentController::class, 'destroy']);

// Like routes
Route::post('/posts/{post}/like', [LikeController::class, 'toggle']);
Route::get('/posts/{post}/like', [LikeController::class, 'status']);

// Follow routes
Route::post('/users/{user}/follow', [FollowController::class, 'follow']);
Route::delete('/users/{user}/follow', [FollowController::class, 'unfollow']);
Route::post('/users/{user}/follow/toggle', [FollowController::class, 'toggle']);
Route::get('/users/{user}/follow/status', [FollowController::class, 'status']);
Route::get('/users/{user}/followers', [FollowController::class, 'followers']);
Route::get('/users/{user}/following', [FollowController::class, 'following']);
});
