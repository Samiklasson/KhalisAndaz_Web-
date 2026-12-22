import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  FREE_DELIVERY_THRESHOLD_PKR,
  STANDARD_DELIVERY_FEE_PKR,
} from '../data/products';
import {
  OperationType,
  auth,
  db,
  handleFirestoreError,
} from '../firebase';
import {
  OrderRecord,
  OrderStatus,
  StoredOrderDoc,
  StoredOrderItemDoc,
} from '../types/store';
import {
  LIMITS,
  isValidPaymentRef,
  isValidPhone,
  sanitizeCartItems,
  sanitizeText,
} from '../utils/security';

const ORDER_ID_REGEX = /^KA-[A-HJ-NP-Z2-9]{6}$/;

export function buildItemsSummary(items: OrderRecord['items']): string {
  const joined = items
    .map((item) => `${item.name} (${item.variantLabel}) x${item.quantity}`)
    .join('; ');
  const cleaned = sanitizeText(joined, 500);
  return cleaned.length >= 3 ? cleaned : 'KhalisAndaz Order';
}

export async function submitOrderToFirestore(order: OrderRecord): Promise<void> {
  const safeItems = sanitizeCartItems(order.items);
  if (safeItems.length === 0) {
    throw new Error('Order has no valid catalog items.');
  }

  const orderId = order.orderNumber.trim();
  if (!ORDER_ID_REGEX.test(orderId)) {
    throw new Error('Invalid order reference format.');
  }

  const fullName = sanitizeText(order.customer.fullName, LIMITS.fullNameMax);
  const phone = sanitizeText(order.customer.phone, LIMITS.phoneMaxLength);
  const city = sanitizeText(order.customer.city, LIMITS.cityMax);
  const address = sanitizeText(order.customer.address, LIMITS.addressMax);
  const notes = order.customer.notes
    ? sanitizeText(order.customer.notes, LIMITS.notesMax)
    : '';
  const paymentReference = order.paymentReference
    ? sanitizeText(order.paymentReference, LIMITS.paymentRefMax)
    : '';
  const paymentSenderName = order.paymentSenderName
    ? sanitizeText(order.paymentSenderName, LIMITS.fullNameMax)
    : '';
  const paymentSenderNumber = order.paymentSenderNumber
    ? sanitizeText(order.paymentSenderNumber, 24)
    : '';

  const isTransfer =
    order.paymentMethod === 'Meezan Bank Transfer' ||
    order.paymentMethod === 'JazzCash';

  if (fullName.length < LIMITS.fullNameMin) {
    throw new Error('Customer name is too short.');
  }
  if (!isValidPhone(phone)) {
    throw new Error('Phone number format is invalid.');
  }
  if (address.length < LIMITS.addressMin) {
    throw new Error('Delivery address is too short.');
  }
  if (isTransfer) {
    if (paymentSenderName.length < 2) {
      throw new Error('Please enter the sender account name.');
    }
    if (paymentReference.length < 4 || !isValidPaymentRef(paymentReference)) {
      throw new Error('Please enter a valid transaction ID (TID).');
    }
  } else if (paymentReference && !isValidPaymentRef(paymentReference)) {
    throw new Error('Payment transaction reference is invalid.');
  }

  const subtotalPkr = Math.round(
    safeItems.reduce((sum, item) => sum + item.unitPricePkr * item.quantity, 0)
  );
  const deliveryFeePkr =
    subtotalPkr >= FREE_DELIVERY_THRESHOLD_PKR ? 0 : STANDARD_DELIVERY_FEE_PKR;
  const totalPkr = subtotalPkr + deliveryFeePkr;

  const orderPayload: Record<string, unknown> = {
    orderNumber: orderId,
    fullName,
    phone,
    city,
    address,
    paymentMethod: order.paymentMethod,
    paymentVerified: false,
    status: 'pending' satisfies OrderStatus,
    itemCount: safeItems.length,
    itemsSummary: buildItemsSummary(safeItems),
    subtotalPkr,
    deliveryFeePkr,
    totalPkr,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (notes) {
    orderPayload.notes = notes;
  }
  if (isTransfer) {
    orderPayload.paymentReference = paymentReference;
    orderPayload.paymentSenderName = paymentSenderName;
    if (paymentSenderNumber) {
      orderPayload.paymentSenderNumber = paymentSenderNumber;
    }
  }

  const path = `orders/${orderId}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'orders', orderId), orderPayload);

    for (const item of safeItems) {
      const unitPricePkr = Math.round(item.unitPricePkr);
      const quantity = Math.round(item.quantity);
      const itemPayload: StoredOrderItemDoc = {
        productId: item.productId,
        variantId: item.variantId,
        name: sanitizeText(item.name, 80),
        variantLabel: sanitizeText(item.variantLabel, 80),
        unitPricePkr,
        quantity,
        lineTotalPkr: unitPricePkr * quantity,
      };
      batch.set(doc(db, 'orders', orderId, 'items', item.variantId), itemPayload);
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listOrdersForAdmin(
  maxResults = 50
): Promise<StoredOrderDoc[]> {
  if (!auth.currentUser) return [];
  const path = 'orders';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(Math.min(100, Math.max(1, maxResults)))
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => d.data() as StoredOrderDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getOrderItemsForAdmin(
  orderId: string
): Promise<StoredOrderItemDoc[]> {
  if (!auth.currentUser || !ORDER_ID_REGEX.test(orderId)) return [];
  const path = `orders/${orderId}/items`;
  try {
    const q = query(collection(db, 'orders', orderId, 'items'), limit(20));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => d.data() as StoredOrderItemDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function checkUserIsListedAdmin(uid: string): Promise<boolean> {
  if (!auth.currentUser || !uid) return false;
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function updateOrderAdmin(
  orderId: string,
  updates: {
    status: OrderStatus;
    paymentVerified: boolean;
    adminNote?: string;
    recordVerificationAudit?: boolean;
  }
): Promise<void> {
  if (!auth.currentUser || !ORDER_ID_REGEX.test(orderId)) {
    throw new Error('Unauthorized or invalid order ID.');
  }
  const path = `orders/${orderId}`;
  const payload: Record<string, unknown> = {
    status: updates.status,
    paymentVerified: Boolean(updates.paymentVerified),
    updatedAt: serverTimestamp(),
  };
  if (updates.recordVerificationAudit && updates.paymentVerified && auth.currentUser.email) {
    payload.paymentVerifiedBy = auth.currentUser.email;
    payload.paymentVerifiedAt = serverTimestamp();
  }
  if (typeof updates.adminNote === 'string') {
    payload.adminNote = sanitizeText(updates.adminNote, 240);
  }

  try {
    await updateDoc(doc(db, 'orders', orderId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
