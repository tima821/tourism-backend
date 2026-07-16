# Trip endpoints

This page documents the exact Trip API implemented by `routes/api.php`,
`TripController`, `StoreTripRequest`, `UpdateTripRequest`, the `Trip` and
`Booking` models, and their migrations. It describes the current behavior,
including public write routes and the two status routes that are broken with
the committed database schema.

## Shared contract

- Base path: `/api`
- Send `Accept: application/json` on every call. The JSON error bodies below
  assume that header; without it Laravel may render an HTML error or redirect.
- Send `Content-Type: application/json` when a request has a body.
- Trip resource reads **and writes** are public. `POST`, `PUT`/`PATCH`, and
  `DELETE` are not inside the `auth:sanctum` group.
- Accept/reject require `Authorization: Bearer <Sanctum token>`, but there is
  no role, ability, account-status, or ownership check. Any authenticated user
  can reach them.
- There are no supported query parameters. Query strings are ignored; there
  is no filtering, searching, sorting, field selection, or pagination.
- Controller successes use a boolean `status`. Laravel-generated `401`, `404`,
  `422`, and `500` errors do not use that envelope.

### Route inventory

| Method | Path | Authentication | Controller behavior |
|---|---|---|---|
| `GET` | `/api/trips/details` | Public | List all trips with `bookings`. |
| `GET` | `/api/trips` | Public | List all trips without relationships. |
| `POST` | `/api/trips` | Public | Create a trip. |
| `GET` | `/api/trips/{trip}` | Public | Get one trip with `bookings`. |
| `PUT`, `PATCH` | `/api/trips/{trip}` | Public | Partially update a trip; both verbs behave identically. |
| `DELETE` | `/api/trips/{trip}` | Public | Delete a trip if no database constraint blocks it. |
| `PUT` | `/api/trips/{trip}/accept` | Bearer token | Intended to set `status=accepted`; broken with current migration. |
| `PUT` | `/api/trips/{trip}/reject` | Bearer token | Intended to set `status=rejected`; broken with current migration. |

`/trips/details` is registered before `/trips/{trip}`, so the word `details`
correctly resolves to the collection endpoint rather than route-model binding.

## Response schemas

### Trip

This is the shape produced from the committed `trips` migration:

| Field | JSON type | Nullable | Notes |
|---|---:|---:|---|
| `id` | integer | no | Primary key and `{trip}` route key. |
| `trip_type` | string | no | Maximum 50 characters on writes; no enum. |
| `start_time` | string (datetime) | no | Eloquent datetime cast; serialized in ISO-8601 form. |
| `end_time` | string (datetime) | no | Eloquent datetime cast. |
| `booking_start_date` | string (datetime) | no | Eloquent datetime cast. |
| `booking_end_date` | string (datetime) | no | Eloquent datetime cast. |
| `available_seats` | integer | no | No minimum and no comparison with `total_seats`. |
| `total_seats` | integer | no | No minimum. |
| `trip_cost` | string (decimal) | no | Explicit `decimal:2` cast, for example `"850.00"`. |
| `created_at` | string (datetime) | yes | Normally populated by Eloquent; migration column is nullable. |
| `updated_at` | string (datetime) | yes | Normally populated by Eloquent; migration column is nullable. |
| `bookings` | Booking[] | conditional | Only present on `/trips/details` and `GET /trips/{trip}`. |

Representative Trip object:

```json
{
  "id": 42,
  "trip_type": "عامة",
  "start_time": "2026-08-10T08:00:00.000000Z",
  "end_time": "2026-08-15T18:00:00.000000Z",
  "booking_start_date": "2026-07-20T00:00:00.000000Z",
  "booking_end_date": "2026-08-01T23:59:59.000000Z",
  "available_seats": 30,
  "total_seats": 40,
  "trip_cost": "850.00",
  "created_at": "2026-07-16T12:34:56.000000Z",
  "updated_at": "2026-07-16T12:34:56.000000Z"
}
```

The application timezone is UTC and the database columns are timezone-naive
`DATETIME` columns. Frontends should send UTC ISO-8601 values (preferably with
`Z`) and should not depend on an offset being preserved. Laravel's `date`
validator accepts more formats than ISO-8601, including date-only values, but
the API does not promise to preserve the original textual format.

### Nested Booking

Trip detail endpoints eager-load only `bookings`. They do not embed the booking
owner, lodging, route, stops, transport company, or transport type.

| Field | JSON type | Nullable | Notes |
|---|---:|---:|---|
| `id` | integer | no | Booking primary key. |
| `user_id` | integer | no | Booking owner ID; no nested user is loaded. |
| `trip_id` | integer | no | Parent Trip ID. |
| `booking_type` | string | no | Values normally used by booking creation are `فردي` and `جماعي`. |
| `age_category` | string | no | Age-category text. |
| `seats_count` | integer | no | Reserved seat count. |
| `hotel_rooms` | integer | no | Number of rooms. |
| `national_id` | string | no | National identifier. |
| `passport_number` | string | yes | May be `null`. |
| `booking_price` | string/number (decimal) | no | `DECIMAL(10,2)` in the DB but not model-cast; MySQL normally serializes a queried value as a string. |
| `booking_status` | string | no | Values used elsewhere include `pending`, `accepted`, `rejected`, and `paid`. |
| `created_at` | string (datetime) | yes | Normally populated; migration column is nullable. |
| `updated_at` | string (datetime) | yes | Normally populated; migration column is nullable. |

Example nested booking:

```json
{
  "id": 91,
  "user_id": 8,
  "trip_id": 42,
  "booking_type": "فردي",
  "age_category": "بالغ",
  "seats_count": 2,
  "hotel_rooms": 1,
  "national_id": "01020304050",
  "passport_number": null,
  "booking_price": "850.00",
  "booking_status": "pending",
  "created_at": "2026-07-18T10:00:00.000000Z",
  "updated_at": "2026-07-18T10:00:00.000000Z"
}
```

## Write validation

Only these eight keys are returned by `$request->validated()` and passed to
`Trip::create()`/`update()`. Unknown keys such as `id`, `status`, `route_id`,
`hotel_id`, `created_at`, and `updated_at` are silently discarded rather than
reported as validation errors.

| Field | Create (`POST`) | Update (`PUT`/`PATCH`) | Validation |
|---|---:|---:|---|
| `trip_type` | required | optional | String, maximum 50 characters. |
| `start_time` | required | optional | Any value accepted by Laravel's `date` rule. |
| `end_time` | required | optional | Date, strictly after the `start_time` supplied in the same request. |
| `booking_start_date` | required | optional | Any value accepted by Laravel's `date` rule. |
| `booking_end_date` | required | optional | Date, strictly after `booking_start_date` supplied in the same request. |
| `available_seats` | required | optional | Integer; no minimum/maximum. |
| `total_seats` | required | optional | Integer; no minimum/maximum. |
| `trip_cost` | required | optional | Numeric; no non-negative, maximum, or decimal-precision rule. |

Update rules use `sometimes`, not `nullable`: an omitted key is allowed, but a
present `null` fails its type/date rule. `PUT` is not a full replacement; it is
the same partial-update operation as `PATCH`, and even `{}` is accepted.

The date-pair rules do not merge values from the existing Trip. For example,
updating only `start_time` does not compare it to the stored `end_time`, and
updating only `end_time` does not reliably compare it to the stored
`start_time`. Send both members of a pair if the frontend needs request-time
validation, but note that separate calls can still leave invalid chronology.

There is also no validation that:

- seats or cost are non-negative;
- `available_seats <= total_seats`;
- booking dates occur before the trip;
- the booking window lies inside any expected business interval;
- `trip_type` is one of `خاصة`/`عامة`;
- numbers fit the database `INT` and `DECIMAL(10,2)` ranges.

### Exact `422` field messages

Laravel returns the standard JSON validation envelope, not `status: false`.
Messages not customized in the requests use Laravel's English fallback locale.

Create messages:

| Field/rule | Exact message |
|---|---|
| `trip_type.required` | `نوع الرحلة مطلوب` |
| `trip_type.string` | `The trip type field must be a string.` |
| `trip_type.max` | `نوع الرحلة لا يزيد عن 50 حرف` |
| `start_time.required` | `وقت البدء مطلوب` |
| `start_time.date` | `وقت البدء يجب أن يكون تاريخاً صحيحاً` |
| `end_time.required` | `وقت الانتهاء مطلوب` |
| `end_time.date` | `وقت الانتهاء يجب أن يكون تاريخاً صحيحاً` |
| `end_time.after` | `وقت الانتهاء يجب أن يكون بعد وقت البدء` |
| `booking_start_date.required` | `تاريخ بدء الحجز مطلوب` |
| `booking_start_date.date` | `تاريخ بدء الحجز يجب أن يكون تاريخاً صحيحاً` |
| `booking_end_date.required` | `تاريخ انتهاء الحجز مطلوب` |
| `booking_end_date.date` | `تاريخ انتهاء الحجز يجب أن يكون تاريخاً صحيحاً` |
| `booking_end_date.after` | `تاريخ انتهاء الحجز يجب أن يكون بعد تاريخ البدء` |
| `available_seats.required` | `عدد المقاعد المتاحة مطلوب` |
| `available_seats.integer` | `عدد المقاعد المتاحة يجب أن يكون رقماً` |
| `total_seats.required` | `إجمالي المقاعد مطلوب` |
| `total_seats.integer` | `إجمالي المقاعد يجب أن يكون رقماً` |
| `trip_cost.required` | `تكلفة الرحلة مطلوبة` |
| `trip_cost.numeric` | `تكلفة الرحلة يجب أن تكون رقماً` |

Update messages:

| Field/rule | Exact message |
|---|---|
| `trip_type.string` | `نوع الرحلة يجب أن يكون نصاً.` |
| `trip_type.max` | `نوع الرحلة لا يزيد عن 50 حرف.` |
| `start_time.date` | `وقت البدء يجب أن يكون تاريخاً صحيحاً.` |
| `end_time.date` | `وقت الانتهاء يجب أن يكون تاريخاً صحيحاً.` |
| `end_time.after` | `وقت الانتهاء يجب أن يكون بعد وقت البدء.` |
| `booking_start_date.date` | `تاريخ بدء الحجز يجب أن يكون تاريخاً صحيحاً.` |
| `booking_end_date.date` | `تاريخ انتهاء الحجز يجب أن يكون تاريخاً صحيحاً.` |
| `booking_end_date.after` | `تاريخ انتهاء الحجز يجب أن يكون بعد تاريخ بدء الحجز.` |
| `available_seats.integer` | `عدد المقاعد المتاحة يجب أن يكون رقماً.` |
| `total_seats.integer` | `إجمالي المقاعد يجب أن يكون رقماً.` |
| `trip_cost.numeric` | `تكلفة الرحلة يجب أن تكون رقماً.` |

Example single-field failure:

```http
HTTP/1.1 422 Unprocessable Content
```

```json
{
  "message": "نوع الرحلة لا يزيد عن 50 حرف",
  "errors": {
    "trip_type": [
      "نوع الرحلة لا يزيد عن 50 حرف"
    ]
  }
}
```

When several rules fail, `errors` contains all failing fields. The top-level
`message` is Laravel's summary of the first failure and the count of remaining
errors, so frontend validation should render `errors[field]` and not parse that
summary.

---

## List trips with bookings

`GET /api/trips/details`

Public. No path parameters, supported query parameters, or request body.
Returns every Trip and eager-loads its `bookings` relation. Despite the word
`details`, lodging and travel-path relations are not loaded.

### Success — `200 OK`

```json
{
  "status": true,
  "data": [
    {
      "id": 42,
      "trip_type": "عامة",
      "start_time": "2026-08-10T08:00:00.000000Z",
      "end_time": "2026-08-15T18:00:00.000000Z",
      "booking_start_date": "2026-07-20T00:00:00.000000Z",
      "booking_end_date": "2026-08-01T23:59:59.000000Z",
      "available_seats": 30,
      "total_seats": 40,
      "trip_cost": "850.00",
      "created_at": "2026-07-16T12:34:56.000000Z",
      "updated_at": "2026-07-16T12:34:56.000000Z",
      "bookings": [
        {
          "id": 91,
          "user_id": 8,
          "trip_id": 42,
          "booking_type": "فردي",
          "age_category": "بالغ",
          "seats_count": 2,
          "hotel_rooms": 1,
          "national_id": "01020304050",
          "passport_number": null,
          "booking_price": "850.00",
          "booking_status": "pending",
          "created_at": "2026-07-18T10:00:00.000000Z",
          "updated_at": "2026-07-18T10:00:00.000000Z"
        }
      ]
    }
  ]
}
```

No trips is still successful:

```json
{
  "status": true,
  "data": []
}
```

A Trip with no bookings contains `"bookings": []`; the property is not
omitted. Results are unpaginated and their order is not a documented contract.

### Failures

There is no handled endpoint-specific error. A database connection/query or
serialization failure is unhandled `500`; with debugging disabled the JSON is:

```json
{
  "message": "Server Error"
}
```

With `APP_DEBUG=true`, Laravel includes exception, file, line, and trace fields.

---

## List trips

`GET /api/trips`

Public. No path parameters, supported query parameters, or request body.
Returns `Trip::all()` without relationships.

### Success — `200 OK`

```json
{
  "status": true,
  "data": [
    {
      "id": 42,
      "trip_type": "عامة",
      "start_time": "2026-08-10T08:00:00.000000Z",
      "end_time": "2026-08-15T18:00:00.000000Z",
      "booking_start_date": "2026-07-20T00:00:00.000000Z",
      "booking_end_date": "2026-08-01T23:59:59.000000Z",
      "available_seats": 30,
      "total_seats": 40,
      "trip_cost": "850.00",
      "created_at": "2026-07-16T12:34:56.000000Z",
      "updated_at": "2026-07-16T12:34:56.000000Z"
    }
  ]
}
```

An empty database returns `{"status":true,"data":[]}`. `bookings` is absent,
not an empty array. The result is unpaginated, unfiltered, and has no guaranteed
ordering. The only endpoint-specific runtime failure is an unhandled `500`
with the environment-dependent body described above.

---

## Create a trip

`POST /api/trips`

**Public; no token or role is required.** This is the behavior of the current
route registration, even though creation is normally an administrative action.
There are no path or query parameters.

### Request body

```json
{
  "trip_type": "عامة",
  "start_time": "2026-08-10T08:00:00Z",
  "end_time": "2026-08-15T18:00:00Z",
  "booking_start_date": "2026-07-20T00:00:00Z",
  "booking_end_date": "2026-08-01T23:59:59Z",
  "available_seats": 30,
  "total_seats": 40,
  "trip_cost": 850
}
```

All eight fields are required. See Write validation for exact rules and
messages. Send numbers as JSON numbers even though Laravel also accepts some
numeric/integer strings.

### Success — `201 Created`

The created object is under `trip`, not `data`.

```json
{
  "status": true,
  "message": "تم إنشاء الرحلة بنجاح",
  "trip": {
    "trip_type": "عامة",
    "start_time": "2026-08-10T08:00:00.000000Z",
    "end_time": "2026-08-15T18:00:00.000000Z",
    "booking_start_date": "2026-07-20T00:00:00.000000Z",
    "booking_end_date": "2026-08-01T23:59:59.000000Z",
    "available_seats": 30,
    "total_seats": 40,
    "trip_cost": "850.00",
    "updated_at": "2026-07-16T12:34:56.000000Z",
    "created_at": "2026-07-16T12:34:56.000000Z",
    "id": 42
  }
}
```

Eloquent's freshly created object commonly serializes generated timestamps and
`id` after the submitted attributes as shown; clients must not depend on JSON
property order.

### Validation failure — `422 Unprocessable Content`

Uses the standard envelope and exact messages in Write validation. There is no
`status: false` field. Validation happens before any insert.

### Other failures

- There is no `401` or `403` path because the endpoint is public and the form
  request's `authorize()` always returns `true`.
- A database failure returns unhandled `500`, normally
  `{"message":"Server Error"}` in production. Examples include values that
  pass validation but exceed a signed `INT`, `DECIMAL(10,2)`, or database
  datetime range.
- Extra fractional cost digits have database-driver-specific rounding/error
  behavior because request validation does not enforce two-decimal precision.

---

## Get one trip with bookings

`GET /api/trips/{trip}`

Public. `{trip}` uses implicit Eloquent route-model binding against the Trip
primary key (`id`). Send an integer ID. There are no query parameters or body.

### Success — `200 OK`

```json
{
  "status": true,
  "data": {
    "id": 42,
    "trip_type": "عامة",
    "start_time": "2026-08-10T08:00:00.000000Z",
    "end_time": "2026-08-15T18:00:00.000000Z",
    "booking_start_date": "2026-07-20T00:00:00.000000Z",
    "booking_end_date": "2026-08-01T23:59:59.000000Z",
    "available_seats": 30,
    "total_seats": 40,
    "trip_cost": "850.00",
    "created_at": "2026-07-16T12:34:56.000000Z",
    "updated_at": "2026-07-16T12:34:56.000000Z",
    "bookings": []
  }
}
```

If bookings exist, `bookings` contains the Nested Booking schema. No other
relationships are returned.

### Not found — `404 Not Found`

Binding fails before the controller and Laravel returns a framework error,
not the Trip success/error envelope:

```json
{
  "message": "No query results for model [App\\Models\\Trip] 999."
}
```

The route does not apply a numeric regex. Non-numeric keys normally find no
row under MySQL, but malformed key behavior can be database-driver-dependent.
An unhandled database/runtime failure is `500` with the shared server-error
body.

---

## Update a trip

`PUT /api/trips/{trip}`  
`PATCH /api/trips/{trip}`

Both verbs invoke the same method and accept the same partial body. The route
is **public; no token, role, or ownership check is performed**. `{trip}` is the
implicit Trip ID. There are no supported query parameters.

### Request body

Any subset of the eight write fields is accepted:

```json
{
  "start_time": "2026-08-11T08:00:00Z",
  "end_time": "2026-08-16T18:00:00Z",
  "available_seats": 28,
  "trip_cost": 900.5
}
```

An empty object is valid and still returns the success response. Unknown fields
are discarded. In particular, this endpoint cannot set `status`, `route_id`,
or `hotel_id`.

### Success — `200 OK`

The updated object is under `trip`, not `data`, and it does not contain
`bookings`.

```json
{
  "status": true,
  "message": "تم تحديث بيانات الرحلة بنجاح",
  "trip": {
    "id": 42,
    "trip_type": "عامة",
    "start_time": "2026-08-11T08:00:00.000000Z",
    "end_time": "2026-08-16T18:00:00.000000Z",
    "booking_start_date": "2026-07-20T00:00:00.000000Z",
    "booking_end_date": "2026-08-01T23:59:59.000000Z",
    "available_seats": 28,
    "total_seats": 40,
    "trip_cost": "900.50",
    "created_at": "2026-07-16T12:34:56.000000Z",
    "updated_at": "2026-07-16T13:00:00.000000Z"
  }
}
```

### Validation failure — `422 Unprocessable Content`

Uses the standard Laravel validation envelope and Update messages listed
above. The existing row is unchanged when validation fails.

### Not found — `404 Not Found`

Route-model binding runs before validation, so a missing Trip returns the
standard binding body even when the submitted body is invalid:

```json
{
  "message": "No query results for model [App\\Models\\Trip] 999."
}
```

### Other failures

- There is no `401`/`403`; the route is public and `authorize()` returns true.
- Database range/connection errors are unhandled `500`, normally
  `{"message":"Server Error"}` with debugging disabled.
- Partial update validation can create chronologically invalid records as
  explained in Write validation.

---

## Delete a trip

`DELETE /api/trips/{trip}`

**Public; no token, role, ownership, confirmation body, or query parameter is
required.** `{trip}` is the implicitly bound Trip ID. The model does not use
soft deletes.

### Success — `200 OK`

```json
{
  "status": true,
  "message": "تم حذف الرحلة بنجاح"
}
```

The endpoint deliberately returns `200` JSON rather than `204`, and does not
return the deleted object.

### Not found — `404 Not Found`

```json
{
  "message": "No query results for model [App\\Models\\Trip] 999."
}
```

### Trip has bookings — unhandled `500`

The `bookings.trip_id` foreign key has no cascade action. Under the committed
schema the database restricts deleting a Trip referenced by one or more
bookings. The controller does not catch that exception, so no application JSON
error is produced. With debugging disabled:

```json
{
  "message": "Server Error"
}
```

The Trip and its bookings remain stored. Debug mode exposes the database
constraint exception and stack trace. Other database/runtime errors use the
same `500` contract.

---

## Accept a trip — broken with the committed schema

`PUT /api/trips/{trip}/accept`

Requires a valid Sanctum bearer token. There is no role/ability/ownership
restriction: a `customer`, `admin`, or any other authenticated `user_type` can
call it. There are no query parameters, supported body fields, or validation;
any body is ignored.

### Authentication failure — `401 Unauthorized`

This occurs before the controller for a missing, invalid, or revoked token:

```json
{
  "message": "Unauthenticated."
}
```

### Not found — `404 Not Found`

With valid authentication, an unknown Trip ID fails route-model binding:

```json
{
  "message": "No query results for model [App\\Models\\Trip] 999."
}
```

### Actual current result — `500 Internal Server Error`

The controller assigns `status = "accepted"` and saves, but the committed
`create_trips_table` migration has **no `status` column**. A database created
from these migrations rejects the update before the response is built. With
debugging disabled:

```json
{
  "message": "Server Error"
}
```

With the repository's example debug setting enabled, Laravel instead exposes a
driver-specific `Illuminate\\Database\\QueryException` identifying the unknown
`status` column, plus file, line, and trace fields.

### Intended success if the deployment manually has a `status` column — `200 OK`

This body exists in the controller but is unreachable with a clean migrated
schema:

```json
{
  "status": true,
  "message": "تم قبول الرحلة بنجاح",
  "data": {
    "id": 42,
    "trip_type": "عامة",
    "start_time": "2026-08-10T08:00:00.000000Z",
    "end_time": "2026-08-15T18:00:00.000000Z",
    "booking_start_date": "2026-07-20T00:00:00.000000Z",
    "booking_end_date": "2026-08-01T23:59:59.000000Z",
    "available_seats": 30,
    "total_seats": 40,
    "trip_cost": "850.00",
    "created_at": "2026-07-16T12:34:56.000000Z",
    "updated_at": "2026-07-16T13:05:00.000000Z",
    "status": "accepted"
  }
}
```

There is no state-transition check. On a corrected schema, repeated accepts
would remain `accepted` but would still save/touch the Trip.

---

## Reject a trip — broken with the committed schema

`PUT /api/trips/{trip}/reject`

Authentication, authorization, parameters, and failure precedence are the
same as Accept:

- missing/invalid token: `401` and `{"message":"Unauthenticated."}`;
- valid token plus unknown ID: `404` binding body;
- existing Trip under the committed schema: `500` because `trips.status` does
  not exist, normally `{"message":"Server Error"}` in production.

### Intended success if the deployment manually has a `status` column — `200 OK`

```json
{
  "status": true,
  "message": "تم رفض الرحلة",
  "data": {
    "id": 42,
    "trip_type": "عامة",
    "start_time": "2026-08-10T08:00:00.000000Z",
    "end_time": "2026-08-15T18:00:00.000000Z",
    "booking_start_date": "2026-07-20T00:00:00.000000Z",
    "booking_end_date": "2026-08-01T23:59:59.000000Z",
    "available_seats": 30,
    "total_seats": 40,
    "trip_cost": "850.00",
    "created_at": "2026-07-16T12:34:56.000000Z",
    "updated_at": "2026-07-16T13:10:00.000000Z",
    "status": "rejected"
  }
}
```

There is no reason field and no transition rule; on a corrected schema any
current status could be rejected or repeatedly rejected.

## Cross-cutting framework errors

In addition to the endpoint-specific cases above:

- a wrong URL normally returns Laravel `404`, for example
  `{"message":"The route api/example could not be found."}`;
- an unsupported HTTP method returns framework-generated `405 Method Not
  Allowed`; its message lists allowed methods and should not be treated as a
  stable application string;
- malformed/non-JSON payload handling can differ by request headers and web
  server, which is another reason to send both documented media-type headers;
- unhandled errors use `500`; only the generic production body is stable
  enough for frontend handling. Never display debug exception data to users.

HTTP status is the authoritative success/failure signal. The top-level
`status` in successful responses is an operation flag and is unrelated to the
intended per-Trip `status` attribute.

## Implementation caveats for frontend planning

1. **Writes are exposed publicly.** Anyone who can reach the API can create,
   update, or delete Trips. The frontend cannot compensate for missing backend
   authorization.
2. **Accept/reject are unusable on a clean migrated database.** A migration for
   `trips.status` is required before the intended `200` bodies can occur.
3. **Route and lodging links are not implemented in storage.** `Trip::$fillable`
   and relationship methods mention `route_id` and `hotel_id`, but the trips
   migration has neither column and the Trip form requests accept neither key.
4. **Transport is not linked to Trip.** The inspected transport-company/type
   models and migrations define no Trip foreign key or Trip relationship.
5. **“Details” means bookings only.** Neither `linkedAccommodation` nor
   `designatedPath` is eager-loaded by any Trip endpoint.
6. **Collections are unbounded.** Both list endpoints load all rows into memory
   and return no pagination metadata or stable order guarantee.
7. **Deletion can fail for normal data.** Existing bookings restrict Trip
   deletion and are not cascaded or converted into a handled `409`/`422`.
8. **Validation is not a full business invariant.** Negative seats/cost,
   overbooking counts, invalid partial-update chronology, arbitrary trip types,
   and out-of-range database values are not comprehensively prevented.
