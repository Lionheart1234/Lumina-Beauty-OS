import React from 'react';
import { ActiveRole } from '../../types';
import { Globe, User, Users, Smartphone, Compass, Cloud, LogIn, LogOut } from 'lucide-react';
import { DataMode } from '../../context/AuthContext';

interface Props {
  activeRole: ActiveRole;
  onSelectRole: (role: ActiveRole) => void;
  pendingApprovalsCount: number;
  onResetData: () => void;
  currentHandle: string;
  onSelectHandle: (handle: string) => void;
  handles: { handle: string; name: string }[];
  dataMode: DataMode;
  userEmail?: string | null;
  onOpenAuth: () => void;
  onSignOut: () => void;
  onToggleMode: (mode: DataMode) => void;
}

export const RoleSwitcherBar: React.FC<Props> = ({
  activeRole,
  onSelectRole,
  pendingApprovalsCount,
  onResetData,
  currentHandle,
  onSelectHandle,
  handles,
  dataMode,
  userEmail,
  onOpenAuth,
  onSignOut,
  onToggleMode,
}) => {
  return (
    <div className="sticky top-0 z-50 h-11 bg-[#0A0A0B]/95 backdrop-blur-md border-b border-[#C9A86A]/30 text-xs text-[#D8D1C5] px-2.5 sm:px-3 flex items-center">
      <div className="max-w-7xl w-full mx-auto flex items-center justify-between gap-2 overflow-x-auto scrollbar-none flex-nowrap">
        {/* Left: View Navigation Buttons */}
        <div className="flex items-center gap-1.5 flex-nowrap shrink-0">

          <button
            onClick={() => onSelectRole('public_marketing')}
            className={`px-2.5 py-1.5 rounded-lg font-medium transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
              activeRole === 'public_marketing'
                ? 'gold-gradient-bg text-[#0A0A0B] font-bold shadow-md'
                : 'bg-[#10261E] hover:bg-[#0C1B15] text-[#D8D1C5] border border-white/10'
            }`}
          >
            <Globe className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Public Site &amp; Pricing</span>
            <span className="sm:hidden">Home</span>
          </button>

          <button
            onClick={() => {
              onSelectRole('solo_dashboard');
              onSelectHandle('glow-skin');
            }}
            className={`px-2.5 py-1.5 rounded-lg font-medium transition-all flex items-center gap-1.5 relative whitespace-nowrap shrink-0 cursor-pointer ${
              activeRole === 'solo_dashboard'
                ? 'gold-gradient-bg text-[#0A0A0B] font-bold shadow-md'
                : 'bg-[#10261E] hover:bg-[#0C1B15] text-[#D8D1C5] border border-white/10'
            }`}
          >
            <User className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden md:inline">Solo Pro ($39.99/mo)</span>
            <span className="md:hidden">Solo</span>
            {pendingApprovalsCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.2 bg-amber-400 text-black text-[10px] font-bold rounded-full animate-bounce">
                {pendingApprovalsCount}
              </span>
            )}
          </button>

          <button
            onClick={() => {
              onSelectRole('salon_dashboard');
              onSelectHandle('the-crown');
            }}
            className={`px-2.5 py-1.5 rounded-lg font-medium transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
              activeRole === 'salon_dashboard'
                ? 'gold-gradient-bg text-[#0A0A0B] font-bold shadow-md'
                : 'bg-[#10261E] hover:bg-[#0C1B15] text-[#D8D1C5] border border-white/10'
            }`}
          >
            <Users className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden md:inline">Salon &amp; Teams ($89.99/mo)</span>
            <span className="md:hidden">Salon</span>
          </button>

          <button
            onClick={() => onSelectRole('client_booking')}
            className={`px-2.5 py-1.5 rounded-lg font-medium transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
              activeRole === 'client_booking'
                ? 'gold-gradient-bg text-[#0A0A0B] font-bold shadow-md'
                : 'bg-[#10261E] hover:bg-[#0C1B15] text-[#D8D1C5] border border-white/10'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Client Booking Microsite</span>
            <span className="sm:hidden">Booking</span>
          </button>

          <button
            onClick={() => onSelectRole('marketplace')}
            className={`px-2.5 py-1.5 rounded-lg font-medium transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
              activeRole === 'marketplace'
                ? 'gold-gradient-bg text-[#0A0A0B] font-bold shadow-md'
                : 'bg-[#10261E] hover:bg-[#0C1B15] text-[#D8D1C5] border border-white/10'
            }`}
          >
            <Compass className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Directory Marketplace</span>
            <span className="sm:hidden">Directory</span>
          </button>
        </div>

        {/* Right: Quick Context Controls */}
        <div className="flex items-center gap-1.5 shrink-0 whitespace-nowrap">
          {activeRole === 'client_booking' && (
            <div className="flex items-center gap-1">
              <span className="text-[#D8D1C5]/70 text-[11px]">Pro Microsite:</span>
              <select
                value={currentHandle}
                onChange={(e) => onSelectHandle(e.target.value)}
                className="bg-[#0A0A0B] border border-white/10 rounded px-2 py-0.5 text-white text-xs focus:outline-none focus:border-white/30"
              >
                {handles.map((h) => (
                  <option key={h.handle} value={h.handle}>
                    {h.name} ({h.handle})
                  </option>
                ))}
              </select>
            </div>
          )}

          {dataMode === 'cloud' && userEmail ? (
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#C9A86A]/15 border border-[#C9A86A]/40 text-[#E7D0A1] text-[11px] font-semibold">
                <Cloud className="w-3 h-3" />
                <span className="hidden md:inline max-w-[140px] truncate">{userEmail}</span>
                <span className="md:hidden">Live Cloud</span>
              </span>
              <button
                onClick={() => onToggleMode('demo')}
                title="Switch back to Demo mode"
                className="text-[11px] text-[#D8D1C5]/80 hover:text-white px-2 py-0.5 rounded border border-white/10 hover:border-white/30 transition-colors cursor-pointer"
              >
                Demo
              </button>
              <button
                onClick={onSignOut}
                title="Sign out"
                className="text-[11px] text-[#D8D1C5]/80 hover:text-white px-2 py-0.5 rounded border border-white/10 hover:border-white/30 transition-colors cursor-pointer inline-flex items-center gap-1"
              >
                <LogOut className="w-3 h-3" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              {userEmail ? (
                <button
                  onClick={() => onToggleMode('cloud')}
                  className="text-[11px] px-2.5 py-0.5 rounded bg-[#C9A86A]/15 border border-[#C9A86A]/40 text-[#E7D0A1] hover:bg-[#C9A86A]/25 font-semibold transition-colors cursor-pointer inline-flex items-center gap-1"
                >
                  <Cloud className="w-3 h-3" />
                  <span>Live Cloud</span>
                </button>
              ) : (
                <button
                  onClick={onOpenAuth}
                  className="text-[11px] px-2.5 py-0.5 rounded bg-[#C9A86A]/15 border border-[#C9A86A]/40 text-[#C9A86A] hover:bg-[#C9A86A]/25 font-semibold transition-colors cursor-pointer inline-flex items-center gap-1"
                >
                  <LogIn className="w-3 h-3" />
                  <span>Cloud Sign In</span>
                </button>
              )}
              <button
                onClick={onResetData}
                title="Reset demo data to initial defaults"
                className="text-[11px] text-[#D8D1C5]/80 hover:text-white px-2 py-0.5 rounded border border-white/10 hover:border-white/30 transition-colors cursor-pointer"
              >
                Reset Demo
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
