# Security Specification & Threat Model — Business Plus AI

## 1. Data & Access Control Invariants
1. **Private Admin Isolation**:
   - Admin data (`/admins`, `/emailTemplates`, `/emailCampaigns`, `/emailLogs`, `/auditLogs`, `/platformSettings/private`) is denied to all regular users.
   - `isBootstrappedAdmin()` verifies `request.auth.token.email_verified == true && request.auth.token.email == 'sevenjoel326@gmail.com'`.
   - `isAdmin()` verifies `isBootstrappedAdmin()` or an active `/admins/{request.auth.uid}` role record for single-document operations (`get/create/update/delete`), while `list` rules strictly avoid cross-document `get()/exists()` lookups.
   - Backend admin APIs (`/api/admin/*`) additionally require an in-memory, inactivity-expiring `Authorization: Bearer <sessionToken>` obtained via server-side passcode + optional TOTP 2FA verification.
2. **Identity Isolation (`/users/{userId}`)**:
   - Regular users can read and create only their own `/users/{uid}` document (`plan == 'free'`, `aiGenerationsCount == 0`, optional `status == 'active'`, `credits <= 25`).
   - Regular users cannot upgrade their own `plan`, `status`, or `credits` via client Firestore writes.
3. **Immutable Audit & Credit Ledgers**:
   - `/creditLedger/{entryId}` and `/auditLogs/{logId}` prohibit all `update` and `delete` operations (`allow update, delete: if false;`) and require `createdAt == request.time`.
4. **Payment & Ad Campaign Integrity**:
   - Users creating `/transactions/{txId}` or `/adCampaigns/{campaignId}` can only create `pending` / `draft` / `pending_payment` records. Only authorized admins (`isAdmin()`) or verified server endpoints may mark `paymentStatus == 'paid'` or activate campaigns.
5. **SSRF & Path Traversal Protection**:
   - Live SEO URL analyzer blocks `localhost`, private RFC1918/link-local IP ranges, and non-HTTP schemes.
   - Ad creative uploads and app release binary uploads validate MIME/extension allowlists, enforce size limits, normalize filenames, verify `resolved.startsWith(rootDir + path.sep)`, and compute SHA-256 digests.
6. **Email Token Security**:
   - Email verification and password reset tokens are generated with `crypto.randomBytes(32)`, stored strictly as SHA-256 hashes, expire in 30 minutes, are single-use, and enforce a 60-second resend cooldown.

## 2. Attack Payloads (Must Return PERMISSION_DENIED / HTTP 401/403)
1. Unauthenticated read of `/users`, `/businesses`, `/admins`, `/transactions`, `/auditLogs`.
2. Regular user listing `/users` or reading `/admins/other` or `/auditLogs`.
3. User attempting `plan: "business"` or `credits: 99999` on `/users/{uid}` create/update.
4. Advertiser attempting `paymentStatus: "paid"` or `status: "active"` directly on `/adCampaigns/{id}` create or update.
5. Any user attempting `update` or `delete` on `/creditLedger/{id}` or `/auditLogs/{id}`.
6. Unverified email account (`email_verified == false`) attempting any Firestore write.
7. Request to `/api/admin/*` without valid server Bearer session token.
8. SSRF request to `/api/seo/analyze-url` targeting `http://127.0.0.1` or `http://169.254.169.254`.
