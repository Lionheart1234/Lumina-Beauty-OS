import React, { useState } from 'react';
import {
  Gift,
  Crown,
  Package,
  Plus,
  Trash2,
  Copy,
  Check,
  X,
  Sparkles,
  DollarSign,
  Award,
  Share2
} from 'lucide-react';
import {
  BusinessProfile,
  GiftCertificate,
  LoyaltyProgramConfig,
  MembershipPlan,
  Service,
  ServicePackage
} from '../../types';

interface Props {
  business: BusinessProfile;
  services: Service[];
  onUpdateBusiness: (updated: BusinessProfile) => void;
}

function generateGiftCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const part = (n: number) =>
    Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `NK-${part(4)}-${part(4)}`;
}

export const PackagesGiftsManager: React.FC<Props> = ({
  business,
  services,
  onUpdateBusiness
}) => {
  const [activeTab, setActiveTab] = useState<'memberships' | 'packages' | 'gifts' | 'loyalty'>('memberships');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const loyalty: LoyaltyProgramConfig = business.loyaltyProgram || {
    enabled: true,
    pointsPerDollar: 1,
    rewardThresholdPoints: 500,
    rewardValueDollars: 25,
    referralEnabled: true,
    referrerRewardDollars: 25,
    refereeDiscountDollars: 25,
    referralsCompleted: 3
  };

  const updateLoyalty = (patch: Partial<LoyaltyProgramConfig>) => {
    onUpdateBusiness({
      ...business,
      loyaltyProgram: { ...loyalty, ...patch }
    });
  };

  // Modals
  const [showMemModal, setShowMemModal] = useState(false);
  const [showPkgModal, setShowPkgModal] = useState(false);
  const [showGiftModal, setShowGiftModal] = useState(false);

  // Membership form
  const [memName, setMemName] = useState('');
  const [memPrice, setMemPrice] = useState(129);
  const [memCycle, setMemCycle] = useState<'monthly' | 'quarterly' | 'annual'>('monthly');
  const [memCredits, setMemCredits] = useState(1);
  const [memDiscount, setMemDiscount] = useState(15);
  const [memPerks, setMemPerks] = useState('1 signature treatment per cycle, priority booking, 15% off retail & add-ons.');

  // Package form
  const [pkgName, setPkgName] = useState('');
  const [pkgService, setPkgService] = useState(services[0]?.name || 'Signature Treatment');
  const [pkgSessions, setPkgSessions] = useState(3);
  const [pkgRegular, setPkgRegular] = useState(495);
  const [pkgPrice, setPkgPrice] = useState(420);
  const [pkgExpires, setPkgExpires] = useState(180);

  // Gift Certificate form
  const [giftRecipient, setGiftRecipient] = useState('');
  const [giftEmail, setGiftEmail] = useState('');
  const [giftPurchaser, setGiftPurchaser] = useState('');
  const [giftAmount, setGiftAmount] = useState(150);
  const [giftNote, setGiftNote] = useState('Enjoy a luxury session on me!');

  const memberships = business.memberships || [];
  const packages = business.packages || [];
  const giftCertificates = business.giftCertificates || [];

  const monthlyRecurringRevenue = memberships
    .filter((m) => m.enabled)
    .reduce((sum, m) => {
      const monthly =
        m.billingCycle === 'monthly'
          ? m.monthlyPrice
          : m.billingCycle === 'quarterly'
          ? m.monthlyPrice / 3
          : m.monthlyPrice / 12;
      return sum + monthly * m.activeMembers;
    }, 0);

  const outstandingGiftBalance = giftCertificates
    .filter((g) => g.status === 'active')
    .reduce((sum, g) => sum + g.remainingBalance, 0);

  const saveMemberships = (next: MembershipPlan[]) =>
    onUpdateBusiness({ ...business, memberships: next });

  const savePackages = (next: ServicePackage[]) =>
    onUpdateBusiness({ ...business, packages: next });

  const saveGifts = (next: GiftCertificate[]) =>
    onUpdateBusiness({ ...business, giftCertificates: next });

  const handleAddMembership = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memName.trim()) return;
    const item: MembershipPlan = {
      id: `mem_${Date.now()}`,
      name: memName.trim(),
      monthlyPrice: Number(memPrice) || 0,
      billingCycle: memCycle,
      includedCreditsPerCycle: Number(memCredits) || 1,
      discountPercentage: Number(memDiscount) || 0,
      perks: memPerks.trim(),
      activeMembers: 0,
      enabled: true
    };
    saveMemberships([item, ...memberships]);
    setShowMemModal(false);
    setMemName('');
  };

  const handleAddPackage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pkgName.trim()) return;
    const item: ServicePackage = {
      id: `pkg_${Date.now()}`,
      name: pkgName.trim(),
      serviceName: pkgService.trim() || 'Studio Service',
      totalSessions: Number(pkgSessions) || 3,
      packagePrice: Number(pkgPrice) || 0,
      regularPrice: Number(pkgRegular) || Number(pkgPrice) || 0,
      expirationDays: Number(pkgExpires) || 180,
      activeHolders: 0,
      enabled: true
    };
    savePackages([item, ...packages]);
    setShowPkgModal(false);
    setPkgName('');
  };

  const handleIssueGift = (e: React.FormEvent) => {
    e.preventDefault();
    if (!giftRecipient.trim() || !giftPurchaser.trim()) return;
    const issued = new Date().toISOString().split('T')[0];
    const exp = new Date();
    exp.setFullYear(exp.getFullYear() + 1);
    const item: GiftCertificate = {
      id: `gift_${Date.now()}`,
      code: generateGiftCode(),
      recipientName: giftRecipient.trim(),
      recipientEmail: giftEmail.trim() || undefined,
      purchaserName: giftPurchaser.trim(),
      originalAmount: Number(giftAmount) || 0,
      remainingBalance: Number(giftAmount) || 0,
      issuedDate: issued,
      expiresDate: exp.toISOString().split('T')[0],
      status: 'active',
      note: giftNote.trim() || undefined
    };
    saveGifts([item, ...giftCertificates]);
    setShowGiftModal(false);
    setGiftRecipient('');
    setGiftEmail('');
    setGiftPurchaser('');
  };

  const handleQuickRedeem = (gift: GiftCertificate) => {
    const raw = window.prompt(
      `Enter amount to redeem from ${gift.code} (Remaining: $${gift.remainingBalance.toFixed(2)}):`,
      String(gift.remainingBalance)
    );
    if (!raw) return;
    const amt = Math.min(gift.remainingBalance, Math.max(0, parseFloat(raw) || 0));
    if (amt <= 0) return;
    const nextBalance = Math.round((gift.remainingBalance - amt) * 100) / 100;
    saveGifts(
      giftCertificates.map((g) =>
        g.id === gift.id
          ? {
              ...g,
              remainingBalance: nextBalance,
              status: nextBalance <= 0 ? 'redeemed' : 'active'
            }
          : g
      )
    );
  };

  const handleCopyCode = (code: string) => {
    void navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#10261E] p-5 rounded-3xl border border-white/10 shadow-xl">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Gift className="w-5 h-5 text-[#C9A86A]" />
            <span>Memberships, Packages &amp; Gift Certificates</span>
          </h3>
          <p className="text-xs text-[#D8D1C5]/80">
            Build recurring club memberships, multi-session treatment bundles, and digital gift certificates redeemable at POS checkout.
          </p>
        </div>

        <button
          onClick={() => {
            if (activeTab === 'memberships') setShowMemModal(true);
            else if (activeTab === 'packages') setShowPkgModal(true);
            else setShowGiftModal(true);
          }}
          className="px-4 py-2.5 rounded-xl gold-gradient-bg text-[#0A0A0B] font-bold text-xs flex items-center gap-1.5 shadow-md cursor-pointer hover:brightness-105 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>
            {activeTab === 'memberships'
              ? 'New Membership'
              : activeTab === 'packages'
              ? 'New Package'
              : 'Issue Gift Certificate'}
          </span>
        </button>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl bg-[#10261E] border border-white/10 space-y-1">
          <span className="text-[10px] uppercase tracking-wider font-bold text-[#C9A86A]">
            Recurring Membership MRR
          </span>
          <p className="text-2xl font-bold text-white font-mono">
            ${monthlyRecurringRevenue.toFixed(2)}
            <span className="text-xs font-normal text-[#D8D1C5]/60"> /mo</span>
          </p>
          <p className="text-[11px] text-[#D8D1C5]/70">
            {memberships.length} plan{memberships.length !== 1 ? 's' : ''} configured
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-[#10261E] border border-white/10 space-y-1">
          <span className="text-[10px] uppercase tracking-wider font-bold text-[#C9A86A]">
            Multi-Session Packages
          </span>
          <p className="text-2xl font-bold text-white font-mono">
            {packages.filter((p) => p.enabled).length}
            <span className="text-xs font-normal text-[#D8D1C5]/60"> active</span>
          </p>
          <p className="text-[11px] text-[#D8D1C5]/70">
            {packages.reduce((s, p) => s + p.activeHolders, 0)} active package holders
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-[#10261E] border border-white/10 space-y-1">
          <span className="text-[10px] uppercase tracking-wider font-bold text-[#C9A86A]">
            Active Gift Card Balance
          </span>
          <p className="text-2xl font-bold text-white font-mono">
            ${outstandingGiftBalance.toFixed(2)}
          </p>
          <p className="text-[11px] text-[#D8D1C5]/70">
            {giftCertificates.filter((g) => g.status === 'active').length} active code(s)
          </p>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
        <button
          onClick={() => setActiveTab('memberships')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
            activeTab === 'memberships'
              ? 'gold-gradient-bg text-[#0A0A0B] shadow-md'
              : 'bg-[#10261E] text-[#D8D1C5] border border-white/10 hover:border-white/30'
          }`}
        >
          <Crown className="w-3.5 h-3.5" />
          <span>Memberships ({memberships.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('packages')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
            activeTab === 'packages'
              ? 'gold-gradient-bg text-[#0A0A0B] shadow-md'
              : 'bg-[#10261E] text-[#D8D1C5] border border-white/10 hover:border-white/30'
          }`}
        >
          <Package className="w-3.5 h-3.5" />
          <span>Service Packages ({packages.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('gifts')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
            activeTab === 'gifts'
              ? 'gold-gradient-bg text-[#0A0A0B] shadow-md'
              : 'bg-[#10261E] text-[#D8D1C5] border border-white/10 hover:border-white/30'
          }`}
        >
          <Gift className="w-3.5 h-3.5" />
          <span>Gift Certificates ({giftCertificates.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('loyalty')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
            activeTab === 'loyalty'
              ? 'gold-gradient-bg text-[#0A0A0B] shadow-md'
              : 'bg-[#10261E] text-[#D8D1C5] border border-white/10 hover:border-white/30'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          <span>Loyalty &amp; Referrals</span>
        </button>
      </div>

      {/* TAB 1: MEMBERSHIPS */}
      {activeTab === 'memberships' && (
        <div className="space-y-4">
          {memberships.length === 0 ? (
            <div className="bg-[#10261E] rounded-3xl border border-dashed border-white/15 p-8 text-center space-y-3">
              <Crown className="w-8 h-8 text-[#C9A86A]/70 mx-auto" />
              <h4 className="text-sm font-bold text-white">No membership clubs yet</h4>
              <p className="text-xs text-[#D8D1C5]/75 max-w-md mx-auto">
                Lock in predictable recurring revenue with monthly or quarterly memberships. Start from a template or create your own:
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                <button
                  onClick={() =>
                    saveMemberships([
                      {
                        id: `mem_${Date.now()}`,
                        name: 'VIP Monthly Glow Club',
                        monthlyPrice: 145,
                        billingCycle: 'monthly',
                        includedCreditsPerCycle: 1,
                        discountPercentage: 15,
                        perks: '1 custom signature treatment/month, priority booking, 15% off retail & add-ons.',
                        activeMembers: 4,
                        enabled: true
                      }
                    ])
                  }
                  className="px-3.5 py-2 rounded-xl bg-[#0A0A0B] border border-[#C9A86A]/40 text-[#C9A86A] text-xs font-semibold cursor-pointer hover:bg-[#163328]"
                >
                  + Add VIP Monthly Club Template
                </button>
                <button
                  onClick={() => setShowMemModal(true)}
                  className="px-3.5 py-2 rounded-xl gold-gradient-bg text-[#0A0A0B] text-xs font-bold cursor-pointer"
                >
                  + Create Custom Membership
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {memberships.map((m) => (
                <div
                  key={m.id}
                  className={`bg-[#10261E] rounded-3xl border p-5 space-y-4 shadow-lg ${
                    m.enabled ? 'border-[#C9A86A]/35' : 'border-white/10 opacity-65'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider font-bold text-[#C9A86A]">
                        {m.billingCycle} Membership
                      </span>
                      <h4 className="text-base font-bold text-white mt-0.5">{m.name}</h4>
                    </div>
                    <div className="text-right">
                      <span className="text-xl font-bold text-[#C9A86A] font-mono">
                        ${m.monthlyPrice}
                      </span>
                      <span className="block text-[10px] text-[#D8D1C5]/60">/{m.billingCycle}</span>
                    </div>
                  </div>

                  <p className="text-xs text-[#D8D1C5] leading-relaxed">{m.perks}</p>

                  <div className="flex flex-wrap gap-2 text-[11px]">
                    <span className="px-2.5 py-1 rounded-lg bg-[#0A0A0B] border border-white/10 text-white font-mono">
                      {m.includedCreditsPerCycle} credit{m.includedCreditsPerCycle !== 1 ? 's' : ''}/{m.billingCycle}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#0A0A0B] border border-white/10 text-[#C9A86A] font-mono">
                      {m.discountPercentage}% member discount
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#0A0A0B] border border-white/10 text-[#D8D1C5]">
                      {m.activeMembers} active member{m.activeMembers !== 1 ? 's' : ''}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[#1F3D30] text-xs">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() =>
                          saveMemberships(
                            memberships.map((x) =>
                              x.id === m.id ? { ...x, activeMembers: x.activeMembers + 1 } : x
                            )
                          )
                        }
                        className="px-2.5 py-1 rounded-lg bg-[#0A0A0B] border border-white/15 text-white hover:border-[#C9A86A] cursor-pointer text-[11px]"
                      >
                        + Enroll Member
                      </button>
                      <button
                        onClick={() =>
                          saveMemberships(
                            memberships.map((x) =>
                              x.id === m.id ? { ...x, enabled: !x.enabled } : x
                            )
                          )
                        }
                        className="px-2.5 py-1 rounded-lg bg-[#0A0A0B] border border-white/15 text-[#D8D1C5] cursor-pointer text-[11px]"
                      >
                        {m.enabled ? 'Active' : 'Paused'}
                      </button>
                    </div>
                    <button
                      onClick={() => saveMemberships(memberships.filter((x) => x.id !== m.id))}
                      className="text-[#D8D1C5]/60 hover:text-white p-1 cursor-pointer"
                      title="Delete membership"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SERVICE PACKAGES */}
      {activeTab === 'packages' && (
        <div className="space-y-4">
          {packages.length === 0 ? (
            <div className="bg-[#10261E] rounded-3xl border border-dashed border-white/15 p-8 text-center space-y-3">
              <Package className="w-8 h-8 text-[#C9A86A]/70 mx-auto" />
              <h4 className="text-sm font-bold text-white">No multi-session packages yet</h4>
              <p className="text-xs text-[#D8D1C5]/75 max-w-md mx-auto">
                Bundle 3–6 sessions upfront (e.g., Clinical Peel Series, Tattoo Multi-Session Pack, or PMU + Touch-Up) to increase upfront cash flow.
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                <button
                  onClick={() =>
                    savePackages([
                      {
                        id: `pkg_${Date.now()}`,
                        name: '3-Session Transformation Series',
                        serviceName: services[0]?.name || 'Signature Treatment',
                        totalSessions: 3,
                        regularPrice: (services[0]?.price || 165) * 3,
                        packagePrice: Math.round((services[0]?.price || 165) * 3 * 0.85),
                        expirationDays: 180,
                        activeHolders: 2,
                        enabled: true
                      }
                    ])
                  }
                  className="px-3.5 py-2 rounded-xl bg-[#0A0A0B] border border-[#C9A86A]/40 text-[#C9A86A] text-xs font-semibold cursor-pointer hover:bg-[#163328]"
                >
                  + Add 3-Session Bundle Template
                </button>
                <button
                  onClick={() => setShowPkgModal(true)}
                  className="px-3.5 py-2 rounded-xl gold-gradient-bg text-[#0A0A0B] text-xs font-bold cursor-pointer"
                >
                  + Create Custom Package
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {packages.map((p) => {
                const savings = Math.max(0, p.regularPrice - p.packagePrice);
                const savingsPct =
                  p.regularPrice > 0 ? Math.round((savings / p.regularPrice) * 100) : 0;
                return (
                  <div
                    key={p.id}
                    className={`bg-[#10261E] rounded-3xl border p-5 space-y-4 shadow-lg ${
                      p.enabled ? 'border-[#C9A86A]/35' : 'border-white/10 opacity-65'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider font-bold text-[#C9A86A]">
                          {p.totalSessions}-Session Bundle
                        </span>
                        <h4 className="text-base font-bold text-white mt-0.5">{p.name}</h4>
                        <p className="text-xs text-[#D8D1C5]/75">{p.serviceName}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-xl font-bold text-[#C9A86A] font-mono">
                          ${p.packagePrice}
                        </span>
                        {savings > 0 && (
                          <span className="block text-[10px] text-[#D8D1C5]/60 line-through font-mono">
                            ${p.regularPrice}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 text-[11px]">
                      {savings > 0 && (
                        <span className="px-2.5 py-1 rounded-lg bg-[#C9A86A]/15 border border-[#C9A86A]/40 text-[#E7D0A1] font-bold">
                          Client Saves ${savings} ({savingsPct}%)
                        </span>
                      )}
                      <span className="px-2.5 py-1 rounded-lg bg-[#0A0A0B] border border-white/10 text-[#D8D1C5]">
                        Valid {p.expirationDays} days
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-[#0A0A0B] border border-white/10 text-white">
                        {p.activeHolders} sold
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#1F3D30] text-xs">
                      <button
                        onClick={() =>
                          savePackages(
                            packages.map((x) =>
                              x.id === p.id ? { ...x, enabled: !x.enabled } : x
                            )
                          )
                        }
                        className="px-2.5 py-1 rounded-lg bg-[#0A0A0B] border border-white/15 text-[#D8D1C5] cursor-pointer text-[11px]"
                      >
                        {p.enabled ? 'Visible on Booking Site' : 'Hidden'}
                      </button>
                      <button
                        onClick={() => savePackages(packages.filter((x) => x.id !== p.id))}
                        className="text-[#D8D1C5]/60 hover:text-white p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: GIFT CERTIFICATES */}
      {activeTab === 'gifts' && (
        <div className="space-y-4">
          {giftCertificates.length === 0 ? (
            <div className="bg-[#10261E] rounded-3xl border border-dashed border-white/15 p-8 text-center space-y-3">
              <Gift className="w-8 h-8 text-[#C9A86A]/70 mx-auto" />
              <h4 className="text-sm font-bold text-white">No gift certificates issued yet</h4>
              <p className="text-xs text-[#D8D1C5]/75 max-w-md mx-auto">
                Issue branded digital gift certificates with unique redemption codes. Any active code can be applied directly inside POS Checkout to deduct from a client&apos;s balance.
              </p>
              <button
                onClick={() => setShowGiftModal(true)}
                className="px-4 py-2 rounded-xl gold-gradient-bg text-[#0A0A0B] text-xs font-bold cursor-pointer"
              >
                + Issue First Gift Certificate
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {giftCertificates.map((g) => (
                <div
                  key={g.id}
                  className="rounded-3xl bg-gradient-to-br from-[#10261E] to-[#0A0A0B] border border-[#C9A86A]/40 p-5 space-y-4 shadow-xl"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[10px] uppercase tracking-widest font-bold text-[#C9A86A] flex items-center gap-1">
                        <Sparkles className="w-3 h-3" /> Digital Gift Certificate
                      </span>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-base font-mono font-extrabold text-white tracking-wider">
                          {g.code}
                        </span>
                        <button
                          onClick={() => handleCopyCode(g.code)}
                          className="p-1 rounded-lg bg-white/5 hover:bg-white/10 text-[#C9A86A] cursor-pointer"
                          title="Copy redemption code"
                        >
                          {copiedCode === g.code ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xl font-bold text-[#C9A86A] font-mono">
                        ${g.remainingBalance.toFixed(2)}
                      </span>
                      <span className="block text-[10px] text-[#D8D1C5]/60">
                        of ${g.originalAmount.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="text-xs text-[#D8D1C5] space-y-1 bg-[#0A0A0B]/70 rounded-xl p-3 border border-white/10">
                    <p>
                      <strong className="text-white">To:</strong> {g.recipientName}{' '}
                      {g.recipientEmail && <span className="text-white/50">({g.recipientEmail})</span>}
                    </p>
                    <p>
                      <strong className="text-white">From:</strong> {g.purchaserName}
                    </p>
                    {g.note && <p className="italic text-[#D8D1C5]/75 pt-1">&ldquo;{g.note}&rdquo;</p>}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
                    <span className="text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full bg-[#C9A86A]/15 border border-[#C9A86A]/40 text-[#E7D0A1]">
                      {g.status} • Exp {g.expiresDate}
                    </span>

                    <div className="flex items-center gap-2">
                      {g.status === 'active' && g.remainingBalance > 0 && (
                        <button
                          onClick={() => handleQuickRedeem(g)}
                          className="px-3 py-1 rounded-lg bg-[#C9A86A] text-[#0A0A0B] font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                        >
                          <DollarSign className="w-3 h-3" />
                          <span>Redeem</span>
                        </button>
                      )}
                      <button
                        onClick={() => saveGifts(giftCertificates.filter((x) => x.id !== g.id))}
                        className="text-[#D8D1C5]/50 hover:text-white p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: LOYALTY & REFERRAL PROGRAMS */}
      {activeTab === 'loyalty' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card A: Client Loyalty Points Program */}
          <div className="bg-[#10261E] rounded-3xl border border-[#C9A86A]/40 p-6 space-y-5 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h4 className="text-base font-bold text-white flex items-center gap-2">
                  <Award className="w-5 h-5 text-[#C9A86A]" />
                  <span>Client Loyalty Points Program</span>
                </h4>
                <p className="text-xs text-[#D8D1C5]/75 mt-0.5">
                  Automatically reward repeat clients based on lifetime spend tracked in Client CRM.
                </p>
              </div>
              <button
                type="button"
                onClick={() => updateLoyalty({ enabled: !loyalty.enabled })}
                className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer border ${
                  loyalty.enabled
                    ? 'bg-[#C9A86A]/20 border-[#C9A86A] text-[#E7D0A1]'
                    : 'bg-[#0A0A0B] border-white/15 text-white/50'
                }`}
              >
                {loyalty.enabled ? 'Active' : 'Paused'}
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-[#0A0A0B] border border-white/10">
                <label className="block text-[#D8D1C5]/70 mb-1">Pts / $1 Spent</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={loyalty.pointsPerDollar}
                  onChange={(e) => updateLoyalty({ pointsPerDollar: Number(e.target.value) || 1 })}
                  className="w-full bg-[#10261E] border border-white/15 rounded-lg px-2 py-1.5 text-white font-mono"
                />
              </div>
              <div className="p-3 rounded-xl bg-[#0A0A0B] border border-white/10">
                <label className="block text-[#D8D1C5]/70 mb-1">Reward Goal (Pts)</label>
                <input
                  type="number"
                  min="50"
                  step="50"
                  value={loyalty.rewardThresholdPoints}
                  onChange={(e) => updateLoyalty({ rewardThresholdPoints: Number(e.target.value) || 100 })}
                  className="w-full bg-[#10261E] border border-white/15 rounded-lg px-2 py-1.5 text-white font-mono"
                />
              </div>
              <div className="p-3 rounded-xl bg-[#0A0A0B] border border-white/10">
                <label className="block text-[#D8D1C5]/70 mb-1">Reward Value ($)</label>
                <input
                  type="number"
                  min="5"
                  step="5"
                  value={loyalty.rewardValueDollars}
                  onChange={(e) => updateLoyalty({ rewardValueDollars: Number(e.target.value) || 10 })}
                  className="w-full bg-[#10261E] border border-white/15 rounded-lg px-2 py-1.5 text-white font-mono"
                />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#0A0A0B] border border-white/10 text-xs space-y-1">
              <p className="font-bold text-[#C9A86A]">Live Client Rule Preview:</p>
              <p className="text-[#D8D1C5]">
                Clients earn <strong className="text-white">{loyalty.pointsPerDollar} pt</strong> per $1 spent. At{' '}
                <strong className="text-white">{loyalty.rewardThresholdPoints} points</strong>, they unlock{' '}
                <strong className="text-[#C9A86A]">${loyalty.rewardValueDollars} off</strong> their next visit (~
                {Math.round(
                  (loyalty.rewardValueDollars /
                    Math.max(1, loyalty.rewardThresholdPoints / Math.max(1, loyalty.pointsPerDollar))) *
                    100
                )}
                % VIP return).
              </p>
            </div>
          </div>

          {/* Card B: Give $X, Get $X Referral Program */}
          <div className="bg-[#10261E] rounded-3xl border border-[#C9A86A]/40 p-6 space-y-5 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h4 className="text-base font-bold text-white flex items-center gap-2">
                  <Share2 className="w-5 h-5 text-[#C9A86A]" />
                  <span>Give ${loyalty.refereeDiscountDollars}, Get ${loyalty.referrerRewardDollars} Referral Program</span>
                </h4>
                <p className="text-xs text-[#D8D1C5]/75 mt-0.5">
                  Turn your best clients into your marketing team with trackable studio referral links.
                </p>
              </div>
              <button
                type="button"
                onClick={() => updateLoyalty({ referralEnabled: !loyalty.referralEnabled })}
                className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer border ${
                  loyalty.referralEnabled
                    ? 'bg-[#C9A86A]/20 border-[#C9A86A] text-[#E7D0A1]'
                    : 'bg-[#0A0A0B] border-white/15 text-white/50'
                }`}
              >
                {loyalty.referralEnabled ? 'Active' : 'Paused'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#0A0A0B] border border-white/10">
                <label className="block text-[#D8D1C5]/70 mb-1">Referring Client Credit ($)</label>
                <input
                  type="number"
                  min="5"
                  step="5"
                  value={loyalty.referrerRewardDollars}
                  onChange={(e) => updateLoyalty({ referrerRewardDollars: Number(e.target.value) || 0 })}
                  className="w-full bg-[#10261E] border border-white/15 rounded-lg px-2.5 py-1.5 text-white font-mono"
                />
              </div>
              <div className="p-3 rounded-xl bg-[#0A0A0B] border border-white/10">
                <label className="block text-[#D8D1C5]/70 mb-1">New Friend Discount ($)</label>
                <input
                  type="number"
                  min="5"
                  step="5"
                  value={loyalty.refereeDiscountDollars}
                  onChange={(e) => updateLoyalty({ refereeDiscountDollars: Number(e.target.value) || 0 })}
                  className="w-full bg-[#10261E] border border-white/15 rounded-lg px-2.5 py-1.5 text-white font-mono"
                />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#0A0A0B] border border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#C9A86A] block">
                  Referrals Completed
                </span>
                <span className="text-xl font-mono font-bold text-white">
                  {loyalty.referralsCompleted}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => updateLoyalty({ referralsCompleted: loyalty.referralsCompleted + 1 })}
                  className="px-3 py-1.5 rounded-xl bg-[#10261E] border border-white/15 text-white font-semibold cursor-pointer hover:border-[#C9A86A]"
                >
                  +1 Log Referral
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const url = `${window.location.origin}${window.location.pathname}?book=${business.handle}&ref=vip`;
                    const msg = `Share ${business.name} with a friend! They get $${loyalty.refereeDiscountDollars} off their first visit, and you get $${loyalty.referrerRewardDollars} credit: ${url}`;
                    handleCopyCode(msg);
                  }}
                  className="px-3.5 py-1.5 rounded-xl gold-gradient-bg text-[#0A0A0B] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Share Text</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Create Membership */}
      {showMemModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-3xl bg-[#10261E] border border-white/20 p-6 shadow-2xl text-white space-y-4">
            <button onClick={() => setShowMemModal(false)} className="absolute top-4 right-4 text-white/60 hover:text-white cursor-pointer">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-bold">Create Membership Plan</h3>
            <form onSubmit={handleAddMembership} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium mb-1">Membership Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. VIP Monthly Skin Club"
                  value={memName}
                  onChange={(e) => setMemName(e.target.value)}
                  className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#C9A86A]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-medium mb-1">Price ($)</label>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    value={memPrice}
                    onChange={(e) => setMemPrice(Number(e.target.value))}
                    className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Billing Cycle</label>
                  <select
                    value={memCycle}
                    onChange={(e) => setMemCycle(e.target.value as 'monthly' | 'quarterly' | 'annual')}
                    className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="monthly">Monthly</option>
                    <option value="quarterly">Quarterly</option>
                    <option value="annual">Annual</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-medium mb-1">Included Credits / Cycle</label>
                  <input
                    type="number"
                    min="0"
                    value={memCredits}
                    onChange={(e) => setMemCredits(Number(e.target.value))}
                    className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Member Discount (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={memDiscount}
                    onChange={(e) => setMemDiscount(Number(e.target.value))}
                    className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block font-medium mb-1">Member Perks</label>
                <textarea
                  rows={2}
                  value={memPerks}
                  onChange={(e) => setMemPerks(e.target.value)}
                  className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-3 text-white"
                />
              </div>
              <button type="submit" className="w-full py-3 rounded-xl gold-gradient-bg text-[#0A0A0B] font-extrabold cursor-pointer">
                Publish Membership
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Create Service Package */}
      {showPkgModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-3xl bg-[#10261E] border border-white/20 p-6 shadow-2xl text-white space-y-4">
            <button onClick={() => setShowPkgModal(false)} className="absolute top-4 right-4 text-white/60 hover:text-white cursor-pointer">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-bold">Create Multi-Session Package</h3>
            <form onSubmit={handleAddPackage} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium mb-1">Package Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 3-Session BioRePeel Series"
                  value={pkgName}
                  onChange={(e) => setPkgName(e.target.value)}
                  className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Included Service</label>
                <input
                  type="text"
                  value={pkgService}
                  onChange={(e) => setPkgService(e.target.value)}
                  className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-medium mb-1">Sessions</label>
                  <input type="number" min="2" value={pkgSessions} onChange={(e) => setPkgSessions(Number(e.target.value))} className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white" />
                </div>
                <div>
                  <label className="block font-medium mb-1">Regular ($)</label>
                  <input type="number" min="1" step="0.01" value={pkgRegular} onChange={(e) => setPkgRegular(Number(e.target.value))} className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white" />
                </div>
                <div>
                  <label className="block font-medium mb-1">Bundle ($)</label>
                  <input type="number" min="1" step="0.01" value={pkgPrice} onChange={(e) => setPkgPrice(Number(e.target.value))} className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white" />
                </div>
              </div>
              <div>
                <label className="block font-medium mb-1">Expiration (Days)</label>
                <input type="number" min="30" value={pkgExpires} onChange={(e) => setPkgExpires(Number(e.target.value))} className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white" />
              </div>
              <button type="submit" className="w-full py-3 rounded-xl gold-gradient-bg text-[#0A0A0B] font-extrabold cursor-pointer">
                Publish Package
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Issue Gift Certificate */}
      {showGiftModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-3xl bg-[#10261E] border border-white/20 p-6 shadow-2xl text-white space-y-4">
            <button onClick={() => setShowGiftModal(false)} className="absolute top-4 right-4 text-white/60 hover:text-white cursor-pointer">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-bold">Issue Digital Gift Certificate</h3>
            <form onSubmit={handleIssueGift} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-medium mb-1">Recipient Name *</label>
                  <input type="text" required placeholder="e.g. Chloe Vance" value={giftRecipient} onChange={(e) => setGiftRecipient(e.target.value)} className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white" />
                </div>
                <div>
                  <label className="block font-medium mb-1">Purchaser Name *</label>
                  <input type="text" required placeholder="e.g. Morgan Lee" value={giftPurchaser} onChange={(e) => setGiftPurchaser(e.target.value)} className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-medium mb-1">Amount ($) *</label>
                  <input type="number" min="10" step="0.01" required value={giftAmount} onChange={(e) => setGiftAmount(Number(e.target.value))} className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white font-mono" />
                </div>
                <div>
                  <label className="block font-medium mb-1">Recipient Email</label>
                  <input type="email" placeholder="optional" value={giftEmail} onChange={(e) => setGiftEmail(e.target.value)} className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white" />
                </div>
              </div>
              <div>
                <label className="block font-medium mb-1">Personal Message</label>
                <textarea rows={2} value={giftNote} onChange={(e) => setGiftNote(e.target.value)} className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-3 text-white" />
              </div>
              <button type="submit" className="w-full py-3 rounded-xl gold-gradient-bg text-[#0A0A0B] font-extrabold cursor-pointer">
                Generate Gift Certificate Code
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
