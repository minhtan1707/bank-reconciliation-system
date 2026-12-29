# Tasks: Import Session Management

**Input**: spec.md, plan.md

## Phase 1: Session table and APIs

- [x] T001 Create `import_sessions` entity and migration
- [x] T015 On fresh start, create the empty `import_sessions` table and do not insert sample rows
- [x] T002 Save uploaded file through `specs/005-file-storage` before returning the accept response
- [x] T003 Create session on `POST /api/v1/imports` and return `import_id` immediately
- [x] T004 Add `GET /api/v1/imports/{import_id}` for status polling
- [x] T005 Require JWT on both session APIs

## Phase 2: Background processing

- [x] T006 Start background work after the accept response
- [x] T007 Stream, validate, and post batches from the saved file
- [x] T008 Update session status and counts while processing
- [x] T009 Mark session `completed` or `failed`
- [x] T013 Retry failed batch inserts without duplicating rows
- [x] T014 Recover `accepted` or `processing` sessions after service restart

## Phase 3: Tests and docs

- [x] T010 Unit tests for session create, status read, and worker status updates
- [x] T011 Update README CURL commands for accept and poll
- [x] T012 Update import sequence diagram to show immediate `import_id` response
