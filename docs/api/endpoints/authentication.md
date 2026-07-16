# Authentication and current-user API

This document describes the behavior implemented by `routes/api.php`, `AuthController`, the authentication form requests, the `User` model, and Laravel Sanctum.

## Contract summary

- Base path: `/api`. For example, the register URL is `{APP_URL}/api/register`.
- Media type: send `Accept: application/json`. Send `Content-Type: application/json` on requests with a JSON body.
- Public endpoints do not require a token.
- Protected endpoints accept `Authorization: Bearer <token>` through `auth:sanctum`.
- No endpoint in this document applies a role/`user_type` check. Any authenticated user can call `/user`, `/profile`, and `/logout`.
- Tokens are created with Sanctum's default wildcard ability (`*`), and `config/sanctum.php` sets no expiration. They therefore remain valid until deleted/revoked, subject to deployment configuration.
- Dates shown below are representative. Eloquent date serialization normally uses UTC ISO-8601 strings; the two verification fields on `User` are not cast and can use the database timestamp format.

### Standard headers

| Header | Required | Value |
|---|---:|---|
| `Accept` | Recommended for every request | `application/json` |
| `Content-Type` | Yes for JSON request bodies | `application/json` |
| `Authorization` | Only on protected endpoints | `Bearer <token returned by login>` |

### Serialized user object

The register, login, current-user, and profile responses serialize `App\Models\User`. Only `password` and `remember_token` are hidden.

| Field | JSON type | Nullable | Notes |
|---|---|---:|---|
| `id` | integer | No | Database user ID. |
| `username` | string | No | Maximum database length: 100. |
| `user_type` | string | No | Registration forces `customer`. The database accepts any string up to 50 characters; `admin` is also used by `AdminSeeder`. |
| `email` | string | No | Unique; maximum database length: 100. |
| `email_verified_at` | string | Yes | This flow never updates it; account activation instead changes `status`. |
| `phone` | string | Yes | Maximum 20 characters. |
| `status` | string | No | Registration sets `pending`; account verification sets `active`. Login requires the exact value `active`. |
| `verification_code` | integer or string | Yes | Exposed by the model. The just-created register response holds the assigned integer `123456`; models loaded back from the string database column normally return `"123456"`. |
| `verification_code_expires_at` | string | Yes | Exposed by the model. The register response holds an in-memory datetime and normally emits ISO-8601; models loaded back from the uncast database column normally emit `YYYY-MM-DD HH:MM:SS`. This field is not used when a submitted code is checked. |
| `created_at` | string | Yes | Eloquent timestamp. |
| `updated_at` | string | Yes | Eloquent timestamp. |

Representative user:

```json
{
  "id": 17,
  "username": "sara",
  "user_type": "customer",
  "email": "sara@example.com",
  "email_verified_at": null,
  "phone": "+963900000000",
  "status": "active",
  "verification_code": "123456",
  "verification_code_expires_at": "2026-07-16 09:15:00",
  "created_at": "2026-07-16T09:00:00.000000Z",
  "updated_at": "2026-07-16T09:03:00.000000Z"
}
```

The presence of `verification_code` in client responses is the current implementation, but clients should not depend on it; see [source-code caveats](#source-code-caveats).

## POST `/api/register`

Creates a pending customer account and a 15-minute verification-code record.

**Authentication:** public.  
**Role:** none. The server always assigns `user_type: "customer"`.  
**Path/query parameters:** none.

### Request body

| Field | JSON type | Required | Validation and behavior |
|---|---|---:|---|
| `username` | string | Yes | `required|string|max:100` |
| `email` | string | Yes | `required|email|unique:users,email`. There is no validation `max` despite the database limit of 100. |
| `password` | string | Yes | `required|min:8|confirmed`. A string rule is not implemented, so clients must still send a string to avoid undefined/server-error behavior. |
| `password_confirmation` | string | Yes in practice | Required by `confirmed` and must match `password`. It is not persisted. |
| `phone` | string or null | No | `nullable|string|max:20` |

Unknown fields, including client-supplied `user_type` and `status`, are not copied into the created user.

```json
{
  "username": "sara",
  "email": "sara@example.com",
  "password": "StrongPass123",
  "password_confirmation": "StrongPass123",
  "phone": "+963900000000"
}
```

### Success — `201 Created`

```json
{
  "status": true,
  "message": "تم إنشاء الحساب، يرجى تفعيل الحساب عبر الكود المرسل لإيميلك",
  "user": {
    "username": "sara",
    "email": "sara@example.com",
    "phone": "+963900000000",
    "user_type": "customer",
    "status": "pending",
    "verification_code": 123456,
    "verification_code_expires_at": "2026-07-16T09:15:00.000000Z",
    "updated_at": "2026-07-16T09:00:00.000000Z",
    "created_at": "2026-07-16T09:00:00.000000Z",
    "id": 17
  }
}
```

The property order is illustrative and must not be treated as a contract.

### Failure — `422 Unprocessable Content`

Validation uses Laravel's standard error envelope:

```json
{
  "message": "حقل البريد الإلكتروني إلزامي.",
  "errors": {
    "email": [
      "حقل البريد الإلكتروني إلزامي."
    ]
  }
}
```

Possible field messages:

| Field/rule | Exact message |
|---|---|
| `username.required` | `حقل اسم المستخدم إلزامي.` |
| `username.string` | `اسم المستخدم يجب أن يكون نصاً.` |
| `username.max` | `اسم المستخدم لا يجب أن يتجاوز 100 حرف.` |
| `email.required` | `حقل البريد الإلكتروني إلزامي.` |
| `email.email` | `البريد الإلكتروني غير صحيح.` |
| `email.unique` | `هذا البريد الإلكتروني مسجل بالفعل.` |
| `password.required` | `حقل كلمة المرور إلزامي.` |
| `password.min` | `كلمة المرور يجب أن تكون 8 أحرف على الأقل.` |
| `password.confirmed` | `كلمة المرور غير متطابقة.` |
| `phone.string` | `رقم الهاتف يجب أن يكون نصاً.` |
| `phone.max` | `رقم الهاتف لا يجب أن يتجاوز 20 حرف.` |

### Other possible failure

- `500`: database failures can occur. There is no controller-defined 500 envelope. User creation and verification-code creation are not wrapped in one transaction, so a late failure can leave a user created without a usable code.

## POST `/api/verify-account`

Activates a user when a non-expired matching record exists in `verification_codes`.

**Authentication:** public.  
**Role:** none.  
**Path/query parameters:** none.

### Request body

| Field | JSON type | Required | Validation and behavior |
|---|---|---:|---|
| `email` | string | Yes | `required|email|exists:users,email` |
| `code` | number or numeric string | Yes | `required|numeric`; must equal a code for this email whose `expire_at` is later than server time. |

```json
{
  "email": "sara@example.com",
  "code": "123456"
}
```

### Success — `200 OK`

```json
{
  "status": true,
  "message": "تم تفعيل حسابك بنجاح، يمكنك الآن تسجيل الدخول"
}
```

The endpoint sets `users.status` to `active` and deletes every verification-code row for that email. It does not issue a token.

### Explicit failure — `422 Unprocessable Content`

Returned when no matching unexpired code exists:

```json
{
  "status": false,
  "message": "الكود غير صحيح، يرجى المحاولة مرة أخرى"
}
```

This has the same HTTP status as validation failures but a different body shape.

### Validation failure — `422 Unprocessable Content`

```json
{
  "message": "هذا البريد غير مسجل لدينا.",
  "errors": {
    "email": [
      "هذا البريد غير مسجل لدينا."
    ]
  }
}
```

| Field/rule | Exact message |
|---|---|
| `email.required` | `يرجى إدخال البريد الإلكتروني.` |
| `email.email` | `The email field must be a valid email address.` (Laravel default, application locale `en`) |
| `email.exists` | `هذا البريد غير مسجل لدينا.` |
| `code.required` | `حقل الكود إلزامي.` |
| `code.numeric` | `يجب أن يكون الكود أرقاماً فقط.` |

### Other possible failure

- `500`: unexpected database failures; no controller-defined 500 response body.

## POST `/api/login`

Checks credentials, requires an active account, and creates a new Sanctum personal access token named `auth_token`.

**Authentication:** public.  
**Role:** none; all `user_type` values can log in if `status === "active"`.  
**Path/query parameters:** none.

### Request body

| Field | JSON type | Required | Validation |
|---|---|---:|---|
| `email` | string | Yes | `required|string|email` |
| `password` | string | Yes | `required|string` |

```json
{
  "email": "sara@example.com",
  "password": "StrongPass123"
}
```

### Success — `200 OK`

```json
{
  "status": true,
  "message": "تم تسجيل الدخول بنجاح",
  "user": {
    "id": 17,
    "username": "sara",
    "user_type": "customer",
    "email": "sara@example.com",
    "email_verified_at": null,
    "phone": "+963900000000",
    "status": "active",
    "verification_code": "123456",
    "verification_code_expires_at": "2026-07-16 09:15:00",
    "created_at": "2026-07-16T09:00:00.000000Z",
    "updated_at": "2026-07-16T09:03:00.000000Z"
  },
  "token": "17|exampleSanctumPlainTextToken",
  "role": "customer"
}
```

`role` duplicates `user.user_type`. Treat `token` as an opaque string and store it securely. Each successful login creates another token; it does not revoke earlier tokens.

### Explicit failure — `401 Unauthorized`

Unknown email or wrong password:

```json
{
  "status": false,
  "message": "البريد الإلكتروني أو كلمة المرور غير صحيحة"
}
```

### Explicit failure — `403 Forbidden`

Credentials are correct, but `user.status` is not exactly `active`:

```json
{
  "status": false,
  "message": "حسابك غير مفعل، يرجى إدخال كود التحقق أولاً"
}
```

### Validation failure — `422 Unprocessable Content`

```json
{
  "message": "حقل كلمة المرور إلزامي.",
  "errors": {
    "password": [
      "حقل كلمة المرور إلزامي."
    ]
  }
}
```

| Field/rule | Exact message |
|---|---|
| `email.required` | `حقل البريد الإلكتروني إلزامي.` |
| `email.string` | `The email field must be a string.` (Laravel default, application locale `en`) |
| `email.email` | `البريد الإلكتروني غير صحيح.` |
| `password.required` | `حقل كلمة المرور إلزامي.` |
| `password.string` | `كلمة المرور يجب أن تكون نصاً.` |

### Other possible failure

- `500`: token persistence or database failure; no controller-defined 500 response body.

## POST `/api/forget-password`

Deletes all existing verification-code records for the email and creates a new 15-minute password-reset code.

**Authentication:** public.  
**Role:** none.  
**Path/query parameters:** none.

### Request body

| Field | JSON type | Required | Validation |
|---|---|---:|---|
| `email` | string | Yes | `required|email|exists:users,email` |

```json
{
  "email": "sara@example.com"
}
```

### Success — `200 OK`

```json
{
  "status": true,
  "message": "تم إرسال كود إعادة التعيين بنجاح، الكود صالح لمدة 15 دقيقة."
}
```

### Failure — `422 Unprocessable Content`

```json
{
  "message": "هذا البريد الإلكتروني غير مسجل لدينا.",
  "errors": {
    "email": [
      "هذا البريد الإلكتروني غير مسجل لدينا."
    ]
  }
}
```

| Field/rule | Exact message |
|---|---|
| `email.required` | `البريد الإلكتروني مطلوب.` |
| `email.email` | `يجب أن يكون البريد الإلكتروني صالحاً.` |
| `email.exists` | `هذا البريد الإلكتروني غير مسجل لدينا.` |

### Other possible failure

- `500`: unexpected database failure; no controller-defined 500 response body.

## POST `/api/verify-code`

Marks a matching non-expired verification-code record as verified. This is step 2 of the password-reset flow.

**Authentication:** public.  
**Role:** none.  
**Path/query parameters:** none.

### Request body

| Field | JSON type | Required | Validation and behavior |
|---|---|---:|---|
| `email` | string | Yes | `required|email|exists:users,email` |
| `code` | number or numeric string | Yes | `required|numeric`; must match a row for the email and be unexpired. |

```json
{
  "email": "sara@example.com",
  "code": "123456"
}
```

### Success — `200 OK`

```json
{
  "status": true,
  "message": "تم التحقق من الكود بنجاح، يمكنك الآن تعيين كلمة مرور جديدة"
}
```

No reset token is returned. Authorization for the next step is stored only in the database row.

### Explicit failure — `400 Bad Request`

No matching unexpired code:

```json
{
  "status": false,
  "message": "الكود غير صحيح أو انتهت صلاحيته"
}
```

### Validation failure — `422 Unprocessable Content`

Uses the same rules, standard envelope, and field messages documented for [`POST /api/verify-account`](#post-apiverify-account).

### Other possible failure

- `500`: unexpected database failure; no controller-defined 500 response body.

## POST `/api/reset-password`

Changes the password if an unexpired verification-code row for the email has previously been marked `verified`.

**Authentication:** public.  
**Role:** none.  
**Path/query parameters:** none.

### Request body

| Field | JSON type | Required | Validation |
|---|---|---:|---|
| `email` | string | Yes | `required|email|exists:users,email` |
| `password` | string | Yes | `required|string|min:8|confirmed` |
| `password_confirmation` | string | Yes in practice | Required by `confirmed`; must match `password`. |

The verification `code` is deliberately not accepted here; the server relies on the state set by `/verify-code`.

```json
{
  "email": "sara@example.com",
  "password": "NewStrongPass123",
  "password_confirmation": "NewStrongPass123"
}
```

### Success — `200 OK`

```json
{
  "status": true,
  "message": "تم إعادة تعيين كلمة المرور بنجاح"
}
```

The matching verified code record is deleted. Existing Sanctum tokens are not revoked.

### Explicit failure — `403 Forbidden`

There is no verified, unexpired code row for this email:

```json
{
  "status": false,
  "message": "لم يتم التحقق من الكود بعد، أو الطلب غير مصرح به"
}
```

### Validation failure — `422 Unprocessable Content`

```json
{
  "message": "تأكيد كلمة المرور غير مطابق.",
  "errors": {
    "password": [
      "تأكيد كلمة المرور غير مطابق."
    ]
  }
}
```

| Field/rule | Exact message |
|---|---|
| `email.required` | `البريد الإلكتروني مطلوب.` |
| `email.email` | `يجب أن يكون البريد الإلكتروني صالحاً.` |
| `email.exists` | `هذا البريد الإلكتروني غير مسجل لدينا.` |
| `password.required` | `كلمة المرور مطلوبة.` |
| `password.string` | `كلمة المرور يجب أن تكون نصاً.` |
| `password.min` | `كلمة المرور يجب أن تكون 8 أحرف على الأقل.` |
| `password.confirmed` | `تأكيد كلمة المرور غير مطابق.` |

### Other possible failure

- `500`: password update or database failure; no controller-defined 500 response body.

## GET `/api/user`

Returns the authenticated user directly. This route is an inline route closure, not `UserController`.

**Authentication:** Sanctum Bearer token required.  
**Role:** none.  
**Headers:** standard headers plus `Authorization`.  
**Path/query/body parameters:** none.

### Success — `200 OK`

Unlike `/profile`, this response has no `status`, `user`, or `role` wrapper.

```json
{
  "id": 17,
  "username": "sara",
  "user_type": "customer",
  "email": "sara@example.com",
  "email_verified_at": null,
  "phone": "+963900000000",
  "status": "active",
  "verification_code": "123456",
  "verification_code_expires_at": "2026-07-16 09:15:00",
  "created_at": "2026-07-16T09:00:00.000000Z",
  "updated_at": "2026-07-16T09:03:00.000000Z"
}
```

### Failure — `401 Unauthorized`

Missing, malformed, revoked, or unknown token:

```json
{
  "message": "Unauthenticated."
}
```

## GET `/api/profile`

Returns the authenticated user in the application's authentication envelope.

**Authentication:** Sanctum Bearer token required.  
**Role:** none.  
**Headers:** standard headers plus `Authorization`.  
**Path/query/body parameters:** none.

### Success — `200 OK`

```json
{
  "status": true,
  "user": {
    "id": 17,
    "username": "sara",
    "user_type": "customer",
    "email": "sara@example.com",
    "email_verified_at": null,
    "phone": "+963900000000",
    "status": "active",
    "verification_code": "123456",
    "verification_code_expires_at": "2026-07-16 09:15:00",
    "created_at": "2026-07-16T09:00:00.000000Z",
    "updated_at": "2026-07-16T09:03:00.000000Z"
  },
  "role": "customer"
}
```

`role` is the same value as `user.user_type`.

### Failure — `401 Unauthorized`

```json
{
  "message": "Unauthenticated."
}
```

## POST `/api/logout`

Deletes only the Sanctum access token used for this request.

**Authentication:** Sanctum Bearer token required.  
**Role:** none.  
**Headers:** standard headers plus `Authorization`.  
**Path/query/body parameters:** none; use an empty body.

### Request

```http
POST /api/logout HTTP/1.1
Accept: application/json
Authorization: Bearer 17|exampleSanctumPlainTextToken
```

### Success — `200 OK`

```json
{
  "status": true,
  "message": "تم تسجيل الخروج بنجاح"
}
```

The token immediately becomes unusable. Tokens created by other logins remain valid.

### Failure — `401 Unauthorized`

```json
{
  "message": "Unauthenticated."
}
```

### Other possible failure

- `500`: `logout` unconditionally calls `currentAccessToken()->delete()`. It works for Bearer-token authentication, but a Sanctum stateful-cookie request uses a transient/non-personal token rather than a deletable personal access-token model and can therefore trigger a method error. Use the documented Bearer token.

## Shared framework behavior

### Validation envelope

All form-request and `Request::validate` failures return `422` before the controller continues:

```json
{
  "message": "First validation error message.",
  "errors": {
    "field": [
      "Validation message for this field."
    ]
  }
}
```

- There is no `status` key in this framework validation body.
- `message` is Laravel's summary/first validation error; multiple invalid fields can appear in `errors`.
- With the configured English application locale, validation rules without custom messages use Laravel's English defaults.

### Authentication envelope

Sanctum authentication failure on protected endpoints is `401`:

```json
{
  "message": "Unauthenticated."
}
```

Send `Accept: application/json` so framework exceptions are negotiated as JSON.

### Unexpected server errors

The application does not customize exception rendering. No stable 500 response schema is defined: production normally returns a generic JSON message while `APP_DEBUG=true` can expose exception metadata and a stack trace. Frontends should show a generic failure state and must not parse debug-only fields.

## Recommended frontend flow

1. Register, then show the verification-code screen.
2. Call `verify-account`; after `200`, call `login`.
3. Persist the returned token and send it as a Bearer token.
4. Hydrate session state from either `profile` (wrapped response) or `user` (raw response), accounting for their different shapes.
5. For password reset, call `forget-password`, then `verify-code`, then `reset-password`.
6. On a protected endpoint's `401`, clear the local session. Handle `403` separately because it can mean correct credentials on an inactive account.

## Source-code caveats

- Verification and reset codes are hard-coded to `123456`. Email sending is commented out.
- Registration exposes the fixed code and its expiry through the serialized `User` because those fields are fillable and not hidden. Login, `/user`, and `/profile` expose them again.
- `verify-account` checks `verification_codes.expire_at`, not `users.verification_code_expires_at`. The duplicate fields on `users` are never cleared when the account is activated.
- Account activation and password reset share the same `verification_codes` table. `verify-account` does not distinguish an account-activation code from a reset code; any matching unexpired code can activate the user. `forget-password` also deletes an outstanding activation code.
- `verify-code` records authorization only as a database boolean. It returns no scoped, single-use reset token. `reset-password` needs only the email and a verified unexpired row.
- Public auth endpoints have no endpoint-specific rate limiting or brute-force lockout in application code.
- Registration validates no maximum email length even though the database column is 100 characters, and its password rules omit `string`.
- Account activation updates `status` but never `email_verified_at`.
- Password reset does not revoke existing Sanctum tokens.
- Sanctum's configured token expiration is `null`; successful repeated logins accumulate tokens until explicitly revoked.
- No role middleware is applied to these routes. Frontend role-based navigation is presentation logic, not proof of backend authorization.
