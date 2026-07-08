<?php

namespace Database\Factories;

use App\Models\Hotel;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/** @extends \Illuminate\Database\Eloquent\Factories\Factory<Hotel> */
class HotelFactory extends Factory
{
    protected $model = Hotel::class;

    public function definition()
    {
        return [
            'name'            => $this->faker->company . ' Hotel',
            'address'         => $this->faker->address,
            'city'            => $this->faker->city,
            'price_per_night' => $this->faker->randomFloat(2, 80, 300),
        ];
    }
}
?>
