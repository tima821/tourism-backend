# Realtime events

Booking and payment commands dispatch private-channel broadcast events. These are not additional REST endpoints. **The committed authentication configuration does not currently let the bearer-token frontend subscribe to the private channels**, so use REST responses/polling until the backend broadcast-auth guard is changed.

## Current blocker

The REST API authenticates with `auth:sanctum`, but the framework broadcast-auth route uses the default `web` guard in the committed configuration. `routes/channels.php` also does not request the `sanctum` guard. As a result, sending the login bearer token to `POST /broadcasting/auth` is not enough and a private Echo subscription will normally be rejected with `403`.

The backend must either wire broadcast authorization to Sanctum (and test bearer authentication on `/broadcasting/auth`) or intentionally implement the stateful SPA session/CSRF flow. This is a backend contract change; configuring Reverb alone does not fix it.

## Prerequisites

- First fix/configure the broadcast-auth guard described above.
- Configure a real `BROADCAST_CONNECTION` such as `reverb`; `.env.example` currently uses `log`.
- Run the queue worker because the events implement `ShouldBroadcast`.
- Configure Laravel Echo (or a compatible client) and authorize private channels via the framework broadcast-auth endpoint, normally `POST /broadcasting/auth`.
- Authenticate that authorization request using the guard/flow the backend explicitly configures. REST calls elsewhere in this documentation use Sanctum bearer tokens.

Once authentication reaches them, the channel callbacks allow only the matching authenticated user ID for booking/payment channels.

## Booking created

**Channel:** `private-bookings.{userId}`  
**Event:** `.booking.created`

```json
{
  "booking_id": 21,
  "booking_type": "فردي",
  "seats_count": 1,
  "booking_price": "250.00",
  "booking_status": "pending",
  "message": "تم استلام حجزك بنجاح"
}
```

Dispatched by `POST /api/bookings` after the database/email notification call.

## Booking status updated

**Channel:** `private-bookings.{userId}`  
**Event:** `.booking.status.updated`

Accepted example:

```json
{
  "booking_id": 21,
  "booking_type": "فردي",
  "booking_status": "accepted",
  "message": "تم قبول حجزك بنجاح"
}
```

Rejected uses `booking_status: "rejected"` and message `تم رفض حجزك`.

Dispatched by `PATCH /api/bookings/{id}/status`.

## Payment completed

**Channel:** `private-payments.{userId}`  
**Event:** `.payment.completed`

```json
{
  "payment_id": 12,
  "booking_id": 21,
  "amount": "250.00",
  "payment_method": "شام كاش",
  "transaction_id": "SC-A1B2C3D4E5",
  "paid_at": "2026-07-16T12:30:00.000000Z",
  "message": "تم الدفع بنجاح عبر شام كاش"
}
```

Dispatched by `POST /api/payments/pay`.

## Echo example

This example becomes usable only after the broadcast-auth blocker is resolved.

```ts
Echo.private(`bookings.${user.id}`)
  .listen(".booking.created", (event: BookingCreatedEvent) => {
    // Refresh or insert the booking.
  })
  .listen(".booking.status.updated", (event: BookingStatusEvent) => {
    // Update the matching booking status.
  });

Echo.private(`payments.${user.id}`)
  .listen(".payment.completed", (event: PaymentCompletedEvent) => {
    // Mark the matching booking as paid and show the receipt ID.
  });
```

The controllers call `toOthers()`. If the initiating frontend sends its socket ID (`X-Socket-ID`), it will not receive its own broadcast and should update from the REST response instead.

## Defined but unused channels

`hotel.{hotelId}` and `transport.{companyId}` authorization callbacks exist, but no event in the inspected project broadcasts to them. They are not part of the usable frontend event contract yet. The callbacks also refer to `hotel_id`/`company_id` user fields absent from the current users migration.
