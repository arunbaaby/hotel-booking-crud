<?php

namespace App\Http\Controllers;

use App\Models\Room;
use Illuminate\Http\Request;

class RoomController extends Controller
{
    public function index(Request $request)
    {
        $query = Room::with('hotel');
        if ($request->has('hotel_id')) {
            $query->where('hotel_id', $request->hotel_id);
        }
        return $query->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'hotel_id' => 'required|exists:hotels,id',
            'room_number' => 'required|string|max:255',
            'type' => 'required|string|max:255',
            'price' => 'required|numeric|min:0',
            'available' => 'boolean',
        ]);
        
        $room = Room::create($validated);
        return response()->json($room, 201);
    }

    public function show(Room $room)
    {
        return $room;
    }

    public function update(Request $request, Room $room)
    {
        $validated = $request->validate([
            'hotel_id' => 'sometimes|exists:hotels,id',
            'room_number' => 'sometimes|string|max:255',
            'type' => 'sometimes|string|max:255',
            'price' => 'sometimes|numeric|min:0',
            'available' => 'boolean',
        ]);

        $room->update($validated);
        return $room;
    }

    public function destroy(Room $room)
    {
        $room->delete();
        return response()->json(['message' => 'Deleted successfully']);
    }
}
