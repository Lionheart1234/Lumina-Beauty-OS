import React, { useState } from 'react';
import { X, Sparkles, ArrowRight, ShieldCheck, Building2, User, Flame, AlertCircle, ChevronDown, Check, Award, Upload } from 'lucide-react';
import { BusinessProfile, PlanTier, LookBusyMode, ProfessionalLicense } from '../../types';

const US_STATES = [
  'AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME','MD',
  'MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI','SC',
  'SD','TN','TX','UT','VT','VA','WA','WV','WI','WY','DC'
];

const LICENSE_TYPES = [
  'Esthetics / Skincare License',
  'Cosmetology License',
  'Tattoo / Body Art Permit',
  'Permanent Makeup (PMU) License',
  'Master Barber License',
  'Nail Technician License',
  'Massage Therapy License (LMT)',
];

const SPECIALTY_OPTIONS = [
  'Esthetics & Skincare',
  'Hair Salon & Color',
  'Barbershop & Grooming',
  'Lashes & Brows',
  'Nails & Spa',
  'Massage Therapy',
  'Tattoo Artist',
  'Permanent Makeup Artist',
];

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onCreateBusiness: (biz: BusinessProfile) => Promise<void>;
  onBusinessCreated: (newHandle: string, isSalon: boolean) => void;
}

export const OnboardingModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onCreateBusiness,
  onBusinessCreated,
}) => {
  const [tier, setTier] = useState<PlanTier>('solo');
  const [extraSeats, setExtraSeats] = useState<number>(1);
  const [businessName, setBusinessName] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(['Esthetics & Skincare']);
  const [specialtyDropdownOpen, setSpecialtyDropdownOpen] = useState(false);
  const [handle, setHandle] = useState('');

  const toggleSpecialty = (option: string) => {
    setSelectedCategories((prev) => {
      if (prev.includes(option)) {
        return prev.length > 1 ? prev.filter((item) => item !== option) : prev;
      }
      return [...prev, option];
    });
  };
  const [email, setEmail] = useState('');
  const [approvalMode] = useState<'requires_approval' | 'instant'>('requires_approval');
  const [lookBusyMode, setLookBusyMode] = useState<LookBusyMode>('moderate');
  const [licenseType, setLicenseType] = useState(LICENSE_TYPES[0]);
  const [issuingState, setIssuingState] = useState('GA');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [licenseExpiration, setLicenseExpiration] = useState('2028-12-31');
  const [licenseDocName, setLicenseDocName] = useState<string>('');
  const [licenseDocDataUrl, setLicenseDocDataUrl] = useState<string>('');
  const [licenseAttested, setLicenseAttested] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLicenseFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLicenseDocName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && reader.result.length < 400000) {
        setLicenseDocDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  if (!isOpen) return null;

  const handleNameChange = (val: string) => {
    setBusinessName(val);
    const slug = val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    setHandle(slug);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName.trim() || !handle.trim() || submitting) return;
    if (!licenseNumber.trim() || !licenseAttested) {
      setError('Please enter your professional license/permit number and confirm the license attestation.');
      return;
    }
    const todayIso = new Date().toISOString().split('T')[0];
    if (licenseExpiration && licenseExpiration < todayIso) {
      setError('Your professional license expiration date appears to be in the past. Please enter a valid active date.');
      return;
    }
    setError(null);
    setSubmitting(true);

    const licenseInfo: ProfessionalLicense = {
      licenseType,
      licenseNumber: licenseNumber.trim().toUpperCase(),
      issuingState,
      expirationDate: licenseExpiration,
      documentName: licenseDocName || undefined,
      documentDataUrl: licenseDocDataUrl || undefined,
      status: 'pending_review',
      submittedAt: new Date().toISOString(),
    };

    const combinedCategory = selectedCategories.join(', ');

    const computedPrice =
      tier === 'solo' ? 39.99 : tier === 'solo_plus' ? 39.99 + extraSeats * 15 : 89.99;

    const newBiz: BusinessProfile = {
      id: `biz_${Date.now()}`,
      name: businessName,
      handle: handle,
      tier: tier,
      planPrice: computedPrice,
      extraSeats: tier === 'solo_plus' ? extraSeats : undefined,
      category: combinedCategory,
      tagline: `Premier ${combinedCategory} services tailored for you.`,
      bio: `Welcome to ${businessName}. We specialize in precision service, personalized care, and tailored treatments.`,
      phone: '(555) 000-1234',
      email: email || 'contact@mybusiness.com',
      address: '100 Main Street',
      city: 'Valdosta',
      state: 'GA',
      zip: '31601',
      rating: 5.0,
      reviewCount: 1,
      coverImage: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=80',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80',
      accentColor: '#C9A86A',
      bookingApprovalMode: approvalMode,
      depositRequired: true,
      depositPercentage: 25,
      cancellationHours: 24,
      amenities: ['Private Suite', 'Beverage Bar', 'Wi-Fi'],
      lookBusyMode: lookBusyMode,
      showScarcityBadge: true,
      customWaiverTitle: `${businessName} Safety & Liability Release`,
      customWaiverText: 'I confirm that I have disclosed all active medical conditions, medications, topicals, and allergies truthfully. I understand and agree to follow all post-treatment home care instructions.',
      requireSignature: true,
      intakeFields: [
        {
          id: 'fld_consult_1',
          label: 'Primary Treatment Goals',
          type: 'text',
          required: true,
          enabled: true
        },
        {
          id: 'fld_allergies_1',
          label: 'Known Allergies / Sensitivities',
          type: 'text',
          required: false,
          enabled: true
        }
      ],
      licenseVerification: licenseInfo
    };

    try {
      await onCreateBusiness(newBiz);
      onBusinessCreated(newBiz.handle, tier === 'salon');
      setBusinessName('');
      setHandle('');
      setEmail('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create business.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#10261E] border border-white/20 p-6 md:p-8 shadow-2xl text-white">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-[#D8D1C5]/70 hover:text-white p-1 rounded-lg hover:bg-[#0C1B15] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="mb-6 space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold text-[#C9A86A] uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>Launch Your Platform</span>
          </div>
          <h3 className="text-2xl font-bold text-white">Start Your 14-Day Free Trial</h3>
          <p className="text-sm text-[#D8D1C5]/80">
            Set up your business booking link and management dashboard in under 60 seconds.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Step 1: Select Plan Tier */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-white uppercase tracking-wider">
              1. Choose Subscription Plan
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div
                onClick={() => setTier('solo')}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                  tier === 'solo'
                    ? 'border-[#C9A86A] bg-[#C9A86A]/15 text-white shadow-md'
                    : 'border-[#1F3D30] bg-[#0A0A0B] hover:border-white/30 text-[#D8D1C5]'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <User className="w-4 h-4 text-[#C9A86A]" />
                  <span className="text-[11px] font-bold text-[#C9A86A] font-mono">$39.99/mo</span>
                </div>
                <h4 className="font-bold text-xs">Solo Pro</h4>
                <p className="text-[11px] text-[#D8D1C5]/70 mt-0.5">1 Pro • All Features</p>
              </div>

              <div
                onClick={() => setTier('solo_plus')}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                  tier === 'solo_plus'
                    ? 'border-[#C9A86A] bg-[#C9A86A]/15 text-white shadow-md'
                    : 'border-[#1F3D30] bg-[#0A0A0B] hover:border-white/30 text-[#D8D1C5]'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <User className="w-4 h-4 text-[#C9A86A]" />
                  <span className="text-[11px] font-bold text-[#C9A86A] font-mono">+$15/pro</span>
                </div>
                <h4 className="font-bold text-xs">Solo + Team</h4>
                <p className="text-[11px] text-[#D8D1C5]/70 mt-0.5">2–3 Pros • Flexible</p>
              </div>

              <div
                onClick={() => setTier('salon')}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                  tier === 'salon'
                    ? 'border-[#C9A86A] bg-[#C9A86A]/15 text-white shadow-md'
                    : 'border-[#1F3D30] bg-[#0A0A0B] hover:border-white/30 text-[#D8D1C5]'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <Building2 className="w-4 h-4 text-[#C9A86A]" />
                  <span className="text-[11px] font-bold text-[#C9A86A] font-mono">$89.99/mo</span>
                </div>
                <h4 className="font-bold text-xs">Salon &amp; Teams</h4>
                <p className="text-[11px] text-[#D8D1C5]/70 mt-0.5">Up to 10 Pros</p>
              </div>
            </div>

            {tier === 'solo_plus' && (
              <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#0A0A0B] border border-[#C9A86A]/40 text-xs">
                <span className="text-[#D8D1C5]">Additional professional users ($15/mo each):</span>
                <div className="flex items-center gap-1.5">
                  {[1, 2].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setExtraSeats(n)}
                      className={`px-2.5 py-1 rounded-lg font-bold text-[11px] cursor-pointer ${
                        extraSeats === n
                          ? 'bg-[#C9A86A] text-[#0A0A0B]'
                          : 'bg-[#10261E] text-[#D8D1C5] border border-white/10'
                      }`}
                    >
                      +{n} Pro (${(39.99 + n * 15).toFixed(2)})
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Step 2: Business Info */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-white mb-1">
                Business or Professional Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Aura Esthetics or Taylor Cuts"
                value={businessName}
                onChange={(e) => handleNameChange(e.target.value)}
                className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white placeholder-[#F5F1E8]/40 focus:outline-none focus:border-white/30"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="relative">
                <label className="block text-xs font-medium text-white mb-1">
                  Specialty Categories (Select 1 or more)
                </label>
                <button
                  type="button"
                  onClick={() => setSpecialtyDropdownOpen((open) => !open)}
                  className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white/30 flex items-center justify-between gap-2 cursor-pointer text-left"
                >
                  <span className="truncate">
                    {selectedCategories.length === 1
                      ? selectedCategories[0]
                      : `${selectedCategories.length} selected: ${selectedCategories.join(', ')}`}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#C9A86A] shrink-0 transition-transform ${
                      specialtyDropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {specialtyDropdownOpen && (
                  <div className="absolute z-30 mt-1.5 w-full rounded-xl bg-[#0C1B15] border border-white/15 shadow-2xl p-1.5 max-h-52 overflow-y-auto space-y-0.5">
                    {SPECIALTY_OPTIONS.map((option) => {
                      const isChecked = selectedCategories.includes(option);
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => toggleSpecialty(option)}
                          className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs text-left transition-colors cursor-pointer ${
                            isChecked
                              ? 'bg-[#C9A86A]/15 text-white font-semibold'
                              : 'text-[#D8D1C5] hover:bg-white/5'
                          }`}
                        >
                          <span>{option}</span>
                          <span
                            className={`w-4 h-4 rounded flex items-center justify-center border ${
                              isChecked
                                ? 'bg-[#C9A86A] border-[#C9A86A] text-[#0A0A0B]'
                                : 'border-white/25'
                            }`}
                          >
                            {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {selectedCategories.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {selectedCategories.map((cat) => (
                      <span
                        key={cat}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#C9A86A]/15 border border-[#C9A86A]/30 text-[10px] text-[#C9A86A] font-medium"
                      >
                        <span>{cat}</span>
                        {selectedCategories.length > 1 && (
                          <button
                            type="button"
                            onClick={() => toggleSpecialty(cat)}
                            className="hover:text-white cursor-pointer"
                            aria-label={`Remove ${cat}`}
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        )}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-white mb-1">
                  Custom Booking URL Handle
                </label>
                <div className="flex items-center bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-[#D8D1C5]/60">
                  <span className="select-none text-[#D8D1C5]/40">nextkept.app/</span>
                  <input
                    type="text"
                    required
                    value={handle}
                    onChange={(e) => setHandle(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                    placeholder="my-studio"
                    className="w-full bg-transparent text-white font-mono text-xs focus:outline-none ml-0.5"
                  />
                </div>
              </div>
            </div>

            {/* Full Book Mode™ Strategic Scheduling Option */}
            <div>
              <label className="block text-xs font-medium text-white mb-1 flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-[#C9A86A]" />
                <span>Full Book Mode™: Strategic Scheduling</span>
              </label>
              <select
                value={lookBusyMode}
                onChange={(e) => setLookBusyMode(e.target.value as LookBusyMode)}
                className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white/30"
              >
                <option value="moderate">Clustered Blocks: Release 50% of slots to prevent midday gaps (Recommended)</option>
                <option value="conservative">Balanced Pacing: Release 70% of slots with built-in prep buffers</option>
                <option value="aggressive">Curated VIP: Show only 2 to 3 dedicated session windows/day</option>
                <option value="off">Open Calendar: Show 100% of available slots</option>
              </select>
            </div>
            {/* Step 3: Professional License Verification */}
            <div className="p-4 rounded-2xl bg-[#0A0A0B] border border-[#C9A86A]/35 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-bold text-[#C9A86A] uppercase tracking-wider flex items-center gap-1.5">
                  <Award className="w-4 h-4" />
                  <span>3. Professional License Verification</span>
                </label>
                <span className="text-[10px] font-semibold text-[#D8D1C5]/70">Required for Pro Accounts</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-medium text-white mb-1">License / Permit Type *</label>
                  <select
                    value={licenseType}
                    onChange={(e) => setLicenseType(e.target.value)}
                    className="w-full bg-[#10261E] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#C9A86A]"
                  >
                    {LICENSE_TYPES.map((lt) => (
                      <option key={lt} value={lt}>{lt}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-white mb-1">Issuing State *</label>
                  <select
                    value={issuingState}
                    onChange={(e) => setIssuingState(e.target.value)}
                    className="w-full bg-[#10261E] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#C9A86A]"
                  >
                    {US_STATES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-white mb-1">License / Permit Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ES-104829 or BA-20419"
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value)}
                    className="w-full bg-[#10261E] border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono placeholder-[#F5F1E8]/40 focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-white mb-1">Expiration Date *</label>
                  <input
                    type="date"
                    required
                    value={licenseExpiration}
                    onChange={(e) => setLicenseExpiration(e.target.value)}
                    className="w-full bg-[#10261E] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>
              </div>

              <label className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-dashed border-white/20 hover:border-[#C9A86A] bg-[#0C1B15] text-[11px] text-[#D8D1C5] cursor-pointer transition-colors">
                <span className="flex items-center gap-2 truncate">
                  <Upload className="w-3.5 h-3.5 text-[#C9A86A] shrink-0" />
                  <span className="truncate">
                    {licenseDocName ? `Attached: ${licenseDocName}` : 'Upload photo or PDF of State License / Permit (optional)'}
                  </span>
                </span>
                <span className="text-[#C9A86A] font-semibold shrink-0">Browse</span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={handleLicenseFileUpload}
                />
              </label>

              <label className="flex items-start gap-2 text-[11px] text-[#D8D1C5] cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={licenseAttested}
                  onChange={(e) => setLicenseAttested(e.target.checked)}
                  className="mt-0.5 accent-[#C9A86A] cursor-pointer"
                />
                <span>
                  I attest that my professional license or body art permit is active and in good standing with my state board or health department.
                </span>
              </label>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-[#163328] border border-[#C9A86A]/40 text-[#F5F1E8] text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={!businessName.trim() || !handle.trim() || !licenseNumber.trim() || !licenseAttested || submitting}
              className="w-full py-3.5 px-4 rounded-xl gold-gradient-bg text-[#0A0A0B] font-extrabold text-sm transition-all shadow-lg shadow-[#C9A86A]/20 flex items-center justify-center gap-2 cursor-pointer hover:brightness-105 disabled:opacity-50"
            >
              <span>{submitting ? 'Creating Studio...' : 'Create Business & Open Dashboard'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <p className="text-[11px] text-center text-[#D8D1C5]/70 mt-2 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C9A86A]" />
              14 days free, then ${tier === 'solo' ? '39.99' : tier === 'solo_plus' ? (39.99 + extraSeats * 15).toFixed(2) : '89.99'}/month. No contracts.
            </p>
          </div>
        </form>

      </div>
    </div>
  );
};
