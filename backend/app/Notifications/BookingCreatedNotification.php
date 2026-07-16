<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use App\Models\Booking;

class BookingCreatedNotification extends Notification
{
    use Queueable;

    public function __construct(public Booking $booking) {}

    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('تأكيد استلام حجزك')
            ->greeting('مرحباً ' . $notifiable->username)
            ->line('تم استلام حجزك بنجاح وهو قيد المراجعة.')
            ->line('تفاصيل الحجز:')
            ->line('نوع الحجز: ' . $this->booking->booking_type)
            ->line('عدد المقاعد: ' . $this->booking->seats_count)
            ->line('السعر: ' . $this->booking->booking_price . ' ل.س')
            ->line('الحالة: قيد الانتظار')
            ->action('عرض حجوزاتي', url('/api/my-bookings'))
            ->line('شكراً لاختيارك خدماتنا!');
    }

    public function toArray(object $notifiable): array
    {
        return [
            'booking_id'     => $this->booking->id,
            'booking_type'   => $this->booking->booking_type,
            'seats_count'    => $this->booking->seats_count,
            'booking_price'  => $this->booking->booking_price,
            'booking_status' => $this->booking->booking_status,
            'message'        => 'تم استلام حجزك بنجاح وهو قيد المراجعة',
        ];
    }
}
