# Bank Reconciliation System Constitution

## Core Principles

### I. Spec-Driven Delivery
Every assignment feature starts as a specification, then a plan, then tasks, then implementation. Agents and humans do not implement undocumented behavior. Ambiguity is recorded as `NEEDS CLARIFICATION` and resolved before coding.

### II. Assignment Completeness
The solution must satisfy `Assignment - BE.pdf`: HTTP import of Excel/CSV transactions, one database record per transaction, files that may exceed 1 million rows, at least two backend services with inter-service communication, solution diagrams, and a README with principles, folder structure, local run steps, and full CURL commands.

### III. Two-Service Boundary
`import-service` owns the public HTTP import API, file parsing, and orchestration. `transaction-service` owns persistence and transaction records in PostgreSQL. Services communicate over HTTP. Controllers stay thin; business rules live in services.

### IV. Contract Stability
External request and response JSON uses `snake_case`. Internal TypeScript uses `camelCase`. Breaking contract changes require an explicit spec update. Status codes stay stable once documented in CURL examples.

### V. Scale-Safe Import
Import of 1 million+ rows must stream and batch. The API must not load the entire file into memory. Import returns `import_id` immediately; background work performs inserts. Public session APIs stay stable if a later broker or cron job replaces that worker. Uploaded files are saved through a storage feature so local disk can later be replaced by S3 or Google Cloud Storage. Writes that persist money-related records use transactions or idempotent batch inserts. List endpoints are paginated.

### VI. Security by Default
Import is treated as a protected back-office operation. Clients log in and receive a JWT before import. Secrets stay in environment variables. Internal service calls use a dedicated token, not the public client JWT.

### VII. Local Reproducibility
The system must run on a local computer with documented steps. Docker Compose provides PostgreSQL 19. A fresh start, including a new Docker volume or image, MUST create every required SQL table before the APIs are used. Schema setup MUST NOT insert test or sample business data. Application rows are created when the code runs or when tests execute. Unit tests are required for public service methods. README CURL commands must match the running API.

## Technical Constraints

- Runtime: NestJS 12, TypeScript, Node.js 22.12+
- Database: PostgreSQL
- Local infrastructure: Docker Compose
- Module format: CommonJS with Jest, matching this repository's TypeScript conventions
- File names: kebab-case. Classes: PascalCase. One export per file.

## Governance

This constitution overrides convenience shortcuts. Specs, plans, and tasks live under `specs/`. Each source requirement file has its own coverage record under `docs/requirements/`, including received date, insert-after point, and implementation order. Implementation that conflicts with the constitution must update the constitution first. Later sessions continue from the current spec status instead of restarting the assignment.

**Version**: 1.0.2 | **Ratified**: 2026-12-28 | **Last Amended**: 2026-12-28
