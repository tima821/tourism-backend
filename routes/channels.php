<?php

use Illuminate\Support\Facades\Broadcast;

// قناة المستخدم الافتراضية
Broadcast::channel('App.Models.User.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id;
});

// قناة الحجوزات — بس صاحب الحجز يشوف
Broadcast::channel('bookings.{userId}', function ($user, $userId) {
    return (int) $user->id === (int) $userId;
});

// قناة المدفوعات — بس صاحب الدفع يشوف
Broadcast::channel('payments.{userId}', function ($user, $userId) {
    return (int) $user->id === (int) $userId;
});
