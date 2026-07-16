# Tourism Backend API

This directory is the frontend contract for the Laravel 12 API implemented in this repository. It was derived from `routes/api.php`, controllers, form requests, Eloquent models, migrations, events, and Sanctum configuration on 2026-07-16.

> Scope: all 47 project-defined routes under `/api`. Framework utility routes such as `/up`, `/sanctum/csrf-cookie`, and `/broadcasting/auth` are not counted as project API endpoints.

## Start here

- [Authentication and account recovery](endpoints/authentication.md)
- [Trips](endpoints/trips.md)
- [Trip requests](endpoints/trip-requests.md)
- [Bookings](endpoints/bookings.md)
- [Payments](endpoints/payments.md)
- [Lodgings](endpoints/lodgings.md)
- [Transit providers](endpoints/transit-providers.md)
- [Travel paths](endpoints/travel-paths.md)
- [Data models](data-models.md)
- [Errors and status codes](errors.md)
- [Realtime events](realtime.md)
- [Route coverage matrix](route-coverage.md)
- [Known backend contract risks](known-issues.md)
- [OpenAPI 3.1 definition](openapi.yaml)

## Base URL

Laravel automatically prefixes `routes/api.php` with `/api`.

```text
Local example: http://localhost:8000/api
API_BASE_URL:  {backend-origin}/api
```

No API version segment is currently present. Store the base URL in frontend environment configuration rather than hard-coding it.

## Request conventions

Send these headers on JSON requests:

```http
Accept: application/json
Content-Type: application/json
```

For an endpoint marked **Bearer token**, also send:

```http
Authorization: Bearer <token returned by POST /api/login>
```

There are no documented query parameters, pagination parameters, multipart uploads, or file endpoints in the current API.

## Response conventions

Most application-controlled responses use:

```json
{
  "status": true,
  "message": "Human-readable Arabic message when supplied",
  "data": {}
}
```

This is not a universal envelope:

- Authentication may return `user`, `token`, and `role` at the top level.
- Trip create/update responses use `trip`, not `data`.
- `GET /api/user` returns the user object directly with no `status` field.
- Laravel-generated `401`, `404`, and `422` responses normally have no boolean `status` field.
- Delete responses generally contain no `data`.

Frontend code should use the HTTP status as the primary success/failure signal, then read the documented body for that endpoint. Do not assume that every response has `data` or `message`.

## Common frontend flow

1. Register with `POST /api/register`.
2. Activate the account with `POST /api/verify-account`.
3. Log in with `POST /api/login` and persist the returned Sanctum token securely.
4. Send the bearer token on protected calls.
5. On `401`, clear the local authenticated session and return to login.
6. On `422`, display the field messages from the `errors` object.
7. Use the option endpoints before building trip-request and booking forms:
   - `GET /api/trip-request-types`
   - `GET /api/booking-types`

## Important behavioral facts

- Management endpoints are authenticated but have no role/ability check. Any valid Sanctum token currently reaches them.
- Public trip create/update/delete routes are created by `Route::apiResource('trips', ...)`; they are not inside `auth:sanctum`.
- Collection endpoints return complete arrays and are not paginated.
- Prices/amounts backed by `DECIMAL` should be treated as decimal strings in responses, not floating-point numbers.
- Datetime model casts serialize as ISO-8601 strings. Request validation accepts any date format Laravel can parse; ISO-8601 is recommended.
- Application messages are primarily Arabic. Frontend logic must never branch on message text.
- Empty collections are successful `200` responses with `data: []`.

## Minimal fetch helper

```ts
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export async function api<T>(
  path: string,
  init: RequestInit = {},
  token?: string,
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });

  const body = await response.json();
  if (!response.ok) {
    throw { status: response.status, body };
  }
  return body as T;
}
```

## Documentation accuracy

Examples show the controller contract and representative serialized records. IDs and timestamps vary. Several source-level mismatches can prevent an intended response in the current code; they are called out beside the affected endpoint and consolidated in [Known backend contract risks](known-issues.md). They are not silently normalized in this documentation.

Run the dependency-free documentation checks with:

```powershell
node docs/api/validate.mjs
```

The checker parses every fenced JSON example, verifies local Markdown link targets, checks all 47 route-matrix rows, checks all 48 OpenAPI operations, and resolves local OpenAPI component references. A full OpenAPI schema lint can additionally be run by importing `openapi.yaml` into the frontend team's preferred OpenAPI tool.
