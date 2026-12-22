# THRIVE 2.0 Security Specification (Phase 0 TDD)

## Data Invariants
1. **Strict Owner Isolation**: Every user profile (`/users/{userId}`) and all subcollections (`dailyLogs`, `planItems`, `weightEntries`, `activityDays`) are strictly accessible only to the verified authenticated owner (`request.auth.uid == userId && request.auth.token.email_verified == true`).
2. **PII Isolation**: `email` is stored inside `/users/{userId}` which denies all reads and lists to non-owners.
3. **Immutable Ownership & Creation Timestamps**: `ownerId` and `createdAt` can never change after document creation. `createdAt` and `updatedAt` must equal `request.time`.
4. **Master Gate Relational Sync**: Every subcollection write verifies `exists(/databases/$(database)/documents/users/$(userId))` and `resource.data.ownerId == request.auth.uid` on list queries.
5. **Strict Key & Type Bounding**: No shadow fields (`hasOnly`), bounded numeric ranges, bounded string lengths, and regex-guarded IDs (`^[a-zA-Z0-9_\-]+$`).

## Dirty Dozen Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Cross-Tenant Profile Read**: User B reads `/users/userA`.
2. **Cross-Tenant Plan Write**: User B creates `/users/userA/planItems/item1` with `ownerId: "userA"`.
3. **Owner Spoofing**: User A creates `/users/userA/planItems/item1` with `ownerId: "userB"`.
4. **Shadow Field Injection**: User A adds `isAdmin: true` on `/users/userA` create or update.
5. **Unverified Email Spoof**: User with `email_verified: false` attempts write to `/users/userA`.
6. **ID Poisoning**: Document ID longer than 128 chars or containing special chars (`../evil`).
7. **Timestamp Forgery**: Client sends past/future `createdAt` or `updatedAt` != `request.time`.
8. **Immutable Field Tampering**: Update attempts to alter `ownerId` or `createdAt` on an existing plan item.
9. **Value Poisoning**: Update sets `weightKg: 9999` or `waterLiters: -5` or `title: <500 chars>`.
10. **Invalid Enum**: Create `planItem` with `category: "hacking"`.
11. **Blanket List Scraping**: User B runs `list` query on `/users/userA/weightEntries`.
12. **Orphaned Subcollection Create**: User creates `/users/userA/dailyLogs/2026-12-22` before parent `/users/userA` exists.
