# Component diagram

```mermaid
flowchart LR
  Client[Back office HTTP client]
  Import[import-service :3000]
  Storage[File storage: local disk now, S3/GCS later]
  Transaction[transaction-service :3001]
  DB[(PostgreSQL)]

  Client -->|HTTP login / import / status| Import
  Import -->|save and open upload| Storage
  Import -->|HTTP health and later batch persist| Transaction
  Transaction --> DB
  Import --> DB
```

`import-service` is the public API. `transaction-service` owns transaction records. Import sessions and file storage keys live with the import flow.
