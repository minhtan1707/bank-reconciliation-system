# Bank Reconciliation System

Backend system for Bank ABC. The back office imports Excel or CSV transactions through HTTP APIs. This repository is a NestJS 12 monorepo with PostgreSQL and Docker.

## Software development principles, patterns & practices

- **Spec-driven delivery**: requirements live in `specs/` before implementation.
- **SOLID and modular NestJS**: controllers handle HTTP, services handle business rules, and each service owns its boundary.
- **Two-service architecture**: `import-service` accepts files and orchestrates work; `transaction-service` persists one database record per transaction.
- **Streaming over bulk load**: import of 1 million+ rows parses CSV/Excel as a stream and writes in batches.
- **Async import sessions**: `POST /api/v1/imports` returns `import_id` immediately. Background work inserts rows. The client polls status later. Session state in the database makes retries and restart recovery possible.
- **Storage abstraction**: uploaded files are saved through a file-storage feature. Local disk is the first adapter; AWS S3 or Google Cloud Storage can replace it later.
- **Contract discipline**: external JSON uses `snake_case`; internal TypeScript uses `camelCase`.
- **Security**: clients log in, receive a JWT, and send `Authorization: Bearer <token>` on import. Secrets stay in environment variables.
- **Local reproducibility**: Docker Compose provides PostgreSQL, and README CURL commands verify the APIs.

## Code folder structure and key libraries/frameworks

```text
apps/import-service/          Public HTTP API, auth, file import orchestration
apps/transaction-service/     Transaction persistence API and PostgreSQL access
libs/shared/                  Shared constants, DTOs, logging, and path helpers
specs/                        Constitution, templates, and feature specs
docs/diagrams/                Component, infrastructure, and sequence diagrams
samples/transactions.csv      Assignment sample CSV file
samples/transactions.xlsx     Assignment sample Excel file
docker-compose.yml            PostgreSQL 19 and optional service containers
```

Key libraries and frameworks:

- **NestJS 12**: HTTP services, modules, dependency injection
- **TypeORM 1** and **pg**: PostgreSQL access
- **csv-parse** and **exceljs**: streaming CSV and Excel import
- **class-validator**: request validation
- **Jest**: unit and e2e tests
- **Docker Compose**: local PostgreSQL

## How to run locally

### Prerequisites

- Node.js 22.12 or later to run the NestJS services. Node.js 24.9 or later is required for Jest, because NestJS 12 packages are ESM-only.
- npm 10+
- Docker Desktop, required for PostgreSQL

### Steps

1. Install dependencies:

```bash
npm install
```

2. Create the local environment file.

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

Each service logs its listening address and every HTTP request it handles. `import-service` also logs login outcomes and import progress, and `transaction-service` logs each batch it writes. Logs for the same import share its `import_id`.

A fresh start, including a new Docker volume, creates the required SQL tables. Those tables start empty. Rows are created when the application runs or when tests execute.



5. Run tests on Node.js 24.9 or later:

```bash
npm test
npm run test:e2e
```

## CURL commands to verify the APIs

### Import service health

```bash
curl -X GET "http://localhost:3000/api/v1/health" -H "Accept: application/json"
```

Expected response:

```json
{
  "status": "ok",
  "service_name": "import-service"
}
```

### Transaction service health

```bash
curl -X GET "http://localhost:3001/api/v1/health" -H "Accept: application/json"
```

Expected response:

```json
{
  "status": "ok",
  "service_name": "transaction-service"
}
```

### Inter-service communication

This call makes `import-service` request `transaction-service` over HTTP.

```bash
curl -X GET "http://localhost:3000/api/v1/health/downstream" -H "Accept: application/json"
```

Expected response when both services are running:

```json
{
  "status": "ok",
  "service_name": "transaction-service"
}
```

### Internal batch persistence

This call is used by `import-service`. Direct CURL needs the internal token from `.env`.

```bash
curl -X POST "http://localhost:3001/api/v1/internal/transactions/batch" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "x-internal-token: change-me-internal-token" \
  -d "{\"import_id\":\"3f2c0d6e-8a11-4c2b-9d44-1a2b3c4d5e6f\",\"transactions\":[{\"occurred_at\":\"2020-03-21T10:20:11.000Z\",\"content\":\"Any text there\",\"amount\":\"100.000\",\"type\":\"Deposit\",\"source_row_number\":2}]}"
```

Expected response:

```json
{
  "import_id": "3f2c0d6e-8a11-4c2b-9d44-1a2b3c4d5e6f",
  "inserted_count": 1
}
```

### Login

```bash
curl -X POST "http://localhost:3000/api/v1/auth/login" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"backoffice\",\"password\":\"change-me\"}"
```

Expected response:

```json
{
  "access_token": "<jwt>",
  "token_type": "Bearer",
  "expires_in": 3600
}
```

### Import transactions

```bash
curl -X POST "http://localhost:3000/api/v1/imports" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token>" \
  -F "file=@samples/transactions.csv"
```

Excel uses the same endpoint:

```bash
curl -X POST "http://localhost:3000/api/v1/imports" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token>" \
  -F "file=@samples/transactions.xlsx"
```

The accept response returns `import_id` immediately:

```json
{
  "import_id": "uuid",
  "status": "accepted",
  "file_name": "transactions.csv"
}
```

### Import session status

```bash
curl -X GET "http://localhost:3000/api/v1/imports/<import_id>" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token>"
```

Expected response:

```json
{
  "import_id": "uuid",
  "status": "completed",
  "file_name": "transactions.csv",
  "processed_count": 2,
  "failed_count": 0
}
```

## Async session flow

1. Client logs in and receives a JWT.
2. Client uploads the file. `import-service` saves the file, creates an `import_sessions` row, and returns `import_id` immediately.
3. Background work streams the saved file, validates rows, and posts batches to `transaction-service`.
4. The worker updates `processed_count`, `failed_count`, and `status`.
5. Client polls `GET /api/v1/imports/{import_id}` until `completed` or `failed`.

The session table is the recovery point. If `transaction-service` is down, a batch insert fails, or `import-service` stops suddenly, the session stays `accepted` or `processing`. After restart, the worker can resume or retry that `import_id` from the saved file and stored counts. The client keeps polling the same status API. Public request and response contracts stay the same.

Error handling for this flow:

- Invalid rows increase `failed_count` and are not inserted.
- A failed batch can be retried. Inserts are idempotent for the same `import_id` and row identity so a retry does not create duplicates.
- If processing cannot continue, the session becomes `failed` and the status API returns that error state.
- A sudden service stop does not lose the session, because status lives in PostgreSQL and the file lives in storage.

## Solution diagrams

- Components: [docs/diagrams/components.md](docs/diagrams/components.md)
- Infrastructure: [docs/diagrams/infrastructure.md](docs/diagrams/infrastructure.md)
- Import sequence: [docs/diagrams/import-sequence.md](docs/diagrams/import-sequence.md)
