<?php

namespace App\Console\Commands;
use App\Models\Booking;
use Illuminate\Console\Command;

class DeleteExpiredBookings extends Command
{
    // اسم الأمر اللي تشغليه من terminal
    protected $signature = 'bookings:delete-expired';

    // وصف الأمر
    protected $description = 'حذف الحجوزات المعلقة التي تجاوزت 24 ساعة';

    public function handle()
    {
        // 1. ابحثي عن الحجوزات المعلقة أكثر من 24 ساعة
        $expiredBookings = Booking::where('booking_status', 'pending')
            ->where('created_at', '<', now()->subHours(24))
            ->get();

        // 2. إذا ما في حجوزات منتهية
        if ($expiredBookings->isEmpty()) {
            $this->info('لا توجد حجوزات منتهية الصلاحية');
            return;
        }

        // 3. احذف كل حجز وأرجع المقاعد
        foreach ($expiredBookings as $booking) {
            // أرجع المقاعد للرحلة
            $booking->trip->increment('available_seats', $booking->seats_count);

            // احذف الحجز
            $booking->delete();
        }

        $this->info("تم حذف {$expiredBookings->count()} حجز منتهي الصلاحية");
    }
}