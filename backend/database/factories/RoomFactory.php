<?php

namespace Database\Factories;

use App\Models\Room;
use App\Models\Hotel;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends \Illuminate\Database\Eloquent\Factories\Factory<Room> */
class RoomFactory extends Factory
{
    protected $model = Room::class;

    public function definition()
    {
        return [
            'hotel_id'    => Hotel::inRandomOrder()->first()->id ?? Hotel::factory(),
            'room_number' => $this->faker->unique()->numberBetween(100, 999),
            'type'        => $this->faker->randomElement(['single', 'double', 'suite']),
            'price'       => $this->faker->randomFloat(2, 50, 200),
            'available'   => true,
        ];
    }
}
?>
