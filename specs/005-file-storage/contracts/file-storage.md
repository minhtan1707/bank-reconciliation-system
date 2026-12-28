# Contract: File Storage

Internal TypeScript contract. Not a public HTTP API.

## Operations

- `save(import_id, file_name, stream) -> storage_key`
- `open(storage_key) -> readable stream`
- `delete(storage_key)` optional cleanup after completed import

## Local adapter

- Writes to `uploads/<import_id>/<file_name>`
- `storage_key` example: `uploads/3f2c.../transactions.csv`

## Later adapters

- AWS S3: `storage_key` is the object key
- Google Cloud Storage: `storage_key` is the object name

Import session and worker code use only these operations.
