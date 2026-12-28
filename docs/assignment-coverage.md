# Assignment coverage

Source: `Assignment - BE.pdf`

This file records planning coverage. Implementation of import, JWT, sessions, and persistence is still pending.

| Requirement | Planning status | Implementation status |
|-------------|-----------------|------------------------|
| HTTP API to import transactions | Planned in `specs/001-transaction-import` | Not implemented |
| Excel or CSV input | Planned; sample CSV in `samples/transactions.csv` | Not implemented |
| Columns `date`, `content`, `amount`, `type` | Planned | Not implemented |
| One database record per transaction | Planned | Not implemented |
| Files may exceed 1 million rows | Planned streaming + batches | Not implemented |
| Optional client authorization | Planned as JWT in `specs/003-jwt-authorization` | Not implemented |
| At least two backend services | `import-service` and `transaction-service` | Scaffolded |
| Inter-service communication | Health call exists; batch persist planned in `specs/002` | Partially implemented |
| Component and infrastructure diagrams | `docs/diagrams/` | Done for current design |
| README principles, structure, local run, CURL | `README.md` | Live health CURL done; import CURL planned |
| Local run | README + Docker Compose | Services run; Docker Desktop still needed for PostgreSQL |
| Fresh start creates SQL tables | Planned in constitution and specs `001`, `003`, `004` | Not implemented |
| Unit tests recommended | Health tests exist; import tests planned | Partial |
| Backend only, no frontend | Confirmed | Confirmed |

## Out of scope for the brief

- Frontend application
- Bank statement matching or settlement beyond importing raw transactions
- Kafka, pub/sub, S3, and GCS in the first implementation

## Remaining implementation order

1. JWT login
2. File storage and import session accept/poll APIs
3. Streaming import and transaction persistence
4. README CURL commands for the implemented APIs
