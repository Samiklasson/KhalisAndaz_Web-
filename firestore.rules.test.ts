/**
 * Security Rules Unit Tests (Dirty Dozen Adversarial Suite)
 * Run with Firebase Emulator + @firebase/rules-unit-testing:
 *   npm i -D @firebase/rules-unit-testing vitest
 *   firebase emulators:exec --only firestore "npx vitest run firestore.rules.test.ts"
 */
import fs from 'node:fs';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';

let testEnv: RulesTestEnvironment;

const VALID_ORDER_ID = 'KA-AB23CD';

function validOrderData(overrides: Record<string, unknown> = {}) {
  return {
    orderNumber: VALID_ORDER_ID,
    fullName: 'Bilal Ahmed',
    phone: '0300 1234567',
    city: 'Okara',
    address: 'House 12, Street 4, Model Town, Okara',
    paymentMethod: 'Meezan Bank Transfer',
    paymentReference: 'MZ123456789',
    paymentVerified: false,
    status: 'pending',
    itemCount: 1,
    itemsSummary: 'Pure Desi Ghee (1kg Family Jar) x1',
    subtotalPkr: 3700,
    deliveryFeePkr: 250,
    totalPkr: 3950,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    ...overrides,
  };
}

export async function runDirtyDozenSuite() {
  testEnv = await initializeTestEnvironment({
    projectId: 'khalisandaz-rules-test',
    firestore: {
      rules: fs.readFileSync('firestore.rules', 'utf8'),
    },
  });

  const guest = testEnv.unauthenticatedContext().firestore();
  const spoofedAdmin = testEnv
    .authenticatedContext('spoof-uid', {
      email: 'samiklasson.dev@gmail.com',
      email_verified: false,
    })
    .firestore();
  const regularUser = testEnv
    .authenticatedContext('customer-uid', {
      email: 'customer@example.com',
      email_verified: true,
    })
    .firestore();
  const realAdmin = testEnv
    .authenticatedContext('admin-uid', {
      email: 'samiklasson.dev@gmail.com',
      email_verified: true,
    })
    .firestore();

  // Valid atomic checkout succeeds
  const validBatch = writeBatch(guest);
  validBatch.set(doc(guest, 'orders', VALID_ORDER_ID), validOrderData());
  validBatch.set(doc(guest, 'orders', VALID_ORDER_ID, 'items', 'ghee-1kg'), {
    productId: 'desi-ghee',
    variantId: 'ghee-1kg',
    name: 'Pure Desi Ghee',
    variantLabel: '1kg Family Jar',
    unitPricePkr: 3700,
    quantity: 1,
    lineTotalPkr: 3700,
  });
  await assertSucceeds(validBatch.commit());

  // 1. Shadow Field Injection
  await assertFails(
    setDoc(doc(guest, 'orders', 'KA-CD34EF'), validOrderData({ orderNumber: 'KA-CD34EF', isAdmin: true }))
  );

  // 2. Self-Verified Payment on Create
  await assertFails(
    setDoc(doc(guest, 'orders', 'KA-EF45GH'), validOrderData({ orderNumber: 'KA-EF45GH', paymentVerified: true }))
  );

  // 3. Status Forging on Create
  await assertFails(
    setDoc(doc(guest, 'orders', 'KA-GH56JK'), validOrderData({ orderNumber: 'KA-GH56JK', status: 'delivered' }))
  );

  // 4. Client Timestamp Spoofing
  await assertFails(
    setDoc(
      doc(guest, 'orders', 'KA-JK67LM'),
      validOrderData({ orderNumber: 'KA-JK67LM', createdAt: new Date('2020-01-01') })
    )
  );

  // 5. Total / Delivery Manipulation
  await assertFails(
    setDoc(
      doc(guest, 'orders', 'KA-LM78NP'),
      validOrderData({ orderNumber: 'KA-LM78NP', subtotalPkr: 1000, deliveryFeePkr: 0, totalPkr: 1 })
    )
  );

  // 6. ID Poisoning Attack
  await assertFails(
    setDoc(doc(guest, 'orders', 'A'.repeat(1500)), validOrderData({ orderNumber: 'A'.repeat(1500) }))
  );

  // 7. Admin Note Injection on Create
  await assertFails(
    setDoc(doc(guest, 'orders', 'KA-NP89QR'), validOrderData({ orderNumber: 'KA-NP89QR', adminNote: 'PAID' }))
  );

  // 8. Public PII Scrape
  await assertFails(getDocs(collection(guest, 'orders')));
  await assertFails(getDoc(doc(regularUser, 'orders', VALID_ORDER_ID)));

  // 9. Spoofed Admin Email (email_verified: false)
  await assertFails(getDocs(collection(spoofedAdmin, 'orders')));

  // 10. Privilege Escalation (/admins/{uid})
  await assertFails(setDoc(doc(regularUser, 'admins', 'customer-uid'), { email: 'customer@example.com', role: 'admin' }));

  // 11. Post-Creation Line Item Injection
  await assertFails(
    setDoc(doc(guest, 'orders', VALID_ORDER_ID, 'items', 'gur-1kg'), {
      productId: 'organic-gur',
      variantId: 'gur-1kg',
      name: 'Organic Gur',
      variantLabel: '1kg Cotton Pouch',
      unitPricePkr: 980,
      quantity: 1,
      lineTotalPkr: 980,
    })
  );

  // 12. Value Poisoning on Admin Update
  await assertFails(
    updateDoc(doc(realAdmin, 'orders', VALID_ORDER_ID), {
      totalPkr: 1,
      updatedAt: serverTimestamp(),
    })
  );
  await assertSucceeds(
    updateDoc(doc(realAdmin, 'orders', VALID_ORDER_ID), {
      status: 'confirmed',
      paymentVerified: true,
      adminNote: 'Confirmed via Meezan app',
      updatedAt: serverTimestamp(),
    })
  );

  await testEnv.cleanup();
}
