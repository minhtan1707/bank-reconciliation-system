# Spec-Driven Development

This repository uses a spec-driven workflow so later Cursor sessions can continue the assignment without losing requirements.

## Workflow

1. Read `specs/constitution.md` and `Assignment - BE.pdf`.
2. Create or update a feature folder from `specs/templates/`.
3. Write `spec.md` (what and why).
4. Write `plan.md` (how).
5. Write `tasks.md` (ordered work).
6. Implement only tasks that are in the current spec.
7. Update README CURL commands and diagrams when contracts change.
8. Mark tasks complete and record leftover work.

## Feature folders

| Folder | Purpose | Status |
|--------|---------|--------|
| `000-workspace-setup` | Local NestJS, Docker, skills, and spec system | Complete |
| `001-transaction-import` | Excel/CSV import of 1M+ transactions | Specified, not implemented |
| `002-inter-service-communication` | HTTP calls between import-service and transaction-service | Partially scaffolded; plan added |
| `003-jwt-authorization` | Login and JWT required before import | Specified, not implemented |
| `004-import-session-management` | Bonus: return `import_id` immediately and process in background | Specified, not implemented |
| `005-file-storage` | Bonus: save import files behind a storage feature for later S3/GCS | Specified, not implemented |

## Templates

Copy files from `specs/templates/` into a new `specs/00N-feature-name/` folder. Keep numbering sequential.
