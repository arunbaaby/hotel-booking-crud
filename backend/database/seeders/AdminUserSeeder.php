<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Seed a default admin user.
 *
 * This mirrors a MERN seed script that creates an admin account.
 */
class AdminUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Avoid duplicate admin on repeated seeding.
        if (User::where('email', 'admin@example.com')->exists()) {
            return;
        }

        User::create([
            'name' => 'Admin',
            'email' => 'admin@example.com',
            // Laravel will hash this automatically because of the model cast.
            'password' => 'password',
            'role' => 'admin',
        ]);
    }
}
