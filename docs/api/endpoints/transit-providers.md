# Transit providers

Transit providers map to `TransportCompany`. Reads are public; writes require any valid Sanctum token. No role or ownership rule is enforced.

## Transit-provider object

```json
{
  "id": 3,
  "company_name": "Levant Transit",
  "company_account": "levant-transit",
  "user_id": 8,
  "created_at": "2026-07-16T10:00:00.000000Z",
  "updated_at": "2026-07-16T10:00:00.000000Z"
}
```

## GET `/api/transit-providers`

Return all companies with each registrant account.

**Authentication:** Public  
**Request body/query:** None

### `200 OK`

```json
{
  "status": true,
  "message": "تم جلب بيانات شركات النقل بنجاح",
  "data": [
    {
      "id": 3,
      "company_name": "Levant Transit",
      "company_account": "levant-transit",
      "user_id": 8,
      "created_at": "2026-07-16T10:00:00.000000Z",
      "updated_at": "2026-07-16T10:00:00.000000Z",
      "registrant_account": {
        "id": 8,
        "username": "transit.manager",
        "user_type": "customer",
        "email": "transit@example.com",
        "email_verified_at": null,
        "phone": null,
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

An empty result is `"data": []`.

## GET `/api/transit-providers/{transport_company}`

Return one company with its registrant account.

**Authentication:** Public  
**Path parameter:** `transport_company` — integer company ID  
**Request body:** None

### `200 OK`

```json
{
  "status": true,
  "data": {
    "id": 3,
    "company_name": "Levant Transit",
    "company_account": "levant-transit",
    "user_id": 8,
    "created_at": "2026-07-16T10:00:00.000000Z",
    "updated_at": "2026-07-16T10:00:00.000000Z",
    "registrant_account": {
      "id": 8,
      "username": "transit.manager",
      "user_type": "customer",
      "email": "transit@example.com",
      "email_verified_at": null,
      "phone": null,
      "status": "active",
      "verification_code": null,
      "verification_code_expires_at": null,
      "created_at": "2026-07-15T09:00:00.000000Z",
      "updated_at": "2026-07-15T09:15:00.000000Z"
    }
  }
}
```

Laravel 12 implicit binding falls back from the camel-case controller argument to the route's snake-case parameter, so `{transport_company}` correctly resolves the `TransportCompany` model.

### `404 Not Found`

A missing company uses Laravel's [implicit model-not-found body](../errors.md#implicit-model-not-found-404).

## POST `/api/transit-providers`

Create a company.

**Authentication:** Bearer token

### Request fields

| Field | Type | Required | Validation |
|---|---|---:|---|
| `company_name` | string | yes | Maximum 100. |
| `company_account` | string | yes | Maximum 100; unique at request-validation layer. |
| `user_id` | integer | yes | Must exist in `users.id`; not inferred from token. |

```json
{
  "company_name": "Levant Transit",
  "company_account": "levant-transit",
  "user_id": 8
}
```

### `201 Created`

```json
{
  "status": true,
  "message": "تم تسجيل شركة النقل بنجاح",
  "data": {
    "company_name": "Levant Transit",
    "company_account": "levant-transit",
    "user_id": 8,
    "updated_at": "2026-07-16T10:00:00.000000Z",
    "created_at": "2026-07-16T10:00:00.000000Z",
    "id": 3
  }
}
```

### Failure responses

| Status | When | Body |
|---|---|---|
| `401` | Token missing/invalid | [Standard unauthenticated body](../errors.md#unauthenticated-401) |
| `422` | Validation fails | [Standard validation body](../errors.md#validation-error-422) |

Representative validation body:

```json
{
  "message": "حساب الشركة مطلوب. (and 1 more error)",
  "errors": {
    "company_account": [
      "حساب الشركة مطلوب."
    ],
    "user_id": [
      "المدير المحدد غير موجود في النظام."
    ]
  }
}
```

## PUT `/api/transit-providers/{transportCompany}`

Replace all company fields. Every field is required.

**Authentication:** Bearer token  
**Path parameter:** `transportCompany` — integer company ID

Request fields and body are identical to create.

### `200 OK`

```json
{
  "status": true,
  "message": "تم تحديث بيانات الشركة بنجاح",
  "data": {
    "id": 3,
    "company_name": "Levant Transit Group",
    "company_account": "levant-transit-v2",
    "user_id": 8,
    "created_at": "2026-07-16T10:00:00.000000Z",
    "updated_at": "2026-07-16T11:00:00.000000Z"
  }
}
```

### Failure responses

| Status | When | Body |
|---|---|---|
| `401` | Token missing/invalid | [Standard unauthenticated body](../errors.md#unauthenticated-401) |
| `404` | Company ID not found | [Implicit model-not-found body](../errors.md#implicit-model-not-found-404) |
| `422` | Required/type/existence/uniqueness rule fails | [Standard validation body](../errors.md#validation-error-422) |

The validator looks for route parameter `transport_company`, while this route supplies `transportCompany`. Therefore it does not exclude the current row from the uniqueness check; submitting the unchanged `company_account` can return `422` as if it belonged to another company.

## DELETE `/api/transit-providers/{transportCompany}`

Delete a company.

**Authentication:** Bearer token  
**Path parameter:** `transportCompany` — integer company ID  
**Request body:** None

### `200 OK`

```json
{
  "status": true,
  "message": "تم حذف شركة النقل من قاعدة البيانات"
}
```

### Failure responses

| Status | When | Body |
|---|---|---|
| `401` | Token missing/invalid | [Standard unauthenticated body](../errors.md#unauthenticated-401) |
| `404` | Company ID not found | [Implicit model-not-found body](../errors.md#implicit-model-not-found-404) |
| `500` | Database rejects or fails the delete | Environment-dependent server error |

The migration cascades this company's `user_id` foreign key when the **user** is deleted; deleting a company does not delete the user.

## Not exposed: `getCompanyTrips`

`TransitProviderController::getCompanyTrips($id)` exists but no route points to it. It is not callable through the API and is intentionally excluded from the 47-route contract.
