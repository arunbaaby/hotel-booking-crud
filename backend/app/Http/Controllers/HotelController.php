<?php

namespace App\Http\Controllers;

use App\Models\Hotel;
use Illuminate\Http\Request;

class HotelController extends Controller
{
    public function index()
    {
        return Hotel::all();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'address' => 'required|string',
            'city' => 'required|string|max:255',
            'price_per_night' => 'required|numeric|min:0',
            'image' => 'sometimes|image|max:2048', // optional image upload
        ]);

        // Handle image upload if present
        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('hotels', 'public');
            $validated['image_path'] = $path;
        }
        
        $hotel = Hotel::create($validated);
        return response()->json($hotel, 201);
    }

    public function show(Hotel $hotel)
    {
        return $hotel->load('rooms');
    }

    public function update(Request $request, Hotel $hotel)
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'address' => 'sometimes|string',
            'city' => 'sometimes|string|max:255',
            'price_per_night' => 'sometimes|numeric|min:0',
            'image' => 'sometimes|image|max:2048',
        ]);

        // Handle image upload if present
        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('hotels', 'public');
            $validated['image_path'] = $path;
        }

        $hotel->update($validated);
        return $hotel;
    }

    public function destroy(Hotel $hotel)
    {
        $hotel->delete();
        return response()->json(['message' => 'Deleted successfully']);
    }
}
