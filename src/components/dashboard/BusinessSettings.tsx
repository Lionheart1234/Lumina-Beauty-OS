import React, { useState } from 'react';
import { Settings, ShieldCheck, Check, Flame, DollarSign, Globe, Download, Database, Palette, Type, Award, Bell } from 'lucide-react';
import { BusinessProfile, MicrositeFont, MicrositeTheme, ReminderSettings } from '../../types';
import { DEFAULT_REMINDER_SETTINGS } from '../../services/notifications';
import { MICROSITE_FONTS, MICROSITE_PRESETS, resolveMicrositeTheme, isLightHex } from '../../lib/micrositeThemes';

interface Props {
  business: BusinessProfile;
  onUpdateBusiness: (updated: BusinessProfile) => void;
  onExportBackup?: (format: 'json' | 'csv') => void;
  isCloudMode?: boolean;
}

export const BusinessSettings: React.FC<Props> = ({
  business,
  onUpdateBusiness,
  onExportBackup,
  isCloudMode = false,
}) => {
  const [profile, setProfile] = useState<BusinessProfile>({ ...business });
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [lastBackupTime, setLastBackupTime] = useState<string | null>(null);

  const currentTheme: MicrositeTheme = resolveMicrositeTheme(profile.micrositeTheme, profile.accentColor);
  const updateTheme = (patch: Partial<MicrositeTheme>) => {
    setProfile({
      ...profile,
      accentColor: patch.accentColor || currentTheme.accentColor,
      micrositeTheme: { ...currentTheme, ...patch },
    });
  };

  const reminderConfig: ReminderSettings = profile.reminderSettings || DEFAULT_REMINDER_SETTINGS;
  const updateReminders = (patch: Partial<ReminderSettings>) => {
    setProfile({
      ...profile,
      reminderSettings: { ...reminderConfig, ...patch },
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateBusiness(profile);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      
      {/* Header */}
      <div className="flex items-center justify-between bg-[#10261E] p-4 rounded-3xl border border-white/10 shadow-xl">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-[#C9A86A]" />
            <span>Booking Policies, Full Book Mode™ & Settings</span>
          </h3>
          <p className="text-xs text-[#D8D1C5]">
            Configure Full Book Mode™ strategic scheduling, appointment acceptance workflows, and deposit rules.
          </p>
        </div>

        {savedSuccess && (
          <span className="text-xs text-[#C9A86A] bg-[#C9A86A]/15 border border-[#C9A86A]/40 px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5">
            <Check className="w-4 h-4" /> Policies Saved
          </span>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        
        {/* 1. Full Book Mode™ Strategic Scheduling Control */}
        <div className="bg-[#10261E] rounded-3xl border border-white/20 shadow-xl p-6 space-y-4 shadow-xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Flame className="w-5 h-5 text-[#C9A86A]" />
                <span>Full Book Mode™: Strategic Scheduling & Slot Pacing</span>
              </h4>
              <p className="text-xs text-[#D8D1C5] mt-1">
                Strategically pace open slots on your public booking page to cluster appointments, eliminate dead midday gaps, and protect prep time, without artificial popularity tricks.
              </p>
            </div>
            <span className="text-[10px] uppercase font-bold text-[#0A0A0B] gold-gradient-bg px-2.5 py-1 rounded-md shadow-sm">
              Strategic Scheduling
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div
              onClick={() => setProfile({ ...profile, lookBusyMode: 'off' })}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                profile.lookBusyMode === 'off'
                  ? 'border-[#C9A86A] bg-[#C9A86A]/15 text-white shadow-md'
                  : 'border-[#1F3D30] bg-[#0A0A0B] text-[#D8D1C5] hover:border-white/30/40'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-xs text-white">Disabled (Show All)</span>
                {profile.lookBusyMode === 'off' && <Check className="w-4 h-4 text-[#C9A86A]" />}
              </div>
              <p className="text-[11px] text-[#D8D1C5]/70">
                Shows 100% of your open availability on your public booking site.
              </p>
            </div>

            <div
              onClick={() => setProfile({ ...profile, lookBusyMode: 'conservative' })}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                profile.lookBusyMode === 'conservative'
                  ? 'border-[#C9A86A] bg-[#C9A86A]/15 text-white shadow-md'
                  : 'border-[#1F3D30] bg-[#0A0A0B] text-[#D8D1C5] hover:border-white/30/40'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-xs text-white">Balanced Pacing (Release 70%)</span>
                {profile.lookBusyMode === 'conservative' && <Check className="w-4 h-4 text-[#C9A86A]" />}
              </div>
              <p className="text-[11px] text-[#D8D1C5]/70">
                Holds ~30% of slots in reserve for walk-ins, setup, and sanitation buffers.
              </p>
            </div>

            <div
              onClick={() => setProfile({ ...profile, lookBusyMode: 'moderate' })}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                profile.lookBusyMode === 'moderate'
                  ? 'border-[#C9A86A] bg-[#C9A86A]/15 text-white shadow-md'
                  : 'border-[#1F3D30] bg-[#0A0A0B] text-[#D8D1C5] hover:border-white/30/40'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-xs text-white">Clustered Blocks (Release 50%, Recommended)</span>
                {profile.lookBusyMode === 'moderate' && <Check className="w-4 h-4 text-[#C9A86A]" />}
              </div>
              <p className="text-[11px] text-[#D8D1C5]/70">
                Groups bookable windows cleanly so you avoid scattered appointments and wasted midday gaps.
              </p>
            </div>

            <div
              onClick={() => setProfile({ ...profile, lookBusyMode: 'aggressive' })}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                profile.lookBusyMode === 'aggressive'
                  ? 'border-[#C9A86A] bg-[#C9A86A]/15 text-white shadow-md'
                  : 'border-[#1F3D30] bg-[#0A0A0B] text-[#D8D1C5] hover:border-white/30/40'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-xs text-white">Curated VIP (2 to 3 Windows Only)</span>
                {profile.lookBusyMode === 'aggressive' && <Check className="w-4 h-4 text-[#C9A86A]" />}
              </div>
              <p className="text-[11px] text-[#D8D1C5]/70">
                Releases 2 to 3 dedicated session windows per day. Ideal for long-form tattoo, PMU, or bespoke work.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-3 border-t border-[#1F3D30]">
            <input
              type="checkbox"
              id="scarcity_badge"
              checked={profile.showScarcityBadge}
              onChange={(e) => setProfile({ ...profile, showScarcityBadge: e.target.checked })}
              className="w-4 h-4 accent-[#C9A86A] cursor-pointer"
            />
            <label htmlFor="scarcity_badge" className="text-xs font-medium text-white cursor-pointer">
              Show open-slots remaining indicator on my public booking page
            </label>
          </div>
        </div>

        {/* 2. Appointment Approval Control */}
        <div className="bg-[#10261E] rounded-3xl border border-white/10 p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#C9A86A]" />
                <span>Appointment Booking Acceptance Mode</span>
              </h4>
              <p className="text-xs text-[#D8D1C5] mt-1">
                Choose whether new bookings are automatically confirmed or require your explicit approval.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div
              onClick={() => setProfile({ ...profile, bookingApprovalMode: 'requires_approval' })}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                profile.bookingApprovalMode === 'requires_approval'
                  ? 'border-[#C9A86A] bg-[#C9A86A]/15 text-white'
                  : 'border-[#1F3D30] bg-[#0A0A0B] text-[#D8D1C5] hover:border-white/30/40'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-xs text-white">Require My Approval</span>
                {profile.bookingApprovalMode === 'requires_approval' && (
                  <Check className="w-4 h-4 text-[#C9A86A]" />
                )}
              </div>
              <p className="text-[11px] text-[#D8D1C5]/70">
                Client requests enter your Pending queue. You can Accept (confirms slot) or Decline with a custom reason.
              </p>
            </div>

            <div
              onClick={() => setProfile({ ...profile, bookingApprovalMode: 'instant' })}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                profile.bookingApprovalMode === 'instant'
                  ? 'border-[#C9A86A] bg-[#C9A86A]/15 text-white'
                  : 'border-[#1F3D30] bg-[#0A0A0B] text-[#D8D1C5] hover:border-white/30/40'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-xs text-white">Instant Auto-Booking</span>
                {profile.bookingApprovalMode === 'instant' && (
                  <Check className="w-4 h-4 text-[#C9A86A]" />
                )}
              </div>
              <p className="text-[11px] text-[#D8D1C5]/70">
                Any open slot on your calendar is instantly confirmed as soon as the client books.
              </p>
            </div>
          </div>
        </div>

        {/* 3. Cancellation & Deposit Rules */}
        <div className="bg-[#10261E] rounded-3xl border border-white/10 p-6 space-y-4 shadow-xl">
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-[#C9A86A]" />
            <span>Deposits & Cancellation Protections</span>
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-white font-medium mb-1">
                Mandatory Booking Deposit (%)
              </label>
              <select
                value={profile.depositPercentage}
                onChange={(e) => {
                  const pct = Number(e.target.value);
                  setProfile({
                    ...profile,
                    depositPercentage: pct,
                    depositRequired: pct > 0,
                  });
                }}
                className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-white/30"
              >
                <option value={0}>No Deposit Required (0%)</option>
                <option value={20}>20% Deposit Required</option>
                <option value={25}>25% Deposit Required (Recommended)</option>
                <option value={50}>50% Deposit Required</option>
              </select>
            </div>

            <div>
              <label className="block text-white font-medium mb-1">
                Cancellation Window (Hours)
              </label>
              <select
                value={profile.cancellationHours}
                onChange={(e) => setProfile({ ...profile, cancellationHours: Number(e.target.value) })}
                className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-white/30"
              >
                <option value={12}>12 Hours Notice</option>
                <option value={24}>24 Hours Notice (Standard)</option>
                <option value={48}>48 Hours Notice (Strict)</option>
                <option value={72}>72 Hours Notice (Tattoo / PMU Sessions)</option>
              </select>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#0A0A0B] border border-white/10 text-[11px] text-[#D8D1C5]/80 space-y-1">
            <p className="font-semibold text-white">Active Client-Facing Policy Summary:</p>
            <p>
              {profile.depositPercentage > 0
                ? `${profile.depositPercentage}% booking deposit is automatically deducted from the final POS balance at checkout. Free cancellation or deposit transfer up to ${profile.cancellationHours} hours prior; late cancellations or no-shows forfeit the deposit.`
                : `No booking deposit required. Clients may cancel up to ${profile.cancellationHours} hours prior to their appointment.`}
            </p>
          </div>
        </div>

        {/* 4. Automated SMS & Email Appointment Reminders */}
        <div className="bg-[#10261E] rounded-3xl border border-white/10 p-6 space-y-4 shadow-xl">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#C9A86A]" />
                <span>Automated SMS &amp; Email Appointment Reminders</span>
              </h4>
              <p className="text-xs text-[#D8D1C5]/80 mt-1">
                Reduce no-shows with automated booking confirmations, 24-hour reminders, and customizable message templates.
              </p>
            </div>
            <span className="text-[10px] uppercase font-bold px-2.5 py-1 rounded-full bg-[#C9A86A]/15 border border-[#C9A86A]/40 text-[#C9A86A]">
              Resend + Twilio Ready
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
            {(
              [
                { key: 'emailConfirmations', label: 'Instant Booking Confirmation Email' },
                { key: 'smsConfirmations', label: 'Instant Booking Confirmation SMS' },
                { key: 'email24hReminder', label: '24-Hour Email Reminder' },
                { key: 'sms24hReminder', label: '24-Hour SMS Text Reminder' },
                { key: 'sms2hReminder', label: '2-Hour Same-Day SMS Nudge' },
              ] as const
            ).map((opt) => (
              <label
                key={opt.key}
                className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#0A0A0B] border border-white/10 cursor-pointer"
              >
                <span className="text-white font-medium">{opt.label}</span>
                <input
                  type="checkbox"
                  checked={reminderConfig[opt.key]}
                  onChange={(e) => updateReminders({ [opt.key]: e.target.checked })}
                  className="w-4 h-4 accent-[#C9A86A] cursor-pointer shrink-0"
                />
              </label>
            ))}
          </div>

          <div className="space-y-3 text-xs pt-1">
            <div>
              <label className="block text-white/80 font-medium mb-1">Email Subject Template</label>
              <input
                type="text"
                value={reminderConfig.emailSubject}
                onChange={(e) => updateReminders({ emailSubject: e.target.value })}
                className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#C9A86A]"
              />
            </div>

            <div>
              <label className="block text-white/80 font-medium mb-1">
                SMS &amp; Email Body Template{' '}
                <span className="text-[10px] text-[#C9A86A] font-mono">
                  ({`{{client_name}} {{service_name}} {{date}} {{time}} {{studio_name}}`})
                </span>
              </label>
              <textarea
                rows={3}
                value={reminderConfig.smsTemplate}
                onChange={(e) => updateReminders({ smsTemplate: e.target.value })}
                className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-3 text-white leading-relaxed focus:outline-none focus:border-[#C9A86A]"
              />
            </div>
          </div>
        </div>

        {/* 5. Booking Microsite Design Studio (Colors & Fonts) */}
        <div className="bg-[#10261E] rounded-3xl border border-white/10 p-6 space-y-5 shadow-xl">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Palette className="w-4 h-4 text-[#C9A86A]" />
                <span>Booking Microsite Design Studio (Colors &amp; Typography)</span>
              </h4>
              <p className="text-xs text-[#D8D1C5]/80 mt-1">
                Customize your public booking website with editorial color palettes, custom brand hex codes, and luxury typography.
              </p>
            </div>
            <span className="text-[10px] uppercase font-bold px-2.5 py-1 rounded-full bg-[#C9A86A]/15 border border-[#C9A86A]/40 text-[#C9A86A]">
              Live Brand Theme
            </span>
          </div>

          {/* 1-Click Luxury Presets */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-white block">Curated Editorial Presets</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(Object.keys(MICROSITE_PRESETS) as (keyof typeof MICROSITE_PRESETS)[]).map((key) => {
                const preset = MICROSITE_PRESETS[key];
                const isSelected = currentTheme.preset === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => updateTheme({ ...preset.theme })}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'border-[#C9A86A] bg-[#C9A86A]/15'
                        : 'border-[#1F3D30] bg-[#0A0A0B] hover:border-white/25'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white">{preset.label}</p>
                      <p className="text-[10px] text-[#D8D1C5]/70 truncate mt-0.5">{preset.description}</p>
                    </div>
                    <div className="flex items-center -space-x-1.5 shrink-0">
                      <span
                        className="w-5 h-5 rounded-full border border-white/25"
                        style={{ backgroundColor: preset.theme.backgroundColor }}
                      />
                      <span
                        className="w-5 h-5 rounded-full border border-white/25"
                        style={{ backgroundColor: preset.theme.cardColor }}
                      />
                      <span
                        className="w-5 h-5 rounded-full border border-white/25"
                        style={{ backgroundColor: preset.theme.accentColor }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Color Pickers */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            {(
              [
                { key: 'backgroundColor', label: 'Page Background' },
                { key: 'cardColor', label: 'Card Surface' },
                { key: 'textColor', label: 'Text Color' },
                { key: 'accentColor', label: 'Accent / Gold' },
              ] as const
            ).map((item) => (
              <label
                key={item.key}
                className="p-3 rounded-xl bg-[#0A0A0B] border border-white/10 flex flex-col gap-1.5 cursor-pointer"
              >
                <span className="text-[10px] uppercase tracking-wider text-[#D8D1C5]/70 font-semibold">
                  {item.label}
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={currentTheme[item.key]}
                    onChange={(e) => updateTheme({ preset: 'custom', [item.key]: e.target.value })}
                    className="w-7 h-7 rounded-md bg-transparent border border-white/20 cursor-pointer"
                  />
                  <span className="font-mono text-[11px] text-white uppercase">
                    {currentTheme[item.key]}
                  </span>
                </div>
              </label>
            ))}
          </div>

          {/* Font Pairing Picker */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-white flex items-center gap-1.5">
              <Type className="w-3.5 h-3.5 text-[#C9A86A]" />
              <span>Typography Pairing</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(Object.keys(MICROSITE_FONTS) as MicrositeFont[]).map((fontKey) => {
                const f = MICROSITE_FONTS[fontKey];
                const isSelected = currentTheme.fontStyle === fontKey;
                return (
                  <button
                    key={fontKey}
                    type="button"
                    onClick={() => updateTheme({ fontStyle: fontKey })}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#C9A86A] bg-[#C9A86A]/15'
                        : 'border-[#1F3D30] bg-[#0A0A0B] hover:border-white/25'
                    }`}
                  >
                    <p
                      className="text-base font-semibold text-white"
                      style={{ fontFamily: f.headingFamily }}
                    >
                      {profile.name || 'Studio Atelier'} — {f.label}
                    </p>
                    <p className="text-[10px] text-[#D8D1C5]/70 mt-0.5">{f.subtitle}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Mini Preview */}
          <div
            className="rounded-2xl p-5 border transition-all"
            style={{
              backgroundColor: currentTheme.backgroundColor,
              color: currentTheme.textColor,
              borderColor: isLightHex(currentTheme.backgroundColor)
                ? 'rgba(0,0,0,0.12)'
                : 'rgba(255,255,255,0.12)',
              fontFamily: MICROSITE_FONTS[currentTheme.fontStyle].bodyFamily,
            }}
          >
            <div
              className="rounded-xl p-4 border flex items-center justify-between gap-4"
              style={{
                backgroundColor: currentTheme.cardColor,
                borderColor: isLightHex(currentTheme.cardColor)
                  ? 'rgba(0,0,0,0.08)'
                  : 'rgba(255,255,255,0.10)',
              }}
            >
              <div>
                <p
                  className="text-[10px] uppercase tracking-widest font-semibold"
                  style={{ color: currentTheme.accentColor }}
                >
                  Live Microsite Preview
                </p>
                <h5
                  className="text-xl font-semibold mt-0.5"
                  style={{
                    fontFamily: MICROSITE_FONTS[currentTheme.fontStyle].headingFamily,
                    color: currentTheme.textColor,
                  }}
                >
                  {profile.name}
                </h5>
                <p className="text-xs opacity-70 mt-0.5">{profile.tagline}</p>
              </div>
              <span
                className="px-4 py-2 rounded-xl text-xs font-bold shrink-0"
                style={{
                  backgroundColor: currentTheme.accentColor,
                  color: isLightHex(currentTheme.accentColor) ? '#0A0A0B' : '#FFFFFF',
                }}
              >
                Book Now
              </span>
            </div>
          </div>
        </div>

        {/* 5. Professional License & State Board Verification */}
        <div className="bg-[#10261E] rounded-3xl border border-white/10 p-6 space-y-4 shadow-xl">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-[#C9A86A]" />
                <span>Professional License Verification</span>
              </h4>
              <p className="text-xs text-[#D8D1C5]/80 mt-1">
                State board or health department credential on file for your verified pro badge.
              </p>
            </div>
            <span className="text-[10px] uppercase font-bold px-2.5 py-1 rounded-full bg-[#C9A86A]/15 border border-[#C9A86A]/40 text-[#C9A86A]">
              {profile.licenseVerification
                ? profile.licenseVerification.status === 'verified'
                  ? 'Board Verified'
                  : 'Submitted • Pending Review'
                : 'Not Yet Submitted'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block text-white/80 font-medium mb-1">License Type</label>
              <input
                type="text"
                placeholder="e.g. Esthetics / Tattoo Permit"
                value={profile.licenseVerification?.licenseType || ''}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    licenseVerification: {
                      licenseType: e.target.value,
                      licenseNumber: profile.licenseVerification?.licenseNumber || '',
                      issuingState: profile.licenseVerification?.issuingState || profile.state || 'GA',
                      expirationDate: profile.licenseVerification?.expirationDate || '2028-12-31',
                      status: profile.licenseVerification?.status || 'pending_review',
                      submittedAt: profile.licenseVerification?.submittedAt || new Date().toISOString(),
                    },
                  })
                }
                className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#C9A86A]"
              />
            </div>

            <div>
              <label className="block text-white/80 font-medium mb-1">License / Permit #</label>
              <input
                type="text"
                placeholder="e.g. ES-104829"
                value={profile.licenseVerification?.licenseNumber || ''}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    licenseVerification: {
                      licenseType: profile.licenseVerification?.licenseType || 'Professional License',
                      licenseNumber: e.target.value.toUpperCase(),
                      issuingState: profile.licenseVerification?.issuingState || profile.state || 'GA',
                      expirationDate: profile.licenseVerification?.expirationDate || '2028-12-31',
                      status: profile.licenseVerification?.status || 'pending_review',
                      submittedAt: profile.licenseVerification?.submittedAt || new Date().toISOString(),
                    },
                  })
                }
                className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-[#C9A86A]"
              />
            </div>

            <div>
              <label className="block text-white/80 font-medium mb-1">State &amp; Expiration</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  maxLength={2}
                  placeholder="GA"
                  value={profile.licenseVerification?.issuingState || ''}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      licenseVerification: {
                        licenseType: profile.licenseVerification?.licenseType || 'Professional License',
                        licenseNumber: profile.licenseVerification?.licenseNumber || '',
                        issuingState: e.target.value.toUpperCase(),
                        expirationDate: profile.licenseVerification?.expirationDate || '2028-12-31',
                        status: profile.licenseVerification?.status || 'pending_review',
                        submittedAt: profile.licenseVerification?.submittedAt || new Date().toISOString(),
                      },
                    })
                  }
                  className="w-14 bg-[#0A0A0B] border border-white/10 rounded-xl px-2.5 py-2 text-white font-mono text-center uppercase focus:outline-none focus:border-[#C9A86A]"
                />
                <input
                  type="date"
                  value={profile.licenseVerification?.expirationDate || ''}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      licenseVerification: {
                        licenseType: profile.licenseVerification?.licenseType || 'Professional License',
                        licenseNumber: profile.licenseVerification?.licenseNumber || '',
                        issuingState: profile.licenseVerification?.issuingState || profile.state || 'GA',
                        expirationDate: e.target.value,
                        status: profile.licenseVerification?.status || 'pending_review',
                        submittedAt: profile.licenseVerification?.submittedAt || new Date().toISOString(),
                      },
                    })
                  }
                  className="flex-1 bg-[#0A0A0B] border border-white/10 rounded-xl px-2.5 py-2 text-white focus:outline-none focus:border-[#C9A86A]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* 6. Booking URL Handle */}
        <div className="bg-[#10261E] rounded-3xl border border-white/10 p-6 space-y-4 shadow-xl">
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#C9A86A]" />
            <span>Personalized Booking URL Handle</span>
          </h4>

          <div className="text-xs space-y-2">
            <label className="block text-white font-medium">Your Public URL</label>
            <div className="flex items-center bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-slate-400">
              <span className="select-none text-[#D8D1C5]/60 font-mono">nextkept.app/book/</span>
              <input
                type="text"
                value={profile.handle}
                onChange={(e) => setProfile({ ...profile, handle: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
                className="w-full bg-transparent text-white font-mono focus:outline-none ml-1"
              />
            </div>
          </div>
        </div>

        {/* 5. Data Portability & Studio Backups */}
        {onExportBackup && (
          <div className="bg-[#10261E] rounded-3xl border border-white/10 p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Database className="w-4 h-4 text-[#C9A86A]" />
                  <span>Database Persistence & Studio Backups</span>
                </h4>
                <p className="text-xs text-[#D8D1C5]/80 mt-1">
                  {isCloudMode
                    ? 'Connected to your persistent Supabase PostgreSQL database with nightly keep-alive & backup automation.'
                    : 'Currently in Demo Mode. Sign in to Live Cloud to persist records to Supabase PostgreSQL.'}
                </p>
              </div>
              <span className="text-[10px] uppercase font-bold px-2.5 py-1 rounded-full bg-[#C9A86A]/15 border border-[#C9A86A]/35 text-[#E7D0A1]">
                {isCloudMode ? 'Cloud Persistent' : 'Demo Local'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  onExportBackup('json');
                  setLastBackupTime(new Date().toLocaleTimeString());
                }}
                className="px-4 py-2.5 rounded-xl bg-[#0A0A0B] hover:bg-[#163328] border border-[#C9A86A]/40 text-[#C9A86A] font-bold text-xs flex items-center gap-2 cursor-pointer transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Download Full Studio Backup (.json)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onExportBackup('csv');
                  setLastBackupTime(new Date().toLocaleTimeString());
                }}
                className="px-4 py-2.5 rounded-xl bg-[#0A0A0B] hover:bg-[#163328] border border-white/15 text-white font-semibold text-xs flex items-center gap-2 cursor-pointer transition-colors"
              >
                <Download className="w-4 h-4 text-white/70" />
                <span>Export Client Directory (.csv)</span>
              </button>

              {lastBackupTime && (
                <span className="text-[11px] text-[#C9A86A] font-medium">
                  Exported at {lastBackupTime}
                </span>
              )}
            </div>
          </div>
        )}

        <div className="pt-2">
          <button
            type="submit"
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl gold-gradient-bg text-[#0A0A0B] font-bold text-sm transition-all shadow-md cursor-pointer flex items-center justify-center gap-2 hover:brightness-105"
          >
            <Check className="w-4 h-4" />
            <span>Save Policies & Settings</span>
          </button>
        </div>

      </form>

    </div>
  );
};
