# Implementation Plan: Transaction Import

**Date**: 2026-12-28 | **Spec**: [spec.md](./spec.md)

## Summary

Implement streaming Excel/CSV import on `import-service`, persist rows through `transaction-service`, and store one PostgreSQL record per transaction.

## Technical Context

**Language/Version**: TypeScript / Node.js 22+
**Primary Dependencies**: NestJS 12, exceljs, csv-parse, TypeORM, pg
**Storage**: PostgreSQL 19
**Testing**: Jest
**Target Platform**: Local Docker Compose
**Project Type**: Backend web services
**Performance Goals**: Stream 1M+ rows with bounded memory
**Constraints**: Local run, snake_case HTTP, import requires JWT from `003-jwt-authorization`
**Scale/Scope**: Assignment import API, no frontend

## Constitution Check

- [x] Spec exists
- [x] Two-service boundary planned
- [x] snake_case contract planned
- [x] 1M+ row constraint planned
- [ ] Fresh start creates an empty `transactions` table
- [ ] README CURL updated after implementation

## Project Structure

```text
apps/import-service/src/import/
apps/transaction-service/src/transaction/
libs/shared/src/
```

**Structure Decision**: Public upload stays on import-service. Persistence stays on transaction-service.

## Approach

1. Accept multipart file upload and create an import session.
2. Return `import_id` immediately, as specified in `specs/004-import-session-management`.
3. In background work, detect CSV vs Excel and stream rows in batches.
4. Validate each row.
5. Send batches to transaction-service over HTTP.
6. Persist with bulk insert.
7. Update session status so the client can poll the result.
8. On fresh start, create the `transactions` table and leave it empty until import or tests write rows.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|--------------------------------------|
| Streaming + batch insert | Files may exceed 1 million rows | Loading the workbook into memory will fail at assignment scale |
