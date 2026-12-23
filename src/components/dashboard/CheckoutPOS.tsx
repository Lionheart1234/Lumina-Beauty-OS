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
  Gift,
  Package,
  Edit3,
  X,
  AlertTriangle,
  FlaskConical,
  Calculator
} from 'lucide-react';
import { Appointment, BusinessProfile, GiftCertificate, RetailProduct, Service, TipChoice, Transaction } from '../../types';
import confetti from 'canvas-confetti';

interface Props {
  business: BusinessProfile;
  products: RetailProduct[];
  services: Service[];
  initialAppointment?: Appointment | null;
  onUpdateBusiness?: (updated: BusinessProfile) => void;
  onSaveProduct?: (product: RetailProduct) => void;
  onDeleteProduct?: (productId: string) => void;
  onCompleteCheckout: (transaction: Transaction) => void;
}

export const CheckoutPOS: React.FC<Props> = ({
  business,
  products,
  services,
  initialAppointment,
  onUpdateBusiness,
  onSaveProduct,
  onDeleteProduct,
  onCompleteCheckout
}) => {
  const [posTab, setPosTab] = useState<'checkout' | 'inventory' | 'backbar'>('checkout');

  // Backbar Supplies & Treatment Cost Calculator state (persisted per business)
  interface BackbarSupply {
    id: string;
    name: string;
    category: string;
    containerCost: number;
    usesPerContainer: number;
    containersInStock: number;
  }

  const backbarStorageKey = `nextkept_backbar_${business.id}`;
  const defaultBackbar: BackbarSupply[] = [
    { id: 'bb_1', name: 'Nitrile Gloves (Box of 100)', category: 'Sanitation', containerCost: 14, usesPerContainer: 25, containersInStock: 4 },
    { id: 'bb_2', name: 'Sterile Cartridges / Peel Applicators', category: 'Consumables', containerCost: 36, usesPerContainer: 20, containersInStock: 3 },
    { id: 'bb_3', name: 'Active Treatment Solution / Pigment Bottle', category: 'Backbar Formula', containerCost: 68, usesPerContainer: 16, containersInStock: 2 },
    { id: 'bb_4', name: 'Hospital-Grade Disinfectant & Drapes', category: 'Sanitation', containerCost: 22, usesPerContainer: 40, containersInStock: 5 }
  ];

  const [backbarSupplies, setBackbarSupplies] = useState<BackbarSupply[]>(() => {
    try {
      const saved = localStorage.getItem(backbarStorageKey);
      return saved ? JSON.parse(saved) : defaultBackbar;
    } catch {
      return defaultBackbar;
    }
  });
  const [bbName, setBbName] = useState('');
  const [bbCategory, setBbCategory] = useState('Backbar Formula');
  const [bbCost, setBbCost] = useState(48);
  const [bbUses, setBbUses] = useState(20);
  const [bbStock, setBbStock] = useState(3);

  const [calcServiceId, setCalcServiceId] = useState<string>(services[0]?.id || '');
  const [calcUsageMap, setCalcUsageMap] = useState<Record<string, number>>({
    bb_1: 1,
    bb_2: 1,
    bb_3: 1,
    bb_4: 1
  });

  const saveBackbar = (next: BackbarSupply[]) => {
    setBackbarSupplies(next);
    try {
      localStorage.setItem(backbarStorageKey, JSON.stringify(next));
    } catch {
      // ignore quota
    }
  };

  const handleAddBackbarSupply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bbName.trim()) return;
    const item: BackbarSupply = {
      id: `bb_${Date.now()}`,
      name: bbName.trim(),
      category: bbCategory.trim() || 'Backbar',
      containerCost: Math.max(0.01, Number(bbCost) || 0),
      usesPerContainer: Math.max(1, Number(bbUses) || 1),
      containersInStock: Math.max(0, Number(bbStock) || 0)
    };
    saveBackbar([item, ...backbarSupplies]);
    setBbName('');
  };

  const calcService = services.find((s) => s.id === calcServiceId) || services[0];
  const calcServicePrice = calcService?.price || 150;
  const calcDurationMins = calcService?.durationMinutes || 60;
  const calcBackbarCost = backbarSupplies.reduce((sum, s) => {
    const qty = calcUsageMap[s.id] || 0;
    const unitCost = s.containerCost / Math.max(1, s.usesPerContainer);
    return sum + unitCost * qty;
  }, 0);
  const calcProcessingFee = calcServicePrice * 0.029 + 0.3;
  const calcNetProfit = Math.max(0, calcServicePrice - calcBackbarCost - calcProcessingFee);
  const calcMarginPct = calcServicePrice > 0 ? Math.round((calcNetProfit / calcServicePrice) * 100) : 0;
  const calcHourlyProfit = calcDurationMins > 0 ? (calcNetProfit / calcDurationMins) * 60 : 0;
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<RetailProduct | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState('Skincare');
  const [prodSku, setProdSku] = useState('');
  const [prodPrice, setProdPrice] = useState(45);
  const [prodCost, setProdCost] = useState(18);
  const [prodStock, setProdStock] = useState(12);

  const openCreateProduct = () => {
    setEditingProduct(null);
    setProdName('');
    setProdCategory('Skincare');
    setProdSku(`SKU-${Date.now().toString().slice(-4)}`);
    setProdPrice(45);
    setProdCost(18);
    setProdStock(12);
    setShowProductModal(true);
  };

  const openEditProduct = (p: RetailProduct) => {
    setEditingProduct(p);
    setProdName(p.name);
    setProdCategory(p.category);
    setProdSku(p.sku);
    setProdPrice(p.price);
    setProdCost(p.cost);
    setProdStock(p.stock);
    setShowProductModal(true);
  };

  const handleSaveProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName.trim() || !onSaveProduct) return;
    const item: RetailProduct = {
      id: editingProduct?.id || `prod_${Date.now()}`,
      businessId: business.id,
      name: prodName.trim(),
      category: prodCategory.trim() || 'Retail',
      sku: prodSku.trim() || `SKU-${Date.now().toString().slice(-4)}`,
      price: Number(prodPrice) || 0,
      cost: Number(prodCost) || 0,
      stock: Math.max(0, Number(prodStock) || 0)
    };
    onSaveProduct(item);
    setShowProductModal(false);
    setEditingProduct(null);
  };

  const lowStockCount = products.filter((p) => p.stock <= 5).length;
  const totalRetailUnits = products.reduce((sum, p) => sum + p.stock, 0);
  const totalInventoryValue = products.reduce((sum, p) => sum + p.price * p.stock, 0);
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
    if (product.stock <= 0) return;
    const existing = cartItems.find((i) => i.name === product.name);
    if (existing) {
      if (existing.quantity >= product.stock) return;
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
      
      {/* Top Header + Sub-Tab Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#10261E] p-4 sm:p-5 rounded-3xl border border-white/10 shadow-xl">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-[#C9A86A]" />
            <span>POS Checkout &amp; Retail Inventory</span>
          </h3>
          <p className="text-xs text-[#D8D1C5]">
            Ring up services and retail products with automatic stock tracking, deposit deductions, and gift card redemption.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setPosTab('checkout')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
              posTab === 'checkout'
                ? 'gold-gradient-bg text-[#0A0A0B] shadow-md'
                : 'bg-[#0A0A0B] text-[#D8D1C5] border border-white/10 hover:border-white/30'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Checkout Terminal</span>
          </button>
          <button
            type="button"
            onClick={() => setPosTab('inventory')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
              posTab === 'inventory'
                ? 'gold-gradient-bg text-[#0A0A0B] shadow-md'
                : 'bg-[#0A0A0B] text-[#D8D1C5] border border-white/10 hover:border-white/30'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Retail Inventory ({products.length})</span>
            {lowStockCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-amber-400 text-black text-[10px] font-bold">
                {lowStockCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setPosTab('backbar')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
              posTab === 'backbar'
                ? 'gold-gradient-bg text-[#0A0A0B] shadow-md'
                : 'bg-[#0A0A0B] text-[#D8D1C5] border border-white/10 hover:border-white/30'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>Backbar &amp; Cost Calc</span>
          </button>
        </div>
      </div>

      {/* TAB C: BACKBAR INVENTORY & TREATMENT COST CALCULATOR */}
      {posTab === 'backbar' && (
        <div className="space-y-6">
          {/* Interactive Treatment Cost & Margin Calculator */}
          <div className="bg-[#10261E] rounded-3xl border border-[#C9A86A]/40 p-5 sm:p-6 space-y-5 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#1F3D30]">
              <div>
                <h4 className="text-base font-bold text-white flex items-center gap-2">
                  <Calculator className="w-5 h-5 text-[#C9A86A]" />
                  <span>Treatment Cost &amp; Net Profit Calculator</span>
                </h4>
                <p className="text-xs text-[#D8D1C5]/75 mt-0.5">
                  Select any service and dial in exact backbar usage to see true per-appointment cost, net profit, and hourly rate.
                </p>
              </div>
              {services.length > 0 && (
                <select
                  value={calcService?.id || ''}
                  onChange={(e) => setCalcServiceId(e.target.value)}
                  className="bg-[#0A0A0B] border border-[#C9A86A]/40 rounded-xl px-3.5 py-2 text-xs text-white font-semibold focus:outline-none"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} (${s.price} • {s.durationMinutes}m)
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Live Margin KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-2xl bg-[#0A0A0B] border border-white/10">
                <span className="text-[10px] uppercase font-bold text-[#D8D1C5]/70">Backbar Cost (COGS)</span>
                <p className="text-xl font-bold text-white font-mono mt-1">${calcBackbarCost.toFixed(2)}</p>
                <span className="text-[10px] text-[#D8D1C5]/50">+${calcProcessingFee.toFixed(2)} est. card fee</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#0A0A0B] border border-[#C9A86A]/40">
                <span className="text-[10px] uppercase font-bold text-[#C9A86A]">Net Profit / Appt</span>
                <p className="text-xl font-bold text-[#C9A86A] font-mono mt-1">${calcNetProfit.toFixed(2)}</p>
                <span className="text-[10px] text-[#D8D1C5]/60">From ${calcServicePrice.toFixed(2)} ticket</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#0A0A0B] border border-white/10">
                <span className="text-[10px] uppercase font-bold text-[#D8D1C5]/70">Profit Margin</span>
                <p className="text-xl font-bold text-white font-mono mt-1">{calcMarginPct}%</p>
                <span className="text-[10px] text-[#C9A86A]">{calcMarginPct >= 75 ? 'Healthy Studio Margin' : 'Consider Price Review'}</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#0A0A0B] border border-white/10">
                <span className="text-[10px] uppercase font-bold text-[#D8D1C5]/70">Net Hourly Rate</span>
                <p className="text-xl font-bold text-white font-mono mt-1">${calcHourlyProfit.toFixed(2)}/hr</p>
                <span className="text-[10px] text-[#D8D1C5]/60">Based on {calcDurationMins}m duration</span>
              </div>
            </div>

            {/* Per-Supply Usage Selector */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-white">Units / Uses Consumed Per Appointment:</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {backbarSupplies.map((s) => {
                  const unitCost = s.containerCost / Math.max(1, s.usesPerContainer);
                  const qty = calcUsageMap[s.id] || 0;
                  return (
                    <div
                      key={s.id}
                      className="p-3 rounded-xl bg-[#0A0A0B] border border-white/10 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-white truncate">{s.name}</p>
                        <p className="text-[10px] text-[#D8D1C5]/65 font-mono">
                          ${unitCost.toFixed(2)} / use • Subtotal: ${(unitCost * qty).toFixed(2)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setCalcUsageMap((prev) => ({ ...prev, [s.id]: Math.max(0, (prev[s.id] || 0) - 1) }))
                          }
                          className="w-6 h-6 rounded bg-[#10261E] border border-white/15 text-white cursor-pointer"
                        >
                          -
                        </button>
                        <span className="font-mono font-bold text-white w-5 text-center">{qty}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setCalcUsageMap((prev) => ({ ...prev, [s.id]: (prev[s.id] || 0) + 1 }))
                          }
                          className="w-6 h-6 rounded bg-[#C9A86A] text-[#0A0A0B] font-bold cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Backbar Supply Inventory & Add Form */}
          <div className="bg-[#10261E] rounded-3xl border border-white/10 p-5 space-y-4 shadow-xl">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-[#C9A86A]" />
              <span>Backbar Supply Inventory ({backbarSupplies.length} Items)</span>
            </h4>

            <form onSubmit={handleAddBackbarSupply} className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
              <input
                type="text"
                required
                placeholder="Supply name (e.g. Dynamic Ink) *"
                value={bbName}
                onChange={(e) => setBbName(e.target.value)}
                className="sm:col-span-2 bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#C9A86A]"
              />
              <input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Bottle Cost ($)"
                value={bbCost}
                onChange={(e) => setBbCost(Number(e.target.value))}
                className="bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white"
                title="Cost per container/box"
              />
              <input
                type="number"
                min="1"
                placeholder="Uses / Box"
                value={bbUses}
                onChange={(e) => setBbUses(Number(e.target.value))}
                className="bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white"
                title="Number of treatments per container/box"
              />
              <button
                type="submit"
                className="py-2 px-3 rounded-xl gold-gradient-bg text-[#0A0A0B] font-extrabold cursor-pointer"
              >
                + Add Supply
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {backbarSupplies.map((s) => {
                const unitCost = s.containerCost / Math.max(1, s.usesPerContainer);
                return (
                  <div
                    key={s.id}
                    className="p-3.5 rounded-2xl bg-[#0A0A0B] border border-white/10 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white">{s.name}</span>
                        {s.containersInStock <= 2 && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#C9A86A]/20 text-[#E7D0A1]">
                            Reorder Soon
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#D8D1C5]/70 font-mono mt-0.5">
                        ${s.containerCost.toFixed(2)} / {s.usesPerContainer} uses ={' '}
                        <strong className="text-[#C9A86A]">${unitCost.toFixed(2)}/use</strong>
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          saveBackbar(
                            backbarSupplies.map((x) =>
                              x.id === s.id
                                ? { ...x, containersInStock: Math.max(0, x.containersInStock - 1) }
                                : x
                            )
                          )
                        }
                        className="px-2 py-0.5 rounded bg-[#10261E] border border-white/15 text-white cursor-pointer"
                      >
                        -1
                      </button>
                      <span className="font-mono font-bold text-white px-1">{s.containersInStock}</span>
                      <button
                        type="button"
                        onClick={() =>
                          saveBackbar(
                            backbarSupplies.map((x) =>
                              x.id === s.id ? { ...x, containersInStock: x.containersInStock + 1 } : x
                            )
                          )
                        }
                        className="px-2 py-0.5 rounded bg-[#10261E] border border-[#C9A86A]/40 text-[#C9A86A] font-bold cursor-pointer"
                      >
                        +1
                      </button>
                      <button
                        type="button"
                        onClick={() => saveBackbar(backbarSupplies.filter((x) => x.id !== s.id))}
                        className="text-white/40 hover:text-white p-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB B: RETAIL INVENTORY MANAGER */}
      {posTab === 'inventory' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl bg-[#10261E] border border-white/10">
              <span className="text-[10px] uppercase font-bold text-[#C9A86A]">Total SKUs</span>
              <p className="text-2xl font-bold text-white font-mono mt-1">{products.length}</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#10261E] border border-white/10">
              <span className="text-[10px] uppercase font-bold text-[#C9A86A]">Units In Stock</span>
              <p className="text-2xl font-bold text-white font-mono mt-1">{totalRetailUnits}</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#10261E] border border-white/10">
              <span className="text-[10px] uppercase font-bold text-[#C9A86A]">Retail Value</span>
              <p className="text-2xl font-bold text-[#C9A86A] font-mono mt-1">
                ${totalInventoryValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#10261E] border border-white/10">
              <span className="text-[10px] uppercase font-bold text-[#C9A86A]">Low Stock (≤5)</span>
              <p className="text-2xl font-bold text-white font-mono mt-1 flex items-center gap-1.5">
                {lowStockCount}
                {lowStockCount > 0 && <AlertTriangle className="w-4 h-4 text-[#C9A86A]" />}
              </p>
            </div>
          </div>

          <div className="bg-[#10261E] rounded-3xl border border-white/10 p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between gap-3 flex-wrap pb-3 border-b border-[#1F3D30]">
              <div>
                <h4 className="text-sm font-bold text-white">Studio Retail Catalog &amp; Stock Control</h4>
                <p className="text-xs text-[#D8D1C5]/75">
                  Stock automatically decreases when products are rung up in the POS Checkout Terminal.
                </p>
              </div>
              {onSaveProduct && (
                <button
                  type="button"
                  onClick={openCreateProduct}
                  className="px-4 py-2 rounded-xl gold-gradient-bg text-[#0A0A0B] font-bold text-xs flex items-center gap-1.5 cursor-pointer hover:brightness-105"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Retail Product</span>
                </button>
              )}
            </div>

            {products.length === 0 ? (
              <div className="p-10 rounded-2xl bg-[#0A0A0B] border border-dashed border-white/15 text-center space-y-3">
                <Package className="w-8 h-8 text-[#C9A86A]/70 mx-auto" />
                <p className="text-xs text-[#D8D1C5]/80">
                  No retail products yet. Add skincare, tattoo aftercare balms, lash cleansers, or styling products to sell at checkout.
                </p>
                {onSaveProduct && (
                  <button
                    type="button"
                    onClick={openCreateProduct}
                    className="px-4 py-2 rounded-xl gold-gradient-bg text-[#0A0A0B] font-bold text-xs cursor-pointer"
                  >
                    + Add First Retail Product
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {products.map((p) => {
                  const marginPct = p.price > 0 ? Math.round(((p.price - p.cost) / p.price) * 100) : 0;
                  return (
                    <div
                      key={p.id}
                      className="p-4 rounded-2xl bg-[#0A0A0B] border border-white/10 flex flex-col justify-between gap-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h5 className="font-bold text-sm text-white">{p.name}</h5>
                            {p.stock <= 5 && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#C9A86A]/20 text-[#E7D0A1] border border-[#C9A86A]/40">
                                {p.stock === 0 ? 'Out of Stock' : 'Low Stock'}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#D8D1C5]/70 font-mono mt-0.5">
                            {p.category} • {p.sku} • {marginPct}% margin
                          </p>
                        </div>
                        <div className="text-right font-mono">
                          <span className="text-base font-bold text-[#C9A86A]">${p.price.toFixed(2)}</span>
                          <span className="block text-[10px] text-[#D8D1C5]/60">Cost ${p.cost.toFixed(2)}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[#D8D1C5]/70">Stock:</span>
                          <span className="font-mono font-bold text-white px-2">{p.stock}</span>
                          {onSaveProduct && (
                            <>
                              <button
                                type="button"
                                onClick={() => onSaveProduct({ ...p, stock: Math.max(0, p.stock - 1) })}
                                className="px-2 py-0.5 rounded bg-[#10261E] border border-white/15 text-white hover:border-[#C9A86A] cursor-pointer"
                              >
                                -1
                              </button>
                              <button
                                type="button"
                                onClick={() => onSaveProduct({ ...p, stock: p.stock + 5 })}
                                className="px-2 py-0.5 rounded bg-[#10261E] border border-[#C9A86A]/40 text-[#C9A86A] font-bold cursor-pointer"
                              >
                                +5
                              </button>
                            </>
                          )}
                        </div>

                        <div className="flex items-center gap-1">
                          {onSaveProduct && (
                            <button
                              type="button"
                              onClick={() => openEditProduct(p)}
                              className="p-1.5 rounded-lg text-white/60 hover:text-[#C9A86A] cursor-pointer"
                              title="Edit product"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                          )}
                          {onDeleteProduct && (
                            <button
                              type="button"
                              onClick={() => onDeleteProduct(p.id)}
                              className="p-1.5 rounded-lg text-white/60 hover:text-white cursor-pointer"
                              title="Delete product"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB A: CHECKOUT TERMINAL */}
      {posTab === 'checkout' && (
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
              {products.map((prod) => {
                const outOfStock = prod.stock <= 0;
                return (
                  <div
                    key={prod.id}
                    onClick={() => handleAddProduct(prod)}
                    className={`p-3.5 rounded-2xl bg-[#0A0A0B] border transition-all flex items-center justify-between group shadow-sm ${
                      outOfStock
                        ? 'border-white/5 opacity-45 cursor-not-allowed'
                        : 'border-white/10 hover:border-[#C9A86A]/60 cursor-pointer'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-semibold text-white group-hover:text-[#C9A86A] transition-colors">
                        {prod.name}
                      </p>
                      <p className="text-[10px] text-[#D8D1C5]/70 font-mono">
                        ${prod.price.toFixed(2)} • {outOfStock ? 'Out of Stock' : `Stock: ${prod.stock}`}
                      </p>
                    </div>
                    <span className="w-6 h-6 rounded-lg bg-[#0C1B15] group-hover:bg-[#C9A86A] group-hover:text-[#0A0A0B] flex items-center justify-center text-white text-xs transition-colors shrink-0">
                      <Plus className="w-3.5 h-3.5" />
                    </span>
                  </div>
                );
              })}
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
      )}

      {/* Add / Edit Retail Product Modal */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-3xl bg-[#10261E] border border-white/20 p-6 shadow-2xl text-white space-y-4">
            <button
              onClick={() => {
                setShowProductModal(false);
                setEditingProduct(null);
              }}
              className="absolute top-4 right-4 text-white/60 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-bold">
              {editingProduct ? 'Edit Retail Product' : 'Add Retail Product'}
            </h3>
            <form onSubmit={handleSaveProductSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Botanical Tattoo Aftercare Balm"
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#C9A86A]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-medium mb-1">Category</label>
                  <input
                    type="text"
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value)}
                    className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">SKU</label>
                  <input
                    type="text"
                    value={prodSku}
                    onChange={(e) => setProdSku(e.target.value)}
                    className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-medium mb-1">Retail ($)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={prodPrice}
                    onChange={(e) => setProdPrice(Number(e.target.value))}
                    className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Cost ($)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={prodCost}
                    onChange={(e) => setProdCost(Number(e.target.value))}
                    className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Stock Qty</label>
                  <input
                    type="number"
                    min="0"
                    value={prodStock}
                    onChange={(e) => setProdStock(Number(e.target.value))}
                    className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl gold-gradient-bg text-[#0A0A0B] font-extrabold cursor-pointer"
              >
                {editingProduct ? 'Save Product Changes' : 'Add to Retail Inventory'}
              </button>
            </form>
          </div>
        </div>
      )}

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
