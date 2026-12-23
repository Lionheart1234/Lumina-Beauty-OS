import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  Users,
  Scissors,
  CreditCard,
  FileCheck2,
  Building,
  BarChart3,
  Settings,
  ExternalLink,
  Bell,
  Menu,
  X,
  ShieldCheck,
  Plus,
  Gift,
  Sparkles
} from 'lucide-react';
import { BusinessProfile, Provider } from '../../types';
import { canAccessTab, ROLE_PERMISSIONS } from '../../lib/permissions';

export type DashboardTab =
  | 'calendar'
  | 'clients'
  | 'services'
  | 'packages'
  | 'specialty'
  | 'pos'
  | 'forms'
  | 'team'
  | 'analytics'
  | 'settings';

interface Props {
  business: BusinessProfile;
  workspaces?: BusinessProfile[];
  onSelectWorkspace?: (handle: string) => void;
  onCreateWorkspace?: () => void;
  isCloudWorkspace?: boolean;
  activeMember?: Provider | null;
  onExitMemberView?: () => void;
  activeTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
  pendingCount: number;
  onOpenBookingSite: () => void;
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<Props> = ({
  business,
  workspaces = [],
  onSelectWorkspace,
  onCreateWorkspace,
  isCloudWorkspace = false,
  activeMember = null,
  onExitMemberView,
  activeTab,
  onSelectTab,
  pendingCount,
  onOpenBookingSite,
  children
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleScrollToApprovals = () => {
    if (activeTab !== 'calendar') {
      onSelectTab('calendar');
    }
    setMobileMenuOpen(false);

    const performScroll = () => {
      const el = document.getElementById('pending-approvals-queue');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        el.classList.add('ring-4', 'ring-amber-400', 'bg-amber-500/20');
        setTimeout(() => {
          el.classList.remove('ring-4', 'ring-amber-400', 'bg-amber-500/20');
        }, 2000);
      }
    };

    if (activeTab !== 'calendar') {
      setTimeout(performScroll, 80);
    } else {
      performScroll();
    }
  };

  const activeRole = activeMember?.role || 'owner';

  const allNavItems: { id: DashboardTab; label: string; icon: typeof CalendarIcon; badge: number | null }[] = [
    { id: 'calendar', label: 'Calendar & Bookings', icon: CalendarIcon, badge: pendingCount > 0 ? pendingCount : null },
    { id: 'clients', label: activeRole === 'booth_renter' ? 'My Private Clients & Docs' : 'Client CRM & Notes', icon: Users, badge: null },
    { id: 'services', label: 'Services & Buffers', icon: Scissors, badge: null },
    { id: 'packages', label: 'Memberships & Gift Cards', icon: Gift, badge: null },
    { id: 'specialty', label: 'Specialty Studio Tools', icon: Sparkles, badge: null },
    { id: 'pos', label: 'POS Checkout & Tips', icon: CreditCard, badge: null },
    { id: 'forms', label: 'Custom Intake & Waivers', icon: FileCheck2, badge: null },
    { id: 'team', label: business.tier === 'salon' ? 'Team & Booth Renters' : 'Staff & Renters', icon: Building, badge: null },
    { id: 'analytics', label: activeRole === 'booth_renter' ? 'My Private Earnings' : 'Reports & Revenue', icon: BarChart3, badge: null },
    { id: 'settings', label: 'Policies & Full Book Mode™', icon: Settings, badge: null },
  ];

  const navItems = allNavItems.filter((item) => canAccessTab(activeRole, item.id));

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#FFFFFF] flex flex-col md:flex-row">
      
      {/* Mobile Sidebar Backdrop Overlay */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-20 bg-black/70 backdrop-blur-xs md:hidden"
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        className={`fixed md:sticky top-11 z-30 h-[calc(100vh-2.75rem)] w-64 bg-[#0B1A14] border-r border-[#1F3D30] p-4 flex flex-col justify-between overflow-y-auto transition-transform duration-200 ease-in-out ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="space-y-6">
          {/* Business Workspace Card & Switcher in Sidebar */}
          <div className="p-3.5 rounded-2xl bg-[#10261E] border border-white/10 space-y-2.5 shadow-md">
            <div className="flex items-center gap-3 overflow-hidden">
              <img
                src={business.avatar}
                alt={business.name}
                className="w-10 h-10 rounded-xl object-cover border border-white/20/50 shrink-0"
              />
              <div className="truncate flex-1">
                <h3 className="font-bold text-sm text-white truncate">{business.name}</h3>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-[10px] font-bold text-[#C9A86A] uppercase tracking-wider bg-[#C9A86A]/15 px-2 py-0.2 rounded border border-white/10">
                    {business.tier === 'solo'
                      ? 'Solo $39.99'
                      : business.tier === 'solo_plus'
                      ? `Solo+ $${business.planPrice.toFixed(2)}`
                      : 'Salon $89.99'}
                  </span>
                </div>
              </div>
            </div>

            {isCloudWorkspace && (
              <div className="space-y-1.5 pt-2 border-t border-white/10">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-[#C9A86A] font-semibold flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    Private Workspace
                  </span>
                  {onCreateWorkspace && (
                    <button
                      type="button"
                      onClick={onCreateWorkspace}
                      className="text-[#C9A86A] hover:underline flex items-center gap-0.5 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" /> New
                    </button>
                  )}
                </div>

                {workspaces.length > 1 && onSelectWorkspace && (
                  <select
                    value={business.handle}
                    onChange={(e) => onSelectWorkspace(e.target.value)}
                    className="w-full bg-[#0A0A0B] border border-white/15 rounded-lg px-2 py-1 text-[11px] text-white focus:outline-none focus:border-[#C9A86A]"
                  >
                    {workspaces.map((ws) => (
                      <option key={ws.id} value={ws.handle}>
                        {ws.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}
          </div>

          {/* Nav links */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.id === 'calendar' && pendingCount > 0) {
                      handleScrollToApprovals();
                    } else {
                      onSelectTab(item.id as DashboardTab);
                      setMobileMenuOpen(false);
                    }
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'gold-gradient-bg text-[#0A0A0B] font-bold shadow-md'
                      : 'text-[#D8D1C5] hover:text-white hover:bg-[#0C1B15]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-black text-[11px] font-bold">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer: View Client Microsite */}
        <div className="pt-4 border-t border-[#1F3D30] space-y-2">
          <button
            onClick={onOpenBookingSite}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#10261E] hover:bg-[#0C1B15] text-xs font-semibold text-white border border-white/10 transition-colors cursor-pointer group"
          >
            <span>View Client Booking Site</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#C9A86A] group-hover:translate-x-0.5 transition-transform" />
          </button>
          <div className="text-[11px] text-[#D8D1C5]/60 text-center">
            Booking handle: <span className="font-mono text-[#C9A86A]">/{business.handle}</span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header Bar */}
        <header className="h-14 sm:h-16 bg-[#0B1A14]/90 backdrop-blur-md border-b border-[#1F3D30] px-3 sm:px-6 flex items-center justify-between sticky top-11 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg bg-[#10261E] md:hidden text-slate-300 hover:text-white border border-white/10"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <h2 className="text-base sm:text-lg font-bold text-white capitalize">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {pendingCount > 0 && (
              <button
                onClick={handleScrollToApprovals}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-bold hover:bg-amber-500/25 transition-all cursor-pointer shadow-sm hover:scale-[1.02] active:scale-[0.98]"
                title="Click to view and approve pending requests"
              >
                <Bell className="w-3.5 h-3.5 animate-pulse" />
                <span>{pendingCount} Request{pendingCount > 1 ? 's' : ''} to Approve</span>
              </button>
            )}

            <button
              onClick={onOpenBookingSite}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#C9A86A]/15 border border-white/20/40 text-[#C9A86A] text-xs font-bold hover:bg-[#C9A86A]/25 transition-colors cursor-pointer"
            >
              <span>Booking Page</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* Active Role / Booth Renter Isolation Banner */}
        {activeMember && (
          <div className="bg-[#10261E] border-b border-[#C9A86A]/30 px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-[#D8D1C5]">
              <ShieldCheck className="w-4 h-4 text-[#C9A86A] shrink-0" />
              <span>
                Viewing as <strong className="text-white">{activeMember.name}</strong> ({ROLE_PERMISSIONS[activeMember.role].label})
                {activeMember.role === 'booth_renter' && (
                  <span className="ml-1.5 text-[#C9A86A] font-semibold">
                    • Private Book Isolation Active
                  </span>
                )}
              </span>
            </div>
            {onExitMemberView && (
              <button
                type="button"
                onClick={onExitMemberView}
                className="px-3 py-1 rounded-lg bg-[#C9A86A]/15 hover:bg-[#C9A86A]/25 border border-[#C9A86A]/40 text-[#C9A86A] font-bold text-[11px] cursor-pointer"
              >
                Return to Owner View
              </button>
            )}
          </div>
        )}

        {/* Dashboard Tab Body */}
        <main className="p-3 sm:p-6 lg:p-8 pb-24 md:pb-8 flex-1">
          {children}
        </main>
      </div>

      {/* Native-Style Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0B1A14]/95 backdrop-blur-md border-t border-[#1F3D30] px-2 py-1.5 grid grid-cols-5 gap-1">
        {navItems.slice(0, 4).map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onSelectTab(item.id);
                setMobileMenuOpen(false);
              }}
              className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-semibold relative cursor-pointer transition-colors ${
                isActive ? 'text-[#C9A86A] bg-[#10261E]' : 'text-[#D8D1C5]/70'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span className="truncate max-w-full px-1">{item.label.split(' ')[0]}</span>
              {item.badge && (
                <span className="absolute top-1 right-2 w-4 h-4 rounded-full bg-amber-400 text-black text-[9px] font-bold flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
        <button
          onClick={() => setMobileMenuOpen((v) => !v)}
          className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-semibold cursor-pointer transition-colors ${
            mobileMenuOpen ? 'text-[#C9A86A] bg-[#10261E]' : 'text-[#D8D1C5]/70'
          }`}
        >
          <Menu className="w-4 h-4 mb-0.5" />
          <span>More</span>
        </button>
      </nav>

    </div>
  );
};
