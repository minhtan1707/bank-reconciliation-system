# Tasks: Inter-Service Communication

- [x] T001 Create import-service and transaction-service as separate NestJS apps
- [x] T002 Add HTTP client call from import-service to transaction-service health
- [ ] T003 Protect internal transaction-service write APIs with `INTERNAL_SERVICE_TOKEN`
- [ ] T004 Send import batches from import-service to transaction-service
- [ ] T005 Add retry and timeout handling for internal HTTP calls
- [ ] T006 Document inter-service CURL and sequence in README diagrams
- [ ] T007 Confirm a fresh start leaves the empty `transactions` table ready for batch writes
