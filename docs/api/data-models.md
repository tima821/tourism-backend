# Data models

These shapes reflect Eloquent JSON serialization and the current database migrations. Relationship fields appear only on endpoints that eager-load them.

## User

| Field | Type | Nullable | Notes |
|---|---|---:|---|
| `id` | integer | no | Primary key. |
| `username` | string | no | Maximum 100 characters. |
| `user_type` | string | no | Registration forces `customer`; seeded admin uses `admin`. No enum validation exists in storage. |
| `email` | string (email) | no | Unique, maximum DB length 100. |
| `email_verified_at` | string (datetime) | yes | Account activation code does not set this column. It is omitted (rather than `null`) from the immediate registration response because that newly created model is not refreshed from the DB. |
| `phone` | string | yes | Maximum 20 characters. |
| `status` | string | no | Registration uses `pending`; verification changes it to `active`. |
| `verification_code` | string/number | yes | Currently serialized because the model does not hide it: integer `123456` immediately after registration, normally a string after DB reload. |
| `verification_code_expires_at` | string (datetime) | yes | ISO-8601 Carbon value immediately after registration; normally a raw `YYYY-MM-DD HH:MM:SS` DB string after reload because the model has no cast. |
| `created_at` | string (datetime) | yes | Normally populated for API-created rows; the migration column is nullable. |
| `updated_at` | string (datetime) | yes | Normally populated for API-created rows; the migration column is nullable. |

`password` and `remember_token` are hidden. Other fields above may be exposed in nested `creator_account`/`registrant_account` objects.

## Trip

| Field | Type | Nullable | Notes |
|---|---|---:|---|
| `id` | integer | no | Primary key. |
| `trip_type` | string | no | Maximum 50 characters; no enum. |
| `start_time` | string (datetime) | no | ISO-8601 in response. |
| `end_time` | string (datetime) | no | Must be after `start_time` on create. |
| `booking_start_date` | string (datetime) | no | ISO-8601 in response. |
| `booking_end_date` | string (datetime) | no | Must be after `booking_start_date` on create. |
| `available_seats` | integer | no | No minimum or relation to `total_seats` is validated. |
| `total_seats` | integer | no | No minimum is validated. |
| `trip_cost` | string (decimal) | no | Cast as two-decimal string, e.g. `"250.00"`. |
| `created_at` | string (datetime) | yes | Normally populated for API-created rows; DB column is nullable. |
| `updated_at` | string (datetime) | yes | Normally populated for API-created rows; DB column is nullable. |
| `bookings` | Booking[] | conditional | Present on trip detail and `/trips/details`. |

The model lists `route_id` and `hotel_id` as fillable, but the current trips migration and request validators do not define/accept these fields.

## TripRequest

| Field | Type | Nullable | Notes |
|---|---|---:|---|
| `id` | integer | no | Primary key. |
| `user_id` | integer | no | Always taken from the token during creation. |
| `seats_count` | integer | no | Minimum 1 on create. |
| `transport_type` | string | no | Maximum 50; free text. |
| `request_status` | string (normally `pending` \| `accepted` \| `rejected`) or boolean | no | Creation forces `pending`. Because status update uses non-strict PHP `in_array`, JSON boolean `true` can incorrectly pass and be returned/stored as `true`/`1`; clients must send only the three strings. |
| `request_type` | `خاصة` \| `عامة` | no | Private/public. |
| `hotel_required` | boolean | no | Cast to JSON boolean. |
| `rooms_count` | integer | yes | Required and at least 1 when `hotel_required` is true. If omitted with no hotel, the key is absent from the immediate create response and appears as `null` after DB reload. |
| `from_location` | string | no | Maximum 100. |
| `to_location` | string | no | Maximum 100. |
| `created_at` | string (datetime) | yes | Normally populated for API-created rows; DB column is nullable. |
| `updated_at` | string (datetime) | yes | Normally populated for API-created rows; DB column is nullable. |

## Booking

| Field | Type | Nullable | Notes |
|---|---|---:|---|
| `id` | integer | no | Primary key. |
| `user_id` | integer | no | Taken from the token during creation. |
| `trip_id` | integer | no | Existing trip. Not changeable via update. |
| `booking_type` | `فردي` \| `جماعي` | no | Create is enum-validated; update accepts any string. |
| `age_category` | string | no | Max 50 on create; unrestricted string length at request layer on update. |
| `hotel_rooms` | integer | no | Minimum 0 on create; update accepts negative integers. |
| `seats_count` | integer | no | Minimum 1 on create; update accepts any integer. |
| `national_id` | string | no | Maximum 50 on create. |
| `passport_number` | string | yes | Maximum 50 on create. If omitted, the key is absent from the immediate create response and appears as `null` after DB reload. |
| `booking_price` | string/number (decimal) | no | Copied from `trip.trip_cost`; never accepted from client. |
| `booking_status` | string | no | Lifecycle values used: `pending`, `accepted`, `rejected`, `paid`. |
| `created_at` | string (datetime) | yes | Normally populated for API-created rows; DB column is nullable. |
| `updated_at` | string (datetime) | yes | Normally populated for API-created rows; DB column is nullable. |
| `trip` | Trip | conditional | Present in `GET /my-bookings` and as a nested relation during delete logic, but not returned by delete. |
| `user` | User | conditional | Accidentally present in the booking-status update response because notification code loads the relation before serializing the raw model. |

## Payment

| Field | Type | Nullable | Notes |
|---|---|---:|---|
| `id` | integer | no | Primary key. |
| `booking_id` | integer | no | Accepted booking owned by current user. |
| `user_id` | integer | no | Taken from token. |
| `amount` | string (decimal) | no | Two-decimal string copied from booking price. |
| `payment_method` | `شام كاش` | no | Only supported method. |
| `payment_status` | string | no | Payment endpoint creates `completed`; the database default is `pending` for records created elsewhere. |
| `transaction_id` | string | yes | Generated as `SC-` plus 10 uppercase alphanumeric characters. Unique. |
| `paid_at` | string (datetime) | yes | ISO-8601. |
| `created_at` | string (datetime) | yes | Normally populated for API-created rows; DB column is nullable. |
| `updated_at` | string (datetime) | yes | Normally populated for API-created rows; DB column is nullable. |
| `booking` | Booking | conditional | Present in `GET /my-payments`. |

## Hotel (lodging)

| Field | Type | Nullable | Notes |
|---|---|---:|---|
| `id` | integer | no | Primary key. |
| `hotel_name` | string | no | Maximum 100. |
| `hotel_account` | string | no | Request layer requires uniqueness; DB migration has no unique index. |
| `location` | string | no | Maximum 150. |
| `hotel_status` | string | no | Maximum 50; no enum. |
| `user_id` | integer | no | Must reference a user; client-supplied even on protected writes. |
| `created_at` | string (datetime) | yes | Normally populated for API-created rows; DB column is nullable. |
| `updated_at` | string (datetime) | yes | Normally populated for API-created rows; DB column is nullable. |
| `creator_account` | User | conditional | Present on list/detail reads, not create/update writes. |

## TransportCompany (transit provider)

| Field | Type | Nullable | Notes |
|---|---|---:|---|
| `id` | integer | no | Primary key. |
| `company_name` | string | no | Maximum 100. |
| `company_account` | string | no | Request layer requires uniqueness; DB migration has no unique index. |
| `user_id` | integer | no | Must reference a user; client-supplied. |
| `created_at` | string (datetime) | yes | Normally populated for API-created rows; DB column is nullable. |
| `updated_at` | string (datetime) | yes | Normally populated for API-created rows; DB column is nullable. |
| `registrant_account` | User | conditional | Present on list/detail reads. |

## TravelRoute (travel path)

| Field | Type | Nullable | Notes |
|---|---|---:|---|
| `id` | integer | no | Primary key. |
| `start_location` | string | no | Maximum 100. |
| `end_location` | string | no | Maximum 100. |
| `created_at` | string (datetime) | yes | Normally populated for API-created rows; DB column is nullable. |
| `updated_at` | string (datetime) | yes | Normally populated for API-created rows; DB column is nullable. |
