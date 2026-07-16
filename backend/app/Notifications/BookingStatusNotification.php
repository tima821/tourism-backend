<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use App\Models\Booking;

class BookingStatusNotification extends Notification
{
    use Queueable;

    public function __construct(public Booking $booking, public string $status) {}

    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $statusText = $this->status === 'accepted' ? 'تم قبول حجزك' : 'تم رفض حجزك';
        $statusMessage = $this->status === 'accepted'
            ? 'يسعدنا إخبارك بأنه تم قبول حجزك بنجاح.'
            : 'نأسف لإخبارك بأنه تم رفض حجزك.';

        return (new MailMessage)
            ->subject($statusText)
            ->greeting('مرحباً ' . $notifiable->username)
            ->line($statusMessage)
            ->line('تفاصيل الحجز:')
            ->line('نوع الحجز: ' . $this->booking->booking_type)
            ->line('عدد المقاعد: ' . $this->booking->seats_count)
            ->line('السعر: ' . $this->booking->booking_price . ' ل.س')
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
            'booking_status' => $this->status,
            'message'        => $this->status === 'accepted'
                ? 'تم قبول حجزك بنجاح'
                : 'تم رفض حجزك',
        ];
    }
}
