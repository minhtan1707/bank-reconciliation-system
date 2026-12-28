# Bank Reconciliation System

Backend assignment for Bank ABC. The back office imports Excel or CSV transactions through HTTP APIs. This repository is a NestJS 12 monorepo with PostgreSQL and Docker.

Current workspace status: local scaffold is ready. Health APIs run now. Import, JWT login, import sessions, and file storage are specified and will be implemented in later sessions.

## Software development principles, patterns & practices

- **Spec-driven delivery**: requirements live in `specs/` before implementation.
- **SOLID and modular NestJS**: controllers handle HTTP, services handle business rules, and each service owns its boundary.
- **Two-service architecture**: `import-service` accepts files and orchestrates work; `transaction-service` persists one database record per transaction.
- **Streaming over bulk load**: import of 1 million+ rows must parse CSV/Excel as a stream and write in batches.
- **Async import sessions**: `POST /api/v1/imports` returns `import_id` immediately. Background work inserts rows. The client polls status later. Session state in the database is what makes retries and restart recovery possible.
- **Storage abstraction**: uploaded files are saved through a file-storage feature. Local disk is used first; AWS S3 or Google Cloud Storage can replace it later.
- **Contract discipline**: external JSON uses `snake_case`; internal TypeScript uses `camelCase`.
- **Security**: clients log in, receive a JWT, and send `Authorization: Bearer <token>` on import. Secrets stay in environment variables.
- **Local reproducibility**: Docker Compose provides PostgreSQL, and README CURL commands verify the APIs.

## Code folder structure and key libraries/frameworks

```text
apps/import-service/          Public HTTP API, auth, file import orchestration
apps/transaction-service/     Transaction persistence API and PostgreSQL access
libs/shared/                  Shared constants, DTOs, and path helpers
specs/                        Constitution, templates, and feature specs
docs/diagrams/                Component, infrastructure, and sequence diagrams
samples/transactions.csv      Assignment sample file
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
- Docker Desktop, required for PostgreSQL. Docker is not installed on this machine yet.

This machine currently defaults to Node.js 22.16, which can start both services. Node.js 24.24.0 is already installed through nvm for tests and Nest CLI generators:

```powershell
nvm use 24.24.0
```

NestJS CLI generators (`nest generate`) need Node.js 22.22.3+, 24.15+, or 26+.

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

3. Start PostgreSQL after Docker Desktop is installed:

```bash
docker compose up -d postgres
```

4. Start both services in separate terminals:

```bash
npm run start:dev:transaction-service
npm run start:dev:import-service
```

5. Run tests on Node.js 24.9 or later:

```bash
nvm use 24.24.0
npm test
npm run test:e2e
```

Health checks do not require PostgreSQL yet. Persistence work in later sessions will require the database.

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

### Planned login API

JWT login is specified in `specs/003-jwt-authorization` and is not implemented yet.

```bash
curl -X POST "http://localhost:3000/api/v1/auth/login" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"backoffice\",\"password\":\"change-me\"}"
```

Expected response after implementation:

```json
{
  "access_token": "<jwt>",
  "token_type": "Bearer",
  "expires_in": 3600
}
```

### Planned import API

The assignment import endpoints are specified and not implemented yet. After implementation, this README will include the full CURL commands.

```bash
curl -X POST "http://localhost:3000/api/v1/imports" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token>" \
  -F "file=@samples/transactions.csv"
```

The accept response returns `import_id` immediately:

```json
{
  "import_id": "uuid",
  "status": "accepted",
  "file_name": "transactions.csv"
}
```

The client then polls session status:

```bash
curl -X GET "http://localhost:3000/api/v1/imports/<import_id>" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token>"
```

## Async session flow

This flow is specified and not implemented yet.

1. Client logs in and receives a JWT.
2. Client uploads the file. `import-service` saves the file, creates an `import_sessions` row, and returns `import_id` immediately.
3. Background work streams the saved file, validates rows, and posts batches to `transaction-service`.
4. The worker updates `processed_count`, `failed_count`, and `status`.
5. Client polls `GET /api/v1/imports/{import_id}` until `completed` or `failed`.

The session table is the recovery point. If `transaction-service` is down, a batch insert fails, or `import-service` stops suddenly, the session stays `accepted` or `processing`. After restart, the worker can resume or retry that `import_id` from the saved file and stored counts. The client keeps polling the same status API. Public request and response contracts do not change.

Error handling for this flow:

- Invalid rows increase `failed_count` and are not inserted.
- A failed batch can be retried. Inserts must be idempotent for the same `import_id` and row identity so a retry does not create duplicates.
- If processing cannot continue, the session becomes `failed` and the status API returns that error state.
- A sudden service stop does not lose the session, because status lives in PostgreSQL and the file lives in storage.

## Planned bonus work

These items are specified and not implemented yet:

- `specs/003-jwt-authorization`: login and JWT required before import
- `specs/004-import-session-management`: return `import_id` immediately, process inserts in background, poll status later
- `specs/005-file-storage`: save import files through a storage feature so local disk can later become S3 or Google Cloud Storage

Kafka, pub/sub, and cron jobs are later replacements for the background worker. They are not part of the current implementation plan.

## Solution diagrams

- Components: [docs/diagrams/components.md](docs/diagrams/components.md)
- Infrastructure: [docs/diagrams/infrastructure.md](docs/diagrams/infrastructure.md)
- Import sequence: [docs/diagrams/import-sequence.md](docs/diagrams/import-sequence.md)

## Later sessions

Continue from `specs/001-transaction-import/tasks.md`, `specs/002-inter-service-communication/tasks.md`, `specs/003-jwt-authorization/tasks.md`, `specs/004-import-session-management/tasks.md`, and `specs/005-file-storage/tasks.md`. Do not recreate this scaffold.
