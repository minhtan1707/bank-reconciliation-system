# Implementation Plan: File Storage

**Date**: 2026-12-28 | **Spec**: [spec.md](./spec.md)

## Summary

Create a storage feature with save/open operations. Start with a local disk adapter. Keep import-session and worker code behind that interface so S3 or GCS can be added later.

## Technical Context

**Language/Version**: TypeScript / Node.js 22+
**Primary Dependencies**: NestJS 12, Node.js filesystem
**Storage**: Local disk now; S3 or GCS later
**Testing**: Jest
**Target Platform**: Local
**Project Type**: Backend feature module
**Constraints**: Stream large files; no vendor SDK in import controllers
**Scale/Scope**: Assignment local storage plus later cloud adapter

## Constitution Check

- [x] Spec exists
- [x] Feature is separate from session and import APIs
- [x] Local run remains possible with disk storage
- [x] Fresh start creates the local storage directory with no sample files
- [x] Tests added after implementation

## Project Structure

```text
apps/import-service/src/file-storage/
├── file-storage.module.ts
├── file-storage.service.ts
├── file-storage.ts
└── local-disk-file-storage.ts
```

**Structure Decision**: One storage interface, one local adapter now. Cloud adapters implement the same interface later.

## Approach

1. Define storage operations: save stream, open stream, delete if needed.
2. On fresh start, create the local `uploads/` directory with no sample files.
3. Implement `LocalDiskFileStorage` writing under `uploads/`.
4. Inject the storage interface into import-session and the background worker.
5. Persist `storage_key` on `import_sessions`.
6. Later add `S3FileStorage` or `GcsFileStorage` and switch by config.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|--------------------------------------|
| Storage interface | Later S3/GCS swap without rewriting import | Hard-coding disk paths in the import controller would leak storage details into session logic |
