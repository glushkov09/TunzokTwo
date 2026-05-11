# Security Specification for Tunzok Firebase

## Data Invariants
- A user can only read and write their own profile data.
- The `username` must be unique across the platform (checked via query or unique mapping).
- `exp` and `level` must be non-negative.
- `lastWheelSpin` must be a valid ISO timestamp and can only be updated if 24h have passed (logic enforced by server preferably, but rules check identity).

## The "Dirty Dozen" Payloads
1. Create user with stolen UID.
2. Update another user's `exp`.
3. Set `premiumUntil` to 10 years in the future without payment.
4. Read another user's physical metrics (PII).
5. Mass-delete the `users` collection.
6. Inject 1MB string into `username`.
7. Update `aiRequests` without spinning the wheel (server-side check).
8. Create user without a `username`.
9. Repeat wheel spin in less than 24h.
10. Set `level` to 100 instantly.
11. Update `createdAt` timestamp.
12. Fetch all users via `list` query (blanket read).

## Audit Plan
- Verify `isOwner()` for all user document access.
- Restrict `list` operations.
- Validate data types and sizes.
