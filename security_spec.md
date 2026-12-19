# NOCTERA Security Specification

## Data Invariants
1. **Owner-Only Mutations**: Only the verified store owner (`valievakamilia652@gmail.com` with `email_verified == true`) or an explicitly recorded admin document in `/admins/{uid}` may create, update, or delete categories, products, or store settings.
2. **Public Visibility Boundary**: Unauthenticated visitors may only read `/products` where `isPublished == true`. Draft/hidden products (`isPublished == false`) are invisible to public `get` and `list` queries.
3. **Referential Integrity**: Every `/products/{productId}` must reference an existing `/categories/{categoryId}` document via `exists()`.
4. **Immutable Ownership & Temporal Integrity**: `ownerUid`, `createdBy`, and `createdAt` cannot be modified after creation. `createdAt` and `updatedAt` must equal `request.time`.
5. **Strict Schema Enforcement**: Every write checks exact required and allowed keys (`hasAll` + `hasOnly`), type safety, numeric bounds (`priceIqd >= 0 && priceIqd <= 100000000`), and string `.size()` caps.
6. **Privilege Escalation Prevention**: Users cannot write to `/admins/{uid}` to promote themselves. Only the bootstrapped verified owner may manage admin records.
7. **ID Poisoning Guard**: Every document path ID is validated against `^[a-zA-Z0-9_\\-]+$` with max length 128 on single-document operations.

## Dirty Dozen Adversarial Payloads (Must All Return `PERMISSION_DENIED`)
1. Unauthenticated `create` on `/products/p1` with valid schema.
2. Non-admin authenticated user `update` on `/products/p1` changing `priceIqd` to `0`.
3. Spoofed admin email (`valievakamilia652@gmail.com`) with `email_verified: false` creating `/categories/c1`.
4. Authenticated user `set` on `/admins/{ownUid}` attempting `{ role: "owner", email: "...", createdAt: request.time }`.
5. Public `list` query on `/products` without `where('isPublished', '==', true)`.
6. Public `get` on `/products/draft-book` where `isPublished == false`.
7. Shadow field injection on `/products/p1` (`isAdmin: true` or `extraField: "hack"`).
8. Negative price poisoning (`priceIqd: -5000`) on `/products/p1`.
9. Oversized description poisoning (`descriptionEn` > 5000 chars) on `/products/p1`.
10. Orphan category reference (`categoryId: "non-existent-cat"`) on `/products/p1` create.
11. Timestamp forgery (`createdAt: Timestamp(2020-01-01)` != `request.time`) on `/categories/c1`.
12. Document ID poisoning (`/products/../../etc/passwd` or 200-char ID) on `create`/`get`.
