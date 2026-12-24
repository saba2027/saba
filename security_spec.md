# Security Specification — Saba Corp & Muluk Saba Platform

## Data Invariants
1. Admin access is restricted exclusively to a verified Google Sign-In session where `request.auth.token.email == 'ipsf.cga@gmail.com'`, `request.auth.token.email_verified == true`, and `request.auth.token.firebase.sign_in_provider == 'google.com'`.
2. Private user profiles (`/users/{userId}`) contain PII (`email`) and are readable only by their owner or the verified admin. Self-assigned privilege/role fields are forbidden.
3. User translation history (`/users/{userId}/translations/{translationId}`) is readable, creatable, and deletable strictly by its authenticated owner (`userId == request.auth.uid`) with verified parent profile existence.
4. Public visit aggregates (`/stats/global` and `/countryStats/{countryCode}`) contain zero PII and allow only exact `+1` atomic increments on update and initial value `1` on create, with server timestamps (`request.time`).
5. Anonymous visitor patterns (`/userPatterns/{sessionId}`) contain zero PII (no email, displayName, UID, or IP). Visitors may create or update only their own bounded session document (`startedAt` and `sessionId` immutable), while `get`, `list`, and `delete` are strictly restricted to the verified Google admin.

## Dirty Dozen Adversarial Payloads (all MUST fail with PERMISSION_DENIED)
1. **Unverified Admin Email Spoof**: `{ email: "ipsf.cga@gmail.com", email_verified: false }` attempting `list /userPatterns`.
2. **Apple Provider Admin Attempt**: `{ email: "ipsf.cga@gmail.com", email_verified: true, sign_in_provider: "apple.com" }` attempting `list /userPatterns`.
3. **Self-Assigned Role Shadow Field**: `{ uid, displayName, email, providerId: "google.com", role: "admin", createdAt: serverTimestamp(), updatedAt: serverTimestamp() }` on `/users/{uid}`.
4. **Cross-User Profile Read**: Signed-in user `alice` reading `/users/bob`.
5. **Cross-User Translation Write**: Signed-in user `alice` writing `/users/bob/translations/t1`.
6. **Public Pattern Scraping**: Non-admin signed-in user calling `getDocs(collection(db, 'userPatterns'))`.
7. **Counter Inflation Attack**: Updating `/stats/global` from `totalVisits: 10` to `totalVisits: 99999`.
8. **Country Code Poisoning**: Creating `/countryStats/NOT_A_CODE` or setting `count: 500` on create.
9. **Client Timestamp Forgery**: Creating `/userPatterns/sess_123456` with client-provided past `startedAt`.
10. **Immutable Field Overwrite**: Updating `/userPatterns/sess_123456` to change `sessionId` or `startedAt`.
11. **Unbounded Array Exhaustion**: Sending `pagesVisited` with 50 items to `/userPatterns/sess_123456`.
12. **ID Poisoning Attack**: Writing document ID exceeding 128 characters or containing invalid characters into `/users/{badId}` or `/userPatterns/{badId}`.
