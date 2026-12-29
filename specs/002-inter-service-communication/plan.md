# Implementation Plan: Inter-Service Communication

**Date**: 2026-12-28 | **Spec**: [spec.md](./spec.md)

## Summary

Keep two NestJS HTTP services. `import-service` calls `transaction-service` over HTTP for health now and for batch persistence later.

## Technical Context

**Language/Version**: TypeScript / Node.js 22+
**Primary Dependencies**: NestJS 12, `@nestjs/axios`
**Storage**: PostgreSQL owned by transaction-service
**Testing**: Jest
**Target Platform**: Local
**Project Type**: Backend web services
**Constraints**: Internal calls use `INTERNAL_SERVICE_TOKEN`, not the client JWT
**Scale/Scope**: Assignment inter-service demonstration plus later import batches

## Constitution Check

- [x] Two services exist
- [x] Health communication is scaffolded
- [x] Batch persist communication implemented
- [x] Internal token protection implemented
- [x] Fresh start leaves the empty `transactions` table ready for batch writes

## Approach

1. Keep public APIs on import-service.
2. Keep persistence APIs on transaction-service.
3. Call transaction-service over HTTP with timeout and retry.
4. Protect internal write APIs with `x-internal-token`.
5. Document the CURL and sequence diagram.
