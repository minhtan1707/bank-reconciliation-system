# Spec-Driven Development

This repository uses a spec-driven workflow so later Cursor sessions can continue the assignment without losing requirements.

## Workflow

1. Read `specs/constitution.md` and `docs/requirements/README.md`.
2. Open the coverage file for the source requirement being implemented.
3. Create or update a feature folder from `specs/templates/`.
4. Write `spec.md` (what and why). Record the coverage ID and source file.
5. Write `plan.md` (how).
6. Write `tasks.md` (ordered work).
7. Implement only tasks that are in the current spec.
8. Update README CURL commands and diagrams when contracts change.
9. Mark tasks complete and record leftover work.

## Requirement intakes

Coverage is not global. Each source file gets its own coverage ID in `docs/requirements/`.

When a new PDF or ticket arrives:

1. Record the received date and the current project state.
2. Set **Insert after** to the spec or task that is current at intake.
3. Create new numbered specs for that source only.
4. Write the implementation order for those new specs.

Current intake index: [docs/requirements/README.md](../docs/requirements/README.md)

## Feature folders

| Folder | Purpose | Status |
|--------|---------|--------|
| `000-workspace-setup` | Local NestJS, Docker, skills, and spec system | Complete |
| `001-transaction-import` | Excel/CSV import of 1M+ transactions | Complete |
| `002-inter-service-communication` | HTTP calls between import-service and transaction-service | Complete |
| `003-jwt-authorization` | Login and JWT required before import | Complete |
| `004-import-session-management` | Bonus: return `import_id` immediately and process in background | Complete |
| `005-file-storage` | Bonus: save import files behind a storage feature for later S3/GCS | Complete for local disk; S3/GCS later |
| `006-service-logging` | Runtime logs for requests, imports, and persistence | Complete |

## Templates

Copy files from `specs/templates/` into a new `specs/00N-feature-name/` folder. Keep numbering sequential.
