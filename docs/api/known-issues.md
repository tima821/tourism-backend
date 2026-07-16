# Known backend contract risks

This page records mismatches found by static inspection. It is part of the API contract because these issues affect what the frontend can safely call. The intended responses remain documented on each endpoint page, but the UI should not silently assume that an affected endpoint works.

> Runtime verification was not possible in the documentation environment because PHP is not installed. Items below are direct source/migration mismatches unless explicitly described as a risk requiring confirmation.

## High impact

### Lodging validator filename

`HotelManagementController` imports `App\\Http\\Requests\\HotelDataValidator`, but the class is stored in `app/Http/Requests/Consola.php`, not `HotelDataValidator.php`. This violates PSR-4 class-to-file naming and can cause `POST /api/lodgings` and `PUT /api/lodgings/{hotel}` to fail with `500` because the class cannot be autoloaded.

The update validator also concatenates the route-bound `Hotel` model into a string-based `unique` rule instead of using `$hotel->id`. Even when the class loads, unchanged-account updates can validate incorrectly or error.

**Frontend impact:** treat lodging create/update as unavailable until backend integration tests pass.

### Missing trip-request methods

Routes point to these methods:

- `PUT /api/trip-requests/{id}` → `TripRequestController::update`
- `DELETE /api/trip-requests/{id}` → `TripRequestController::destroy`

Neither method exists in `TripRequestController`. Calling either route currently results in an unhandled controller-method error (`500`).

**Frontend impact:** do not expose edit/delete trip-request actions until implemented.

### Trip accept/reject column mismatch

`PUT /api/trips/{trip}/accept` and `/reject` assign `Trip::$status`, but the `trips` migration has no `status` column. Saving against the documented schema results in a database error (`500`).

The model also declares `route_id` and `hotel_id` fillable and defines relationships, while the migration has neither column.

**Frontend impact:** do not treat accept/reject as working state transitions until the database schema and response schema are aligned.

### Transit-provider update uniqueness

The public detail route's `{transport_company}` parameter correctly binds to `$transportCompany` on the locked Laravel version because implicit binding falls back to the snake-case name.

The update route, however, supplies `{transportCompany}`, while `TransportDataValidator` explicitly reads `transport_company`. Its unique rule consequently does not exclude the current company and may reject an unchanged `company_account` with `422`.

**Frontend impact:** detail reads have the normal `200`/implicit `404` contract. On update, send a genuinely changed, unused `company_account` until the validator reads the correct route parameter/model ID.

## Authorization and data exposure

### No role middleware

No route checks `user_type`, Sanctum token abilities, policies, gates, or custom roles.

- All trip CRUD routes are public, including create, update, and delete.
- Any authenticated user can create/update/delete lodgings, transit providers, and travel paths.
- Any authenticated user can accept/reject trips, update any trip-request status, and update any booking status.

The frontend may hide management controls by `role`, but that is not a security boundary. Authorization must be enforced by the backend.

### User verification fields are exposed

The `User` model hides only `password` and `remember_token`. It currently exposes `verification_code` and `verification_code_expires_at` in registration/login/profile/user responses, nested lodging/transit account responses, and the booking-status response (where notification code lazy-loads `booking.user` before serializing the booking).

**Frontend impact:** ignore these fields and never persist/display them. Backend should hide them.

### Hard-coded verification code

Registration and password-reset code generation currently use `123456`, and email sending is commented out.

**Frontend impact:** development activation/reset uses `123456`; production cannot safely ship this behavior.

The same `verification_codes` table/record shape is used for both account activation and password reset, with no purpose column or reset token. Consequently, an unexpired password-reset code can also satisfy account activation, requesting a password reset deletes any pending activation code, and code verification authorizes reset by a boolean tied only to the email. A successful password reset does not revoke existing Sanctum tokens.

## Business-rule gaps

- Booking creation does not check booking dates, trip status, remaining seats, or decrement `available_seats`.
- Booking price is the trip's total `trip_cost`; it is not multiplied by `seats_count`.
- Booking status updates have no transition guard, so accepted/rejected can overwrite any existing state, including potentially `paid`.
- Booking creation/status notification and broadcast work is not transactional. A notification failure can return `500` after the database mutation has already persisted.
- The pending-booking cleanup command later increments trip availability even though booking creation never decrements it; repeated booking/expiry cycles can inflate `available_seats`.
- After an unguarded status call changes a paid booking away from `paid`, the owner can delete it; the payment row then cascades with the booking.
- Trip-request status updates have no ownership/admin rule. Repeating `accepted` creates another trip each time.
- Trip creation accepts negative seats/cost and does not enforce `available_seats <= total_seats`.
- Hotel/transit `user_id` is accepted from the client instead of being derived from the authenticated user.
- Hotel/transit account uniqueness exists only in request validation, not as a database unique index, so concurrent requests can create duplicates.
- Payment create, booking status update, and event dispatch are not in a database transaction. `payments.booking_id` is not unique, so concurrent requests can create multiple completed payments for one booking even though a second sequential call is rejected after the first marks it paid.
- There are no pagination/filter/sort/search query parameters; all collection reads load complete tables.

## Response and infrastructure risks

- Error envelopes are inconsistent: Laravel errors omit `status`; `GET /api/user` is a bare object; trip writes use `trip` while most resources use `data`.
- `APP_DEBUG=true` in a deployed environment can leak stack traces and paths in `500` bodies.
- `.env.example` sets `BROADCAST_CONNECTION=log`; realtime events will not reach browser clients until Reverb/Pusher/etc. is configured.
- More importantly, private-channel authorization currently uses the default `web` guard while the documented REST frontend has only a Sanctum bearer token; the channel definitions do not opt into Sanctum. Bearer-authenticated Echo subscriptions therefore fail until the backend broadcast-auth route/guards are wired accordingly. See [Realtime events](realtime.md#current-blocker).
- CORS allows `*` while `supports_credentials` is true. Browser credentialed-cookie requests may be rejected by CORS rules. Bearer-token requests without credentials are the documented path.
- Logout assumes `currentAccessToken()` is non-null. Bearer-token logout works; session/cookie-auth logout can produce `500` if no current personal access token exists.

## Recommended backend stabilization order

1. Add feature tests for every route and standardized JSON exception rendering.
2. Fix missing methods, validator filename/ID handling, transit binding names, and trip schema.
3. Add policy/role enforcement before connecting admin UI actions.
4. Hide verification secrets and replace the hard-coded code/email TODOs.
5. Add booking inventory/transition transactions and idempotency for payments/status changes.
6. Version the API before changing response envelopes.
