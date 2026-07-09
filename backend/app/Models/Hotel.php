<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Hotel extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'name',
        'address',
        'city',
        'price_per_night',
        'image_path',
    ];

    public function rooms()
    {
        return $this->hasMany(Room::class);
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
