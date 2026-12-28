---
name: senior-backend-discipline
description: >-
  Senior NestJS backend standards for the Bank Reconciliation System: SOLID,
  module boundaries, snake_case contracts, streaming import, PostgreSQL writes,
  and local operability. Use when creating or changing endpoints, DTOs, services,
  queries, auth, or shared contracts.
---

# Senior Backend Discipline — Bank Reconciliation System

Adapted from the bonbon-booking-api senior backend skill for this assignment.

## System context

| Dimension | Reality |
|-----------|---------|
| Domain | Bank ABC back-office transaction import and reconciliation |
| Scale | Assignment-scale, but files may exceed 1 million rows |
| Clients | HTTP clients / CURL; no frontend in scope |
| Runtime | NestJS 12, PostgreSQL, Docker Compose |
| Services | `import-service` and `transaction-service` |

Design for correctness, bounded memory, and clear contracts first.

## SOLID

- One controller = HTTP. One service = business logic. Persistence stays in transaction-service.
- Extend with new modules and DTO fields instead of rewriting callers.
- Keep DTOs small. Do not force clients to send unused fields.
- Inject Nest providers. Controllers do not open database connections.

## New API checklist

- [ ] Path under `/api/v1/...`
- [ ] Request and response JSON use `snake_case`
- [ ] DTO validated with `class-validator` and `ValidationPipe`
- [ ] Auth documented; import is protected
- [ ] No N+1 writes; batch inserts for import
- [ ] Paginate list endpoints
- [ ] Transactions or idempotent batches for financial writes
- [ ] Timeouts on inter-service HTTP
- [ ] Unit tests for public service methods
- [ ] README CURL updated with full headers and payload

## Do not

- Load a 1M+ row file into memory
- Share TypeORM repositories across services
- Change documented status codes without updating CURL examples
- Log secrets, tokens, or full uploaded files
