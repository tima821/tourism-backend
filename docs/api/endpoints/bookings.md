# Booking endpoints

This file documents the behavior implemented by `routes/api.php`,
`BookingController`, the booking Form Requests, models, notifications, events,
payment flow, and scheduled expiry command. It intentionally records current
security and inventory quirks so a frontend does not assume guarantees that
the backend does not provide.

## Shared contract

- Base path: `/api`
- Media type: send `Accept: application/json`. Send
  `Content-Type: application/json` when a request has a JSON body.
- Authentication for protected routes:
  `Authorization: Bearer <Sanctum token>`
- Missing or invalid authentication on a protected route returns HTTP `401`:

```json
{
  "message": "Unauthenticated."
}
```

- Controller-generated responses use `status: true` for success and
  `status: false` for handled business errors. Framework authentication and
  validation errors do **not** include `status`.
- All `{id}` values must be integer-compatible. The routes do not constrain
  `{id}` and controller arguments are typed as `int`; a non-numeric ID can
  therefore produce HTTP `500` instead of `404`.
- An unhandled failure normally has this production response:

```json
{
  "message": "Server Error"
}
```

  When application debug mode is enabled, Laravel replaces this with exception
  details and a stack trace.

## Booking object

| Field | JSON type | Meaning |
|---|---:|---|
| `id` | integer | Booking primary key. |
| `user_id` | integer | Booking owner. |
| `trip_id` | integer | Booked trip. |
| `booking_type` | string | `فردي` or `جماعي` on creation. The update endpoint does not preserve this enum constraint. |
| `age_category` | string | Free-text age category. |
| `hotel_rooms` | integer | Requested room count. |
| `seats_count` | integer | Requested seats. |
| `national_id` | string | Free-text national identifier. |
| `passport_number` | string or null | Optional passport number. The key can be absent from the immediate create response if omitted. |
| `booking_price` | string/number | Copied from the trip's `trip_cost`, not calculated from seat count. With the configured MySQL decimal column this is normally a two-decimal string such as `"150000.00"`. |
| `booking_status` | string | Normally `pending`, `accepted`, `rejected`, or `paid`; see Status lifecycle. |
| `created_at` | string or null | Creation timestamp; the migration column is nullable. |
| `updated_at` | string or null | Last-update timestamp; the migration column is nullable. |

Example:

```json
{
  "id": 73,
  "user_id": 8,
  "trip_id": 12,
  "booking_type": "جماعي",
  "age_category": "بالغين",
  "hotel_rooms": 2,
  "seats_count": 4,
  "national_id": "01234567890",
  "passport_number": "N0123456",
  "booking_price": "150000.00",
  "booking_status": "pending",
  "created_at": "2026-07-16T10:00:00.000000Z",
  "updated_at": "2026-07-16T10:00:00.000000Z"
}
```

## Status lifecycle implemented by the project

| Operation | Result |
|---|---|
| Create booking | Forces `pending`. |
| Status endpoint | Accepts only `accepted` or `rejected`. |
| Payment endpoint | Requires `accepted`, then sets `paid`. |
| Expiry scheduler | Deletes `pending` records older than 24 hours. |

There is no enforced transition state machine. In particular, the status
endpoint can change a `paid` booking back to `accepted` or `rejected`, can
reverse a rejection, and can repeat a status.

---

## Get booking types

`GET /api/booking-types`

Returns the exact values accepted by `booking_type` on creation. This endpoint
is public and takes no path parameters, query parameters, or request body.

### Success — `200 OK`

```json
{
  "status": true,
  "data": ["فردي", "جماعي"]
}
```

There is no endpoint-specific handled failure. An unhandled runtime failure is
HTTP `500`, using the shared production body.

---

## Create a booking

`POST /api/bookings`

Creates a booking for the authenticated user. Authentication is required;
there is no role restriction.

### Request fields

| Field | Required | Rules |
|---|---:|---|
| `trip_id` | yes | Integer; must reference an existing `trips.id`. |
| `booking_type` | yes | String; exactly `فردي` or `جماعي`. |
| `age_category` | yes | Free-text string, maximum 50 characters. |
| `hotel_rooms` | yes | Integer, minimum `0`. It is required even when no hotel is wanted. |
| `seats_count` | yes | Integer, minimum `1`. |
| `national_id` | yes | String, maximum 50 characters. |
| `passport_number` | no | `null` or a string of at most 50 characters. |

`user_id`, `booking_price`, and `booking_status` are server-controlled.
Unknown input fields are discarded.

```json
{
  "trip_id": 12,
  "booking_type": "جماعي",
  "age_category": "بالغين",
  "hotel_rooms": 2,
  "seats_count": 4,
  "national_id": "01234567890",
  "passport_number": "N0123456"
}
```

### Success — `201 Created`

The server copies the trip's `trip_cost` into `booking_price`, sets the owner
from the token, and forces `booking_status` to `pending`. The response does not
embed the trip or user.

```json
{
  "status": true,
  "message": "تم إنشاء الحجز بنجاح",
  "data": {
    "id": 73,
    "user_id": 8,
    "trip_id": 12,
    "booking_type": "جماعي",
    "age_category": "بالغين",
    "hotel_rooms": 2,
    "seats_count": 4,
    "national_id": "01234567890",
    "passport_number": "N0123456",
    "booking_price": "150000.00",
    "booking_status": "pending",
    "created_at": "2026-07-16T10:00:00.000000Z",
    "updated_at": "2026-07-16T10:00:00.000000Z"
  }
}
```

If `passport_number` is omitted rather than sent as `null`, the freshly
created Eloquent model omits that key from this `201` body. Later database
reads include `"passport_number": null`.

### Validation failure — `422 Unprocessable Content`

Laravel returns its normal validation body. For example, if every other field
is valid but `trip_id` is missing:

```json
{
  "message": "الرحلة مطلوبة",
  "errors": {
    "trip_id": [
      "الرحلة مطلوبة"
    ]
  }
}
```

When several rules fail, `errors` contains every failing field and `message`
is Laravel's summary of the first error plus the number of additional errors.
Possible field errors are:

| Field/rule | Message |
|---|---|
| `trip_id.required` | `الرحلة مطلوبة` |
| `trip_id.integer` | `The trip id field must be an integer.` |
| `trip_id.exists` | `الرحلة غير موجودة` |
| `booking_type.required` | `نوع الحجز مطلوب` |
| `booking_type.string` | `The booking type field must be a string.` |
| `booking_type.in` | `نوع الحجز يجب أن يكون: فردي أو جماعي` |
| `age_category.required` | `الفئة العمرية مطلوبة` |
| `age_category.string` | `The age category field must be a string.` |
| `age_category.max` | `The age category field must not be greater than 50 characters.` |
| `hotel_rooms.required` | `عدد غرف الفندق مطلوب` |
| `hotel_rooms.integer` | `The hotel rooms field must be an integer.` |
| `hotel_rooms.min` | `عدد غرف الفندق لا يقل عن 0` |
| `seats_count.required` | `عدد المقاعد مطلوب` |
| `seats_count.integer` | `The seats count field must be an integer.` |
| `seats_count.min` | `عدد المقاعد يجب أن يكون 1 على الأقل` |
| `national_id.required` | `رقم الهوية مطلوب` |
| `national_id.string` | `The national id field must be a string.` |
| `national_id.max` | `The national id field must not be greater than 50 characters.` |
| `passport_number.string` | `The passport number field must be a string.` |
| `passport_number.max` | `رقم الجواز لا يزيد عن 50 حرف` |

The English strings are Laravel defaults with the repository's configured
fallback locale (`en`) and may change if a deployment changes locale files.

### Trip disappears after validation — `404 Not Found`

The Form Request checks `trip_id` with `exists` before the controller runs, so
a normally nonexistent ID receives the `422` error above. This explicit
controller response is reachable mainly if the trip is deleted between the
validation query and the controller lookup:

```json
{
  "status": false,
  "message": "الرحلة غير موجودة"
}
```

### Other failures

- `401`: missing/invalid Sanctum token; shared authentication body.
- `500`: database, mail, notification, or broadcast-dispatch failure; shared
  production body. There is no transaction, so a booking row may already
  exist even though the caller received `500`.

### Side effects

After inserting the row, the endpoint synchronously sends both a mail
notification and a database notification to the booking owner. The database
notification data is:

```json
{
  "booking_id": 73,
  "booking_type": "جماعي",
  "seats_count": 4,
  "booking_price": "150000.00",
  "booking_status": "pending",
  "message": "تم استلام حجزك بنجاح وهو قيد المراجعة"
}
```

The creation email uses subject `تأكيد استلام حجزك`, greets
`مرحباً {username}`, says `تم استلام حجزك بنجاح وهو قيد المراجعة.`, lists
booking type, seat count, price in `ل.س`, and `الحالة: قيد الانتظار`, and links
to `/api/my-bookings` with label `عرض حجوزاتي`. The repository's example
environment uses `MAIL_MAILER=log`, so that configuration logs the message
instead of delivering email.

It also dispatches a broadcast implementing `ShouldBroadcast`:

- logical private channel: `bookings.{user_id}` (an authenticated user is
  authorized only when the channel ID equals their own ID)
- event name: `booking.created`
- Echo custom-event listener name: `.booking.created`
- payload:

```json
{
  "booking_id": 73,
  "booking_type": "جماعي",
  "seats_count": 4,
  "booking_price": "150000.00",
  "booking_status": "pending",
  "message": "تم استلام حجزك بنجاح"
}
```

`toOthers()` excludes the initiating socket only when the client supplies the
appropriate socket ID header. Broadcasting is queued; a queue worker and a
real broadcast connection are required. The repository's example environment
uses the `log` broadcaster, which does not deliver WebSocket events to a UI.
In addition, the committed broadcast-auth route uses the default `web` guard,
not the bearer-token Sanctum flow documented for these REST endpoints. Private
subscriptions are therefore blocked until the backend wires broadcast
authorization to Sanctum (or implements a stateful SPA session flow). See
[Realtime events](../realtime.md#current-blocker); use the REST response or
refresh the relevant list in the meantime.

### Current implementation caveats

- There is no check that booking is within the trip's booking window.
- There is no check against `available_seats`, and creation does not decrement
  available seats.
- `booking_price` is one copy of `trip_cost`; it is not multiplied by
  `seats_count` and does not include rooms.
- There is no duplicate-booking, national-ID uniqueness, age enum, or
  relationship check between requested rooms and the trip's hotel.
- `فردي` does not force `seats_count` to one.

---

## List my bookings

`GET /api/my-bookings`

Authentication is required. Returns all bookings owned by the authenticated
user, with each booking's `trip` relation embedded. There are no query
parameters, filters, explicit sort, or pagination.

### Nested trip shape

| Field | JSON type |
|---|---:|
| `id` | integer |
| `trip_type` | string |
| `start_time` | ISO-style datetime string |
| `end_time` | ISO-style datetime string |
| `booking_start_date` | ISO-style datetime string |
| `booking_end_date` | ISO-style datetime string |
| `available_seats` | integer |
| `total_seats` | integer |
| `trip_cost` | two-decimal string |
| `created_at` | datetime string |
| `updated_at` | datetime string |

The migration in this repository does not add `route_id` or `hotel_id` to the
`trips` table, so those fields are not part of the documented response even
though the model's fillable list mentions them.

### Success — `200 OK`

```json
{
  "status": true,
  "data": [
    {
      "id": 73,
      "user_id": 8,
      "trip_id": 12,
      "booking_type": "جماعي",
      "age_category": "بالغين",
      "hotel_rooms": 2,
      "seats_count": 4,
      "national_id": "01234567890",
      "passport_number": "N0123456",
      "booking_price": "150000.00",
      "booking_status": "pending",
      "created_at": "2026-07-16T10:00:00.000000Z",
      "updated_at": "2026-07-16T10:00:00.000000Z",
      "trip": {
        "id": 12,
        "trip_type": "عامة",
        "start_time": "2026-08-01T06:00:00.000000Z",
        "end_time": "2026-08-05T18:00:00.000000Z",
        "booking_start_date": "2026-07-01T00:00:00.000000Z",
        "booking_end_date": "2026-07-30T23:59:59.000000Z",
        "available_seats": 20,
        "total_seats": 40,
        "trip_cost": "150000.00",
        "created_at": "2026-06-20T10:00:00.000000Z",
        "updated_at": "2026-07-10T10:00:00.000000Z"
      }
    }
  ]
}
```

When the user has no bookings, `data` is `[]`; the endpoint does not return
`404`. Applicable failures are `401` and an unhandled `500`, using shared
bodies.

Pending bookings older than 24 hours can disappear from this list when the
scheduled cleanup command runs.

---

## Accept or reject a booking

`PATCH /api/bookings/{id}/status`

Authentication is required. The request body key is `status`, while the stored
and returned model field is `booking_status`.

**Access warning:** there is no role, ability, or ownership check. Any
authenticated user can accept or reject any booking ID, including a paid
booking.

### Request fields

| Field | Required | Rules |
|---|---:|---|
| `status` | yes | String; exactly `accepted` or `rejected`. |

```json
{
  "status": "accepted"
}
```

### Success — `200 OK`

For `accepted`, the message is `تم قبول الحجز`; for `rejected`, it is
`تم رفض الحجز`.

The implementation loads the booking's `user` relation to send a notification.
Because the raw Eloquent model is then serialized, the current response also
embeds that user. `password` and `remember_token` are hidden, but
`verification_code` and `verification_code_expires_at` are **not** hidden.

```json
{
  "status": true,
  "message": "تم قبول الحجز",
  "data": {
    "id": 73,
    "user_id": 8,
    "trip_id": 12,
    "booking_type": "جماعي",
    "age_category": "بالغين",
    "hotel_rooms": 2,
    "seats_count": 4,
    "national_id": "01234567890",
    "passport_number": "N0123456",
    "booking_price": "150000.00",
    "booking_status": "accepted",
    "created_at": "2026-07-16T10:00:00.000000Z",
    "updated_at": "2026-07-16T10:15:00.000000Z",
    "user": {
      "id": 8,
      "username": "samir",
      "user_type": "customer",
      "email": "samir@example.com",
      "email_verified_at": null,
      "phone": "+963900000000",
      "status": "active",
      "verification_code": "123456",
      "verification_code_expires_at": "2026-07-16 10:30:00",
      "created_at": "2026-07-01T09:00:00.000000Z",
      "updated_at": "2026-07-16T09:00:00.000000Z"
    }
  }
}
```

The nested `user` is an accidental serialization side effect and should not be
treated as a stable or safe frontend contract.

### Validation failure — `422 Unprocessable Content`

Validation runs **before** the booking lookup. Therefore an invalid body gets
`422` even if `{id}` does not exist.

Missing field:

```json
{
  "message": "The status field is required.",
  "errors": {
    "status": [
      "The status field is required."
    ]
  }
}
```

Non-string message: `The status field must be a string.`

Unsupported string message: `The selected status is invalid.`

### Not found — `404 Not Found`

This is reached only after valid body validation:

```json
{
  "status": false,
  "message": "الحجز غير موجود"
}
```

Applicable additional failures are `401` and unhandled `500`, using shared
bodies.

### Side effects and caveats

- The database status is changed before notification/broadcast work.
- A synchronous mail and database notification is sent to the booking owner.
  Its database payload is:

```json
{
  "booking_id": 73,
  "booking_type": "جماعي",
  "seats_count": 4,
  "booking_price": "150000.00",
  "booking_status": "accepted",
  "message": "تم قبول حجزك بنجاح"
}
```

  Rejection uses `booking_status: "rejected"` and message `تم رفض حجزك`.
- The accepted email subject is `تم قبول حجزك` and its main line is
  `يسعدنا إخبارك بأنه تم قبول حجزك بنجاح.`. The rejected subject is
  `تم رفض حجزك` and its main line is
  `نأسف لإخبارك بأنه تم رفض حجزك.`. Both list booking type, seat count and
  price, and link to `/api/my-bookings` with label `عرض حجوزاتي`.
- A queued broadcast goes to private logical channel `bookings.{user_id}`,
  event `booking.status.updated` (Echo listener `.booking.status.updated`):

```json
{
  "booking_id": 73,
  "booking_type": "جماعي",
  "booking_status": "accepted",
  "message": "تم قبول حجزك بنجاح"
}
```

  Rejection changes the last two values to `rejected` and `تم رفض حجزك`.
  The event is emitted/queued, but the documented bearer-token frontend cannot
  authorize this private channel with the current guard configuration; see
  [Realtime events](../realtime.md#current-blocker).
- No seats are reserved/released, and there is no transition validation.
- Repeating the same accepted/rejected value still sends another mail/database
  notification and dispatches another broadcast, even if the model has no
  status change to persist.
- Downgrading `paid` to `accepted` lets the owner call the payment endpoint
  again. The payments table does not make `booking_id` unique, so duplicate
  payment records are possible.
- There is no transaction. If notification or dispatch fails, the caller can
  receive `500` even though `booking_status` was already changed.

---

## Update booking details

`PUT /api/bookings/{id}`

Authentication is required. Only the booking owner may update it. Although the
HTTP verb is `PUT`, every allowed field uses `sometimes`, so this behaves as a
partial update and an empty JSON object succeeds.

### Request fields

| Field | Required | Current validation |
|---|---:|---|
| `booking_type` | no | String only. No enum or maximum length. |
| `age_category` | no | String only. No maximum length. |
| `hotel_rooms` | no | Integer only. Negative values are accepted. |
| `seats_count` | no | Integer only. Zero and negative values are accepted. |
| `national_id` | no | String only. No maximum length. |
| `passport_number` | no | `null` or string. No maximum length. |

`trip_id`, `user_id`, `booking_price`, and `booking_status` cannot be changed
here; extra keys are discarded.

```json
{
  "hotel_rooms": 1,
  "seats_count": 3,
  "passport_number": null
}
```

### Success — `200 OK`

The response contains the booking object only; no relations are embedded.

```json
{
  "status": true,
  "message": "تم تعديل الحجز بنجاح",
  "data": {
    "id": 73,
    "user_id": 8,
    "trip_id": 12,
    "booking_type": "جماعي",
    "age_category": "بالغين",
    "hotel_rooms": 1,
    "seats_count": 3,
    "national_id": "01234567890",
    "passport_number": null,
    "booking_price": "150000.00",
    "booking_status": "pending",
    "created_at": "2026-07-16T10:00:00.000000Z",
    "updated_at": "2026-07-16T10:20:00.000000Z"
  }
}
```

An empty `{}` also returns this success envelope, normally without changing
`updated_at` because the model has no dirty fields.

### Validation failure — `422 Unprocessable Content`

Validation happens before lookup and ownership checks. The standard Laravel
body is used. Example:

```json
{
  "message": "The seats count field must be an integer.",
  "errors": {
    "seats_count": [
      "The seats count field must be an integer."
    ]
  }
}
```

Other possible messages are:

- `The booking type field must be a string.`
- `The age category field must be a string.`
- `The hotel rooms field must be an integer.`
- `The national id field must be a string.`
- `The passport number field must be a string.`

### Not found — `404 Not Found`

```json
{
  "status": false,
  "message": "الحجز غير موجود"
}
```

### Authenticated non-owner — `403 Forbidden`

```json
{
  "status": false,
  "message": "غير مصرح لك بتعديل هذا الحجز"
}
```

Failure precedence is `401`, validation `422`, `404`, then ownership `403`.
An unhandled `500` is also possible. In particular, the update validator has
no 50-character limits even though several database columns are limited to 50;
the configured strict MySQL connection can turn oversized strings into a
database exception and `500`.

No notification, broadcast, price recalculation, or seat inventory adjustment
occurs after an update.

---

## Delete a booking

`DELETE /api/bookings/{id}`

Authentication is required. Only the booking owner may delete it. There is no
request body.

Deletion is allowed only when:

1. `booking_status` is not `paid`; and
2. the related trip's `start_time` is strictly more than 24 hours after the
   current server time.

Pending, accepted, and rejected bookings are otherwise deletable.

### Success — `200 OK`

```json
{
  "status": true,
  "message": "تم حذف الحجز بنجاح"
}
```

There is no `data` key and no deleted-object body.

### Not found — `404 Not Found`

```json
{
  "status": false,
  "message": "الحجز غير موجود"
}
```

### Authenticated non-owner — `403 Forbidden`

```json
{
  "status": false,
  "message": "غير مصرح لك بحذف هذا الحجز"
}
```

### Paid booking — `422 Unprocessable Content`

```json
{
  "status": false,
  "message": "لا يمكن حذف حجز مدفوع، يرجى التواصل مع الدعم الفني لاسترجاع الأموال"
}
```

### Trip starts in 24 hours or less — `422 Unprocessable Content`

The comparison is `start_time <= now()->addDay()`, so exactly 24 hours is also
blocked.

```json
{
  "status": false,
  "message": "لا يمكن حذف الحجز قبل يوم من الرحلة"
}
```

Failure precedence is `401`, `404`, ownership `403`, paid-booking `422`, then
start-time `422`. An unhandled `500` can occur for a database/runtime failure
or corrupted/missing related trip.

### Side effects and caveats

- Manual deletion does not return seats to `trip.available_seats` and emits no
  notification or broadcast.
- A payment row has an `ON DELETE CASCADE` foreign key. Normally a paid booking
  cannot reach deletion, but the unguarded status endpoint can first downgrade
  it; deleting it then also deletes its payment history.

---

## Automatic expiry behavior

This is not an HTTP endpoint, but it directly affects frontend booking state.
The Laravel schedule registers `bookings:delete-expired` every minute; it runs
at that interval only when the deployment's scheduler runner is active. The
command finds `pending` bookings created more than 24 hours ago, increments the
related trip's `available_seats` by each booking's `seats_count`, and deletes
the booking.

No notification or broadcast tells the frontend that an expired booking was
deleted. The creation endpoint never decrements `available_seats`, so this
cleanup currently increases availability for seats that were never reserved.
