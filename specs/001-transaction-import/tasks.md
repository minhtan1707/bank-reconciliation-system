# Tasks: Transaction Import

**Input**: spec.md, plan.md

## Phase 1: Foundational

- [ ] T001 Start PostgreSQL with Docker Compose and wire `DatabaseModule`
- [ ] T002 Create transaction entity and migration in `apps/transaction-service`
- [ ] T014 On fresh start, create the empty `transactions` table and do not insert sample rows
- [ ] T003 Add internal batch-create API on transaction-service

## Phase 2: Import API

- [ ] T004 Confirm import routes require the JWT from `specs/003-jwt-authorization`
- [ ] T005 Add multipart upload endpoint `POST /api/v1/imports` that returns `import_id` immediately
- [ ] T006 Stream CSV rows with `csv-parse` in background work
- [ ] T007 Stream Excel rows with `exceljs` in background work
- [ ] T008 Validate `date`, `content`, `amount`, `type`
- [ ] T009 Send validated batches to transaction-service
- [ ] T010 Update import session status and row counts for polling

## Phase 3: Tests and docs

- [ ] T011 Unit tests for parsers, validators, and services
- [ ] T012 Update README CURL commands with full headers and payloads
- [ ] T013 Confirm sample CSV import stores one record per row
