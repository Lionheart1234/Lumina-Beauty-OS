import React, { useState } from 'react';
import {
  CreditCard,
  ShoppingBag,
  Plus,
  Trash2,
  Receipt,
  CheckCircle2,
  Sparkles,
  Smartphone,
  Banknote,
  DollarSign,
  Gift
} from 'lucide-react';
import { Appointment, BusinessProfile, GiftCertificate, RetailProduct, Service, TipChoice, Transaction } from '../../types';
import confetti from 'canvas-confetti';

interface Props {
  business: BusinessProfile;
  products: RetailProduct[];
  services: Service[];
  initialAppointment?: Appointment | null;
  onUpdateBusiness?: (updated: BusinessProfile) => void;
  onCompleteCheckout: (transaction: Transaction) => void;
}

export const CheckoutPOS: React.FC<Props> = ({
  business,
  products,
  services,
  initialAppointment,
  onUpdateBusiness,
  onCompleteCheckout
}) => {
  const [clientName, setClientName] = useState(initialAppointment?.clientName || 'Walk-in Client');
  const [cartItems, setCartItems] = useState<{ name: string; type: 'service' | 'retail'; price: number; quantity: number }[]>(
    initialAppointment
      ? [{ name: initialAppointment.serviceNames[0] || 'Scheduled Service', type: 'service', price: initialAppointment.totalPrice, quantity: 1 }]
      : [{ name: services[0]?.name || 'Standard Service', type: 'service', price: services[0]?.price || 85, quantity: 1 }]
  );

  const [selectedTip, setSelectedTip] = useState<TipChoice>(20); // 18, 20, 25, or 'custom'
  const [customTipAmount, setCustomTipAmount] = useState<string>('15');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cash' | 'apple_pay' | 'card_on_file'>('card');
  const [giftCodeInput, setGiftCodeInput] = useState('');
  const [appliedGift, setAppliedGift] = useState<GiftCertificate | null>(null);
  const [giftError, setGiftError] = useState<string | null>(null);
  const [completedTx, setCompletedTx] = useState<Transaction | null>(null);

  // Cart Calculations
  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  
  let tipAmount = 0;
  if (selectedTip === 18) tipAmount = subtotal * 0.18;
  else if (selectedTip === 20) tipAmount = subtotal * 0.20;
  else if (selectedTip === 25) tipAmount = subtotal * 0.25;
  else if (selectedTip === 'custom') tipAmount = parseFloat(customTipAmount) || 0;
  else tipAmount = 0;

  const tax = subtotal * 0.07; // 7% local sales tax
  const grossTotal = subtotal + tipAmount + tax;
  const depositAlreadyPaid = initialAppointment?.depositPaid || 0;
  const afterDeposit = Math.max(0, grossTotal - depositAlreadyPaid);
  const giftCreditApplied = appliedGift ? Math.min(afterDeposit, appliedGift.remainingBalance) : 0;
  const balanceDue = Math.max(0, afterDeposit - giftCreditApplied);

  const handleApplyGiftCode = () => {
    setGiftError(null);
    const code = giftCodeInput.trim().toUpperCase();
    if (!code) return;
    const match = (business.giftCertificates || []).find(
      (g) => g.code.toUpperCase() === code && g.status === 'active' && g.remainingBalance > 0
    );
    if (!match) {
      setGiftError('Invalid, expired, or empty gift certificate code.');
      setAppliedGift(null);
      return;
    }
    setAppliedGift(match);
  };

  const handleAddProduct = (product: RetailProduct) => {
    const existing = cartItems.find((i) => i.name === product.name);
    if (existing) {
      setCartItems(cartItems.map((i) => i.name === product.name ? { ...i, quantity: i.quantity + 1 } : i));
    } else {
      setCartItems([...cartItems, { name: product.name, type: 'retail', price: product.price, quantity: 1 }]);
    }
  };

  const handleRemoveItem = (index: number) => {
    setCartItems(cartItems.filter((_, idx) => idx !== index));
  };

  const handleProcessPayment = () => {
    const tx: Transaction = {
      id: `tx_${Date.now()}`,
      businessId: business.id,
      appointmentId: initialAppointment?.id,
      clientName: clientName,
      date: new Date().toISOString().split('T')[0],
      subtotal: Math.round(subtotal * 100) / 100,
      tipPercentage: typeof selectedTip === 'number' ? selectedTip : 0,
      tipAmount: Math.round(tipAmount * 100) / 100,
      tax: Math.round(tax * 100) / 100,
      total: Math.round(balanceDue * 100) / 100,
      paymentMethod: paymentMethod,
      items: cartItems,
      receiptNumber: `REC-${Date.now().toString().slice(-6)}`
    };

    onCompleteCheckout(tx);

    // Deduct redeemed gift certificate balance automatically
    if (appliedGift && giftCreditApplied > 0 && onUpdateBusiness) {
      const nextRemaining = Math.round((appliedGift.remainingBalance - giftCreditApplied) * 100) / 100;
      const updatedGifts = (business.giftCertificates || []).map((g) =>
        g.id === appliedGift.id
          ? { ...g, remainingBalance: nextRemaining, status: (nextRemaining <= 0 ? 'redeemed' : 'active') as GiftCertificate['status'] }
          : g
      );
      onUpdateBusiness({ ...business, giftCertificates: updatedGifts });
      setAppliedGift(null);
      setGiftCodeInput('');
    }

    setCompletedTx(tx);
    confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="flex items-center justify-between bg-[#10261E] p-4 rounded-3xl border border-white/10 shadow-xl">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-[#C9A86A]" />
            <span>Point of Sale Terminal</span>
          </h3>
          <p className="text-xs text-[#D8D1C5]">
            Checkout services, add retail products, and collect custom tips with zero platform markups.
          </p>
        </div>
        <div className="text-right">
          <span className="text-[10px] uppercase font-bold text-[#C9A86A]">Client Ticket:</span>
          <p className="text-sm font-semibold text-white">{clientName}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Cart & Retail Upsells */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Cart Items Table */}
          <div className="bg-[#10261E] rounded-3xl border border-white/10 p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#1F3D30]">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-[#C9A86A]" />
                <span>Ticket Items</span>
              </h4>
              <span className="text-xs text-[#D8D1C5]/70">{cartItems.length} item(s)</span>
            </div>

            <div className="space-y-2">
              {cartItems.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-2xl bg-[#0A0A0B] border border-white/10 text-xs"
                >
                  <div className="space-y-0.5">
                    <p className="font-semibold text-white">{item.name}</p>
                    <span className={`text-[10px] uppercase font-bold px-2 py-0.2 rounded-md ${
                      item.type === 'service' ? 'bg-[#C9A86A]/15 text-[#C9A86A]' : 'bg-[#C9A86A]/15 text-[#E7D0A1]'
                    }`}>
                      {item.type}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-white">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                    <button
                      onClick={() => handleRemoveItem(idx)}
                      className="text-slate-400 hover:text-[#F5F1E8] p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Retail Inventory Upsell Grid */}
          <div className="bg-[#10261E] rounded-3xl border border-white/10 p-5 space-y-4 shadow-xl">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#C9A86A]" />
              <span>Add Retail Products to Cart</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {products.map((prod) => (
                <div
                  key={prod.id}
                  onClick={() => handleAddProduct(prod)}
                  className="p-3.5 rounded-2xl bg-[#0A0A0B] border border-white/10 hover:border-white/30 cursor-pointer transition-all flex items-center justify-between group shadow-sm"
                >
                  <div>
                    <p className="text-xs font-semibold text-white group-hover:text-[#C9A86A] transition-colors">{prod.name}</p>
                    <p className="text-[10px] text-[#D8D1C5]/70 font-mono">${prod.price} • Stock: {prod.stock}</p>
                  </div>
                  <span className="w-6 h-6 rounded-lg bg-[#0C1B15] group-hover:bg-[#C9A86A] group-hover:text-[#0A0A0B] flex items-center justify-center text-white text-xs transition-colors shrink-0">
                    <Plus className="w-3.5 h-3.5" />
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Tipping Presets, Payment & Checkout */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#10261E] rounded-3xl border border-white/10 p-6 shadow-2xl space-y-6">
            
            {/* Tipping Presets Section (18%, 20%, 25%, Custom) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-white uppercase tracking-wider">
                  Select Tip Amount
                </label>
                <span className="text-xs font-bold font-mono text-[#C9A86A]">
                  +${tipAmount.toFixed(2)}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {[18, 20, 25].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setSelectedTip(pct as TipChoice)}
                    className={`py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      selectedTip === pct
                        ? 'gold-gradient-bg text-[#0A0A0B] shadow-md font-extrabold'
                        : 'bg-[#0A0A0B] text-[#D8D1C5] border border-white/10 hover:border-white/30/50'
                    }`}
                  >
                    {pct}%
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => setSelectedTip('custom')}
                  className={`py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    selectedTip === 'custom'
                      ? 'gold-gradient-bg text-[#0A0A0B] shadow-md font-extrabold'
                      : 'bg-[#0A0A0B] text-[#D8D1C5] border border-white/10 hover:border-white/30/50'
                  }`}
                >
                  Custom
                </button>
              </div>

              {selectedTip === 'custom' && (
                <div className="flex items-center gap-2 pt-1">
                  <span className="text-xs text-[#D8D1C5]">Custom Tip ($):</span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={customTipAmount}
                    onChange={(e) => setCustomTipAmount(e.target.value)}
                    className="w-24 bg-[#0A0A0B] border border-white/10 rounded-xl px-2.5 py-1 text-xs text-white focus:outline-none focus:border-white/30"
                  />
                </div>
              )}

              <button
                type="button"
                onClick={() => setSelectedTip(0)}
                className="text-[11px] text-[#D8D1C5]/60 hover:text-white underline block cursor-pointer"
              >
                No Tip
              </button>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-3 pt-4 border-t border-[#1F3D30]">
              <label className="text-xs font-bold text-white uppercase tracking-wider block">
                Payment Method
              </label>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`p-3 rounded-2xl border flex items-center gap-2 cursor-pointer transition-all ${
                    paymentMethod === 'card'
                      ? 'border-[#C9A86A] bg-[#C9A86A]/15 text-white'
                      : 'border-[#1F3D30] bg-[#0A0A0B] text-[#D8D1C5] hover:border-white/30/40'
                  }`}
                >
                  <CreditCard className="w-4 h-4 text-[#C9A86A]" />
                  <span>Credit Card</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('apple_pay')}
                  className={`p-3 rounded-2xl border flex items-center gap-2 cursor-pointer transition-all ${
                    paymentMethod === 'apple_pay'
                      ? 'border-[#C9A86A] bg-[#C9A86A]/15 text-white'
                      : 'border-[#1F3D30] bg-[#0A0A0B] text-[#D8D1C5] hover:border-white/30/40'
                  }`}
                >
                  <Smartphone className="w-4 h-4 text-[#C9A86A]" />
                  <span>Apple Pay</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('cash')}
                  className={`p-3 rounded-2xl border flex items-center gap-2 cursor-pointer transition-all ${
                    paymentMethod === 'cash'
                      ? 'border-[#C9A86A] bg-[#C9A86A]/15 text-white'
                      : 'border-[#1F3D30] bg-[#0A0A0B] text-[#D8D1C5] hover:border-white/30/40'
                  }`}
                >
                  <Banknote className="w-4 h-4 text-[#C9A86A]" />
                  <span>Cash</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('card_on_file')}
                  className={`p-3 rounded-2xl border flex items-center gap-2 cursor-pointer transition-all ${
                    paymentMethod === 'card_on_file'
                      ? 'border-[#C9A86A] bg-[#C9A86A]/15 text-white'
                      : 'border-[#1F3D30] bg-[#0A0A0B] text-[#D8D1C5] hover:border-white/30/40'
                  }`}
                >
                  <CreditCard className="w-4 h-4 text-[#C9A86A]" />
                  <span>Card on File</span>
                </button>
              </div>
            </div>

            {/* Gift Certificate Redemption */}
            <div className="space-y-2 pt-3 border-t border-[#1F3D30]">
              <label className="text-[11px] font-bold text-[#C9A86A] uppercase tracking-wider flex items-center gap-1.5">
                <Gift className="w-3.5 h-3.5" />
                <span>Apply Gift Certificate Code</span>
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="e.g. NK-XXXX-XXXX"
                  value={giftCodeInput}
                  onChange={(e) => setGiftCodeInput(e.target.value.toUpperCase())}
                  className="flex-1 bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono uppercase focus:outline-none focus:border-[#C9A86A]"
                />
                <button
                  type="button"
                  onClick={handleApplyGiftCode}
                  className="px-3.5 py-2 rounded-xl bg-[#0C1B15] hover:bg-[#163328] border border-[#C9A86A]/40 text-[#C9A86A] font-bold text-xs cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {giftError && <p className="text-[11px] text-[#D8D1C5]">{giftError}</p>}
              {appliedGift && (
                <div className="flex items-center justify-between text-[11px] bg-[#C9A86A]/15 border border-[#C9A86A]/40 rounded-xl px-3 py-1.5 text-[#E7D0A1]">
                  <span>
                    Applied <strong>{appliedGift.code}</strong> (-${giftCreditApplied.toFixed(2)})
                  </span>
                  <button
                    type="button"
                    onClick={() => setAppliedGift(null)}
                    className="underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            {/* Calculations Breakdown */}
            <div className="space-y-2 pt-4 border-t border-[#1F3D30] text-xs text-[#D8D1C5]">
              <div className="flex justify-between">
                <span className="text-[#D8D1C5]/70">Subtotal:</span>
                <span className="font-mono text-white">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#D8D1C5]/70">Tip:</span>
                <span className="font-mono text-[#C9A86A] font-bold">+${tipAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#D8D1C5]/70">Estimated Tax (7%):</span>
                <span className="font-mono text-white">${tax.toFixed(2)}</span>
              </div>
              {depositAlreadyPaid > 0 && (
                <div className="flex justify-between text-[#C9A86A] font-semibold">
                  <span>Less Deposit Already Paid:</span>
                  <span className="font-mono">-${depositAlreadyPaid.toFixed(2)}</span>
                </div>
              )}
              {giftCreditApplied > 0 && (
                <div className="flex justify-between text-[#E7D0A1] font-semibold">
                  <span>Less Gift Certificate ({appliedGift?.code}):</span>
                  <span className="font-mono">-${giftCreditApplied.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-white pt-2 border-t border-[#1F3D30]">
                <span>{depositAlreadyPaid > 0 || giftCreditApplied > 0 ? 'Balance Due Today:' : 'Total Due:'}</span>
                <span className="font-mono text-[#C9A86A] text-xl">${balanceDue.toFixed(2)}</span>
              </div>
            </div>

            {/* Complete Sale Action */}
            <button
              onClick={handleProcessPayment}
              disabled={cartItems.length === 0}
              className="w-full py-4 rounded-xl gold-gradient-bg text-[#0A0A0B] font-extrabold text-sm shadow-xl shadow-[#C9A86A]/20 transition-all flex items-center justify-center gap-2 cursor-pointer hover:brightness-105 disabled:opacity-50"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>Charge ${balanceDue.toFixed(2)} & Print Receipt</span>
            </button>
          </div>
        </div>

      </div>

      {/* 4. Digital Receipt Modal */}
      {completedTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-sm rounded-3xl bg-[#10261E] border border-white/20 p-6 shadow-2xl text-white space-y-4">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-full bg-[#C9A86A]/15 text-[#C9A86A] mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">Payment Successful!</h3>
              <p className="text-xs text-[#D8D1C5]">Receipt #{completedTx.receiptNumber}</p>
            </div>

            <div className="bg-[#0A0A0B] rounded-2xl p-4 border border-white/10 text-xs space-y-2">
              <div className="flex justify-between text-[#D8D1C5]/70">
                <span>Business:</span>
                <span className="text-white font-medium">{business.name}</span>
              </div>
              <div className="flex justify-between text-[#D8D1C5]/70">
                <span>Client:</span>
                <span className="text-white font-medium">{completedTx.clientName}</span>
              </div>
              <div className="flex justify-between text-[#D8D1C5]/70">
                <span>Method:</span>
                <span className="text-white capitalize">{completedTx.paymentMethod.replace('_', ' ')}</span>
              </div>

              <div className="border-t border-[#1F3D30] pt-2 space-y-1">
                {completedTx.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span className="text-white">{item.name}</span>
                    <span className="font-mono text-[#D8D1C5]">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#1F3D30] pt-2 space-y-1">
                <div className="flex justify-between text-[#D8D1C5]/70">
                  <span>Tip:</span>
                  <span className="text-[#C9A86A] font-mono font-bold">+${completedTx.tipAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-white text-sm pt-1 border-t border-[#1F3D30]">
                  <span>Total Paid:</span>
                  <span className="text-[#C9A86A] font-mono">${completedTx.total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setCompletedTx(null)}
              className="w-full py-3 rounded-xl bg-[#0C1B15] hover:bg-[#1F3D30] text-white font-bold text-xs transition-colors border border-white/10 cursor-pointer"
            >
              Done & Close Ticket
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
