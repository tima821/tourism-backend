# Travel paths

Travel paths map to the application's `Route` model (documented as `TravelRoute` to avoid confusion with Laravel routing). Reads are public. Writes require any valid Sanctum token; no role/ownership check exists.

## Travel-path object

```json
{
  "id": 5,
  "start_location": "Damascus",
  "end_location": "Latakia",
  "created_at": "2026-07-16T10:00:00.000000Z",
  "updated_at": "2026-07-16T10:00:00.000000Z"
}
```

## GET `/api/travel-paths`

Return every path.

**Authentication:** Public  
**Request body/query:** None

### `200 OK`

```json
{
  "status": true,
  "message": "تم جلب جميع المسارات بنجاح",
  "data": [
    {
      "id": 5,
      "start_location": "Damascus",
      "end_location": "Latakia",
      "created_at": "2026-07-16T10:00:00.000000Z",
      "updated_at": "2026-07-16T10:00:00.000000Z"
    }
  ]
}
```

No records returns `"data": []`.

## GET `/api/travel-paths/{travelRoute}`

Return one path.

**Authentication:** Public  
**Path parameter:** `travelRoute` — integer path ID  
**Request body:** None

### `200 OK`

```json
{
  "status": true,
  "data": {
    "id": 5,
    "start_location": "Damascus",
    "end_location": "Latakia",
    "created_at": "2026-07-16T10:00:00.000000Z",
    "updated_at": "2026-07-16T10:00:00.000000Z"
  }
}
```

### `404 Not Found`

Missing IDs use the [implicit model-not-found body](../errors.md#implicit-model-not-found-404), naming `App\\Models\\Route`.

## POST `/api/travel-paths`

Create a path.

**Authentication:** Bearer token

### Request fields

| Field | Type | Required | Validation |
|---|---|---:|---|
| `start_location` | string | yes | Maximum 100. |
| `end_location` | string | yes | Maximum 100. |

```json
{
  "start_location": "Damascus",
  "end_location": "Latakia"
}
```

### `201 Created`

```json
{
  "status": true,
  "message": "تم إضافة المسار بنجاح",
  "data": {
    "start_location": "Damascus",
    "end_location": "Latakia",
    "updated_at": "2026-07-16T10:00:00.000000Z",
    "created_at": "2026-07-16T10:00:00.000000Z",
    "id": 5
  }
}
```

### Failure responses

| Status | When | Body |
|---|---|---|
| `401` | Token missing/invalid | [Standard unauthenticated body](../errors.md#unauthenticated-401) |
| `422` | Validation fails | [Standard validation body](../errors.md#validation-error-422) |

Representative body:

```json
{
  "message": "يرجى تحديد نقطة انطلاق الرحلة. (and 1 more error)",
  "errors": {
    "start_location": [
      "يرجى تحديد نقطة انطلاق الرحلة."
    ],
    "end_location": [
      "يرجى تحديد وجهة الرحلة."
    ]
  }
}
```

## PUT `/api/travel-paths/{travelRoute}`

Replace both locations. Both fields are required.

**Authentication:** Bearer token  
**Path parameter:** `travelRoute` — integer path ID

Request fields and JSON are identical to create.

### `200 OK`

```json
{
  "status": true,
  "message": "تم تحديث بيانات المسار بنجاح",
  "data": {
    "id": 5,
    "start_location": "Damascus",
    "end_location": "Tartus",
    "created_at": "2026-07-16T10:00:00.000000Z",
    "updated_at": "2026-07-16T11:00:00.000000Z"
  }
}
```

### Failure responses

| Status | When | Body |
|---|---|---|
| `401` | Token missing/invalid | [Standard unauthenticated body](../errors.md#unauthenticated-401) |
| `404` | Path ID not found | [Implicit model-not-found body](../errors.md#implicit-model-not-found-404) |
| `422` | Either field is missing/invalid | [Standard validation body](../errors.md#validation-error-422) |

## DELETE `/api/travel-paths/{travelRoute}`

Delete a path.

**Authentication:** Bearer token  
**Path parameter:** `travelRoute` — integer path ID  
**Request body:** None

### `200 OK`

```json
{
  "status": true,
  "message": "تم حذف المسار من النظام"
}
```

### Failure responses

| Status | When | Body |
|---|---|---|
| `401` | Token missing/invalid | [Standard unauthenticated body](../errors.md#unauthenticated-401) |
| `404` | Path ID not found | [Implicit model-not-found body](../errors.md#implicit-model-not-found-404) |
| `500` | An unexpected database/runtime failure occurs | Environment-dependent server error |

The committed `route_stopes.route_id` foreign key uses `ON DELETE CASCADE`.
Deleting a travel path therefore also deletes all of its route-stop rows; it
does not fail merely because those stops exist. The current trips migration has
no `route_id` foreign key.
