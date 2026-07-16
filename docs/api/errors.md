# Errors and HTTP statuses

The API uses both application-controlled JSON errors and Laravel framework errors. Always branch on the HTTP status first.

## Status summary

| Status | Meaning in this API |
|---|---|
| `200 OK` | Read, update, delete, login, verification, logout, or payment succeeded. |
| `201 Created` | Registration or a resource creation succeeded. |
| `400 Bad Request` | A business rule failed (for example invalid reset code or paying before booking acceptance). |
| `401 Unauthorized` | Missing/invalid bearer token or invalid login credentials. |
| `403 Forbidden` | Authenticated but disallowed by an ownership/account-state rule. |
| `404 Not Found` | Explicit lookup failed or implicit route-model binding could not find a record. |
| `422 Unprocessable Content` | Form validation failed or a documented business constraint failed. |
| `500 Internal Server Error` | Unhandled application/database/configuration problem. Treat the body as environment-dependent. |

## Validation error (`422`)

Form requests and `$request->validate()` use Laravel's JSON validation shape when `Accept: application/json` is sent:

```json
{
  "message": "حقل البريد الإلكتروني إلزامي. (and 1 more error)",
  "errors": {
    "email": [
      "حقل البريد الإلكتروني إلزامي."
    ],
    "password": [
      "حقل كلمة المرور إلزامي."
    ]
  }
}
```

The top-level `message` is generated from the first validation failure and can change when field order or locale changes. Render `errors[field]` and do not parse `message`.

Validation responses do **not** include `"status": false` unless a controller creates the response manually.

## Unauthenticated (`401`)

Protected endpoint without a usable Sanctum token:

```json
{
  "message": "Unauthenticated."
}
```

An expired/revoked/unknown token has the same result. Sanctum token expiration is currently `null`, so issued personal access tokens do not expire automatically.

## Implicit model not found (`404`)

Endpoints using typed route-model binding (`{trip}`, `{hotel}`, `{travelRoute}`, and the snake-case `{transport_company}` route resolved for `$transportCompany`) fail before the controller if the ID does not exist. The JSON body is rendered by Laravel and can be shortened in production. A representative body is:

```json
{
  "message": "No query results for model [App\\Models\\Trip] 999."
}
```

Endpoints doing manual `find()` calls instead return the exact application bodies shown in their endpoint documentation.

## Method or route not found

Wrong URL:

```json
{
  "message": "The route api/example could not be found."
}
```

Wrong HTTP verb normally produces `405 Method Not Allowed`; its framework-generated message is not a stable application contract.

## Application business errors

Application-controlled errors generally look like:

```json
{
  "status": false,
  "message": "Arabic explanation"
}
```

Each endpoint page lists every explicit status/message pair.

## Server errors (`500`)

The response body depends on `APP_DEBUG`:

- With debugging disabled, expect a generic JSON error such as `{"message":"Server Error"}`.
- With debugging enabled, Laravel may include exception, file, line, and trace data. Never display this detail to end users.

The frontend should show a retry/support state and log a correlation-friendly client timestamp and request path. Do not depend on a particular `500` body.
