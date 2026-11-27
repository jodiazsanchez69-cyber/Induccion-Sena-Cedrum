# Firestore Security Specification · Inducción SENA

## 1. Data Invariants
1. Every `Ficha` belongs to an authenticated, email-verified Instructor (`instructorUid == request.auth.uid`), with immutable `createdAt`, `code`, and `instructorUid`.
2. Subcollections (`checkins`, `evaluations`, `leaderboard`, `votes`, `reflections`) cannot exist without an active parent `Ficha` document (`exists(/databases/$(database)/documents/fichas/$(fichaCode))`), and PII-bearing subcollections (`checkins`, `evaluations`) MUST match `parent.data.instructorUid`.
3. Apprentice PII (`documentId`) is strictly isolated: `checkins` and `evaluations` can ONLY be read/listed by the owning Instructor (`resource.data.instructorUid == request.auth.uid`) or bootstrapped Admin (`jodiazsanchez69@gmail.com`). Public leaderboard entries (`/leaderboard/{participantId}`) NEVER store `documentId`.
4. All IDs match `^[a-zA-Z0-9_-]+$` and `<= 128` chars. All strings enforce explicit `.size()` bounds. All timestamps (`createdAt`, `updatedAt`, `enteredAt`, `lastActiveAt`, `submittedAt`, `votedAt`) equal `request.time`.
5. No shadow/ghost fields are accepted on `create` or `update` (`keys().hasOnly(...)` and `affectedKeys().hasOnly(...)`).

## 2. Dirty Dozen Adversarial Payloads
1. Unauthenticated `create` on `/fichas/{fichaCode}` -> `PERMISSION_DENIED`.
2. Spoofed `instructorUid` on `/fichas/{fichaCode}` creation (`instructorUid != request.auth.uid`) -> `PERMISSION_DENIED`.
3. Unverified email (`email_verified == false`) creating a Ficha -> `PERMISSION_DENIED`.
4. Shadow field injection (`isAdmin: true` or `extraField: 1`) on `Ficha` or `ApprenticeCheckin` -> `PERMISSION_DENIED`.
5. Non-owner reading/listing `/fichas/{fichaCode}/checkins` (PII `documentId` leak) -> `PERMISSION_DENIED`.
6. Non-owner reading/listing `/fichas/{fichaCode}/evaluations` (PII `documentId` leak) -> `PERMISSION_DENIED`.
7. Client-forged timestamp (`createdAt != request.time`) on `Ficha` or `EvaluationAttempt` -> `PERMISSION_DENIED`.
8. Oversized ID poisoning (`fichaCode` > 128 chars or invalid characters like `$`) -> `PERMISSION_DENIED`.
9. Oversized string DoS (`text` > 240 chars in `reflections`, `programName` > 160 chars) -> `PERMISSION_DENIED`.
10. Orphaned subcollection write (`checkins` or `evaluations` targeting non-existent `fichaCode`) -> `PERMISSION_DENIED`.
11. Mutating immutable fields (`instructorUid` or `createdAt`) on `Ficha` update -> `PERMISSION_DENIED`.
12. Unauthenticated delete on `evaluations`, `checkins`, or `fichas` -> `PERMISSION_DENIED`.
