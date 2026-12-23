import React, { useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { ActiveRole } from '../../types';

interface Props {
  onOpenOnboarding: () => void;
  onNavigateToRole: (role: ActiveRole) => void;
  onOpenAuth: () => void;
  isSignedIn: boolean;
}

export const PublicNavbar: React.FC<Props> = ({
  onOpenOnboarding,
  onNavigateToRole,
  onOpenAuth,
  isSignedIn,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="border-b border-[#1F3D30] bg-[#0A0A0B]/95 backdrop-blur-md sticky top-11 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-2">
        {/* Brand Logo */}
        <div
          className="flex items-center gap-2.5 cursor-pointer shrink-0"
          onClick={() => onNavigateToRole('public_marketing')}
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl gold-gradient-bg flex items-center justify-center text-[#0A0A0B] font-black text-sm sm:text-base shadow-lg shadow-[#C9A86A]/20">
            n.
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-heading font-extrabold text-lg sm:text-xl tracking-tight text-white">
                nextkept<span className="text-[#C9A86A]">.</span>
              </span>
              <span className="hidden sm:inline text-[10px] uppercase tracking-widest text-[#C9A86A] font-bold border border-white/20/40 rounded px-1.5 py-0.2 bg-[#C9A86A]/10">
                BEAUTY OS
              </span>
            </div>
            <p className="hidden sm:block text-[11px] text-[#D8D1C5]/70 font-normal">
              Modern Business Platform
            </p>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-[#D8D1C5]">
          <a href="#features" className="hover:text-white transition-colors">
            Platform Features
          </a>
          <a href="#pricing" className="hover:text-white transition-colors">
            Transparent Pricing
          </a>
          <a href="#calculator" className="hover:text-white transition-colors">
            Savings Calculator
          </a>
          <button
            onClick={() => onNavigateToRole('marketplace')}
            className="hover:text-[#C9A86A] transition-colors flex items-center gap-1 cursor-pointer"
          >
            <span>Beauty Directory</span>
            <span className="text-[10px] bg-[#C9A86A]/20 text-[#C9A86A] px-1.5 py-0.5 rounded-full font-bold">
              New
            </span>
          </button>
        </div>

        {/* CTA Actions + Mobile Hamburger */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => (isSignedIn ? onNavigateToRole('solo_dashboard') : onOpenAuth())}
            className="text-sm font-medium text-[#D8D1C5] hover:text-white px-3 py-2 transition-colors hidden sm:block cursor-pointer"
          >
            {isSignedIn ? 'My Dashboard' : 'Pro Sign In'}
          </button>
          <button
            onClick={onOpenOnboarding}
            className="text-xs sm:text-sm font-bold px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl gold-gradient-bg text-[#0A0A0B] shadow-lg shadow-[#C9A86A]/20 transition-all flex items-center gap-1.5 sm:gap-2 group cursor-pointer hover:brightness-105 whitespace-nowrap"
          >
            <span>Start Free Trial</span>
            <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover:translate-x-0.5" />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="md:hidden p-2 rounded-xl bg-[#10261E] border border-white/10 text-[#F5F1E8] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#1F3D30] bg-[#0B1A14] px-4 py-4 space-y-2 text-sm">
          <a
            href="#features"
            onClick={() => setMobileOpen(false)}
            className="block py-2 px-3 rounded-xl text-[#D8D1C5] hover:bg-[#10261E] hover:text-white"
          >
            Platform Features
          </a>
          <a
            href="#pricing"
            onClick={() => setMobileOpen(false)}
            className="block py-2 px-3 rounded-xl text-[#D8D1C5] hover:bg-[#10261E] hover:text-white"
          >
            Transparent Pricing
          </a>
          <a
            href="#calculator"
            onClick={() => setMobileOpen(false)}
            className="block py-2 px-3 rounded-xl text-[#D8D1C5] hover:bg-[#10261E] hover:text-white"
          >
            Savings Calculator
          </a>
          <button
            onClick={() => {
              setMobileOpen(false);
              onNavigateToRole('marketplace');
            }}
            className="w-full text-left py-2 px-3 rounded-xl text-[#C9A86A] hover:bg-[#10261E] font-semibold cursor-pointer"
          >
            Beauty Directory
          </button>
          <button
            onClick={() => {
              setMobileOpen(false);
              if (isSignedIn) onNavigateToRole('solo_dashboard');
              else onOpenAuth();
            }}
            className="w-full text-left py-2.5 px-3 rounded-xl bg-[#10261E] border border-white/10 text-white font-semibold cursor-pointer"
          >
            {isSignedIn ? 'Open My Dashboard' : 'Pro Sign In'}
          </button>
        </div>
      )}
    </nav>
  );
};
