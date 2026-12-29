# Implementation Plan: JWT Authorization

**Date**: 2026-12-28 | **Spec**: [spec.md](./spec.md)

## Summary

Add login and JWT verification on `import-service`. Keep this work separate from file parsing and persistence.

## Technical Context

**Language/Version**: TypeScript / Node.js 22+
**Primary Dependencies**: NestJS 12, JWT
**Storage**: PostgreSQL `users` table. Fresh start creates the table. Application startup creates the local login account when the table is empty.
**Testing**: Jest
**Target Platform**: Local
**Project Type**: Backend web service
**Constraints**: snake_case HTTP, secrets in env
**Scale/Scope**: Assignment login + protected import

## Constitution Check

- [x] Spec exists
- [x] Public client JWT stays on import-service
- [x] Internal calls use a separate service token
- [x] Fresh start creates the `users` table without SQL test fixtures
- [x] README CURL updated after implementation

## Project Structure

```text
apps/import-service/src/auth/
```

**Structure Decision**: Login lives on the public import-service. transaction-service stays internal.

## Approach

1. On fresh start, create the `users` table and leave it without SQL test fixtures.
2. When import-service starts and `users` is empty, create the local back-office login account.
3. `POST /api/v1/auth/login` verifies credentials and returns a JWT.
4. Protect import routes with a JWT guard.
5. Leave `/api/v1/health` public.
6. Keep service-to-service auth on `INTERNAL_SERVICE_TOKEN`.
