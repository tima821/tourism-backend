<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RouteStope extends Model
{
    protected $fillable = [
        'route_id',
        'stop_order',
        'stop_location',
    ];

    public function route(): BelongsTo
    {
        return $this->belongsTo(Route::class);
    }
}
