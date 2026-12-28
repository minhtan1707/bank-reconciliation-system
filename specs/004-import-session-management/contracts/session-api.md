# Contract: Import Session API

External JSON uses snake_case. These contracts stay stable if background execution later uses a broker or cron job.

## POST /api/v1/imports

**Auth**: `Authorization: Bearer <jwt>`
**Content-Type**: multipart/form-data
**Field**: `file`

### Immediate success response

```json
{
  "import_id": "uuid",
  "status": "accepted",
  "file_name": "transactions.csv"
}
```

## GET /api/v1/imports/{import_id}

**Auth**: `Authorization: Bearer <jwt>`

```json
{
  "import_id": "uuid",
  "status": "processing",
  "file_name": "transactions.csv",
  "processed_count": 1000,
  "failed_count": 2
}
```

Allowed `status` values: `accepted`, `processing`, `completed`, `failed`.
