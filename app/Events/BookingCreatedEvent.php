<?php

namespace App\Events;

use App\Models\Booking;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class BookingCreatedEvent implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public Booking $booking) {}

    public function broadcastOn(): array
    {
        return [
            new PrivateChannel('bookings.' . $this->booking->user_id),
        ];
    }

    public function broadcastAs(): string
    {
        return 'booking.created';
    }

    public function broadcastWith(): array
    {
        return [
            'booking_id'     => $this->booking->id,
            'booking_type'   => $this->booking->booking_type,
            'seats_count'    => $this->booking->seats_count,
            'booking_price'  => $this->booking->booking_price,
            'booking_status' => $this->booking->booking_status,
            'message'        => 'تم استلام حجزك بنجاح',
        ];
    }
}
