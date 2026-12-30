# Tasks: Service Logging

**Input**: spec.md, plan.md

## Phase 1: Foundational

- [x] T001 Add request-logging middleware in `libs/shared/src/logging/log-http-request.middleware.ts` and export it from `libs/shared/src/index.ts`
- [x] T002 Add unit tests in `libs/shared/src/logging/log-http-request.middleware.spec.ts`

## Phase 2: User Story 1 (Priority: P1)

- [x] T003 [P] [US1] Register the middleware and log the listening address in `apps/import-service/src/main.ts`
- [x] T004 [P] [US1] Register the middleware and log the listening address in `apps/transaction-service/src/main.ts`

## Phase 3: User Story 2 (Priority: P1)

- [x] T005 [P] [US2] Log login outcomes in `apps/import-service/src/auth/auth.service.ts`
- [x] T006 [P] [US2] Log accepted imports in `apps/import-service/src/import/import.service.ts`
- [x] T007 [P] [US2] Log processing progress in `apps/import-service/src/import/import-worker.service.ts`
- [x] T008 [P] [US2] Log batch calls and retries in `apps/import-service/src/import/transaction-batch.client.ts`
- [x] T009 [P] [US2] Log downstream health checks in `apps/import-service/src/downstream/downstream-health.service.ts`

## Phase 4: User Story 3 (Priority: P1)

- [x] T010 [US3] Log batch persistence in `apps/transaction-service/src/transaction/transaction.service.ts`

## Phase 5: Polish

- [x] T011 Describe runtime logs in `README.md`
- [x] T012 Run unit tests, lint, and type checking

## Dependencies

- T001 before T002, T003, and T004
- T011 and T012 after the user stories
