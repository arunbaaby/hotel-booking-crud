<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    /** Register a new user and issue a token */
    public function register(Request $request)
    {
        $validated = $request->validate([
            'name'     => 'nullable|string|max:255',
            'email'    => 'required|email|unique:users,email',
            'password' => 'required|string|min:8',
        ]);

        // If no name provided, derive one from the email prefix
        $name = $validated['name'] ?? ucfirst(explode('@', $validated['email'])[0]);

        $user = User::create([
            'name'     => $name,
            'email'    => $validated['email'],
            // Password is automatically hashed because of the model cast
            'password' => $validated['password'],
            'role'     => 'user', // default role for regular sign‑ups
        ]);

        // Sanctum creates a plain‑text token we can store on the client
        $token = $user->createToken('auth-token')->plainTextToken;

        return response()->json([
            'user'  => $user,
            'token' => $token,
        ], 201);
    }

    /** Login with email & password – return a token */
    public function login(Request $request)
    {
        $validated = $request->validate([
            'email'    => 'required|email',
            'password' => 'required',
        ]);

        $user = User::where('email', $validated['email'])->first();

        if (! $user || ! Hash::check($validated['password'], $user->password)) {
            return response()->json(['message' => 'Invalid credentials'], 401);
        }

        $token = $user->createToken('auth-token')->plainTextToken;

        return response()->json([
            'user'  => $user,
            'token' => $token,
        ]);
    }

    /** Logout – revoke the current token */
    public function logout(Request $request)
    {
        // The request is already authenticated via the 'auth:sanctum' middleware
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Logged out']);
    }
}
