# Infrastructure diagram

```mermaid
flowchart TB
  subgraph local [Local computer]
    Client[CURL / HTTP client]
    subgraph compose [Docker Compose]
      PG[(postgres:19-alpine)]
    end
    Import[NestJS import-service]
    Transaction[NestJS transaction-service]
  end

  Client --> Import
  Import --> Transaction
  Transaction --> PG
```

Local development can run NestJS on the host and PostgreSQL in Docker. Full Compose files also exist for both services.
