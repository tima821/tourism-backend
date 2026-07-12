<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Trip extends Model
{
    use HasFactory;

    protected $fillable = [
        'trip_type',
        'start_time',
        'end_time',
        'booking_start_date',
        'booking_end_date',
        'available_seats',
        'total_seats',
        'trip_cost',
        'route_id',
        'hotel_id'
    ];

    protected $casts = [
        'start_time' => 'datetime',
        'end_time' => 'datetime',
        'booking_start_date' => 'datetime',
        'booking_end_date' => 'datetime',
        'trip_cost' => 'decimal:2',
    ];

    public function bookings()
    {
        return $this->hasMany(Booking::class);
    }

    public function linkedAccommodation()
    {
        return $this->belongsTo(Hotel::class, 'hotel_id');
    }

    public function designatedPath()
    {
        return $this->belongsTo(\App\Models\Route::class, 'route_id');
    }
}
