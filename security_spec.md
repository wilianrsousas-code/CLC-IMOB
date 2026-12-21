# CLC Imobiliária — Firestore Security Specification (Phase 0 & Phase 5)

## 1. Data Invariants & Relationship Mapping
- **Master Source of Truth for RBAC**: `/admins/{uid}` + bootstrapped owner email (`wilianrsousas@gmail.com`) strictly gated by `request.auth.token.email_verified == true`.
- **Properties (`/properties/{propertyId}`)**: Public visitors may only `get` or `list` documents where `resource.data.published == true`. Drafts (`published == false`) are strictly invisible to non-admins. Only verified admins may create, update, or delete listings. `createdAt` and `createdBy` are immutable after creation; timestamps must equal `request.time`.
- **Campaigns (`/campaigns/{campaignId}`)**: Public visitors may only `get` or `list` documents where `resource.data.active == true`. Only verified admins may create, update, or delete campaigns.
- **Site Settings (`/siteSettings/{settingId}`)**: Only document ID `public` is publicly readable via `get` (no public `list`). Only verified admins may create or update `siteSettings/public`.
- **Leads (`/leads/{leadId}`) — PII Isolated**: Contains customer `name`, `phone`, `email`. Public visitors may ONLY `create` a new lead with `status == 'novo'`, bounded string lengths, no `adminNotes`, and `createdAt == request.time`. Public `get`, `list`, `update`, and `delete` are strictly DENIED. Only verified admins can read, list, triage (`status`/`adminNotes`), or delete leads.
- **Admins (`/admins/{userId}`)**: Strictly readable and writable by verified admins only. Self-assignment by non-admins is impossible.

## 2. The "Dirty Dozen" Attack Payloads (All MUST Return PERMISSION_DENIED)
1. **Self-Admin Escalation**: Non-admin user attempts `setDoc('/admins/{ownUid}', { role: 'admin', ... })`.
2. **Email Spoofing (Unverified Token)**: Authenticated token with `email == 'wilianrsousas@gmail.com'` and `email_verified == false` attempts to write `/properties/prop-1`.
3. **PII Leak via Lead Get**: Non-admin authenticated user attempts `getDoc('/leads/lead-1')`.
4. **PII Leak via Lead List Scraping**: Anonymous or non-admin user attempts `getDocs('/leads')`.
5. **Draft Property Leak**: Public user attempts `getDoc('/properties/draft-1')` where `published == false`.
6. **Shadow Field Injection on Lead Create**: Public visitor submits `/leads/lead-2` with extra ghost field `isVerified: true` or `adminNotes: 'hacked'`.
7. **Status Forgery on Lead Create**: Public visitor submits `/leads/lead-3` with `status: 'concluido'` instead of `'novo'`.
8. **Timestamp Forgery**: Admin or public client attempts `create` with client-side timestamp != `request.time`.
9. **Immutable Field Tampering**: Admin attempts `update` on `/properties/prop-1` changing `createdBy` or `createdAt`.
10. **ID Poisoning**: Attacker attempts `create` on `/leads/invalid@id$with%chars_and_1500_bytes...`.
11. **Value Poisoning / Oversized Payload**: Public visitor submits `/leads/lead-4` with `message` > 2000 chars or `phone` as boolean.
12. **Array Exhaustion**: Admin/client submits `/properties/prop-2` with `imageUrls.size() > 10` or non-string `features[0]`.

## 3. Red Team Audit Conflict Matrix
| Collection | Identity Spoofing | Shadow Update | Email Spoofing | PII Leak | Query Trust | Value/ID Poisoning |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/admins/{userId}` | PASS (`isAdmin()`) | PASS (`hasOnly`) | PASS (`email_verified == true`) | PASS (`isAdmin()`) | PASS (`isAdmin()`) | PASS (`isValidId` + `.size()`) |
| `/properties/{propertyId}` | PASS (`createdBy == uid`) | PASS (`hasOnly` + `affectedKeys`) | PASS (`email_verified == true`) | PASS (no private PII) | PASS (`published == true \|\| isAdmin()`) | PASS (`isValidProperty` + array size caps) |
| `/campaigns/{campaignId}` | PASS (`createdBy == uid`) | PASS (`hasOnly` + `affectedKeys`) | PASS (`email_verified == true`) | PASS (public promo copy) | PASS (`active == true \|\| isAdmin()`) | PASS (`isValidCampaign` + `.size()`) |
| `/siteSettings/{settingId}` | PASS (`updatedBy == uid`) | PASS (`hasOnly` + `affectedKeys`) | PASS (`email_verified == true`) | PASS (`settingId == 'public'` only) | PASS (`allow list: if isAdmin()`) | PASS (`isValidSiteSettings` + `.size()`) |
| `/leads/{leadId}` | PASS (admin triage only) | PASS (`hasOnly` on create & update) | PASS (`email_verified == true`) | PASS (`read/list: if isAdmin()`) | PASS (`allow list: if isAdmin()`) | PASS (`isValidLeadCreate` + `.size()`) |
