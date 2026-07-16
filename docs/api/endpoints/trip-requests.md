# Trip request endpoints

This file documents the behavior implemented by `routes/api.php`,
`TripRequestController`, `StoreTripRequestRequest`, and the related Eloquent
models. It describes the current code, including routes that are presently
broken.

## Shared contract

- Base path: `/api`
- Media type: send `Accept: application/json`. Send
  `Content-Type: application/json` when a request has a JSON body.
- Authentication for protected routes:
  `Authorization: Bearer <Sanctum token>`
- A missing or invalid token on a protected route returns HTTP `401`:

```json
{
  "message": "Unauthenticated."
}
```

- Controller-generated responses use `status: true` for success and
  `status: false` for handled business errors. Laravel-generated validation
  and authentication errors do **not** contain that field.
- All `{id}` values must be integer-compatible. The routes do not constrain
  `{id}` and the controller uses an `int` argument, so a non-numeric value can
  result in HTTP `500` instead of `404`.
- Times shown below use Laravel's normal JSON date representation. Actual
  values and timezone conversion depend on the application/database timezone.

## Trip request object

| Field | JSON type | Meaning |
|---|---:|---|
| `id` | integer | Trip-request primary key. |
| `user_id` | integer | Owner's user ID. |
| `seats_count` | integer | Requested number of seats. |
| `transport_type` | string | Free-text transport type, at most 50 characters on creation. |
| `request_status` | string or boolean | Normally `pending`, `accepted`, or `rejected`. The status endpoint's documented loose-comparison bug can return boolean `true`; clients must not send it. |
| `request_type` | string | `خاصة` (private) or `عامة` (public). |
| `hotel_required` | boolean | Whether accommodation is requested. This is explicitly cast to a JSON boolean. |
| `rooms_count` | integer or null | Requested room count. The key can be absent from the immediate create response if it was omitted for a no-hotel request. |
| `from_location` | string | Origin, at most 100 characters. |
| `to_location` | string | Destination, at most 100 characters. |
| `created_at` | string or null | Creation timestamp; the migration column is nullable. |
| `updated_at` | string or null | Last-update timestamp; the migration column is nullable. |

Example:

```json
{
  "id": 41,
  "user_id": 8,
  "seats_count": 4,
  "transport_type": "حافلة",
  "request_status": "pending",
  "request_type": "خاصة",
  "hotel_required": true,
  "rooms_count": 2,
  "from_location": "دمشق",
  "to_location": "اللاذقية",
  "created_at": "2026-07-16T10:00:00.000000Z",
  "updated_at": "2026-07-16T10:00:00.000000Z"
}
```

No trip-request response currently embeds the owner or any resulting trip.

---

## Get request types

`GET /api/trip-request-types`

Returns the exact values accepted by `request_type` on creation. This endpoint
is public and takes no path parameters, query parameters, or request body.

### Success — `200 OK`

```json
{
  "status": true,
  "data": ["خاصة", "عامة"]
}
```

### Failures

There is no endpoint-specific handled failure. An unhandled application or
database/runtime failure uses HTTP `500`; in production Laravel normally
returns:

```json
{
  "message": "Server Error"
}
```

With application debug mode enabled, Laravel replaces that minimal body with
exception details and a stack trace.

---

## Create a trip request

`POST /api/trip-requests`

Creates a request owned by the authenticated user. Authentication is required;
there is no role restriction.

### Request fields

| Field | Required | Rules |
|---|---:|---|
| `seats_count` | yes | Integer, minimum `1`. |
| `transport_type` | yes | String, maximum 50 characters. It is free text; there is no transport enum or existence check. |
| `request_type` | yes | String; exactly `خاصة` or `عامة`. |
| `hotel_required` | yes | Boolean. Use JSON `true` or `false`. |
| `rooms_count` | when `hotel_required` is `true` | Nullable integer, minimum `1`. It may be omitted or `null` when no hotel is required. |
| `from_location` | yes | String, maximum 100 characters. |
| `to_location` | yes | String, maximum 100 characters. |

`user_id` and `request_status` are server-controlled. Unknown input keys are
discarded by the validated-data whitelist.

```json
{
  "seats_count": 4,
  "transport_type": "حافلة",
  "request_type": "خاصة",
  "hotel_required": true,
  "rooms_count": 2,
  "from_location": "دمشق",
  "to_location": "اللاذقية"
}
```

### Success — `201 Created`

The server sets `user_id` to the authenticated user's ID and
`request_status` to `pending`.

```json
{
  "status": true,
  "message": "تم إرسال طلب الرحلة بنجاح",
  "data": {
    "id": 41,
    "user_id": 8,
    "seats_count": 4,
    "transport_type": "حافلة",
    "request_status": "pending",
    "request_type": "خاصة",
    "hotel_required": true,
    "rooms_count": 2,
    "from_location": "دمشق",
    "to_location": "اللاذقية",
    "created_at": "2026-07-16T10:00:00.000000Z",
    "updated_at": "2026-07-16T10:00:00.000000Z"
  }
}
```

If `hotel_required` is `false` and `rooms_count` is omitted from the request,
the freshly created Eloquent model omits the `rooms_count` key from this `201`
body. A later database read includes `"rooms_count": null`.

### Validation failure — `422 Unprocessable Content`

Laravel returns its standard validation envelope. For example, a request whose
only error is a missing `seats_count` returns exactly:

```json
{
  "message": "عدد المقاعد مطلوب",
  "errors": {
    "seats_count": [
      "عدد المقاعد مطلوب"
    ]
  }
}
```

When several rules fail, `errors` contains every failing field and `message`
is Laravel's summary of the first error plus the number of additional errors.
Possible field errors are:

| Field/rule | Message |
|---|---|
| `seats_count.required` | `عدد المقاعد مطلوب` |
| `seats_count.integer` | `The seats count field must be an integer.` |
| `seats_count.min` | `عدد المقاعد يجب أن يكون 1 على الأقل` |
| `transport_type.required` | `نوع وسيلة النقل مطلوب` |
| `transport_type.string` | `The transport type field must be a string.` |
| `transport_type.max` | `The transport type field must not be greater than 50 characters.` |
| `request_type.required` | `نوع الطلب مطلوب` |
| `request_type.string` | `The request type field must be a string.` |
| `request_type.in` | `نوع الطلب يجب أن يكون: خاصة أو عامة` |
| `hotel_required.required` | `يرجى تحديد إذا كنت تحتاج فندق` |
| `hotel_required.boolean` | `The hotel required field must be true or false.` |
| `rooms_count.required_if` | `عدد الغرف مطلوب عند اختيار الفندق` |
| `rooms_count.integer` | `The rooms count field must be an integer.` |
| `rooms_count.min` | `The rooms count field must be at least 1.` |
| `from_location.required` | `موقع الانطلاق مطلوب` |
| `from_location.string` | `The from location field must be a string.` |
| `from_location.max` | `The from location field must not be greater than 100 characters.` |
| `to_location.required` | `موقع الوصول مطلوب` |
| `to_location.string` | `The to location field must be a string.` |
| `to_location.max` | `The to location field must not be greater than 100 characters.` |

The English strings above are Laravel's defaults with the repository's
configured fallback locale (`en`). Deployments that change locale resources
can change those default strings.

### Other failures

- `401`: missing/invalid Sanctum token; standard body shown in Shared contract.
- `500`: unhandled database/runtime failure; production body is normally
  `{"message":"Server Error"}`. The insert has no additional side effects and
  is not wrapped in an application transaction.

### Current implementation caveats

- The API does not validate that `rooms_count` is absent when
  `hotel_required` is false. A positive room count can still be stored.
- It does not capture requested dates, budget, or detailed itinerary data.
- Creating a request does not notify an administrator and does not create a
  trip; trip creation only happens when the status endpoint accepts it.
- Although the repository contains a `trip_request_sents` table/model intended
  to associate requests with hotels and transport companies, none of these
  endpoints writes it or sends a request to either provider.

---

## Get one trip request

`GET /api/trip-requests/{id}`

Authentication is required.

Access is based only on `request_type`:

- `خاصة`: only the owner may view it.
- `عامة`: **any authenticated user** may view it.

There is no administrator-specific policy and no query string or request body.

### Success — `200 OK`

```json
{
  "status": true,
  "data": {
    "id": 41,
    "user_id": 8,
    "seats_count": 4,
    "transport_type": "حافلة",
    "request_status": "pending",
    "request_type": "خاصة",
    "hotel_required": true,
    "rooms_count": 2,
    "from_location": "دمشق",
    "to_location": "اللاذقية",
    "created_at": "2026-07-16T10:00:00.000000Z",
    "updated_at": "2026-07-16T10:00:00.000000Z"
  }
}
```

### Not found — `404 Not Found`

```json
{
  "status": false,
  "message": "الطلب غير موجود"
}
```

### Private request owned by another user — `403 Forbidden`

```json
{
  "status": false,
  "message": "غير مصرح لك بعرض هذا الطلب"
}
```

Failure precedence is `401`, then `404`, then the private-request ownership
check. Consequently, a caller can distinguish a missing ID from an existing
private request that they do not own.

Other possible failures are an unhandled `500` (including a non-numeric `id`)
with the production body described in Shared contract.

---

## List my trip requests

`GET /api/my-trip-requests`

Authentication is required. Returns every request whose `user_id` equals the
authenticated user's ID, regardless of request type or status. It has no query
parameters, filters, sorting contract, or pagination.

### Success — `200 OK`

```json
{
  "status": true,
  "data": [
    {
      "id": 41,
      "user_id": 8,
      "seats_count": 4,
      "transport_type": "حافلة",
      "request_status": "pending",
      "request_type": "خاصة",
      "hotel_required": true,
      "rooms_count": 2,
      "from_location": "دمشق",
      "to_location": "اللاذقية",
      "created_at": "2026-07-16T10:00:00.000000Z",
      "updated_at": "2026-07-16T10:00:00.000000Z"
    }
  ]
}
```

When there are no records, `data` is `[]`. This endpoint does not return `404`.
Applicable failures are `401` and an unhandled `500`, using the shared bodies.

---

## Update trip-request status

`PUT /api/trip-requests/{id}/status`

Authentication is required. Despite the controller comment referring to an
administrator, the route has **no role, ability, or ownership check**. Any
authenticated user can change any existing trip request.

### Request fields

| Field | Required in practice | Accepted value |
|---|---:|---|
| `request_status` | yes | Intended values: `pending`, `accepted`, or `rejected`. See the loose-comparison caveat below. |

The endpoint manually reads this field. Missing, `null`, `false`, arrays, and
ordinary unsupported strings receive the same handled `422` response.

```json
{
  "request_status": "accepted"
}
```

### Success — `200 OK`

Accepted:

```json
{
  "status": true,
  "message": "تم قبول الطلب وإنشاء رحلة جديدة بنجاح",
  "data": {
    "id": 41,
    "user_id": 8,
    "seats_count": 4,
    "transport_type": "حافلة",
    "request_status": "accepted",
    "request_type": "خاصة",
    "hotel_required": true,
    "rooms_count": 2,
    "from_location": "دمشق",
    "to_location": "اللاذقية",
    "created_at": "2026-07-16T10:00:00.000000Z",
    "updated_at": "2026-07-16T10:05:00.000000Z"
  }
}
```

Rejected uses the same shape and message `تم رفض الطلب`. Setting it back to
`pending` uses message `تم تحديث حالة الطلب`.

The manual check calls PHP `in_array` without strict comparison. As a result,
JSON boolean `true` also compares equal to the non-empty allowed strings and is
accepted accidentally. It takes the default-message branch, does not create a
trip, and can return an in-memory boolean status while MySQL stores it in the
string column as `1`:

```json
{
  "status": true,
  "message": "تم تحديث حالة الطلب",
  "data": {
    "id": 41,
    "request_status": true
  }
}
```

The real `data` object also contains all other Trip request object fields; they
are shortened here only to highlight the malformed status behavior. Clients
must send one of the three documented strings and should tolerate unexpected
legacy values when reading records.

### Not found — `404 Not Found`

The lookup happens before body validation.

```json
{
  "status": false,
  "message": "الطلب غير موجود"
}
```

### Invalid or missing status — `422 Unprocessable Content`

This is a controller-generated error, not Laravel's standard validation
envelope:

```json
{
  "status": false,
  "message": "الحالة غير صحيحة"
}
```

Applicable additional failures are `401` and an unhandled `500`, using the
shared bodies.

### Side effects and transition behavior

- There is no state machine. Any current status may be changed to any of the
  three intended string values, including repeated changes. The loose boolean
  behavior described above can also store a value outside that set.
- Every request that sets the value to `accepted` creates a **new** `trips`
  row, even if the request was already accepted. Repeating the call therefore
  creates duplicate trips.
- The generated trip uses:

  | Trip field | Generated value |
  |---|---|
  | `trip_type` | The request's `request_type` (`خاصة` or `عامة`) |
  | `start_time` | Current server time plus 7 days |
  | `end_time` | Current server time plus 14 days |
  | `booking_start_date` | Current server time |
  | `booking_end_date` | Current server time plus 6 days |
  | `available_seats` | Request's `seats_count` |
  | `total_seats` | Request's `seats_count` |
  | `trip_cost` | `0` |

- The generated trip is not returned and is not linked back to the request.
  Origin, destination, transport type, hotel requirement, and room count are
  not copied to it.
- Acceptance also does not create a `trip_request_sents` association or notify
  a hotel/transport company.
- No notification or broadcast is emitted.
- Status update and trip creation are not in a transaction. If trip creation
  fails, the HTTP response can be `500` while the request remains `accepted`.

---

## Update trip-request details — currently broken

`PUT /api/trip-requests/{id}`

The authenticated route is registered, but
`TripRequestController::update()` does not exist. `UpdateTripRequest` in the
repository applies to the `Trip` model and is not connected to this route.

- Missing/invalid token: `401` with the shared authentication body.
- With a valid token: there is **no accepted request body and no success
  response**. Dispatch reaches an undefined controller method and returns
  HTTP `500`.

Typical production body:

```json
{
  "message": "Server Error"
}
```

In debug mode the response instead exposes an exception such as
`Call to undefined method App\\Http\\Controllers\\TripRequestController::update()`
plus a stack trace. The frontend must treat this endpoint as unavailable until
the backend implements it.

---

## Delete a trip request — currently broken

`DELETE /api/trip-requests/{id}`

The authenticated route is registered, but
`TripRequestController::destroy()` does not exist.

- Missing/invalid token: `401` with the shared authentication body.
- With a valid token: there is **no success response**. The request returns
  HTTP `500`, normally `{"message":"Server Error"}` in production.
- In debug mode the exception identifies the missing `destroy()` method and
  includes a stack trace.

No record is deleted. The frontend must treat this endpoint as unavailable
until the backend implements it.
