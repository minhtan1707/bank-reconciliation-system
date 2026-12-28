# Contract: Auth API

External JSON uses snake_case.

## POST /api/v1/auth/login

**Auth**: none
**Content-Type**: application/json

```json
{
  "username": "backoffice",
  "password": "change-me"
}
```

### Success response

```json
{
  "access_token": "<jwt>",
  "token_type": "Bearer",
  "expires_in": 3600
}
```

## Protected import header

```text
Authorization: Bearer <jwt>
```

These contracts are planned. Implementation happens in a later session.
