# CURL test steps

Use this file to verify the running Bank Reconciliation APIs. Commands were checked against the local services on 2026-12-29.

Run every command from the repository root.

## 1. Start the system

1. Install dependencies:

```bash
npm install
```

2. Create `.env` from the example file.

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

macOS / Linux:

```bash
cp .env.example .env
```

3. Start PostgreSQL:

```bash
docker compose up -d postgres
```

4. Start both services in separate terminals:

```bash
npm run start:dev:transaction-service
npm run start:dev:import-service
```

Local credentials and tokens from `.env.example`:

| Name | Value |
|------|-------|
| Login username | `backoffice` |
| Login password | `change-me` |
| Internal token | `change-me-internal-token` |
| Import service | `http://localhost:3000` |
| Transaction service | `http://localhost:3001` |

On Windows PowerShell, call `curl.exe`. Do not use `curl`, because PowerShell aliases it to `Invoke-WebRequest`.

PowerShell also strips JSON quotes. Save each JSON body to a file, then send that file with `--data-binary`.

## 2. Sample import files

CSV file: `samples/transactions.csv`

```text
date,content,amount,type
21/03/2020 10:20:11,Any text there,+100.000,Deposit
20/03/2020 20:20:11,Any text there,-50.000,Withdraw
20/03/2020 20:20:11,Any text there,-30.000,Withdraw
20/03/2020 20:20:11,Any text there,+1250.000,Deposit
20/03/2020 20:20:11,Any text there,+50.000,Deposit
22/03/2020 20:20:11,Any text there,-670.000,Withdraw
11/03/2020 20:20:11,Any text there,-50.000,Withdraw
05/03/2020 20:20:11,Any text there,-50.000,Withdraw
```

Excel file: `samples/transactions.xlsx`

The Excel file uses the same four columns and the first two sample rows.

## 3. Health checks

### 3.1 Import service health

```bash
curl -X GET "http://localhost:3000/api/v1/health" \
  -H "Accept: application/json"
```

Expected HTTP status: `200`

```json
{
  "status": "ok",
  "service_name": "import-service"
}
```

### 3.2 Transaction service health

```bash
curl -X GET "http://localhost:3001/api/v1/health" \
  -H "Accept: application/json"
```

Expected HTTP status: `200`

```json
{
  "status": "ok",
  "service_name": "transaction-service"
}
```

### 3.3 Inter-service health

This call makes `import-service` request `transaction-service` over HTTP.

```bash
curl -X GET "http://localhost:3000/api/v1/health/downstream" \
  -H "Accept: application/json"
```

Expected HTTP status: `200`

```json
{
  "status": "ok",
  "service_name": "transaction-service"
}
```

## 4. Login

### 4.1 Successful login

macOS / Linux / Git Bash:

```bash
curl -X POST "http://localhost:3000/api/v1/auth/login" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"backoffice\",\"password\":\"change-me\"}"
```

Windows PowerShell:

```powershell
Set-Content -Path "$env:TEMP\login.json" -Value '{"username":"backoffice","password":"change-me"}' -NoNewline
curl.exe -X POST "http://localhost:3000/api/v1/auth/login" `
  -H "Accept: application/json" `
  -H "Content-Type: application/json" `
  --data-binary "@$env:TEMP\login.json"
```

Request body:

```json
{
  "username": "backoffice",
  "password": "change-me"
}
```

Expected HTTP status: `200`

```json
{
  "access_token": "<jwt>",
  "token_type": "Bearer",
  "expires_in": 3600
}
```

Copy `access_token`. Use it as `<token>` in the protected calls below.

### 4.2 Wrong password

```bash
curl -X POST "http://localhost:3000/api/v1/auth/login" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"backoffice\",\"password\":\"wrong-password\"}"
```

Request body:

```json
{
  "username": "backoffice",
  "password": "wrong-password"
}
```

Expected HTTP status: `401`

```json
{
  "message": "Invalid username or password",
  "error": "Unauthorized",
  "statusCode": 401
}
```

### 4.3 Missing password

```bash
curl -X POST "http://localhost:3000/api/v1/auth/login" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"backoffice\"}"
```

Request body:

```json
{
  "username": "backoffice"
}
```

Expected HTTP status: `400`

```json
{
  "message": [
    "password should not be empty",
    "password must be a string"
  ],
  "error": "Bad Request",
  "statusCode": 400
}
```

## 5. Import CSV transactions

Replace `<token>` with the JWT from login.

### 5.1 Import without a token

```bash
curl -X POST "http://localhost:3000/api/v1/imports" \
  -H "Accept: application/json" \
  -F "file=@samples/transactions.csv"
```

Expected HTTP status: `401`

```json
{
  "message": "Unauthorized",
  "statusCode": 401,
  "errorCode": "missing_credentials"
}
```

### 5.2 Import with an invalid token

```bash
curl -X POST "http://localhost:3000/api/v1/imports" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI4YTdlNGNiZC0yMmI4LTQ2YjgtOGNjNS1lMzc4ODIxNDJmOTMiLCJ1c2VybmFtZSI6ImJhY2tvZmZpY2UiLCJpYXQiOjE3OTg1OTY4MzAsImV4cCI6MTc5ODYwMDQzMH0.lWJNCHSQS85A9dFLqS8qyZoTjngtg1u0ISb0Ja5K6DE" \
  -F "file=@samples/transactions.csv"
```

Expected HTTP status: `401`

```json
{
  "message": "Invalid or expired token",
  "error": "Unauthorized",
  "statusCode": 401
}
```

### 5.3 Import without a file

```bash
curl -X POST "http://localhost:3000/api/v1/imports" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token>"
```

Expected HTTP status: `400`

```json
{
  "message": "Import file is required",
  "error": "Bad Request",
  "statusCode": 400
}
```

### 5.4 Successful CSV import

Do not set `Content-Type: application/json`. CURL sets `multipart/form-data` from `-F`.

```bash
curl -X POST "http://localhost:3000/api/v1/imports" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI4YTdlNGNiZC0yMmI4LTQ2YjgtOGNjNS1lMzc4ODIxNDJmOTMiLCJ1c2VybmFtZSI6ImJhY2tvZmZpY2UiLCJpYXQiOjE3OTg1OTY4MzAsImV4cCI6MTc5ODYwMDQzMH0.lWJNCHSQS85A9dFLqS8qyZoTjngtg1u0ISb0Ja5K6DE" \
  -F "file=@samples/transactions.csv"
```

Request data:

| Field | Value |
|-------|-------|
| `file` | `samples/transactions.csv` |

Expected HTTP status: `201`

```json
{
  "import_id": "<import_id>",
  "status": "accepted",
  "file_name": "transactions.csv"
}
```

Copy `import_id`. The response returns immediately. Row inserts continue in background work.

### 5.5 Poll CSV import status

Replace `<import_id>` with the value from the accept response. If status is still `accepted` or `processing`, wait one second and call again.

```bash
curl -X GET "http://localhost:3000/api/v1/imports/4dee2db6-ce37-469c-afb6-fadc10d06965" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI4YTdlNGNiZC0yMmI4LTQ2YjgtOGNjNS1lMzc4ODIxNDJmOTMiLCJ1c2VybmFtZSI6ImJhY2tvZmZpY2UiLCJpYXQiOjE3OTg1OTY4MzAsImV4cCI6MTc5ODYwMDQzMH0.lWJNCHSQS85A9dFLqS8qyZoTjngtg1u0ISb0Ja5K6DE"
```

Expected HTTP status after processing finishes: `200`

```json
{
  "import_id": "<import_id>",
  "status": "completed",
  "file_name": "transactions.csv",
  "processed_count": 8,
  "failed_count": 0
}
```

Allowed `status` values: `accepted`, `processing`, `completed`, `failed`.

## 6. Import Excel transactions

```bash
curl -X POST "http://localhost:3000/api/v1/imports" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token>" \
  -F "file=@samples/transactions.xlsx"
```

Request data:

| Field | Value |
|-------|-------|
| `file` | `samples/transactions.xlsx` |

Expected HTTP status: `201`

```json
{
  "import_id": "<import_id>",
  "status": "accepted",
  "file_name": "transactions.xlsx"
}
```

Then poll:

```bash
curl -X GET "http://localhost:3000/api/v1/imports/<import_id>" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token>"
```

Expected HTTP status after processing finishes: `200`

```json
{
  "import_id": "<import_id>",
  "status": "completed",
  "file_name": "transactions.xlsx",
  "processed_count": 2,
  "failed_count": 0
}
```

## 7. Import status error cases

### 7.1 Status without a token

```bash
curl -X GET "http://localhost:3000/api/v1/imports/<import_id>" \
  -H "Accept: application/json"
```

Expected HTTP status: `401`

```json
{
  "message": "Unauthorized",
  "statusCode": 401,
  "errorCode": "missing_credentials"
}
```

### 7.2 Unknown import id

```bash
curl -X GET "http://localhost:3000/api/v1/imports/3f2c0d6e-8a11-4c2b-9d44-1a2b3c4d5e6f" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token>"
```

Expected HTTP status: `404`

```json
{
  "message": "Import session not found",
  "error": "Not Found",
  "statusCode": 404
}
```

## 8. Internal batch persistence

This endpoint is used by `import-service`. Direct CURL needs `x-internal-token`.

Request body:

```json
{
  "import_id": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
  "transactions": [
    {
      "occurred_at": "2020-03-21T10:20:11.000Z",
      "content": "Any text there",
      "amount": "100.000",
      "type": "Deposit",
      "source_row_number": 2
    },
    {
      "occurred_at": "2020-03-20T20:20:11.000Z",
      "content": "Any text there",
      "amount": "-50.000",
      "type": "Withdraw",
      "source_row_number": 3
    }
  ]
}
```

### 8.1 Internal batch without the token

macOS / Linux / Git Bash:

```bash
curl -X POST "http://localhost:3001/api/v1/internal/transactions/batch" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d "{\"import_id\":\"7c9e6679-7425-40de-944b-e07fc1f90ae7\",\"transactions\":[{\"occurred_at\":\"2020-03-21T10:20:11.000Z\",\"content\":\"Any text there\",\"amount\":\"100.000\",\"type\":\"Deposit\",\"source_row_number\":2},{\"occurred_at\":\"2020-03-20T20:20:11.000Z\",\"content\":\"Any text there\",\"amount\":\"-50.000\",\"type\":\"Withdraw\",\"source_row_number\":3}]}"
```

Windows PowerShell:

```powershell
Set-Content -Path "$env:TEMP\batch.json" -Value '{"import_id":"7c9e6679-7425-40de-944b-e07fc1f90ae7","transactions":[{"occurred_at":"2020-03-21T10:20:11.000Z","content":"Any text there","amount":"100.000","type":"Deposit","source_row_number":2},{"occurred_at":"2020-03-20T20:20:11.000Z","content":"Any text there","amount":"-50.000","type":"Withdraw","source_row_number":3}]}' -NoNewline
curl.exe -X POST "http://localhost:3001/api/v1/internal/transactions/batch" `
  -H "Accept: application/json" `
  -H "Content-Type: application/json" `
  --data-binary "@$env:TEMP\batch.json"
```

Expected HTTP status: `401`

```json
{
  "message": "Invalid internal service token",
  "error": "Unauthorized",
  "statusCode": 401
}
```

### 8.2 Internal batch with the token

macOS / Linux / Git Bash:

```bash
curl -X POST "http://localhost:3001/api/v1/internal/transactions/batch" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "x-internal-token: change-me-internal-token" \
  -d "{\"import_id\":\"7c9e6679-7425-40de-944b-e07fc1f90ae7\",\"transactions\":[{\"occurred_at\":\"2020-03-21T10:20:11.000Z\",\"content\":\"Any text there\",\"amount\":\"100.000\",\"type\":\"Deposit\",\"source_row_number\":2},{\"occurred_at\":\"2020-03-20T20:20:11.000Z\",\"content\":\"Any text there\",\"amount\":\"-50.000\",\"type\":\"Withdraw\",\"source_row_number\":3}]}"
```

Windows PowerShell:

```powershell
curl.exe -X POST "http://localhost:3001/api/v1/internal/transactions/batch" `
  -H "Accept: application/json" `
  -H "Content-Type: application/json" `
  -H "x-internal-token: change-me-internal-token" `
  --data-binary "@$env:TEMP\batch.json"
```

Expected HTTP status: `201`

```json
{
  "import_id": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
  "inserted_count": 2
}
```

Repeating the same request does not create extra rows for the same `import_id` and `source_row_number`. The current API still returns `inserted_count: 2` on that retry.

## 9. Confirm persisted rows

After a successful CSV import, each sample row is one `transactions` record.

```bash
docker exec bank-reconciliation-postgres psql -U reconciliation -d bank_reconciliation -c "SELECT occurred_at, content, amount, type, source_row_number FROM transactions WHERE import_id = '<import_id>' ORDER BY source_row_number;"
```

Expected sample result:

```text
      occurred_at       |    content     |  amount  |   type   | source_row_number
------------------------+----------------+----------+----------+-------------------
 2020-03-21 10:20:11+00 | Any text there |  100.000 | Deposit  |                 2
 2020-03-20 20:20:11+00 | Any text there |  -50.000 | Withdraw |                 3
 2020-03-20 20:20:11+00 | Any text there |  -30.000 | Withdraw |                 4
 2020-03-20 20:20:11+00 | Any text there | 1250.000 | Deposit  |                 5
 2020-03-20 20:20:11+00 | Any text there |   50.000 | Deposit  |                 6
 2020-03-22 20:20:11+00 | Any text there | -670.000 | Withdraw |                 7
 2020-03-11 20:20:11+00 | Any text there |  -50.000 | Withdraw |                 8
 2020-03-05 20:20:11+00 | Any text there |  -50.000 | Withdraw |                 9
```

## 10. Suggested test order

1. Health checks in section 3
2. Login in section 4.1
3. Unauthorized import in section 5.1
4. CSV import and poll in sections 5.4 and 5.5
5. Excel import and poll in section 6
6. Status error cases in section 7
7. Internal batch calls in section 8
8. Database check in section 9
