<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\AuthController;
use App\Http\Controllers\HotelController;
use App\Http\Controllers\RoomController;
use App\Http\Controllers\BookingController;

// Auth routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Public read‑only endpoints
Route::get('hotels', [HotelController::class, 'index']);
Route::get('hotels/{hotel}', [HotelController::class, 'show']);
Route::get('rooms', [RoomController::class, 'index']);
Route::get('rooms/{room}', [RoomController::class, 'show']);

// Protected routes – Sanctum auth
Route::middleware('auth:sanctum')->group(function () {
    // Logout
    Route::post('/logout', [AuthController::class, 'logout']);

    // Get current user
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    // Admin‑only write endpoints
    Route::middleware('admin')->group(function () {
        Route::apiResource('hotels', HotelController::class)
            ->except(['index', 'show']);
        Route::apiResource('rooms', RoomController::class)
            ->except(['index', 'show']);
    });

    // Bookings – user‑specific CRUD (no admin flag needed)
    Route::apiResource('bookings', BookingController::class)
        ->only(['index', 'store', 'show', 'destroy']);
});