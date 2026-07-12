<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TransportCompany extends Model
{
    use HasFactory;

    protected $table = 'transport_companies';

    protected $fillable = [
        'company_name',
        'company_account',
        'user_id'
    ];

    public function registrantAccount()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
