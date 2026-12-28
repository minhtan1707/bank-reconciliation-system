# Bank Reconciliation System

Backend assignment workspace for Bank ABC transaction import.

## Read first

1. `Assignment - BE.pdf`
2. `docs/requirements/README.md`
3. `docs/assignment-requirements.md`
4. `specs/constitution.md`
5. `specs/README.md`
6. `.cursor/skills/bank-reconciliation-assignment/SKILL.md`

## Stack

- NestJS 12 monorepo (CommonJS + Jest)
- PostgreSQL 19 via Docker Compose
- `apps/import-service` public import API
- `apps/transaction-service` persistence API
- `libs/shared` shared contracts

## Session rules

- Use spec-driven development: spec -> plan -> tasks -> implement.
- Continue incomplete specs. Workspace setup is already done.
- Stream large Excel/CSV imports. Files may exceed 1 million rows.
- Demonstrate HTTP communication between the two services.
- Keep README CURL commands complete and current.
- Do not connect or publish to GitHub unless the user asks.
- Commit messages must not include collaboration, co-author, or attribution lines for Grok, Cursor, or any other assistant. The commit message describes only the project change.

## Local commands

```bash
npm install
copy .env.example .env
npm run start:dev:transaction-service
npm run start:dev:import-service
```

Jest needs Node.js 24.9+ because NestJS 12 packages are ESM-only:

```bash
nvm use 24.24.0
npm test
```

PostgreSQL requires Docker Desktop:

```bash
docker compose up -d postgres
```
