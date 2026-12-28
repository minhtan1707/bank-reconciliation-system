# Data Model: Import Session Management

## Fresh start

A new Docker volume or image MUST create `import_sessions` and `transactions`. Both tables start empty. Rows are created by import or by tests.

## Entities

### ImportSession

| Field | Type | Notes |
|-------|------|-------|
| import_id | uuid | Public session id returned to the client |
| file_name | varchar | Original upload name |
| storage_key | varchar | Key returned by the file-storage feature |
| status | varchar | `accepted`, `processing`, `completed`, `failed` |
| processed_count | integer | Valid rows inserted |
| failed_count | integer | Invalid rows skipped |
| created_at | timestamptz | Accept time |
| updated_at | timestamptz | Last worker update |

### Transaction

| Field | Type | Notes |
|-------|------|-------|
| id | uuid | Primary key |
| import_id | uuid | Session that created the row |
| occurred_at | timestamptz | Parsed `date` |
| content | text | Raw content |
| amount | numeric | Signed amount |
| type | varchar | Deposit or Withdraw |

## Relationships

- One `ImportSession` has many `Transaction` rows.

## Indexes

- `import_sessions.import_id` primary key
- `transactions.import_id` for session lookup
