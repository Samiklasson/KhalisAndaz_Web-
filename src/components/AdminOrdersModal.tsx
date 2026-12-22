import { useCallback, useEffect, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  LogOut,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { formatPkr } from '../data/products';
import { PRIMARY_ADMIN_EMAIL, auth, googleProvider } from '../firebase';
import {
  checkUserIsListedAdmin,
  getOrderItemsForAdmin,
  listOrdersForAdmin,
  updateOrderAdmin,
} from '../services/orders';
import { OrderStatus, StoredOrderDoc, StoredOrderItemDoc } from '../types/store';

interface AdminOrdersModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'confirmed',
  'shipped',
  'delivered',
  'cancelled',
];

function formatTimestamp(ts?: { seconds: number } | null): string {
  if (!ts || typeof ts.seconds !== 'number') return 'Just now';
  return new Date(ts.seconds * 1000).toLocaleString('en-PK', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function getStatusClasses(status: OrderStatus): string {
  switch (status) {
    case 'confirmed':
      return 'bg-[#1B3022]/10 text-[#1B3022] border-[#1B3022]/25';
    case 'shipped':
      return 'bg-[#C88A2B]/15 text-[#7A5114] border-[#C88A2B]/35';
    case 'delivered':
      return 'bg-[#215A36]/12 text-[#1A4D2E] border-[#215A36]/30';
    case 'cancelled':
      return 'bg-[#8B2C17]/10 text-[#8B2C17] border-[#8B2C17]/25';
    default:
      return 'bg-[#EBE1CF] text-[#5C3A21] border-[#DDD0B8]';
  }
}

export function AdminOrdersModal({ isOpen, onClose }: AdminOrdersModalProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(false);
  const [orders, setOrders] = useState<StoredOrderDoc[]>([]);
  const [filterTab, setFilterTab] = useState<'all' | 'unverified'>('all');
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [itemsByOrder, setItemsByOrder] = useState<Record<string, StoredOrderItemDoc[]>>({});
  const [loadingItemsId, setLoadingItemsId] = useState<string | null>(null);
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [savingOrderId, setSavingOrderId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  const fetchOrders = useCallback(async () => {
    setLoadingOrders(true);
    setErrorMessage('');
    try {
      const result = await listOrdersForAdmin(50);
      setOrders(result);
      const noteMap: Record<string, string> = {};
      for (const ord of result) {
        noteMap[ord.orderNumber] = ord.adminNote ?? '';
      }
      setDraftNotes(noteMap);
    } catch {
      setErrorMessage('Could not load orders. Please verify admin access and try again.');
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  useEffect(() => {
    if (!isOpen || !authReady) return;
    if (!user) {
      setIsAuthorizedAdmin(false);
      setOrders([]);
      return;
    }

    let cancelled = false;
    const verifyAndLoad = async () => {
      setCheckingRole(true);
      setErrorMessage('');
      const isPrimary =
        user.emailVerified &&
        user.email?.toLowerCase() === PRIMARY_ADMIN_EMAIL.toLowerCase();
      const listed = !isPrimary && user.emailVerified
        ? await checkUserIsListedAdmin(user.uid)
        : false;
      if (cancelled) return;
      const allowed = Boolean(isPrimary || listed);
      setIsAuthorizedAdmin(allowed);
      setCheckingRole(false);
      if (allowed) {
        await fetchOrders();
      } else {
        setOrders([]);
      }
    };

    void verifyAndLoad();
    return () => {
      cancelled = true;
    };
  }, [isOpen, authReady, user, fetchOrders]);

  if (!isOpen) return null;

  const handleSignIn = async () => {
    setErrorMessage('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setErrorMessage('Sign-in was cancelled or blocked. Please try again.');
    }
  };

  const handleSignOut = async () => {
    setErrorMessage('');
    setStatusMessage('');
    setOrders([]);
    setExpandedOrderId(null);
    await signOut(auth);
  };

  const handleToggleExpand = async (orderId: string) => {
    if (expandedOrderId === orderId) {
      setExpandedOrderId(null);
      return;
    }
    setExpandedOrderId(orderId);
    if (!itemsByOrder[orderId]) {
      setLoadingItemsId(orderId);
      try {
        const items = await getOrderItemsForAdmin(orderId);
        setItemsByOrder((prev) => ({ ...prev, [orderId]: items }));
      } catch {
        setErrorMessage('Could not load line items for this order.');
      } finally {
        setLoadingItemsId(null);
      }
    }
  };

  const handleSaveOrder = async (
    order: StoredOrderDoc,
    nextStatus: OrderStatus,
    nextVerified: boolean,
    recordVerificationAudit = false
  ) => {
    setSavingOrderId(order.orderNumber);
    setErrorMessage('');
    setStatusMessage('');
    try {
      const adminNote = (draftNotes[order.orderNumber] ?? '').trim().slice(0, 240);
      await updateOrderAdmin(order.orderNumber, {
        status: nextStatus,
        paymentVerified: nextVerified,
        adminNote,
        recordVerificationAudit,
      });
      setOrders((prev) =>
        prev.map((o) =>
          o.orderNumber === order.orderNumber
            ? {
                ...o,
                status: nextStatus,
                paymentVerified: nextVerified,
                adminNote,
                paymentVerifiedBy:
                  recordVerificationAudit && nextVerified
                    ? user?.email ?? o.paymentVerifiedBy
                    : o.paymentVerifiedBy,
              }
            : o
        )
      );
      setStatusMessage(
        recordVerificationAudit && nextVerified
          ? `Payment verified & order ${order.orderNumber} confirmed.`
          : `Updated order ${order.orderNumber}.`
      );
    } catch {
      setErrorMessage(`Could not update order ${order.orderNumber}.`);
    } finally {
      setSavingOrderId(null);
    }
  };

  const pendingCheckOrders = orders.filter(
    (o) =>
      o.paymentMethod !== 'Cash on Delivery' &&
      !o.paymentVerified &&
      o.status !== 'cancelled'
  );
  const visibleOrders = filterTab === 'unverified' ? pendingCheckOrders : orders;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-orders-heading"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#111F16]/85"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-[#FAF7F0] text-[#1B3022] rounded-sm border border-[#DDD0B8]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 bg-[#F5EFE4] border-b border-[#DDD0B8]">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#1B3022]" />
            <div>
              <h2
                id="admin-orders-heading"
                className="font-serif text-2xl font-semibold text-[#1B3022] leading-tight"
              >
                KhalisAndaz Orders
              </h2>
              <p className="text-xs text-[#875C3B]">
                Protected admin records · Verify transfers before dispatch
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {user && isAuthorizedAdmin && (
              <button
                type="button"
                onClick={fetchOrders}
                disabled={loadingOrders}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1B3022] bg-[#FAF7F0] hover:bg-[#EBE1CF] border border-[#DDD0B8] rounded-sm transition-colors disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${loadingOrders ? 'animate-spin' : ''}`}
                />
                Refresh
              </button>
            )}
            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#5C3A21] bg-[#FAF7F0] hover:bg-[#EBE1CF] border border-[#DDD0B8] rounded-sm transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close admin orders"
              className="inline-flex items-center justify-center w-9 h-9 text-[#1B3022] hover:bg-[#EBE1CF] rounded-sm transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6">
          {errorMessage && (
            <p
              role="alert"
              className="mb-4 text-sm font-medium text-[#8B2C17] bg-[#8B2C17]/8 border border-[#8B2C17]/25 px-4 py-2.5 rounded-sm"
            >
              {errorMessage}
            </p>
          )}
          {statusMessage && (
            <p
              role="status"
              className="mb-4 text-sm font-medium text-[#1B3022] bg-[#1B3022]/8 border border-[#1B3022]/20 px-4 py-2.5 rounded-sm"
            >
              {statusMessage}
            </p>
          )}

          {!authReady || checkingRole ? (
            <p className="py-12 text-center text-sm text-[#5C3A21]">
              Checking authentication…
            </p>
          ) : !user ? (
            <div className="py-12 max-w-md mx-auto text-center">
              <p className="text-sm text-[#3A2314]/85 leading-relaxed">
                Customer order details are private and protected. Sign in with the
                authorized store Google account to view and manage orders.
              </p>
              <button
                type="button"
                onClick={handleSignIn}
                className="mt-6 px-7 py-3.5 text-sm font-semibold text-[#111F16] bg-[#DBA044] hover:bg-[#E8BA6E] rounded-sm transition-colors min-h-[48px]"
              >
                Sign in with Google
              </button>
            </div>
          ) : !isAuthorizedAdmin ? (
            <div className="py-12 max-w-md mx-auto text-center">
              <p className="text-sm font-semibold text-[#8B2C17]">
                Access restricted
              </p>
              <p className="mt-2 text-sm text-[#5C3A21] leading-relaxed">
                Signed in as <strong>{user.email}</strong>. Only the verified store
                administrator can read customer orders.
              </p>
              <button
                type="button"
                onClick={handleSignOut}
                className="mt-5 px-6 py-2.5 text-sm font-medium text-[#FAF7F0] bg-[#1B3022] hover:bg-[#25402E] rounded-sm transition-colors"
              >
                Switch Account
              </button>
            </div>
          ) : loadingOrders ? (
            <p className="py-12 text-center text-sm text-[#5C3A21]">
              Loading recent orders…
            </p>
          ) : orders.length === 0 ? (
            <div className="py-12 text-center text-sm text-[#5C3A21]">
              No orders stored yet. Orders submitted through checkout will appear here.
            </div>
          ) : (
            <div className="space-y-4">
              {/* Simple 3-Step Owner Payment Check Guide */}
              <div className="p-4 bg-[#F5EFE4] border border-[#DDD0B8] rounded-sm text-xs text-[#3A2314]">
                <div className="font-semibold text-[#1B3022] mb-1.5">
                  How to Confirm Payment
                </div>
                <ol className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[#5C3A21]">
                  <li>
                    <strong className="text-[#1B3022]">1. Check app:</strong> Open Meezan
                    Bank or JazzCash and match the amount, sender name, and TID.
                  </li>
                  <li>
                    <strong className="text-[#1B3022]">2. Click order:</strong> Expand the
                    order below to check the customer&apos;s payment proof and items.
                  </li>
                  <li>
                    <strong className="text-[#1B3022]">3. Confirm:</strong> Tap{' '}
                    <strong>Confirm Payment</strong> to save your email and time in the
                    database.
                  </li>
                </ol>
              </div>

              {/* Filter Tabs */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFilterTab('all')}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-sm border transition-colors ${
                    filterTab === 'all'
                      ? 'bg-[#1B3022] text-[#FAF7F0] border-[#1B3022]'
                      : 'bg-[#FAF7F0] text-[#5C3A21] border-[#DDD0B8] hover:border-[#1B3022]'
                  }`}
                >
                  All Orders ({orders.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterTab('unverified')}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-sm border transition-colors ${
                    filterTab === 'unverified'
                      ? 'bg-[#C88A2B] text-[#111F16] border-[#C88A2B]'
                      : 'bg-[#FAF7F0] text-[#5C3A21] border-[#DDD0B8] hover:border-[#C88A2B]'
                  }`}
                >
                  Needs Payment Check ({pendingCheckOrders.length})
                </button>
              </div>

              {visibleOrders.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#5C3A21]">
                  All bank and JazzCash orders are verified.
                </p>
              ) : (
                <div className="space-y-3">
                  {visibleOrders.map((order) => {
                const expanded = expandedOrderId === order.orderNumber;
                const items = itemsByOrder[order.orderNumber];
                const isSaving = savingOrderId === order.orderNumber;

                return (
                  <div
                    key={order.orderNumber}
                    className="bg-[#F5EFE4] border border-[#DDD0B8] rounded-sm overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleExpand(order.orderNumber)}
                      className="w-full text-left px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-[#EBE1CF]/70 transition-colors"
                    >
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-mono text-sm font-semibold text-[#1B3022]">
                          {order.orderNumber}
                        </span>
                        <span
                          className={`text-[11px] font-semibold uppercase tracking-wide px-2 py-0.5 border rounded-sm ${getStatusClasses(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                        {order.paymentVerified && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1A4D2E]">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Paid
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-4 text-xs text-[#3A2314]">
                        <span className="font-medium">{order.fullName}</span>
                        <span className="text-[#875C3B]">{order.city}</span>
                        <span className="font-semibold tabular-nums text-[#1B3022]">
                          {formatPkr(order.totalPkr)}
                        </span>
                        {expanded ? (
                          <ChevronUp className="w-4 h-4 text-[#875C3B]" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-[#875C3B]" />
                        )}
                      </div>
                    </button>

                    {expanded && (
                      <div className="px-4 py-4 bg-[#FAF7F0] border-t border-[#DDD0B8] space-y-4 text-xs">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <div className="uppercase tracking-wider text-[10px] text-[#875C3B] mb-1">
                              Customer &amp; Delivery
                            </div>
                            <p className="font-semibold text-[#1B3022]">
                              {order.fullName}
                            </p>
                            <p className="tabular-nums text-[#3A2314] mt-0.5">
                              {order.phone}
                            </p>
                            <p className="text-[#3A2314] mt-1">
                              {order.address}, {order.city}
                            </p>
                            {order.notes && (
                              <p className="text-[#5C3A21] italic mt-1">
                                Note: {order.notes}
                              </p>
                            )}
                          </div>

                          <div>
                            <div className="uppercase tracking-wider text-[10px] text-[#875C3B] mb-1">
                              Payment Proof
                            </div>
                            <p className="font-medium text-[#1B3022]">
                              {order.paymentMethod}
                            </p>
                            {order.paymentSenderName && (
                              <p className="text-[#3A2314] mt-0.5">
                                Sender: <strong>{order.paymentSenderName}</strong>
                              </p>
                            )}
                            {order.paymentSenderNumber && (
                              <p className="text-[#3A2314] mt-0.5 tabular-nums">
                                From No.: {order.paymentSenderNumber}
                              </p>
                            )}
                            {order.paymentReference && (
                              <p className="text-[#3A2314] mt-0.5">
                                TID:{' '}
                                <span className="font-mono font-semibold">
                                  {order.paymentReference}
                                </span>
                              </p>
                            )}
                            {order.paymentVerified && order.paymentVerifiedBy && (
                              <p className="text-[#1A4D2E] font-medium mt-1">
                                Verified by {order.paymentVerifiedBy}
                              </p>
                            )}
                            <p className="text-[#875C3B] mt-1">
                              Placed: {formatTimestamp(order.createdAt)}
                            </p>
                            <p className="text-[#5C3A21] mt-0.5">
                              Subtotal {formatPkr(order.subtotalPkr)} · Delivery{' '}
                              {order.deliveryFeePkr === 0
                                ? 'Free'
                                : formatPkr(order.deliveryFeePkr)}
                            </p>
                          </div>

                          <div>
                            <div className="uppercase tracking-wider text-[10px] text-[#875C3B] mb-1">
                              Line Items ({order.itemCount})
                            </div>
                            {loadingItemsId === order.orderNumber ? (
                              <p className="text-[#875C3B]">Loading items…</p>
                            ) : items && items.length > 0 ? (
                              <ul className="space-y-1 text-[#3A2314]">
                                {items.map((item) => (
                                  <li
                                    key={item.variantId}
                                    className="flex justify-between gap-2"
                                  >
                                    <span>
                                      {item.name} ({item.variantLabel}) × {item.quantity}
                                    </span>
                                    <span className="tabular-nums font-medium shrink-0">
                                      {formatPkr(item.lineTotalPkr)}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <p className="text-[#3A2314]">{order.itemsSummary}</p>
                            )}
                          </div>
                        </div>

                        <div className="pt-3 border-t border-[#EBE1CF] grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                          <div className="md:col-span-3">
                            <label
                              htmlFor={`status-${order.orderNumber}`}
                              className="block text-[10px] uppercase tracking-wider text-[#875C3B] mb-1"
                            >
                              Order Status
                            </label>
                            <select
                              id={`status-${order.orderNumber}`}
                              value={order.status}
                              disabled={isSaving}
                              onChange={(e) =>
                                handleSaveOrder(
                                  order,
                                  e.target.value as OrderStatus,
                                  order.paymentVerified
                                )
                              }
                              className="w-full px-2.5 py-2 text-xs bg-[#F5EFE4] text-[#1B3022] border border-[#DDD0B8] rounded-sm"
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="md:col-span-3">
                            {!order.paymentVerified &&
                            order.paymentMethod !== 'Cash on Delivery' ? (
                              <button
                                type="button"
                                disabled={isSaving}
                                onClick={() =>
                                  handleSaveOrder(order, 'confirmed', true, true)
                                }
                                className="w-full px-3 py-2 text-xs font-semibold text-[#111F16] bg-[#DBA044] hover:bg-[#E8BA6E] rounded-sm transition-colors disabled:opacity-50"
                              >
                                Confirm Payment
                              </button>
                            ) : (
                              <label className="inline-flex items-center gap-2 py-2 cursor-pointer text-xs font-medium text-[#1B3022]">
                                <input
                                  type="checkbox"
                                  checked={order.paymentVerified}
                                  disabled={isSaving}
                                  onChange={(e) =>
                                    handleSaveOrder(
                                      order,
                                      order.status,
                                      e.target.checked,
                                      e.target.checked
                                    )
                                  }
                                  className="w-4 h-4 accent-[#1B3022]"
                                />
                                Payment Verified
                              </label>
                            )}
                          </div>

                          <div className="md:col-span-4">
                            <label
                              htmlFor={`note-${order.orderNumber}`}
                              className="block text-[10px] uppercase tracking-wider text-[#875C3B] mb-1"
                            >
                              Internal Admin Note
                            </label>
                            <input
                              id={`note-${order.orderNumber}`}
                              type="text"
                              maxLength={240}
                              value={draftNotes[order.orderNumber] ?? ''}
                              onChange={(e) =>
                                setDraftNotes((prev) => ({
                                  ...prev,
                                  [order.orderNumber]: e.target.value,
                                }))
                              }
                              placeholder="Courier tracking #, bank receipt note…"
                              className="w-full px-2.5 py-2 text-xs bg-[#F5EFE4] text-[#1B3022] border border-[#DDD0B8] rounded-sm"
                            />
                          </div>

                          <div className="md:col-span-2">
                            <button
                              type="button"
                              disabled={isSaving}
                              onClick={() =>
                                handleSaveOrder(order, order.status, order.paymentVerified)
                              }
                              className="w-full px-3 py-2 text-xs font-semibold text-[#FAF7F0] bg-[#1B3022] hover:bg-[#25402E] rounded-sm transition-colors disabled:opacity-50"
                            >
                              {isSaving ? 'Saving…' : 'Save Note'}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
