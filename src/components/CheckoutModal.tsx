import { FormEvent, useEffect, useState } from 'react';
import { Banknote, Building2, Check, CheckCircle2, Copy, Smartphone, X } from 'lucide-react';
import {
  FREE_DELIVERY_THRESHOLD_PKR,
  PAKISTAN_CITIES,
  PAYMENT_ACCOUNT_DETAILS,
  STANDARD_DELIVERY_FEE_PKR,
  formatPkr,
} from '../data/products';
import { CartItem, OrderRecord, PaymentMethod } from '../types/store';
import { submitOrderToFirestore } from '../services/orders';
import {
  LIMITS,
  generateOrderNumber,
  isValidPaymentRef,
  isValidPhone,
  sanitizeCartItems,
  sanitizeText,
} from '../utils/security';

interface CheckoutModalProps {
  isOpen: boolean;
  items: CartItem[];
  confirmedOrder: OrderRecord | null;
  onClose: () => void;
  onConfirmOrder: (order: OrderRecord) => void;
  onContinueShopping: () => void;
}

const PAYMENT_OPTIONS: {
  id: PaymentMethod;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'Cash on Delivery',
    title: 'Cash on Delivery',
    subtitle: 'Pay in cash when your parcel arrives at your doorstep.',
  },
  {
    id: 'Meezan Bank Transfer',
    title: 'Meezan Bank',
    subtitle: 'Manual bank transfer via Meezan Bank app or branch deposit.',
  },
  {
    id: 'JazzCash',
    title: 'JazzCash',
    subtitle: 'Simple mobile wallet transfer to our JazzCash account.',
  },
];

export function CheckoutModal({
  isOpen,
  items,
  confirmedOrder,
  onClose,
  onConfirmOrder,
  onContinueShopping,
}: CheckoutModalProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Okara');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash on Delivery');
  const [paymentReference, setPaymentReference] = useState('');
  const [paymentSenderName, setPaymentSenderName] = useState('');
  const [paymentSenderNumber, setPaymentSenderNumber] = useState('');
  const [copiedField, setCopiedField] = useState<'meezan' | 'jazzcash' | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setCopiedField(null);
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

  if (!isOpen) return null;

  const safeItems = sanitizeCartItems(items);
  const subtotal = safeItems.reduce(
    (sum, item) => sum + item.unitPricePkr * item.quantity,
    0
  );
  const deliveryFee =
    subtotal >= FREE_DELIVERY_THRESHOLD_PKR ? 0 : STANDARD_DELIVERY_FEE_PKR;
  const total = subtotal + deliveryFee;

  const isDigitalTransfer =
    paymentMethod === 'Meezan Bank Transfer' || paymentMethod === 'JazzCash';

  const handleCopy = async (value: string, field: 'meezan' | 'jazzcash') => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        const temp = document.createElement('textarea');
        temp.value = value;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      setCopiedField(field);
      window.setTimeout(() => setCopiedField((prev) => (prev === field ? null : prev)), 2000);
    } catch {
      setCopiedField(null);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    const cleanedName = sanitizeText(fullName, LIMITS.fullNameMax);
    const cleanedPhone = sanitizeText(phone, LIMITS.phoneMaxLength);
    const cleanedCity = PAKISTAN_CITIES.includes(city) ? city : PAKISTAN_CITIES[0];
    const cleanedAddress = sanitizeText(address, LIMITS.addressMax);
    const cleanedNotes = sanitizeText(notes, LIMITS.notesMax);
    const cleanedRef = sanitizeText(paymentReference, LIMITS.paymentRefMax);
    const cleanedSenderName = sanitizeText(paymentSenderName, LIMITS.fullNameMax);
    const cleanedSenderNumber = sanitizeText(paymentSenderNumber, 24);

    if (cleanedName.length < LIMITS.fullNameMin) {
      setError('Please enter your full name.');
      return;
    }
    if (!isValidPhone(cleanedPhone)) {
      setError('Please enter a valid mobile number (e.g., 0300 1234567).');
      return;
    }
    if (cleanedAddress.length < LIMITS.addressMin) {
      setError('Please enter your full address.');
      return;
    }
    if (isDigitalTransfer) {
      if (cleanedSenderName.length < 2) {
        setError('Please enter the sender account name.');
        return;
      }
      if (cleanedRef.length < 4 || !isValidPaymentRef(cleanedRef)) {
        setError('Please enter the Transaction ID (TID) from your receipt (4+ letters or numbers).');
        return;
      }
    }
    if (safeItems.length === 0) {
      setError('Your bag is empty.');
      return;
    }

    setError('');
    setIsSubmitting(true);
    const order: OrderRecord = {
      orderNumber: generateOrderNumber(),
      placedAt: new Date().toLocaleString('en-PK', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      customer: {
        fullName: cleanedName,
        phone: cleanedPhone,
        city: cleanedCity,
        address: cleanedAddress,
        notes: cleanedNotes || undefined,
      },
      items: safeItems,
      subtotalPkr: subtotal,
      deliveryFeePkr: deliveryFee,
      totalPkr: total,
      paymentMethod,
      paymentReference: isDigitalTransfer ? cleanedRef : undefined,
      paymentSenderName: isDigitalTransfer ? cleanedSenderName : undefined,
      paymentSenderNumber:
        isDigitalTransfer && cleanedSenderNumber ? cleanedSenderNumber : undefined,
      savedToCloud: false,
    };

    try {
      await submitOrderToFirestore(order);
      order.savedToCloud = true;
      setFullName('');
      setPhone('');
      setAddress('');
      setNotes('');
      setPaymentReference('');
      setPaymentSenderName('');
      setPaymentSenderNumber('');
      onConfirmOrder(order);
    } catch {
      setError(
        'Could not save your order. Please check your internet and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-heading"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#111F16]/80"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-[#FAF7F0] text-[#1B3022] rounded-sm border border-[#DDD0B8]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close checkout"
          className="absolute top-4 right-4 inline-flex items-center justify-center w-10 h-10 text-[#1B3022] hover:bg-[#EBE1CF] rounded-sm transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Order Confirmation View */}
        {confirmedOrder ? (
          <div className="p-8 md:p-12">
            <div className="flex flex-col items-center text-center pb-8 border-b border-[#DDD0B8]">
              <CheckCircle2 className="w-12 h-12 text-[#1B3022] mb-4" />
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#875C3B]">
                Order Confirmed · {confirmedOrder.paymentMethod}
              </p>
              <h2
                id="checkout-heading"
                className="font-serif text-3xl md:text-4xl font-semibold text-[#1B3022] mt-2"
              >
                Shukriya, {confirmedOrder.customer.fullName.split(' ')[0]}!
              </h2>
              <p className="mt-3 text-sm text-[#3A2314]/85 max-w-md leading-relaxed">
                Order <strong className="tabular-nums">{confirmedOrder.orderNumber}</strong>{' '}
                is saved.{' '}
                {confirmedOrder.paymentMethod === 'Cash on Delivery'
                  ? 'Please pay in cash when your order arrives.'
                  : 'We will match your TID and sender name in our account before dispatch.'}
              </p>
            </div>

            <div className="py-6 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm border-b border-[#DDD0B8]">
              <div>
                <div className="text-xs uppercase tracking-wider text-[#875C3B] mb-2">
                  Delivery Details
                </div>
                <p className="font-semibold text-[#1B3022]">
                  {confirmedOrder.customer.fullName}
                </p>
                <p className="text-[#3A2314]/85 mt-0.5 tabular-nums">
                  {confirmedOrder.customer.phone}
                </p>
                <p className="text-[#3A2314]/85 mt-1">
                  {confirmedOrder.customer.address}, {confirmedOrder.customer.city}
                </p>
                {confirmedOrder.customer.notes && (
                  <p className="text-[#5C3A21] italic mt-2">
                    Note: {confirmedOrder.customer.notes}
                  </p>
                )}
              </div>

              <div>
                <div className="text-xs uppercase tracking-wider text-[#875C3B] mb-2">
                  Order Information
                </div>
                <p className="text-[#1B3022]">
                  Reference:{' '}
                  <strong className="tabular-nums">{confirmedOrder.orderNumber}</strong>
                </p>
                <p className="text-[#3A2314]/85 mt-1">
                  Placed: {confirmedOrder.placedAt}
                </p>
                <p className="text-[#3A2314]/85 mt-1">
                  Payment: <strong>{confirmedOrder.paymentMethod}</strong>
                </p>
                {confirmedOrder.paymentSenderName && (
                  <p className="text-[#3A2314]/85 mt-1">
                    Sender: <strong>{confirmedOrder.paymentSenderName}</strong>
                  </p>
                )}
                {confirmedOrder.paymentReference && (
                  <p className="text-[#3A2314]/85 mt-1">
                    Transfer TID:{' '}
                    <strong className="tabular-nums">
                      {confirmedOrder.paymentReference}
                    </strong>
                  </p>
                )}
                <p className="text-[#5C3A21] mt-2">
                  Estimated dispatch: 2–4 working days across Pakistan.
                </p>
              </div>
            </div>

            <div className="py-6">
              <div className="text-xs uppercase tracking-wider text-[#875C3B] mb-3">
                Items Ordered
              </div>
              <ul className="divide-y divide-[#EBE1CF] text-sm">
                {confirmedOrder.items.map((item) => (
                  <li
                    key={`${item.productId}-${item.variantId}`}
                    className="py-2.5 flex items-center justify-between gap-4"
                  >
                    <span className="text-[#1B3022]">
                      {item.name} ({item.variantLabel}) ×{' '}
                      <span className="tabular-nums">{item.quantity}</span>
                    </span>
                    <span className="tabular-nums font-medium text-[#1B3022]">
                      {formatPkr(item.unitPricePkr * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="mt-4 pt-4 border-t border-[#DDD0B8] space-y-2 text-sm">
                <div className="flex justify-between text-[#5C3A21]">
                  <dt>Subtotal</dt>
                  <dd className="tabular-nums">{formatPkr(confirmedOrder.subtotalPkr)}</dd>
                </div>
                <div className="flex justify-between text-[#5C3A21]">
                  <dt>Delivery</dt>
                  <dd className="tabular-nums">
                    {confirmedOrder.deliveryFeePkr === 0
                      ? 'Free'
                      : formatPkr(confirmedOrder.deliveryFeePkr)}
                  </dd>
                </div>
                <div className="pt-2 border-t border-[#DDD0B8] flex justify-between text-base font-semibold text-[#1B3022]">
                  <dt>
                    {confirmedOrder.paymentMethod === 'Cash on Delivery'
                      ? 'Payable on Delivery'
                      : 'Order Total'}
                  </dt>
                  <dd className="tabular-nums">{formatPkr(confirmedOrder.totalPkr)}</dd>
                </div>
              </dl>
            </div>

            <div className="mt-4 flex justify-center">
              <button
                type="button"
                onClick={onContinueShopping}
                className="px-8 py-3.5 text-sm font-semibold text-[#FAF7F0] bg-[#1B3022] hover:bg-[#25402E] rounded-sm transition-colors min-h-[48px]"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : (
          /* Checkout Form View */
          <form onSubmit={handleSubmit} className="p-6 md:p-10">
            <div className="pb-6 border-b border-[#DDD0B8]">
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#875C3B]">
                KhalisAndaz Checkout
              </p>
              <h2
                id="checkout-heading"
                className="font-serif text-3xl font-semibold text-[#1B3022] mt-1.5"
              >
                Delivery &amp; Payment Details
              </h2>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-8">
              {/* Form Inputs */}
              <div className="md:col-span-7 space-y-4">
                <div>
                  <label
                    htmlFor="checkout-name"
                    className="block text-xs font-semibold text-[#3A2314] mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    required
                    maxLength={LIMITS.fullNameMax}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Bilal Ahmed"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F5EFE4] text-[#1B3022] border border-[#DDD0B8] rounded-sm focus:border-[#1B3022] focus:outline-none min-h-[44px]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="checkout-phone"
                      className="block text-xs font-semibold text-[#3A2314] mb-1.5"
                    >
                      Phone Number
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      required
                      maxLength={LIMITS.phoneMaxLength}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0300 1234567"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F5EFE4] text-[#1B3022] border border-[#DDD0B8] rounded-sm focus:border-[#1B3022] focus:outline-none min-h-[44px] tabular-nums"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-city"
                      className="block text-xs font-semibold text-[#3A2314] mb-1.5"
                    >
                      City
                    </label>
                    <select
                      id="checkout-city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F5EFE4] text-[#1B3022] border border-[#DDD0B8] rounded-sm focus:border-[#1B3022] focus:outline-none min-h-[44px]"
                    >
                      {PAKISTAN_CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="checkout-address"
                    className="block text-xs font-semibold text-[#3A2314] mb-1.5"
                  >
                    Delivery Address
                  </label>
                  <textarea
                    id="checkout-address"
                    rows={3}
                    required
                    maxLength={LIMITS.addressMax}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House / Flat #, Street, Sector or Block, Nearest Landmark"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F5EFE4] text-[#1B3022] border border-[#DDD0B8] rounded-sm focus:border-[#1B3022] focus:outline-none resize-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-notes"
                    className="block text-xs font-semibold text-[#3A2314] mb-1.5"
                  >
                    Delivery Note (Optional)
                  </label>
                  <input
                    id="checkout-notes"
                    type="text"
                    maxLength={LIMITS.notesMax}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Call before delivery, gate instructions, etc."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F5EFE4] text-[#1B3022] border border-[#DDD0B8] rounded-sm focus:border-[#1B3022] focus:outline-none min-h-[44px]"
                  />
                </div>

                {/* Payment Method Selector */}
                <div className="pt-3">
                  <div className="text-xs font-semibold text-[#3A2314] mb-2.5">
                    Payment Option
                  </div>
                  <div className="space-y-2.5" role="radiogroup" aria-label="Payment method">
                    {PAYMENT_OPTIONS.map((option) => {
                      const active = paymentMethod === option.id;
                      const Icon =
                        option.id === 'Cash on Delivery'
                          ? Banknote
                          : option.id === 'Meezan Bank Transfer'
                          ? Building2
                          : Smartphone;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setPaymentMethod(option.id)}
                          className={`w-full text-left p-3.5 rounded-sm border flex items-start gap-3 transition-colors ${
                            active
                              ? 'bg-[#F5EFE4] border-[#1B3022]'
                              : 'bg-[#FAF7F0] border-[#DDD0B8] hover:border-[#875C3B]'
                          }`}
                        >
                          <Icon
                            className={`w-5 h-5 shrink-0 mt-0.5 ${
                              active ? 'text-[#1B3022]' : 'text-[#875C3B]'
                            }`}
                          />
                          <div className="flex-1">
                            <div className="text-sm font-semibold text-[#1B3022]">
                              {option.title}
                            </div>
                            <p className="text-xs text-[#5C3A21] mt-0.5 leading-relaxed">
                              {option.subtitle}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Meezan Bank / JazzCash Transfer Instructions + Required Proof */}
                  {isDigitalTransfer && (
                    <div className="mt-3 p-4 bg-[#F5EFE4] border border-[#DDD0B8] rounded-sm space-y-3 text-xs">
                      <div className="font-semibold text-[#1B3022]">
                        {paymentMethod === 'Meezan Bank Transfer'
                          ? 'Meezan Bank Transfer Details'
                          : 'JazzCash Transfer Details'}
                      </div>
                      <dl className="space-y-1.5 text-[#3A2314]">
                        <div className="flex justify-between gap-2">
                          <dt className="text-[#875C3B]">
                            {paymentMethod === 'Meezan Bank Transfer' ? 'Bank' : 'Service'}
                          </dt>
                          <dd className="font-medium text-right">
                            {paymentMethod === 'Meezan Bank Transfer'
                              ? PAYMENT_ACCOUNT_DETAILS.meezan.bankName
                              : PAYMENT_ACCOUNT_DETAILS.jazzcash.serviceName}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-[#875C3B]">Account Title</dt>
                          <dd className="font-medium text-right">
                            {paymentMethod === 'Meezan Bank Transfer'
                              ? PAYMENT_ACCOUNT_DETAILS.meezan.accountTitle
                              : PAYMENT_ACCOUNT_DETAILS.jazzcash.accountTitle}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-[#875C3B]">
                            {paymentMethod === 'Meezan Bank Transfer'
                              ? 'Account No.'
                              : 'JazzCash No.'}
                          </dt>
                          <dd className="flex items-center gap-2 font-medium tabular-nums">
                            <span>
                              {paymentMethod === 'Meezan Bank Transfer'
                                ? PAYMENT_ACCOUNT_DETAILS.meezan.accountNumber
                                : PAYMENT_ACCOUNT_DETAILS.jazzcash.accountNumber}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopy(
                                  paymentMethod === 'Meezan Bank Transfer'
                                    ? PAYMENT_ACCOUNT_DETAILS.meezan.accountNumber
                                    : PAYMENT_ACCOUNT_DETAILS.jazzcash.accountNumber,
                                  paymentMethod === 'Meezan Bank Transfer'
                                    ? 'meezan'
                                    : 'jazzcash'
                                )
                              }
                              className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium text-[#1B3022] bg-[#FAF7F0] hover:bg-[#EBE1CF] border border-[#DDD0B8] rounded-sm transition-colors"
                              aria-label="Copy account number"
                            >
                              {copiedField ===
                              (paymentMethod === 'Meezan Bank Transfer'
                                ? 'meezan'
                                : 'jazzcash') ? (
                                <>
                                  <Check className="w-3 h-3" />
                                  Copied
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  Copy
                                </>
                              )}
                            </button>
                          </dd>
                        </div>
                      </dl>

                      <p className="text-[11px] text-[#5C3A21] leading-snug pt-1 border-t border-[#DDD0B8]">
                        1. Send <strong>{formatPkr(total)}</strong> to the account above.
                        2. Enter your sender name and TID below so the owner can confirm your payment.
                      </p>

                      <div className="space-y-2.5">
                        <div>
                          <label
                            htmlFor="payment-sender-name"
                            className="block text-xs font-medium text-[#3A2314] mb-1"
                          >
                            Sender Name (Required)
                          </label>
                          <input
                            id="payment-sender-name"
                            type="text"
                            required={isDigitalTransfer}
                            maxLength={LIMITS.fullNameMax}
                            value={paymentSenderName}
                            onChange={(e) => setPaymentSenderName(e.target.value)}
                            placeholder="Name on your bank or JazzCash account"
                            className="w-full px-3 py-2 text-xs bg-[#FAF7F0] text-[#1B3022] border border-[#DDD0B8] rounded-sm focus:border-[#1B3022] focus:outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label
                              htmlFor="payment-ref"
                              className="block text-xs font-medium text-[#3A2314] mb-1"
                            >
                              Transaction ID / TID (Required)
                            </label>
                            <input
                              id="payment-ref"
                              type="text"
                              required={isDigitalTransfer}
                              maxLength={LIMITS.paymentRefMax}
                              value={paymentReference}
                              onChange={(e) => setPaymentReference(e.target.value)}
                              placeholder={
                                paymentMethod === 'Meezan Bank Transfer'
                                  ? 'e.g., MZ123456789'
                                  : 'e.g., 0123456789'
                              }
                              className="w-full px-3 py-2 text-xs bg-[#FAF7F0] text-[#1B3022] border border-[#DDD0B8] rounded-sm focus:border-[#1B3022] focus:outline-none"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="payment-sender-number"
                              className="block text-xs font-medium text-[#3A2314] mb-1"
                            >
                              Sender No. / Last 4 Digits (Optional)
                            </label>
                            <input
                              id="payment-sender-number"
                              type="text"
                              maxLength={24}
                              value={paymentSenderNumber}
                              onChange={(e) => setPaymentSenderNumber(e.target.value)}
                              placeholder="0300 1234567 or 4521"
                              className="w-full px-3 py-2 text-xs bg-[#FAF7F0] text-[#1B3022] border border-[#DDD0B8] rounded-sm focus:border-[#1B3022] focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {error && (
                  <p
                    role="alert"
                    className="text-sm font-medium text-[#8B2C17] bg-[#8B2C17]/8 border border-[#8B2C17]/25 px-3.5 py-2.5 rounded-sm"
                  >
                    {error}
                  </p>
                )}
              </div>

              {/* Order Summary Sidebar */}
              <div className="md:col-span-5 bg-[#F5EFE4] p-5 rounded-sm border border-[#DDD0B8] flex flex-col justify-between">
                <div>
                  <h3 className="font-serif text-xl font-semibold text-[#1B3022] pb-3 border-b border-[#DDD0B8]">
                    Order Summary
                  </h3>
                  <ul className="mt-3 divide-y divide-[#EBE1CF] text-sm">
                    {safeItems.map((item) => (
                      <li
                        key={`${item.productId}-${item.variantId}`}
                        className="py-2.5 flex justify-between gap-3"
                      >
                        <div className="text-[#3A2314]">
                          <div className="font-medium text-[#1B3022]">{item.name}</div>
                          <div className="text-xs text-[#875C3B]">
                            {item.variantLabel} × {item.quantity}
                          </div>
                        </div>
                        <span className="tabular-nums font-medium text-[#1B3022] shrink-0">
                          {formatPkr(item.unitPricePkr * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-[#DDD0B8] space-y-2 text-sm">
                  <div className="flex justify-between text-[#5C3A21]">
                    <span>Subtotal</span>
                    <span className="tabular-nums">{formatPkr(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#5C3A21]">
                    <span>Delivery</span>
                    <span className="tabular-nums">
                      {deliveryFee === 0 ? 'Free' : formatPkr(deliveryFee)}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[#DDD0B8] flex justify-between text-base font-semibold text-[#1B3022]">
                    <span>Total Due</span>
                    <span className="tabular-nums">{formatPkr(total)}</span>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="mt-5 w-full py-3.5 text-sm font-semibold tracking-wide text-[#111F16] bg-[#DBA044] hover:bg-[#E8BA6E] rounded-sm transition-colors min-h-[48px] disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? 'Saving Order…' : 'Place Order'}
                  </button>
                  <p className="text-center text-[11px] text-[#875C3B] leading-snug pt-1">
                    Manual transfer verification applies for Meezan Bank and JazzCash. No
                    card data is collected on this site.
                  </p>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
