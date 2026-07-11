<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CompanyTransportType extends Model
{
    use HasFactory;

    protected $table = 'company_transport_types';

    protected $fillable = [
        'company_id',
        'transport_type_id'
    ];

    public function company()
    {
        return $this->belongsTo(TransportCompany::class, 'company_id');
    }

    public function transportType()
    {
        return $this->belongsTo(TransportType::class, 'transport_type_id');
    }
}
