# Contract: Import API

External JSON uses snake_case.

## POST /api/v1/imports

**Auth**: `Authorization: Bearer <jwt>` issued by `POST /api/v1/auth/login`
**Content-Type**: multipart/form-data
**Field**: `file` (`.csv`, `.xlsx`)

### Success response

```json
{
  "import_id": "uuid",
  "status": "accepted",
  "file_name": "transactions.csv"
}
```

## GET /api/v1/imports/{import_id}

```json
{
  "import_id": "uuid",
  "status": "completed",
  "processed_count": 2,
  "failed_count": 0
}
```

These contracts are planned. Immediate accept and later polling are specified in `specs/004-import-session-management`. Implementation happens in a later session.
