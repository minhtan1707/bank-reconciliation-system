# Import sequence

```mermaid
sequenceDiagram
  participant Client
  participant Import as import-service
  participant Tx as transaction-service
  participant DB as PostgreSQL

  Client->>Import: POST /api/v1/auth/login
  Import-->>Client: JWT access_token
  Client->>Import: POST /api/v1/imports (Excel/CSV + Bearer JWT)
  Import->>DB: Create import session and save file
  Import-->>Client: import_id, status accepted
  Import->>Import: Background stream and validate rows
  Import->>Tx: POST /api/v1/internal/transactions/batch
  Tx->>DB: Insert one record per transaction
  Tx-->>Import: Batch result
  Import->>DB: Update session counts and status
  Client->>Import: GET /api/v1/imports/{import_id}
  Import-->>Client: Session status and counts
```

If a batch fails or a service restarts, the session row and saved file remain. The worker retries or resumes that `import_id`. The client keeps polling the same status API.

The sequence above is the target design. Workspace setup currently implements health and downstream health only.
