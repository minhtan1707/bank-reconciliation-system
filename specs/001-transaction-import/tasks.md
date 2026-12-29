# Tasks: Transaction Import

**Input**: spec.md, plan.md

## Phase 1: Foundational

- [x] T001 Start PostgreSQL with Docker Compose and wire `DatabaseModule`
- [x] T002 Create transaction entity and migration in `apps/transaction-service`
- [x] T014 On fresh start, create the empty `transactions` table and do not insert sample rows
- [x] T003 Add internal batch-create API on transaction-service

## Phase 2: Import API

- [x] T004 Confirm import routes require the JWT from `specs/003-jwt-authorization`
- [x] T005 Add multipart upload endpoint `POST /api/v1/imports` that returns `import_id` immediately
- [x] T006 Stream CSV rows with `csv-parse` in background work
- [x] T007 Stream Excel rows with `exceljs` in background work
- [x] T008 Validate `date`, `content`, `amount`, `type`
- [x] T009 Send validated batches to transaction-service
- [x] T010 Update import session status and row counts for polling

## Phase 3: Tests and docs

- [x] T011 Unit tests for parsers, validators, and services
- [x] T012 Update README CURL commands with full headers and payloads
- [x] T013 Confirm sample CSV import stores one record per row
