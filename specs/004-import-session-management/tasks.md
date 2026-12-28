# Tasks: Import Session Management

**Input**: spec.md, plan.md

## Phase 1: Session table and APIs

- [ ] T001 Create `import_sessions` entity and migration
- [ ] T015 On fresh start, create the empty `import_sessions` table and do not insert sample rows
- [ ] T002 Save uploaded file through `specs/005-file-storage` before returning the accept response
- [ ] T003 Create session on `POST /api/v1/imports` and return `import_id` immediately
- [ ] T004 Add `GET /api/v1/imports/{import_id}` for status polling
- [ ] T005 Require JWT on both session APIs

## Phase 2: Background processing

- [ ] T006 Start background work after the accept response
- [ ] T007 Stream, validate, and post batches from the saved file
- [ ] T008 Update session status and counts while processing
- [ ] T009 Mark session `completed` or `failed`
- [ ] T013 Retry failed batch inserts without duplicating rows
- [ ] T014 Recover `accepted` or `processing` sessions after service restart

## Phase 3: Tests and docs

- [ ] T010 Unit tests for session create, status read, and worker status updates
- [ ] T011 Update README CURL commands for accept and poll
- [ ] T012 Update import sequence diagram to show immediate `import_id` response
