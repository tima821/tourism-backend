# Payments API

This document describes the payment endpoints implemented by `routes/api.php` and `PaymentController`, together with the serialized `Payment` and `Booking` models.

## Contract summary

- Base path: `/api`.
- Both endpoints are protected by `auth:sanctum`.
- Send `Accept: application/json` and `Authorization: Bearer <token>`.
- No role/`user_type` middleware is applied. A payment can be initiated by any authenticated user who owns the referenced booking.
- The only accepted payment method is the exact Unicode string `شام كاش`.
- The client does not submit an amount. The server copies `bookings.booking_price` into the payment.

### Standard headers

| Header | Required | Value |
|---|---:|---|
| `Accept` | Recommended | `application/json` |
| `Authorization` | Yes | `Bearer <Sanctum token>` |
| `Content-Type` | Yes for `pay` | `application/json` |
| `X-Socket-ID` | No | Reverb/Echo socket ID; when supplied, `toOthers()` excludes the originating socket from the broadcast. |

### Authentication failure — `401 Unauthorized`

Both endpoints return Laravel's Sanctum authentication error for a missing, malformed, revoked, or unknown token:

```json
{
  "message": "Unauthenticated."
}
```

There is no `status` key in this framework-generated body.

## POST `/api/payments/pay`

Completes payment for one accepted booking owned by the authenticated user, changes the booking status to `paid`, and broadcasts a payment-completed event.

**Authentication:** Sanctum Bearer token required.  
**Role:** none. Ownership is checked after request validation.  
**Path/query parameters:** none.

### Request body

| Field | JSON type | Required | Validation and behavior |
|---|---|---:|---|
| `booking_id` | integer | Yes | `required|integer|exists:bookings,id` |
| `payment_method` | string | Yes | `required|string|in:شام كاش`. Matching is exact; use the Arabic text including the space. |

The endpoint does not accept `amount`, `payment_status`, or `transaction_id` from the client. Extra JSON fields are ignored by the controller.

```json
{
  "booking_id": 41,
  "payment_method": "شام كاش"
}
```

### Preconditions and state changes

The controller applies these checks in order:

1. The body validates and `booking_id` currently exists.
2. `booking.user_id` must equal the authenticated user's ID; otherwise `403`.
3. `booking.booking_status` must be exactly `accepted`; otherwise `400`.
4. A payment is created with:
   - `amount` copied from `booking.booking_price`;
   - `payment_status: "completed"`;
   - a transaction ID in the shape `SC-` plus 10 uppercase alphanumeric characters;
   - `paid_at` set to the server's current time.
5. The booking is updated to `booking_status: "paid"`.
6. `payment.completed` is broadcast to the private `payments.{user_id}` channel.

### Success — `200 OK`

```json
{
  "status": true,
  "message": "تم الدفع بنجاح عبر شام كاش",
  "data": {
    "transaction_id": "SC-4M8VQ1PX2Z",
    "amount": "325.00",
    "payment_method": "شام كاش",
    "paid_at": "2026-07-16T09:10:30.000000Z",
    "booking_status": "paid"
  }
}
```

| Response field | JSON type | Notes |
|---|---|---|
| `status` | boolean | Always `true` for this response. |
| `message` | string | Exact implemented Arabic message shown above. |
| `data.transaction_id` | string | Unique database value; current generator produces `SC-` plus 10 random uppercase alphanumeric characters. |
| `data.amount` | string | `Payment.amount` has the Eloquent cast `decimal:2`, so it serializes as a two-decimal string. |
| `data.payment_method` | string | `شام كاش` |
| `data.paid_at` | string | Eloquent datetime, normally UTC ISO-8601 JSON. |
| `data.booking_status` | string | Hard-coded to `paid` in this response and persisted to the booking. |

### Explicit failure — `403 Forbidden`

The booking exists but belongs to a different user:

```json
{
  "status": false,
  "message": "غير مصرح لك بالدفع لهذا الحجز"
}
```

### Explicit failure — `400 Bad Request`

The owned booking's status is anything other than the exact string `accepted`, including `pending`, `rejected`, or `paid`:

```json
{
  "status": false,
  "message": "لا يمكن الدفع إلا بعد قبول الحجز"
}
```

This is also the normal response to a second sequential attempt after a successful payment, because the first attempt changes the booking to `paid`.

### Validation failure — `422 Unprocessable Content`

Validation runs before ownership/status checks. Laravel returns its standard error envelope:

```json
{
  "message": "The selected booking id is invalid.",
  "errors": {
    "booking_id": [
      "The selected booking id is invalid."
    ]
  }
}
```

Possible field messages use Laravel's configured English locale:

| Field/rule | Exact message |
|---|---|
| `booking_id.required` | `The booking id field is required.` |
| `booking_id.integer` | `The booking id field must be an integer.` |
| `booking_id.exists` | `The selected booking id is invalid.` |
| `payment_method.required` | `The payment method field is required.` |
| `payment_method.string` | `The payment method field must be a string.` |
| `payment_method.in` | `The selected payment method is invalid.` |

No `404` is used for an unknown booking ID; the `exists` rule reports it as `422`.

### Other possible failure — `500`

The controller defines no 500 response schema. Database, event dispatch, or broadcast-queue failures can produce an environment-dependent framework error. In production this is normally a generic JSON error; with debug enabled it can include exception metadata.

Important retry behavior: payment creation, booking update, and event dispatch are not wrapped in a database transaction. A failure after payment creation can leave a completed payment or a `paid` booking even though the HTTP request returned `500`. Before blindly retrying, refresh `GET /api/my-payments` and the booking state.

## GET `/api/my-payments`

Returns every payment owned by the authenticated user, with its booking eagerly loaded.

**Authentication:** Sanctum Bearer token required.  
**Role:** none.  
**Path/query/body parameters:** none.  
**Pagination/filter/sort parameters:** none are implemented. The query has no explicit ordering.

### Success — `200 OK`

```json
{
  "status": true,
  "data": [
    {
      "id": 9,
      "booking_id": 41,
      "user_id": 17,
      "amount": "325.00",
      "payment_method": "شام كاش",
      "payment_status": "completed",
      "transaction_id": "SC-4M8VQ1PX2Z",
      "paid_at": "2026-07-16T09:10:30.000000Z",
      "created_at": "2026-07-16T09:10:30.000000Z",
      "updated_at": "2026-07-16T09:10:30.000000Z",
      "booking": {
        "id": 41,
        "user_id": 17,
        "trip_id": 8,
        "booking_type": "فردي",
        "age_category": "adult",
        "seats_count": 2,
        "hotel_rooms": 0,
        "national_id": "01234567890",
        "passport_number": null,
        "booking_price": "325.00",
        "booking_status": "paid",
        "created_at": "2026-07-16T08:30:00.000000Z",
        "updated_at": "2026-07-16T09:10:30.000000Z"
      }
    }
  ]
}
```

When the user has no payments:

```json
{
  "status": true,
  "data": []
}
```

### Payment item schema

| Field | JSON type | Nullable | Notes |
|---|---|---:|---|
| `id` | integer | No | Payment ID. |
| `booking_id` | integer | No | Related booking ID. |
| `user_id` | integer | No | Owner; always the authenticated user's ID in this endpoint. |
| `amount` | string | No | Decimal with two places due to `decimal:2` cast. |
| `payment_method` | string | No | Currently `شام كاش` for payments created by this endpoint. |
| `payment_status` | string | No | This endpoint creates `completed`. Database default is `pending` for records created elsewhere. |
| `transaction_id` | string | Yes | Unique; nullable at database level. |
| `paid_at` | string | Yes | Datetime cast; normally UTC ISO-8601. |
| `created_at` | string | Yes | Eloquent timestamp. |
| `updated_at` | string | Yes | Eloquent timestamp. |
| `booking` | object or null | Yes | Eager-loaded booking. It can be null only if database integrity is bypassed; the foreign key normally cascades payment deletion with its booking. |

### Embedded booking schema

| Field | JSON type | Nullable | Notes |
|---|---|---:|---|
| `id` | integer | No | Booking ID. |
| `user_id` | integer | No | Booking owner. |
| `trip_id` | integer | No | Related trip. |
| `booking_type` | string | No | Maximum database length 50; allowed values are governed by booking creation, not this controller. |
| `age_category` | string | No | Maximum database length 50. |
| `seats_count` | integer | No | Database default 1. |
| `hotel_rooms` | integer | No | Database default 0. |
| `national_id` | string | No | Maximum database length 50. |
| `passport_number` | string | Yes | Maximum database length 50. |
| `booking_price` | string | No | MySQL decimal `10,2`; `Booking` has no explicit cast, so it is returned as the database decimal string. |
| `booking_status` | string | No | `paid` after this payment endpoint succeeds. |
| `created_at` | string | Yes | Eloquent timestamp. |
| `updated_at` | string | Yes | Eloquent timestamp. |

The embedded booking intentionally contains identity fields (`national_id` and `passport_number`). The `user` and `trip` relationships are not loaded.

### Other possible failure — `500`

Unexpected database/query failures use Laravel's environment-dependent exception response. The controller defines no explicit error body for this endpoint.

## Real-time payment event

After `pay` persists its state, it broadcasts on private channel `payments.{user_id}` with event name `payment.completed`. The channel authorization callback permits only the same user ID.

The event is not currently subscribable through the documented bearer-token frontend: broadcast authorization uses the default `web` guard and the channel does not opt into Sanctum. See the [realtime authentication blocker](../realtime.md#current-blocker). Until the backend changes that configuration, update from the REST response or refresh `GET /api/my-payments`.

```json
{
  "payment_id": 9,
  "booking_id": 41,
  "amount": "325.00",
  "payment_method": "شام كاش",
  "transaction_id": "SC-4M8VQ1PX2Z",
  "paid_at": "2026-07-16T09:10:30.000000Z",
  "message": "تم الدفع بنجاح عبر شام كاش"
}
```

This event payload has no `status` or `booking_status` field. It is a broadcast contract, not another HTTP endpoint.

## Source-code caveats

- There is no role restriction; ownership is the only payment authorization check.
- Payment supports only the exact string `شام كاش`. There is no provider token, payment credential, callback, signature, or external gateway verification in the request.
- The endpoint immediately marks every accepted owned booking as paid and the payment as completed.
- There is no unique constraint on `payments.booking_id`. The booking-status check prevents ordinary sequential double payment, but concurrent requests can both observe `accepted` and create duplicate payments.
- There is no database transaction around payment creation and booking update.
- The generated transaction ID has a unique database index, but the controller does not catch the extremely unlikely collision error.
- A booking can be deleted between `exists` validation and `Booking::find`; the controller does not handle that race and can return `500`.
- `my-payments` is unpaginated and unordered. Its payload can grow without a bound and should not be assumed newest-first.
- `my-payments` exposes the embedded booking's national ID and passport number.
- Broadcast dispatch happens before the success response and is not isolated from persistence. A dispatch/queue failure can turn an otherwise persisted payment into an HTTP `500`.
