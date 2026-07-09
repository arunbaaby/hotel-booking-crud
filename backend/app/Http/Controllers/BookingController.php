<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use Illuminate\Http\Request;

class BookingController extends Controller
{
    public function index(Request $request)
    {
        // Admins can see all bookings, normal users see only their own
        $user = $request->user();
        if ($user->role === 'admin') {
            return Booking::with(['user', 'room.hotel'])->orderBy('created_at', 'desc')->get();
        }
        return Booking::with(['room.hotel'])
            ->where('user_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'room_id' => 'required|exists:rooms,id',
            'check_in_date' => 'required|date',
            'check_out_date' => 'required|date|after:check_in_date',
        ]);
        
        $validated['user_id'] = $request->user()->id;
        
        // Calculate total price based on room price and number of days
        $room = \App\Models\Room::find($validated['room_id']);
        $checkIn = \Carbon\Carbon::parse($validated['check_in_date']);
        $checkOut = \Carbon\Carbon::parse($validated['check_out_date']);
        $days = $checkIn->diffInDays($checkOut);
        
        // If 0 days, charge for 1 day minimum
        $days = $days > 0 ? $days : 1;
        
        $validated['total_price'] = $room->price * $days;
        $validated['start_date'] = $validated['check_in_date'];
        $validated['end_date'] = $validated['check_out_date'];
        unset($validated['check_in_date']);
        unset($validated['check_out_date']);
        
        $booking = Booking::create($validated);
        
        // Mark room as unavailable
        $room->update(['available' => false]);
        
        return response()->json($booking, 201);
    }

    public function show(Request $request, Booking $booking)
    {
        $user = $request->user();
        // Check authorization
        if ($user->role !== 'admin' && $booking->user_id !== $user->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        
        $booking->load(['user', 'room.hotel']);
        return $booking;
    }

    public function destroy(Request $request, Booking $booking)
    {
        $user = $request->user();
        // Check authorization
        if ($user->role !== 'admin' && $booking->user_id !== $user->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        // Check cancellation restriction (e.g., cannot cancel within 24 hours of check-in)
        if ($booking->start_date) {
            $checkIn = \Carbon\Carbon::parse($booking->start_date)->startOfDay();
            $now = \Carbon\Carbon::now()->startOfDay();
            if ($now->greaterThanOrEqualTo($checkIn)) {
                return response()->json(['message' => 'Bookings cannot be cancelled on the same day or past the check-in date.'], 400);
            }
        }
        
        // Mark room as available again
        if ($booking->room) {
            $booking->room->update(['available' => true]);
        }
        
        $booking->delete();
        return response()->json(['message' => 'Deleted successfully']);
    }
}
