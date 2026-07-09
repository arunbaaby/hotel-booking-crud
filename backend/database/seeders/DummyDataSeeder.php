<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Hotel;
use App\Models\Room;
use App\Models\Booking;

class DummyDataSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Create 10 Users
        $users = User::factory(10)->create();

        // 2. Create 10 Hotels, each with 3-5 Rooms
        $hotels = Hotel::factory(10)->create();

        foreach ($hotels as $hotel) {
            Room::factory(rand(3, 5))->create([
                'hotel_id' => $hotel->id,
            ]);
        }

        $allRooms = Room::all();

        // 3. Create 20 Bookings
        for ($i = 0; $i < 20; $i++) {
            $user = $users->random();
            $room = $allRooms->random();

            $startDate = now()->addDays(rand(1, 30));
            $endDate = (clone $startDate)->addDays(rand(1, 5));
            $days = $startDate->diffInDays($endDate);
            $totalPrice = $room->price * ($days > 0 ? $days : 1);

            Booking::create([
                'user_id' => $user->id,
                'room_id' => $room->id,
                'start_date' => $startDate->format('Y-m-d'),
                'end_date' => $endDate->format('Y-m-d'),
                'total_price' => $totalPrice,
                'status' => collect(['pending', 'confirmed', 'cancelled'])->random(),
            ]);
        }
    }
}
