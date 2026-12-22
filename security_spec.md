# KhalisAndaz Firestore Security Specification

## 1. Data Invariants
1. **Order Identity & Integrity**: Every `/orders/{orderId}` document ID must match `^KA-[A-HJ-NP-Z2-9]{6}$` and equal `orderNumber`.
2. **Zero Self-Verification / Zero Status Forging**: Newly created orders must always have `status == 'pending'`, `paymentVerified == false`, and must not contain `adminNote` or shadow fields.
3. **Server Timestamp Integrity**: Both `createdAt` and `updatedAt` must equal `request.time` on creation; `createdAt` is immutable on update and `updatedAt` must equal `request.time`.
4. **Arithmetic & Fee Integrity**: `deliveryFeePkr` must equal `0` when `subtotalPkr >= 5000`, otherwise `250`. `totalPkr` must equal `subtotalPkr + deliveryFeePkr`.
5. **PII Isolation**: Customer PII (`fullName`, `phone`, `address`, `paymentReference`) in `/orders/{orderId}` and line items in `/orders/{orderId}/items/{itemId}` are strictly readable and listable only by verified admins (`email_verified == true` AND either `samiklasson.dev@gmail.com` or present in `/admins/{uid}`).
6. **Atomic Line Items**: Every `/orders/{orderId}/items/{itemId}` must be created in the same atomic batch as a brand-new parent `/orders/{orderId}` (`!exists(parent) && existsAfter(parent)`), and line items are immutable afterward (no update, no delete).
7. **Immutable Admin Registry**: `/admins/{uid}` cannot be created, updated, deleted, or listed from client SDKs.
8. **Audit Preservation**: Orders cannot be deleted from client SDKs (`allow delete: if false`). Admins may only transition order status to `cancelled`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on Order Create**: Includes `"isAdmin": true` or `"discountPkr": 5000` -> Denied by `hasOnly`.
2. **Self-Verified Payment on Create**: Sets `"paymentVerified": true` -> Denied by `data.paymentVerified == false`.
3. **Status Forging on Create**: Sets `"status": "delivered"` -> Denied by `data.status == 'pending'`.
4. **Client Timestamp Spoofing**: Sets `"createdAt": "2020-01-01T00:00:00Z"` -> Denied by `createdAt == request.time`.
5. **Total/Delivery Manipulation**: Sets `subtotalPkr: 1000, deliveryFeePkr: 0, totalPkr: 1` -> Denied by delivery formula and total math check.
6. **ID Poisoning Attack**: Creates `/orders/` with a 1,500-char random doc ID -> Denied by `isValidId` and regex `^KA-[A-HJ-NP-Z2-9]{6}$`.
7. **Admin Note Injection by Customer**: Customer sets `"adminNote": "PAID"` on create -> Denied by create key allowlist.
8. **Public PII Scrape (`list /orders`)**: Unauthenticated or non-admin signed-in user runs `getDocs(collection(db, 'orders'))` -> Denied by `isAdmin()`.
9. **Spoofed Admin Email (Unverified Token)**: User token has `email: "samiklasson.dev@gmail.com"` with `email_verified: false` -> Denied by `request.auth.token.email_verified == true`.
10. **Privilege Escalation (`/admins/{uid}`)**: Signed-in user writes `{ email: "evil@x.com", role: "admin" }` to `/admins/evil` -> Denied by `allow write: if false`.
11. **Post-Creation Line Item Injection**: Attacker adds an item to an existing `/orders/KA-AB23CD/items/x` after checkout -> Denied by `!exists(parent) && existsAfter(parent)`.
12. **Value Poisoning on Admin Update**: Admin or attacker attempts to update `totalPkr` or pass a 10KB string to `adminNote` or set `status: "hacked"` -> Denied by `affectedKeys().hasOnly(...)` and `isValidOrderUpdate(...)`.
