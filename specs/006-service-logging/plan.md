# Implementation Plan: Service Logging

**Date**: 2026-12-30 | **Spec**: [spec.md](./spec.md)

## Summary

Use the built-in NestJS `Logger`. A shared request-logging middleware records every HTTP response, including guard rejections and unknown routes. Existing services log their own business events.

## Technical Context

**Language/Version**: TypeScript / Node.js 22+
**Primary Dependencies**: NestJS 12
**Storage**: None
**Testing**: Jest
**Target Platform**: Local Docker Compose + Node.js
**Project Type**: Backend web services
**Performance Goals**: One progress log per batch of 500 rows
**Constraints**: No secrets or transaction contents in logs
**Scale/Scope**: Assignment scope

## Constitution Check

- [x] Spec exists and is unambiguous
- [x] Two-service boundary is respected
- [x] External JSON is snake_case and unchanged
- [x] Import path can handle 1M+ rows
- [x] README CURL and diagrams need no changes because contracts and architecture stay the same

## Design

- `libs/shared/src/logging/log-http-request.middleware.ts` listens for the response `finish` event and logs method, path without query string, status code, and duration.
- Both `main.ts` files register the middleware and log the listening URL after `app.listen`.
- `AuthService`, `ImportService`, `ImportWorkerService`, `TransactionBatchClient`, `DownstreamHealthService`, and `TransactionService` log their events.
- `ImportWorkerService` warns for at most the first 10 invalid rows of an import.
- Failed batch attempts log only the error message, because the full axios error holds request headers.

## Project Structure

```text
specs/006-service-logging/
├── spec.md
├── plan.md
└── tasks.md
```

**Structure Decision**: NestJS monorepo with `apps/import-service`, `apps/transaction-service`, and `libs/shared`.
