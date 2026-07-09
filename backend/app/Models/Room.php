<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

use App\Models\Rating;

class Room extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'hotel_id',
        'room_number',
        'type', // enum: single, double, suite
        'price',
        'available',
    ];

    public function hotel()
    {
        return $this->belongsTo(Hotel::class);
    }

    public function bookings()
    {
        return $this->hasMany(Booking::class);
    }

    // Polymorphic ratings relationship
    public function ratings()
    {
        return $this->morphMany(Rating::class, 'ratingable');
    }

    // Accessor for average rating
    public function getAverageRatingAttribute()
    {
        return $this->ratings()->avg('rating');
    }
}
?>
