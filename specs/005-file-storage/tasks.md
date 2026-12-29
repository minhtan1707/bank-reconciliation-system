# Tasks: File Storage

**Input**: spec.md, plan.md

## Phase 1: Storage feature

- [x] T001 Create storage interface in `apps/import-service/src/file-storage/file-storage.ts`
- [x] T002 Implement local disk adapter in `apps/import-service/src/file-storage/local-disk-file-storage.ts`
- [x] T003 Register the storage provider in `file-storage.module.ts`
- [x] T010 On fresh start, create the local storage directory and do not insert sample files
- [x] T004 Save uploaded import files through the storage feature
- [x] T005 Open saved files through the storage feature in background work

## Phase 2: Tests

- [x] T006 Unit tests for local save and open
- [x] T007 Confirm import-session code does not import filesystem or cloud SDKs directly

## Later, not in this task

- [ ] T008 Add AWS S3 adapter
- [ ] T009 Add Google Cloud Storage adapter
