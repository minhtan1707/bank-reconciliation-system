# Bank Reconciliation System

Backend system for Bank ABC. The back office imports Excel or CSV transactions through HTTP APIs. This repository is a NestJS 12 monorepo with PostgreSQL and Docker.

## Software development principles, patterns & practices

- **Spec-driven delivery**: requirements live in `specs/` before implementation. Each requirement source has its own coverage record in `docs/requirements/`.
- **SOLID and modular NestJS**: controllers handle HTTP, services handle business rules, and each service owns its boundary.
- **Two-service architecture**: `import-service` accepts files and orchestrates work; `transaction-service` persists one database record per transaction.
- **Streaming over bulk load**: import of 1 million+ rows parses CSV/Excel as a stream and writes in batches of 500 rows.
- **Async import sessions**: `POST /api/v1/imports` returns `import_id` immediately. Background work inserts rows. The client polls status later. Session state in the database makes restart recovery possible.
- **Idempotent writes**: each transaction is unique per `import_id` and source row, so a retried batch does not create duplicates.
- **Storage abstraction**: uploaded files are saved through a file-storage feature. Local disk is the first adapter; AWS S3 or Google Cloud Storage can replace it later.
- **Contract discipline**: external JSON uses `snake_case`; internal TypeScript uses `camelCase`.
- **Security**: clients log in, receive a JWT, and send `Authorization: Bearer <token>` on import. Calls between services use a separate `x-internal-token` header. Secrets stay in environment variables.
- **Runtime logging**: both services log HTTP requests and import progress without printing passwords, tokens, or transaction contents.
- **Local reproducibility**: Docker Compose provides PostgreSQL, and README CURL commands verify the APIs.

## Code folder structure and key libraries/frameworks

```text
apps/import-service/              Public HTTP API, auth, file import orchestration
  src/auth/                       Login, password checks, and JWT verification
  src/database/                   Database connection and migrations
  src/downstream/                 Health check call to transaction-service
  src/file-storage/               Storage abstraction and local disk adapter
  src/health/                     Service health endpoint
  src/import/                     Upload API, CSV/Excel streaming, validation, worker
  src/import-session/             Import session state in PostgreSQL
  test/                           End-to-end tests
apps/transaction-service/         Transaction persistence API and PostgreSQL access
  src/database/                   Database connection and migrations
  src/health/                     Service health endpoint
  src/transaction/                Internal batch API, token guard, and persistence
  test/                           End-to-end tests
libs/shared/src/                  Shared constants, DTOs, logging, and path helpers
specs/                            Constitution, templates, and feature specs
docs/requirements/                Coverage record for each requirement source
docs/diagrams/                    Component, infrastructure, and sequence diagrams
docker/postgres/init.sql          Initial database schema
samples/transactions.csv          Assignment sample CSV file
samples/transactions.xlsx         Assignment sample Excel file
uploads/                          Local storage for uploaded files, created at runtime
docker-compose.yml                PostgreSQL 19 and optional service containers
.env.example                      Local environment settings
```

Key libraries and frameworks:

- **NestJS 12**: HTTP services, modules, dependency injection, and logging
- **@nestjs/config**: environment configuration
- **@nestjs/authentication** and **@nestjs/jwt**: route protection, password hashing, and JWTs
- **@nestjs/axios** and **axios**: HTTP calls between services
- **TypeORM 1** and **pg**: PostgreSQL access and migrations
- **multer**: file uploads written to disk
- **csv-parse** and **exceljs**: streaming CSV and Excel import
- **class-validator** and **class-transformer**: request validation
- **Jest** and **supertest**: unit and e2e tests
- **oxlint** and **Prettier**: linting and formatting
- **Docker Compose**: local PostgreSQL

## Implemented features

| Spec | Feature | Status |
|------|---------|--------|
| [000-workspace-setup](specs/000-workspace-setup/spec.md) | Local NestJS, Docker, and spec workflow | Complete |
| [001-transaction-import](specs/001-transaction-import/spec.md) | Streaming Excel/CSV import with one database record per transaction | Complete |
| [002-inter-service-communication](specs/002-inter-service-communication/spec.md) | HTTP calls from `import-service` to `transaction-service` | Complete |
| [003-jwt-authorization](specs/003-jwt-authorization/spec.md) | Login and JWT required before import | Complete |
| [004-import-session-management](specs/004-import-session-management/spec.md) | Immediate `import_id`, background processing, and status polling | Complete |
| [005-file-storage](specs/005-file-storage/spec.md) | File storage behind a replaceable adapter | Complete for local disk; S3 and GCS later |
| [006-service-logging](specs/006-service-logging/spec.md) | Runtime logs for requests, imports, and persistence | Complete |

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
```

```bash
npm run start:dev:import-service
```

`transaction-service` listens on `http://localhost:3001/api/v1` and `import-service` on `http://localhost:3000/api/v1`. Each service prints its listening address when it is ready.

A fresh start, including a new Docker volume, creates the required SQL tables. Those tables start empty. When `import-service` starts and the `users` table is empty, it creates the local login account `backoffice` with password `change-me`.

5. Run tests on Node.js 24.9 or later. End-to-end tests need PostgreSQL and `.env`.

```bash
npm test
npm run test:e2e
```

Other useful commands:

```bash
npm run build
npm run lint
npm run format
```

### Environment variables

| Variable | Default in `.env.example` | Purpose |
|----------|---------------------------|---------|
| `NODE_ENV` | `development` | Runtime environment |
| `IMPORT_SERVICE_PORT` | `3000` | `import-service` port |
| `TRANSACTION_SERVICE_PORT` | `3001` | `transaction-service` port |
| `TRANSACTION_SERVICE_BASE_URL` | `http://localhost:3001` | Address `import-service` uses to reach `transaction-service` |
| `POSTGRES_HOST` | `localhost` | PostgreSQL host |
| `POSTGRES_PORT` | `5432` | PostgreSQL port |
| `POSTGRES_USER` | `reconciliation` | PostgreSQL user |
| `POSTGRES_PASSWORD` | `reconciliation` | PostgreSQL password |
| `POSTGRES_DB` | `bank_reconciliation` | PostgreSQL database |
| `JWT_SECRET` | `change-me-in-local-env` | Secret used to sign JWTs |
| `JWT_EXPIRES_IN` | `1h` | Token lifetime in hours (`1h`) or seconds |
| `INTERNAL_SERVICE_TOKEN` | `change-me-internal-token` | Token shared by the two services |
| `IMPORT_STORAGE_DIR` | not set, defaults to `uploads` | Folder for uploaded import files |

## Database

Both services use the same PostgreSQL database and own separate tables. Each service runs its migrations on startup.

| Table | Owner | Contents |
|-------|-------|----------|
| `transactions` | `transaction-service` | One row per imported transaction |
| `users` | `import-service` | Back-office users with hashed passwords |
| `import_sessions` | `import-service` | Status, counts, and storage key of each import |
| `migrations_transaction_service` | `transaction-service` | TypeORM record of applied migrations |
| `migrations_import_service` | `import-service` | TypeORM record of applied migrations |

To check the rows saved by an import:

```bash
docker exec bank-reconciliation-postgres psql -U reconciliation -d bank_reconciliation -c "SELECT source_row_number, occurred_at, content, amount, type FROM transactions WHERE import_id = '<import_id>' ORDER BY source_row_number;"
```

## Import file format

The API accepts `.csv` and `.xlsx` files. Excel imports read the first worksheet. The first row must contain these columns:

| Column | Accepted value |
|--------|----------------|
| `date` | `DD/MM/YYYY HH:mm:ss`, stored as UTC. Excel date cells are also accepted. |
| `content` | Any non-empty text |
| `amount` | A number with an optional `+` or `-` sign and a `.` decimal point, such as `+100.000` or `-50.000` |
| `type` | `Deposit` or `Withdraw`, case-sensitive |

```csv
date,content,amount,type
21/03/2020 10:20:11,Any text there,+100.000,Deposit
20/03/2020 20:20:11,Any text there,-50.000,Withdraw
```

Rows that break these rules are skipped and counted in `failed_count`. A file that is missing a required column ends with status `failed`.

## CURL commands to verify the APIs

A step-by-step test guide with failure cases is in [docs/curl-test-steps.md](docs/curl-test-steps.md).

These commands are written for Bash, including Git Bash on Windows. Each command is on one line. In Windows PowerShell, use `curl.exe` and adjust the quoting of JSON bodies.

| Method | URL | Access | Success status |
|--------|-----|--------|----------------|
| GET | `http://localhost:3000/api/v1/health` | Public | 200 |
| GET | `http://localhost:3001/api/v1/health` | Public | 200 |
| GET | `http://localhost:3000/api/v1/health/downstream` | Public | 200 |
| POST | `http://localhost:3000/api/v1/auth/login` | Public | 200 |
| POST | `http://localhost:3000/api/v1/imports` | Bearer JWT | 201 |
| GET | `http://localhost:3000/api/v1/imports/<import_id>` | Bearer JWT | 200 |
| POST | `http://localhost:3001/api/v1/internal/transactions/batch` | `x-internal-token` | 201 |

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

If `transaction-service` cannot be reached, the response is `503`.

### Login

```bash
curl -X POST "http://localhost:3000/api/v1/auth/login" -H "Accept: application/json" -H "Content-Type: application/json" -d '{"username":"backoffice","password":"change-me"}'
```

Expected response:

```json
{
  "access_token": "<jwt>",
  "token_type": "Bearer",
  "expires_in": 3600
}
```

Use `access_token` in place of `<token>` in the import commands. Wrong credentials return `401`, and a missing username or password returns `400`.

### Import transactions

```bash
curl -X POST "http://localhost:3000/api/v1/imports" -H "Accept: application/json" -H "Authorization: Bearer <token>" -F "file=@samples/transactions.csv"
```

Excel uses the same endpoint:

```bash
curl -X POST "http://localhost:3000/api/v1/imports" -H "Accept: application/json" -H "Authorization: Bearer <token>" -F "file=@samples/transactions.xlsx"
```

The accept response returns `import_id` immediately:

```json
{
  "import_id": "uuid",
  "status": "accepted",
  "file_name": "transactions.csv"
}
```

A missing or invalid token returns `401`. A missing file or an unsupported file type returns `400`.

### Import session status

```bash
curl -X GET "http://localhost:3000/api/v1/imports/<import_id>" -H "Accept: application/json" -H "Authorization: Bearer <token>"
```

Expected response for the eight-row CSV sample:

```json
{
  "import_id": "uuid",
  "status": "completed",
  "file_name": "transactions.csv",
  "processed_count": 8,
  "failed_count": 0
}
```

The Excel sample has two rows, so its `processed_count` is `2`.

`status` is one of `accepted`, `processing`, `completed`, or `failed`. Repeat the call while it is `accepted` or `processing`. An unknown `import_id` returns `404`.

### Internal batch persistence

This call is used by `import-service`. Direct CURL needs the internal token from `.env`. A batch holds 1 to 500 transactions.

```bash
curl -X POST "http://localhost:3001/api/v1/internal/transactions/batch" -H "Accept: application/json" -H "Content-Type: application/json" -H "x-internal-token: change-me-internal-token" -d '{"import_id":"3f2c0d6e-8a11-4c2b-9d44-1a2b3c4d5e6f","transactions":[{"occurred_at":"2020-03-21T10:20:11.000Z","content":"Any text there","amount":"100.000","type":"Deposit","source_row_number":2}]}'
```

Expected response:

```json
{
  "import_id": "3f2c0d6e-8a11-4c2b-9d44-1a2b3c4d5e6f",
  "inserted_count": 1
}
```

A missing or wrong internal token returns `401`. Sending the same batch again does not create duplicate rows.

## Async session flow

1. Client logs in and receives a JWT.
2. Client uploads the file. `import-service` saves the file under `uploads/<import_id>/`, creates an `import_sessions` row, and returns `import_id` immediately.
3. Background work streams the saved file, validates rows, and posts batches of up to 500 rows to `transaction-service`.
4. The worker updates `processed_count`, `failed_count`, and `status`.
5. Client polls `GET /api/v1/imports/{import_id}` until `completed` or `failed`.

Error handling for this flow:

- Invalid rows increase `failed_count` and are not inserted.
- Each batch call has a 10-second timeout and is attempted up to 3 times, with 500 ms between attempts.
- Inserts are idempotent for the same `import_id` and `source_row_number`, so a retry does not create duplicates.
- If processing cannot continue, for example because `transaction-service` stays unavailable, the session becomes `failed` and the status API returns that state.
- If `import-service` stops suddenly, the session stays `accepted` or `processing`. On the next start, the worker processes the saved file again from the beginning, and rows already stored are not duplicated.

## Runtime logs

Both services write logs to their terminal:

- **Startup**: the service name and listening address.
- **HTTP requests**: method, path, status code, and duration. `4xx` responses are warnings and `5xx` responses are errors.
- **`import-service`**: login results, accepted uploads, import start, batch progress, status checks, completion counts, and calls to `transaction-service`. Up to the first 10 invalid row numbers of each import are reported.
- **`transaction-service`**: each batch received and written to PostgreSQL.

Logs for the same import share its `import_id`. Passwords, tokens, request headers, query strings, and transaction contents are not logged.

## Solution diagrams

- Components: [docs/diagrams/components.md](docs/diagrams/components.md)
- Infrastructure: [docs/diagrams/infrastructure.md](docs/diagrams/infrastructure.md)
- Import sequence: [docs/diagrams/import-sequence.md](docs/diagrams/import-sequence.md)
