---
name: bank-reconciliation-assignment
description: >-
  Implements the Bank ABC Bank Reconciliation System backend assignment with
  NestJS, PostgreSQL, and Docker. Use when working on transaction import,
  Excel/CSV parsing, 1M+ row files, inter-service APIs, README CURL commands,
  diagrams, or any task from Assignment - BE.pdf.
---

# Bank Reconciliation Assignment

Read `Assignment - BE.pdf`, `docs/requirements/README.md`, and `docs/assignment-requirements.md` before changing behavior.

## Required outcome

- HTTP API for back-office transaction import
- Excel or CSV input with columns `date`, `content`, `amount`, `type`
- One PostgreSQL record per transaction
- Files may contain more than 1 million records
- At least two backend services with inter-service communication
- Solution diagrams
- README with principles, folder structure, local run steps, and full CURL commands
- Backend only; must run locally
- Unit tests recommended

## Service split

| Service | Port | Owns |
|---------|------|------|
| `import-service` | 3000 | Public HTTP API, auth, file upload, streaming parse, orchestration |
| `transaction-service` | 3001 | PostgreSQL writes/reads, transaction records, internal APIs |

Do not persist import rows inside `import-service`. Send batches to `transaction-service`.

## Implementation rules

1. Follow `specs/constitution.md` and the active feature spec.
2. Stream CSV with `csv-parse` and Excel with `exceljs`. Never load 1M+ rows into memory.
3. Batch inserts. Keep HTTP requests bounded. Return `import_id` immediately and process inserts in background work, as specified in `specs/004-import-session-management`.
4. External JSON is `snake_case`. Internal TypeScript is `camelCase`.
5. Auth is a separate task in `specs/003-jwt-authorization`. Clients log in, receive a JWT, then send `Authorization: Bearer <token>` on import.
6. After API changes, update README CURL commands with full URL, headers, and payload.
7. Keep diagrams in `docs/diagrams/` aligned with the running architecture.
8. A fresh start, including a new Docker volume or image, must create every required SQL table. Do not insert test or sample business data during schema setup.
9. Commit messages must not include collaboration, co-author, or attribution lines for Grok, Cursor, or any other assistant. The commit message describes only the project change.

## Sample row

```text
date,content,amount,type
21/03/2020 10:20:11,Any text there,+100.000,Deposit
20/03/2020 20:20:11,Any text there,-50.000,Withdraw
```

Sample file: `samples/transactions.csv`

## Later-session start

1. Read `specs/README.md` and incomplete tasks.
2. Continue `001-transaction-import`, `002-inter-service-communication`, `003-jwt-authorization`, `004-import-session-management`, or `005-file-storage`.
3. Do not recreate the workspace scaffold.
