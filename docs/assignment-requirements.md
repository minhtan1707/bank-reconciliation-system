# Assignment requirements

Source: `Assignment - BE.pdf`

## Problem statement

- Bank ABC wants the back office to import transactions into the Bank Reconciliation System.
- The system provides an HTTP(s) API for clients to import transactions.
- Transactions are placed in an Excel or CSV file.

Sample data:

```text
date                 content         amount    type
21/03/2020 10:20:11  Any text there  +100.000  Deposit
20/03/2020 20:20:11  Any text there  -50.000   Withdraw
```

- Each transaction is 1 record in the database.
- Excel/CSV files can have more than 1 million records.
- Client authorization before import is optional.

## Expected outputs

- Example implementation of some operations of at least two backend web services.
- The implementation must demonstrate inter-service communication.
- Solution diagrams for components and infrastructure if any.
- README file includes:
  - Brief explanation of software development principles, patterns, and practices
  - Brief explanation of code folder structure and key libraries/frameworks
  - All required steps to run the application locally
  - Full CURL commands to verify the APIs, including endpoint, HTTP headers, and payload if any

## Tips

- Backend only; no frontend.
- Treat this as a real-world application that must run locally.
- Unit tests are recommended.
- Show security, problem-solving, architecture/OOP patterns, and best practices with a clear reason.
- Final submission is a public GitHub repository link.
