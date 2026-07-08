<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class AdminMiddleware
{
    /**
     * Handle an incoming request.
     * Allows only users with role 'admin'.
     */
    public function handle(Request $request, Closure $next)
    {
        $user = $request->user();
        if (!$user || $user->role !== 'admin') {
            // You can customize the response as needed
            return response()->json(['message' => 'Unauthorized. Admins only.'], 403);
        }
        return $next($request);
    }
}
