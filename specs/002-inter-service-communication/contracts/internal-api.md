# Contract: Internal Transaction API

## GET /api/v1/health

Used by import-service to verify transaction-service availability.

```json
{
  "status": "ok",
  "service_name": "transaction-service"
}
```

## POST /api/v1/internal/transactions/batch

Planned persistence contract for streamed import batches.

**Header**: `x-internal-token: <INTERNAL_SERVICE_TOKEN>`

```json
{
  "import_id": "uuid",
  "transactions": [
    {
      "occurred_at": "2020-03-21T10:20:11.000Z",
      "content": "Any text there",
      "amount": "100.000",
      "type": "Deposit",
      "source_row_number": 2
    }
  ]
}
```
