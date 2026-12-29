# Tasks: JWT Authorization

**Input**: spec.md, plan.md

## Phase 1: Login

- [x] T001 Create auth module, login DTO, and user verification in `apps/import-service/src/auth`
- [x] T002 Create the `users` table on fresh start, then create the local back-office login account at application startup when the table is empty
- [x] T003 Implement `POST /api/v1/auth/login` that returns a JWT

## Phase 2: Protect import

- [x] T004 Add JWT guard for import routes
- [x] T005 Keep health routes public
- [x] T006 Reject missing, invalid, or expired tokens with 401

## Phase 3: Tests and docs

- [x] T007 Unit tests for login success, login failure, and guard rejection
- [x] T008 Update README CURL commands for login and authorized import
