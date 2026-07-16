# Lodgings

Lodgings map to the `Hotel` model. Reads are public. Create, update, and delete require a Sanctum bearer token, but the code performs no role, ownership, or ability check.

## Hotel object

```json
{
  "id": 4,
  "hotel_name": "Damascus Rose Hotel",
  "hotel_account": "damascus-rose",
  "location": "Damascus",
  "hotel_status": "active",
  "user_id": 7,
  "created_at": "2026-07-16T10:00:00.000000Z",
  "updated_at": "2026-07-16T10:00:00.000000Z"
}
```

See [Data models](../data-models.md#hotel-lodging) for field details.

## GET `/api/lodgings`

Return every hotel, including its creator account.

**Authentication:** Public  
**Request body:** None  
**Query parameters:** None

### `200 OK`

```json
{
  "status": true,
  "message": "تم جلب سجلات الفنادق بنجاح",
  "data": [
    {
      "id": 4,
      "hotel_name": "Damascus Rose Hotel",
      "hotel_account": "damascus-rose",
      "location": "Damascus",
      "hotel_status": "active",
      "user_id": 7,
      "created_at": "2026-07-16T10:00:00.000000Z",
      "updated_at": "2026-07-16T10:00:00.000000Z",
      "creator_account": {
        "id": 7,
        "username": "hotel.manager",
        "user_type": "customer",
        "email": "manager@example.com",
        "email_verified_at": null,
        "phone": "+963900000000",
        "status": "active",
        "verification_code": null,
        "verification_code_expires_at": null,
        "created_at": "2026-07-15T09:00:00.000000Z",
        "updated_at": "2026-07-15T09:15:00.000000Z"
      }
    }
  ]
}
```

No records is still `200` with `"data": []`.

## GET `/api/lodgings/{hotel}`

Return one hotel with its creator account.

**Authentication:** Public  
**Path parameter:** `hotel` — integer hotel ID  
**Request body:** None

### `200 OK`

```json
{
  "status": true,
  "data": {
    "id": 4,
    "hotel_name": "Damascus Rose Hotel",
    "hotel_account": "damascus-rose",
    "location": "Damascus",
    "hotel_status": "active",
    "user_id": 7,
    "created_at": "2026-07-16T10:00:00.000000Z",
    "updated_at": "2026-07-16T10:00:00.000000Z",
    "creator_account": {
      "id": 7,
      "username": "hotel.manager",
      "user_type": "customer",
      "email": "manager@example.com",
      "email_verified_at": null,
      "phone": "+963900000000",
      "status": "active",
      "verification_code": null,
      "verification_code_expires_at": null,
      "created_at": "2026-07-15T09:00:00.000000Z",
      "updated_at": "2026-07-15T09:15:00.000000Z"
    }
  }
}
```

### `404 Not Found`

Missing IDs fail through route-model binding. See the [implicit `404` body](../errors.md#implicit-model-not-found-404).

## POST `/api/lodgings`

Create a hotel.

**Authentication:** Bearer token  
**Content-Type:** `application/json`

### Request fields

| Field | Type | Required | Validation |
|---|---|---:|---|
| `hotel_name` | string | yes | Maximum 100 characters. |
| `hotel_account` | string | yes | Maximum 100; unique in `hotels.hotel_account` at request-validation layer. |
| `location` | string | yes | Maximum 150. |
| `hotel_status` | string | yes | Maximum 50; no allowed-value enum. |
| `user_id` | integer | yes | Must exist in `users.id`. Not automatically taken from the token. |

```json
{
  "hotel_name": "Damascus Rose Hotel",
  "hotel_account": "damascus-rose",
  "location": "Damascus",
  "hotel_status": "active",
  "user_id": 7
}
```

### `201 Created`

```json
{
  "status": true,
  "message": "تم إدراج الفندق بنجاح في النظام",
  "data": {
    "hotel_name": "Damascus Rose Hotel",
    "hotel_account": "damascus-rose",
    "location": "Damascus",
    "hotel_status": "active",
    "user_id": 7,
    "updated_at": "2026-07-16T10:00:00.000000Z",
    "created_at": "2026-07-16T10:00:00.000000Z",
    "id": 4
  }
}
```

### Failure responses

| Status | When | Body |
|---|---|---|
| `401` | Token missing/invalid | [Standard unauthenticated body](../errors.md#unauthenticated-401) |
| `422` | Any field rule fails, including duplicate account or unknown `user_id` | [Standard validation body](../errors.md#validation-error-422) |
| `500` | Current validator autoload mismatch is triggered | Environment-dependent; see [known issues](../known-issues.md#lodging-validator-filename) |

Representative duplicate error:

```json
{
  "message": "The hotel account has already been taken.",
  "errors": {
    "hotel_account": [
      "The hotel account has already been taken."
    ]
  }
}
```

## PUT `/api/lodgings/{hotel}`

Replace all validated hotel fields. Despite using `PUT`, all five body fields are required.

**Authentication:** Bearer token  
**Path parameter:** `hotel` — integer hotel ID

Request fields and JSON are identical to create.

### `200 OK`

```json
{
  "status": true,
  "message": "تم تحديث بيانات الفندق بنجاح",
  "data": {
    "id": 4,
    "hotel_name": "Damascus Rose Hotel Downtown",
    "hotel_account": "damascus-rose",
    "location": "Damascus - Old City",
    "hotel_status": "active",
    "user_id": 7,
    "created_at": "2026-07-16T10:00:00.000000Z",
    "updated_at": "2026-07-16T11:00:00.000000Z"
  }
}
```

### Failure responses

| Status | When | Body |
|---|---|---|
| `401` | Token missing/invalid | [Standard unauthenticated body](../errors.md#unauthenticated-401) |
| `404` | Hotel ID not found | [Implicit model-not-found body](../errors.md#implicit-model-not-found-404) |
| `422` | Missing/invalid fields or account uniqueness failure | [Standard validation body](../errors.md#validation-error-422) |
| `500` | Validator filename/unique-ignore mismatch triggers an unhandled error | Environment-dependent; see [known issues](../known-issues.md#lodging-validator-filename) |

## DELETE `/api/lodgings/{hotel}`

Delete the hotel.

**Authentication:** Bearer token  
**Path parameter:** `hotel` — integer hotel ID  
**Request body:** None

### `200 OK`

```json
{
  "status": true,
  "message": "تم حذف الفندق وإلغاء قيوده من قاعدة البيانات"
}
```

### Failure responses

| Status | When | Body |
|---|---|---|
| `401` | Token missing/invalid | [Standard unauthenticated body](../errors.md#unauthenticated-401) |
| `404` | Hotel ID not found | [Implicit model-not-found body](../errors.md#implicit-model-not-found-404) |
| `500` | An unexpected database/runtime failure occurs | Environment-dependent server error |

Deletion has no ownership or role check and no soft-delete behavior. No
committed foreign key points to `hotels`; the model's trip relationship expects
a `trips.hotel_id` column that the current trips migration does not create.
