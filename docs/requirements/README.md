# Requirement intakes

Each coverage file belongs to one source requirement file. A later PDF or ticket does not reuse an older coverage file.

## How to add a new requirement file

Example: the project is on task 5, then a PDF arrives that needs 3 more tasks.

1. Assign the next coverage ID, for example `002-refund-export`.
2. Copy `specs/templates/coverage-template.md` to `docs/requirements/002-refund-export/coverage.md`.
3. Record the source file, received date, and the current project state.
4. Set **Insert after** to the task or spec that is current when the file arrives.
5. Create the next feature specs, for example `006`, `007`, and `008`.
6. Write the implementation order for those new specs only.
7. Add one row to the index below.

Do not rewrite an older coverage file to absorb the new PDF.

## Index

| Coverage ID | Source file | Received | Project state when received | Insert after | Specs created | Implementation order | Status |
|-------------|-------------|----------|-----------------------------|--------------|---------------|----------------------|--------|
| `001-assignment-be` | `Assignment - BE.pdf` | 2026-12-28 | empty workspace | start of project | `000` to `005` | `000` -> `001` -> `002` -> `003` -> `004` -> `005` | Complete |
| `002-service-logging` | `docs/requirements/002-service-logging/request.md` | 2026-12-30 | after `005-file-storage` | `005-file-storage` | `006` | `006` | Complete |

## Current intake

Active coverage: [002-service-logging](./002-service-logging/coverage.md)
