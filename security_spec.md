# Security Specification for WebcelSeguros

## Data Invariants
1. **User Identity**: A user cannot modify their own `role` or `companyId` once created (except Super Admin).
2. **Company Boundaries**: Most data (policies, quotes, claims, etc.) must belong to a valid `companyId`.
3. **Super Admin Privilege**: `celtronweb@gmail.com` (if verified) has full access to everything.
4. **Email Verification**: All writes (except company requests) require a verified email.

## The "Dirty Dozen" Payloads (Logical Attack Vectors)

1. **Identity Spoofing**: Attempt to create a user profile with `role: "Super Admin"` as a standard user.
2. **Horizontal Privilege Escalation**: Attempt to read a policy from another company.
3. **Vertical Privilege Escalation**: A "Corretor" (Broker) attempting to delete a "Company" document.
4. **Shadow Field Injection**: Adding `isVerified: true` to a policy update to bypass logic.
5. **ID Poisoning**: Creating a document with a 1MB string as the ID.
6. **State Skip**: Updating a claim status from "Em Análise" back to a non-existent state or jumping to "Aprovado" without being an Admin.
7. **Orphaned Record**: Creating a policy with a non-existent `companyId`.
8. **PII Leak**: A guest (authenticated but not owner/admin) attempting to `get` a user's private info.
9. **Timestamp Spoofing**: Attempting to set `createdAt` to a date in the past.
10. **Denial of Wallet**: Sending a massive array of 100,000 items in a single document field.
11. **Unverified Write**: Attempting to create data before verifying the email address.
12. **Immortality Bypass**: Attempting to change the `clientId` of an existing policy.

## Security Rules Test Plan
We will use `firestore.rules` to block all the above.
