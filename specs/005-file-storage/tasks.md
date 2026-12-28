# Tasks: File Storage

**Input**: spec.md, plan.md

## Phase 1: Storage feature

- [ ] T001 Create storage interface in `apps/import-service/src/file-storage/file-storage.ts`
- [ ] T002 Implement local disk adapter in `apps/import-service/src/file-storage/local-disk-file-storage.ts`
- [ ] T003 Register the storage provider in `file-storage.module.ts`
- [ ] T010 On fresh start, create the local storage directory and do not insert sample files
- [ ] T004 Save uploaded import files through the storage feature
- [ ] T005 Open saved files through the storage feature in background work

## Phase 2: Tests

- [ ] T006 Unit tests for local save and open
- [ ] T007 Confirm import-session code does not import filesystem or cloud SDKs directly

## Later, not in this task

- [ ] T008 Add AWS S3 adapter
- [ ] T009 Add Google Cloud Storage adapter
