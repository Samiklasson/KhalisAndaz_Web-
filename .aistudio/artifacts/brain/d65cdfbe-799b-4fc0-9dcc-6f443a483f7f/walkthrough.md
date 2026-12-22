# Security Summary

KhalisAndaz is hardened across checkout inputs, payment handling, client storage, authentication, and Firestore security rules.

## Protections Implemented
- **Database Access Control & PII Isolation (`firestore.rules`)**: Default-deny catch-all at the root. Customer orders (`/orders/{orderId}`) and line items (`/orders/{orderId}/items/{itemId}`) contain personal information (name, phone, address, optional transfer TID) and are strictly readable, listable, and updatable only by verified administrators (`request.auth.token.email_verified == true` AND either `samiklasson.dev@gmail.com` or an entry in `/admins/{uid}`). Client writes to `/admins/{uid}` and order deletions are fully denied.
- **Canonical Price & Arithmetic Enforcement**: Both the client (`sanitizeCartItems` reconstructing items from `PRODUCTS`) and Firestore security rules (`isCanonicalVariantPrice` for all 11 catalog variants, delivery fee formula `subtotalPkr >= 5000 ? 0 : 250`, and `totalPkr == subtotalPkr + deliveryFeePkr`) block price, fee, and total tampering.
- **Atomic Line Items & Anti-Injection**: Checkout writes the order document and its immutable line items in a single `writeBatch`. Rules require `itemId == data.variantId`, `!exists(parent) && existsAfter(parent)` on line item creation, strict `hasAll`/`hasOnly` key allowlists (no shadow fields or customer-injected `adminNote`), server timestamps (`request.time`), `status == 'pending'`, and `paymentVerified == false`.
- **Safe Input & Storage Hygiene**: Input sanitization strips ASCII control characters, applies `maxLength` limits synced with `firebase-blueprint.json`, validates phone numbers and optional transaction IDs, uses `crypto.getRandomValues` for order references (`KA-XXXXXX`), and no longer stores customer PII in `localStorage`.
- **Safe Rendering & Auth**: Zero `dangerouslySetInnerHTML`, `innerHTML`, `eval`, or `window.open` usage. Admin Orders access uses Google Sign-In (`signInWithPopup`) with verified-email checking before any Firestore query executes.

## Important Operational Note
- **Manual Payment Verification**: Meezan Bank (`00300113813821`) and JazzCash (`03486938130`) are manual transfer options — no card numbers or live payment secrets are stored in this app. Always verify the actual incoming credit in your bank/JazzCash statement before marking an order **Payment Verified** and dispatching.
- **Review Before Broad Launch**: Because client-side Firestore security rules cannot run a server-side sum across subcollection items, always cross-check the expanded line items against the order total during manual fulfillment. Please review `firestore.rules` before expanding to multiple staff accounts or high-volume public traffic.

## PoC Verification
- **Firestore Security Rules ESLint**: `npx eslint firestore.rules` and `npx eslint DRAFT_firestore.rules` passed with zero errors using `@firebase/eslint-plugin-security-rules`.
- **Adversarial Rule Coverage**: `security_spec.md` and `firestore.rules.test.ts` cover 12 adversarial payloads (shadow field injection, self-verified payment, status forging, client timestamp spoofing, total/delivery tampering, ID poisoning, admin note injection, public PII scraping, unverified admin email spoofing, `/admins` privilege escalation, post-create line item injection, and admin update value poisoning).
- **Static DOM/Sink Check**: Grep across `src/` confirmed zero unsafe DOM injection sinks (`dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`, `window.open`, `document.write`) and confirmed customer order PII is no longer persisted to `localStorage`.
- **Build & Type Check**: `compile_applet` (Vite production build) and `lint_applet` (`tsc --noEmit`) run clean.
