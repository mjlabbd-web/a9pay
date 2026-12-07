# Security Specification & Payload-First TDD

## 1. Data Invariants
1. Every document ID (`userId`, `walletId`, `orderId`, `txId`, `claimId`, `notifId`) must match `^[a-zA-Z0-9_\-]+$` and be <= 128 chars.
2. PII (`email`, `phone`) is strictly isolated in `/users/{userId}/private/info` and readable/writable only by `isOwner(userId)` or `isAdmin()`.
3. Users cannot self-assign `role: "admin"` on registration or update `role` unless they are already verified admins (`mjlabbd@gmail.com` with `email_verified == true` or listed in `/admins/{uid}`).
4. All `createdAt` and `updatedAt` fields must match `request.time` on creation, and `createdAt` + `ownerId` are immutable on updates.
5. Terminal state locking: once an `/orders/{orderId}` document reaches `status: "completed"` or `"cancelled"`, non-admins cannot update it.
6. Every `allow list` rule evaluates `resource.data` directly against `request.auth.uid` (or `resource.data.status == 'available'` for open marketplace orders) or `isAdmin()`.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Create**: Unauthenticated user creating `/wallets/w1` -> Denied.
2. **Self-Admin Escalation**: Regular user creating `/users/{uid}` with `role: "admin"` -> Denied.
3. **Ghost Field Shadow Write**: User creating `/wallets/w1` with extra field `isVerified: true` -> Denied by `hasOnly`.
4. **Email Spoofing**: Unverified email token (`email_verified: false`) attempting admin read on `/users` -> Denied.
5. **Cross-User PII Access**: User A reading `/users/{userB}/private/info` -> Denied.
6. **ID Poisoning**: Creating `/wallets/bad$id!!withspaces` -> Denied by `isValidId()`.
7. **Owner Spoofing**: User A creating `/transactions/tx1` with `ownerId: userB` -> Denied.
8. **Client Timestamp Forgery**: Creating `/wallets/w1` with `createdAt` != `request.time` -> Denied.
9. **Terminal Order Mutation**: Non-admin updating an `/orders/{orderId}` whose `status` is already `"completed"` -> Denied.
10. **Immutable Field Mutation**: User updating `ownerId` or `createdAt` on `/wallets/{walletId}` -> Denied.
11. **Oversized String Exhaustion**: Creating `/notifications/n1` with a 5,000-character `body` -> Denied by `.size() <= 300`.
12. **Blanket Collection Scrape**: User A attempting `list` on `/transactions` without scoping to `ownerId == request.auth.uid` -> Denied.
