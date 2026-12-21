import React, { useState } from 'react';
import { Settings, ShieldCheck, Check, Flame, DollarSign, Globe, Download, Database } from 'lucide-react';
import { BusinessProfile } from '../../types';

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

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateBusiness(profile);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      
      {/* Header */}
      <div className="flex items-center justify-between bg-[#0D221A] p-4 rounded-3xl border border-white/10 shadow-xl">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-[#C9A86A]" />
            <span>Booking Policies, Full Book Mode™ & Settings</span>
          </h3>
          <p className="text-xs text-[#D5DFDA]">
            Configure Full Book Mode™ strategic scheduling, appointment acceptance workflows, and deposit rules.
          </p>
        </div>

        {savedSuccess && (
          <span className="text-xs text-emerald-400 bg-emerald-950/60 border border-emerald-700/50 px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5">
            <Check className="w-4 h-4" /> Policies Saved
          </span>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        
        {/* 1. Full Book Mode™ Strategic Scheduling Control */}
        <div className="bg-[#0D221A] rounded-3xl border border-white/20 shadow-xl p-6 space-y-4 shadow-xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Flame className="w-5 h-5 text-[#C9A86A]" />
                <span>Full Book Mode™: Strategic Scheduling & Slot Pacing</span>
              </h4>
              <p className="text-xs text-[#D5DFDA] mt-1">
                Strategically pace open slots on your public booking page to cluster appointments, eliminate dead midday gaps, and protect prep time, without artificial popularity tricks.
              </p>
            </div>
            <span className="text-[10px] uppercase font-bold text-[#07130E] gold-gradient-bg px-2.5 py-1 rounded-md shadow-sm">
              Strategic Scheduling
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div
              onClick={() => setProfile({ ...profile, lookBusyMode: 'off' })}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                profile.lookBusyMode === 'off'
                  ? 'border-[#C9A86A] bg-[#C9A86A]/15 text-white shadow-md'
                  : 'border-[#1B362A] bg-[#07130E] text-[#D5DFDA] hover:border-white/30/40'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-xs text-white">Disabled (Show All)</span>
                {profile.lookBusyMode === 'off' && <Check className="w-4 h-4 text-[#C9A86A]" />}
              </div>
              <p className="text-[11px] text-[#D5DFDA]/70">
                Shows 100% of your open availability on your public booking site.
              </p>
            </div>

            <div
              onClick={() => setProfile({ ...profile, lookBusyMode: 'conservative' })}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                profile.lookBusyMode === 'conservative'
                  ? 'border-[#C9A86A] bg-[#C9A86A]/15 text-white shadow-md'
                  : 'border-[#1B362A] bg-[#07130E] text-[#D5DFDA] hover:border-white/30/40'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-xs text-white">Balanced Pacing (Release 70%)</span>
                {profile.lookBusyMode === 'conservative' && <Check className="w-4 h-4 text-[#C9A86A]" />}
              </div>
              <p className="text-[11px] text-[#D5DFDA]/70">
                Holds ~30% of slots in reserve for walk-ins, setup, and sanitation buffers.
              </p>
            </div>

            <div
              onClick={() => setProfile({ ...profile, lookBusyMode: 'moderate' })}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                profile.lookBusyMode === 'moderate'
                  ? 'border-[#C9A86A] bg-[#C9A86A]/15 text-white shadow-md'
                  : 'border-[#1B362A] bg-[#07130E] text-[#D5DFDA] hover:border-white/30/40'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-xs text-white">Clustered Blocks (Release 50%, Recommended)</span>
                {profile.lookBusyMode === 'moderate' && <Check className="w-4 h-4 text-[#C9A86A]" />}
              </div>
              <p className="text-[11px] text-[#D5DFDA]/70">
                Groups bookable windows cleanly so you avoid scattered appointments and wasted midday gaps.
              </p>
            </div>

            <div
              onClick={() => setProfile({ ...profile, lookBusyMode: 'aggressive' })}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                profile.lookBusyMode === 'aggressive'
                  ? 'border-[#C9A86A] bg-[#C9A86A]/15 text-white shadow-md'
                  : 'border-[#1B362A] bg-[#07130E] text-[#D5DFDA] hover:border-white/30/40'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-xs text-white">Curated VIP (2 to 3 Windows Only)</span>
                {profile.lookBusyMode === 'aggressive' && <Check className="w-4 h-4 text-[#C9A86A]" />}
              </div>
              <p className="text-[11px] text-[#D5DFDA]/70">
                Releases 2 to 3 dedicated session windows per day. Ideal for long-form tattoo, PMU, or bespoke work.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-3 border-t border-[#1B362A]">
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
        <div className="bg-[#0D221A] rounded-3xl border border-white/10 p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#C9A86A]" />
                <span>Appointment Booking Acceptance Mode</span>
              </h4>
              <p className="text-xs text-[#D5DFDA] mt-1">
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
                  : 'border-[#1B362A] bg-[#07130E] text-[#D5DFDA] hover:border-white/30/40'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-xs text-white">Require My Approval</span>
                {profile.bookingApprovalMode === 'requires_approval' && (
                  <Check className="w-4 h-4 text-[#C9A86A]" />
                )}
              </div>
              <p className="text-[11px] text-[#D5DFDA]/70">
                Client requests enter your Pending queue. You can Accept (confirms slot) or Decline with a custom reason.
              </p>
            </div>

            <div
              onClick={() => setProfile({ ...profile, bookingApprovalMode: 'instant' })}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                profile.bookingApprovalMode === 'instant'
                  ? 'border-[#C9A86A] bg-[#C9A86A]/15 text-white'
                  : 'border-[#1B362A] bg-[#07130E] text-[#D5DFDA] hover:border-white/30/40'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-xs text-white">Instant Auto-Booking</span>
                {profile.bookingApprovalMode === 'instant' && (
                  <Check className="w-4 h-4 text-[#C9A86A]" />
                )}
              </div>
              <p className="text-[11px] text-[#D5DFDA]/70">
                Any open slot on your calendar is instantly confirmed as soon as the client books.
              </p>
            </div>
          </div>
        </div>

        {/* 3. Cancellation & Deposit Rules */}
        <div className="bg-[#0D221A] rounded-3xl border border-white/10 p-6 space-y-4 shadow-xl">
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
                className="w-full bg-[#07130E] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-white/30"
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
                className="w-full bg-[#07130E] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-white/30"
              >
                <option value={12}>12 Hours Notice</option>
                <option value={24}>24 Hours Notice (Standard)</option>
                <option value={48}>48 Hours Notice (Strict)</option>
                <option value={72}>72 Hours Notice (Tattoo / PMU Sessions)</option>
              </select>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#07130E] border border-white/10 text-[11px] text-[#D5DFDA]/80 space-y-1">
            <p className="font-semibold text-white">Active Client-Facing Policy Summary:</p>
            <p>
              {profile.depositPercentage > 0
                ? `${profile.depositPercentage}% booking deposit is automatically deducted from the final POS balance at checkout. Free cancellation or deposit transfer up to ${profile.cancellationHours} hours prior; late cancellations or no-shows forfeit the deposit.`
                : `No booking deposit required. Clients may cancel up to ${profile.cancellationHours} hours prior to their appointment.`}
            </p>
          </div>
        </div>

        {/* 4. Booking URL Handle */}
        <div className="bg-[#0D221A] rounded-3xl border border-white/10 p-6 space-y-4 shadow-xl">
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#C9A86A]" />
            <span>Personalized Booking URL Handle</span>
          </h4>

          <div className="text-xs space-y-2">
            <label className="block text-white font-medium">Your Public URL</label>
            <div className="flex items-center bg-[#07130E] border border-white/10 rounded-xl px-3 py-2 text-slate-400">
              <span className="select-none text-[#D5DFDA]/60 font-mono">nextkept.app/book/</span>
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
          <div className="bg-[#0D221A] rounded-3xl border border-white/10 p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Database className="w-4 h-4 text-[#C9A86A]" />
                  <span>Database Persistence & Studio Backups</span>
                </h4>
                <p className="text-xs text-[#D5DFDA]/80 mt-1">
                  {isCloudMode
                    ? 'Connected to your persistent Supabase PostgreSQL database with nightly keep-alive & backup automation.'
                    : 'Currently in Demo Mode. Sign in to Live Cloud to persist records to Supabase PostgreSQL.'}
                </p>
              </div>
              <span className="text-[10px] uppercase font-bold px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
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
                className="px-4 py-2.5 rounded-xl bg-[#07130E] hover:bg-[#143327] border border-[#C9A86A]/40 text-[#C9A86A] font-bold text-xs flex items-center gap-2 cursor-pointer transition-colors"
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
                className="px-4 py-2.5 rounded-xl bg-[#07130E] hover:bg-[#143327] border border-white/15 text-white font-semibold text-xs flex items-center gap-2 cursor-pointer transition-colors"
              >
                <Download className="w-4 h-4 text-white/70" />
                <span>Export Client Directory (.csv)</span>
              </button>

              {lastBackupTime && (
                <span className="text-[11px] text-emerald-400 font-medium">
                  Exported at {lastBackupTime}
                </span>
              )}
            </div>
          </div>
        )}

        <div className="pt-2">
          <button
            type="submit"
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl gold-gradient-bg text-[#07130E] font-bold text-sm transition-all shadow-md cursor-pointer flex items-center justify-center gap-2 hover:brightness-105"
          >
            <Check className="w-4 h-4" />
            <span>Save Policies & Settings</span>
          </button>
        </div>

      </form>

    </div>
  );
};
