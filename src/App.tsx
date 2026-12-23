import { useState, useEffect, useCallback } from 'react';
import {
  ActiveRole,
  Appointment,
  BusinessProfile,
  Client,
  Provider,
  RetailProduct,
  Service,
  Transaction,
  AppointmentStatus,
} from './types';
import { storageService } from './services/storage';
import { supabaseStorageService } from './services/supabaseStorage';
import { useAuth } from './context/AuthContext';
import {
  canAccessTab,
  filterAppointmentsForMember,
  filterClientsForMember,
  filterTransactionsForMember,
} from './lib/permissions';

// Top Role Switcher Bar
import { RoleSwitcherBar } from './components/common/RoleSwitcherBar';
import { AuthModal } from './components/auth/AuthModal';

// Public Marketing Site Components
import { PublicNavbar } from './components/public/PublicNavbar';
import { Hero } from './components/public/Hero';
import { PricingSection } from './components/public/PricingSection';
import { FeaturesShowcase } from './components/public/FeaturesShowcase';
import { OnboardingModal } from './components/public/OnboardingModal';

// Pro Dashboard Components
import { DashboardLayout, DashboardTab } from './components/dashboard/DashboardLayout';
import { CalendarView } from './components/dashboard/CalendarView';
import { ClientManager } from './components/dashboard/ClientManager';
import { ServiceCatalog } from './components/dashboard/ServiceCatalog';
import { PackagesGiftsManager } from './components/dashboard/PackagesGiftsManager';
import { ProfessionModulePanel } from './components/dashboard/ProfessionModulePanel';
import { CheckoutPOS } from './components/dashboard/CheckoutPOS';
import { FormsManager } from './components/dashboard/FormsManager';
import { TeamManager } from './components/dashboard/TeamManager';
import { AnalyticsReports } from './components/dashboard/AnalyticsReports';
import { BusinessSettings } from './components/dashboard/BusinessSettings';

// Client Experience Components
import { BookingMicrosite } from './components/booking/BookingMicrosite';
import { DirectoryView } from './components/marketplace/DirectoryView';

const FALLBACK_BUSINESS: BusinessProfile = {
  id: 'biz_default',
  name: 'nextkept. Studio',
  handle: 'nextkept-studio',
  tier: 'solo',
  planPrice: 39.99,
  category: 'Esthetics',
  tagline: 'Premier wellness and beauty care.',
  bio: 'Professional studio providing custom treatments.',
  phone: '(555) 000-0000',
  email: 'hello@nextkept.app',
  address: '100 Main St',
  city: 'Valdosta',
  state: 'GA',
  zip: '31601',
  rating: 5.0,
  reviewCount: 1,
  coverImage:
    'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=80',
  avatar:
    'https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?auto=format&fit=crop&w=400&q=80',
  accentColor: '#C9A86A',
  bookingApprovalMode: 'requires_approval',
  depositRequired: true,
  depositPercentage: 25,
  cancellationHours: 24,
  amenities: ['Private Suite'],
  lookBusyMode: 'moderate',
  showScarcityBadge: true,
  customWaiverTitle: 'Standard Client Consultation & Service Release',
  customWaiverText:
    'I confirm that I have disclosed all active medical conditions and allergies truthfully.',
  requireSignature: true,
  intakeFields: [
    {
      id: 'fld_goals',
      label: 'Primary Skin / Service Goals',
      type: 'text',
      required: true,
      enabled: true,
    },
  ],
};

export function App() {
  const { user, dataMode, setDataMode, signOut, isConfigured } = useAuth();

  // Navigation & Role State
  const [activeRole, setActiveRole] = useState<ActiveRole>('public_marketing');
  const [currentHandle, setCurrentHandle] = useState<string>('glow-skin');
  const [dashboardTab, setDashboardTab] = useState<DashboardTab>('calendar');
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [posAppointment, setPosAppointment] = useState<Appointment | null>(null);
  const [activeMember, setActiveMember] = useState<Provider | null>(null);
  const [syncLoading, setSyncLoading] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  // Reactive Data Store State
  const [directoryBusinesses, setDirectoryBusinesses] = useState<BusinessProfile[]>([]);
  const [myBusinesses, setMyBusinesses] = useState<BusinessProfile[]>([]);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [products, setProducts] = useState<RetailProduct[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // Support direct public booking links like ?book=my-studio (hides top switcher bar for guests)
  const isDirectGuestBooking =
    typeof window !== 'undefined' && Boolean(new URLSearchParams(window.location.search).get('book'));

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const bookHandle = params.get('book');
    if (bookHandle) {
      setCurrentHandle(bookHandle);
      setActiveRole('client_booking');
      if (isConfigured) {
        setDataMode('cloud');
      }
    }
  }, [isConfigured, setDataMode]);

  const refreshData = useCallback(async () => {
    setSyncError(null);

    if (dataMode === 'demo' || !isConfigured) {
      const demoBiz = storageService.getBusinesses();
      setDirectoryBusinesses(demoBiz);
      setMyBusinesses(demoBiz);
      setProviders(storageService.getProviders());
      setAppointments(storageService.getAppointments());
      setClients(storageService.getClients());
      setServices(storageService.getServices());
      setProducts(storageService.getProducts());
      setTransactions(storageService.getTransactions());
      return;
    }

    setSyncLoading(true);
    try {
      const [publicBizList, provList, srvList] = await Promise.all([
        supabaseStorageService.getBusinesses(),
        supabaseStorageService.getProviders(),
        supabaseStorageService.getServices(),
      ]);

      setDirectoryBusinesses(publicBizList);
      setProviders(provList);
      setServices(srvList);

      // Strictly isolate dashboard workspaces & private data to the authenticated owner's user.id
      if (user) {
        const [ownedBizList, aptList, clientList, prodList, txList] = await Promise.all([
          supabaseStorageService.getBusinesses(user.id),
          supabaseStorageService.getAppointments(),
          supabaseStorageService.getClients(),
          supabaseStorageService.getProducts(),
          supabaseStorageService.getTransactions(),
        ]);
        setMyBusinesses(ownedBizList);
        setAppointments(aptList);
        setClients(clientList);
        setProducts(prodList);
        setTransactions(txList);

        // In dashboard views, keep currentHandle scoped to an owned workspace
        if (
          ownedBizList.length > 0 &&
          !ownedBizList.some((b) => b.handle.toLowerCase() === currentHandle.toLowerCase()) &&
          (activeRole === 'solo_dashboard' || activeRole === 'salon_dashboard')
        ) {
          setCurrentHandle(ownedBizList[0].handle);
        }
      } else {
        setMyBusinesses([]);
        setAppointments([]);
        setClients([]);
        setProducts([]);
        setTransactions([]);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load cloud data.';
      setSyncError(msg);
      console.error('Supabase sync error:', err);
    } finally {
      setSyncLoading(false);
    }
  }, [dataMode, isConfigured, user, currentHandle, activeRole]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const isDashboardRole = activeRole === 'solo_dashboard' || activeRole === 'salon_dashboard';
  const activeBusinessPool = isDashboardRole ? myBusinesses : directoryBusinesses;

  // Current Business & Scoped Slices
  const currentBusiness =
    activeBusinessPool.find((b) => b.handle.toLowerCase() === currentHandle.toLowerCase()) ||
    activeBusinessPool[0] ||
    FALLBACK_BUSINESS;

  const currentProviders = providers.filter((p) => p.businessId === currentBusiness.id);
  const currentServices = services.filter((s) => s.businessId === currentBusiness.id);
  const currentProducts = products.filter((p) => p.businessId === currentBusiness.id);
  const rawBusinessAppointments = appointments.filter((a) => a.businessId === currentBusiness.id);
  const rawBusinessClients = clients.filter((c) => c.businessId === currentBusiness.id);
  const rawBusinessTransactions = transactions.filter((t) => t.businessId === currentBusiness.id);

  // Enforce Role-Based Permissions & Booth Renter Data Isolation
  const activeRoleMember =
    activeMember && activeMember.businessId === currentBusiness.id ? activeMember : null;
  const effectiveOwnerMember: Provider | null =
    activeRoleMember || currentProviders.find((p) => p.role === 'owner') || null;

  const scopedAppointments = filterAppointmentsForMember(
    rawBusinessAppointments,
    effectiveOwnerMember,
    currentProviders
  );
  const currentClients = filterClientsForMember(
    rawBusinessClients,
    rawBusinessAppointments,
    effectiveOwnerMember,
    currentProviders
  );
  const currentTransactions = filterTransactionsForMember(
    rawBusinessTransactions,
    rawBusinessAppointments,
    effectiveOwnerMember,
    currentProviders
  );

  // If switching to a restricted role while on a forbidden tab, jump to calendar
  useEffect(() => {
    const role = effectiveOwnerMember?.role || 'owner';
    if (!canAccessTab(role, dashboardTab)) {
      setDashboardTab('calendar');
    }
  }, [effectiveOwnerMember, dashboardTab]);

  // Count pending approvals
  const pendingCount = scopedAppointments.filter(
    (a) => a.status === 'pending_approval'
  ).length;

  const runMutation = async (fn: () => Promise<void>) => {
    setSyncError(null);
    try {
      await fn();
      await refreshData();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Action failed.';
      setSyncError(msg);
      alert(msg);
    }
  };

  // Appointment Status Updates (Accept / Decline)
  const handleUpdateAppointmentStatus = (
    appointmentId: string,
    status: AppointmentStatus,
    reason?: string
  ) => {
    if (dataMode === 'cloud') {
      void runMutation(() =>
        supabaseStorageService.updateAppointmentStatus(appointmentId, status, reason)
      );
      return;
    }
    storageService.updateAppointmentStatus(appointmentId, status, reason);
    void refreshData();
  };

  // Create Walk-in / Phone Appointment
  const handleCreateAppointment = (apt: Appointment) => {
    if (dataMode === 'cloud') {
      void runMutation(() => supabaseStorageService.createAppointment(apt));
      return;
    }
    storageService.createAppointment(apt);
    void refreshData();
  };

  // Client booking from microsite (uses secure guest RPC in cloud mode)
  const handleClientBooking = (apt: Appointment) => {
    if (dataMode === 'cloud') {
      void runMutation(async () => {
        await supabaseStorageService.createPublicBooking(apt);
      });
      return;
    }
    storageService.createAppointment(apt);
    void refreshData();
  };

  // Save / Delete Retail Inventory Product
  const handleSaveProduct = (product: RetailProduct) => {
    if (dataMode === 'cloud') {
      void runMutation(() => supabaseStorageService.saveProduct(product));
      return;
    }
    storageService.saveProduct(product);
    void refreshData();
  };

  const handleDeleteProduct = (productId: string) => {
    if (dataMode === 'cloud') {
      void runMutation(() => supabaseStorageService.deleteProduct(productId));
      return;
    }
    storageService.deleteProduct(productId);
    void refreshData();
  };

  // Complete POS Transaction (tags booth renter providerId & decrements sold retail stock)
  const handleCompleteTransaction = (tx: Transaction) => {
    const taggedTx: Transaction =
      activeRoleMember && !tx.providerId ? { ...tx, providerId: activeRoleMember.id } : tx;

    // Compute stock decrements for any retail items sold in this ticket
    const retailItems = taggedTx.items.filter((i) => i.type === 'retail');
    const updatedProducts: RetailProduct[] = [];
    retailItems.forEach((item) => {
      const prod = currentProducts.find((p) => p.name === item.name);
      if (prod) {
        updatedProducts.push({ ...prod, stock: Math.max(0, prod.stock - item.quantity) });
      }
    });

    if (dataMode === 'cloud') {
      void runMutation(async () => {
        await supabaseStorageService.recordTransaction(taggedTx);
        if (taggedTx.appointmentId) {
          await supabaseStorageService.updateAppointmentStatus(taggedTx.appointmentId, 'completed');
        }
        for (const p of updatedProducts) {
          await supabaseStorageService.saveProduct(p);
        }
      });
      return;
    }
    storageService.recordTransaction(taggedTx);
    if (taggedTx.appointmentId) {
      storageService.updateAppointmentStatus(taggedTx.appointmentId, 'completed');
    }
    updatedProducts.forEach((p) => storageService.saveProduct(p));
    void refreshData();
  };

  // Save Team Member / Role / Renter Isolation Setting
  const handleSaveProvider = (prov: Provider) => {
    if (dataMode === 'cloud') {
      void runMutation(() => supabaseStorageService.saveProvider(prov));
      return;
    }
    storageService.saveProvider(prov);
    void refreshData();
  };

  // 1-Click Studio Backup Export (Full JSON or Client Directory CSV)
  const handleExportBackup = (format: 'json' | 'csv') => {
    const dateStamp = new Date().toISOString().split('T')[0];
    const safeHandle = currentBusiness.handle || 'studio';

    if (format === 'json') {
      const payload = {
        exportedAt: new Date().toISOString(),
        source: dataMode === 'cloud' ? 'supabase_cloud' : 'demo_local',
        business: currentBusiness,
        providers: currentProviders,
        services: currentServices,
        clients: currentClients,
        appointments: scopedAppointments,
        transactions: currentTransactions,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nextkept-backup-${safeHandle}-${dateStamp}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return;
    }

    const csvEscape = (val: unknown) => {
      const str = String(val ?? '');
      return `"${str.replace(/"/g, '""')}"`;
    };
    const headers = [
      'Name',
      'Email',
      'Phone',
      'Tags',
      'Allergies',
      'Formula Notes',
      'Total Visits',
      'Total Spend',
      'Last Visit',
      'Treatment Docs Count',
    ];
    const rows = currentClients.map((c) => [
      c.name,
      c.email,
      c.phone,
      c.tags.join('; '),
      c.allergies || '',
      c.formulaNotes,
      c.totalVisits,
      c.totalSpend,
      c.lastVisitDate,
      c.treatmentRecords?.length || 0,
    ]);
    const csv = [headers, ...rows].map((row) => row.map(csvEscape).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nextkept-clients-${safeHandle}-${dateStamp}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Update Business Settings
  const handleUpdateBusinessProfile = (updated: BusinessProfile) => {
    if (dataMode === 'cloud' && user) {
      void runMutation(() => supabaseStorageService.updateBusiness(updated, user.id));
      return;
    }
    storageService.updateBusiness(updated);
    void refreshData();
  };

  // Create Business (from OnboardingModal)
  const handleCreateBusiness = async (newBiz: BusinessProfile) => {
    if (dataMode === 'cloud' && user) {
      await supabaseStorageService.addBusiness(newBiz, user.id);
      await refreshData();
      return;
    }
    storageService.addBusiness(newBiz);
    await refreshData();
  };

  // Reset Demo Data
  const handleResetData = () => {
    if (window.confirm('Reset all demo data back to fresh defaults?')) {
      storageService.resetAll();
      void refreshData();
      alert('Demo data restored to initial state.');
    }
  };

  // Business Created via Onboarding Wizard
  const handleBusinessCreated = (newHandle: string, isSalon: boolean) => {
    setCurrentHandle(newHandle);
    setActiveRole(isSalon ? 'salon_dashboard' : 'solo_dashboard');
    setDashboardTab('calendar');
  };

  const handleSelectRole = (role: ActiveRole) => {
    setActiveRole(role);
    if (dataMode === 'demo') {
      if (role === 'solo_dashboard') {
        setCurrentHandle('glow-skin');
      } else if (role === 'salon_dashboard') {
        setCurrentHandle('the-crown');
      }
    }
  };

  const isCloudSignedOutDashboard = dataMode === 'cloud' && !user && isDashboardRole;

  const isCloudEmpty =
    dataMode === 'cloud' &&
    Boolean(user) &&
    !syncLoading &&
    myBusinesses.length === 0 &&
    isDashboardRole;

  const handleSecureSignOut = async () => {
    await signOut();
    setMyBusinesses([]);
    setAppointments([]);
    setClients([]);
    setProducts([]);
    setTransactions([]);
    setActiveRole('public_marketing');
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-slate-100 flex flex-col font-sans selection:bg-[#C9A86A]/30 selection:text-white">
      {/* 1. Top Navigation & Cloud Status Bar (hidden for direct guest booking links) */}
      {!isDirectGuestBooking && (
        <RoleSwitcherBar
          activeRole={activeRole}
          onSelectRole={handleSelectRole}
          pendingApprovalsCount={pendingCount}
          onResetData={handleResetData}
          currentHandle={currentHandle}
          onSelectHandle={(h) => setCurrentHandle(h)}
          handles={directoryBusinesses.map((b) => ({ handle: b.handle, name: b.name }))}
          dataMode={dataMode}
          userEmail={user?.email}
          onOpenAuth={() => setShowAuthModal(true)}
          onSignOut={() => {
            void handleSecureSignOut();
          }}
          onToggleMode={(mode) => setDataMode(mode)}
        />
      )}

      {/* Cloud Sync Error Banner */}
      {syncError && (
        <div className="bg-[#163328] border-b border-[#C9A86A]/40 px-4 py-2 text-xs text-[#F5F1E8] flex items-center justify-between">
          <span>
            <strong>Cloud Sync Notice:</strong> {syncError}
          </span>
          <button
            onClick={() => setSyncError(null)}
            className="text-[#E7D0A1] hover:text-white underline ml-4 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 2. Public Marketing Website View */}
      {activeRole === 'public_marketing' && (
        <div className="flex-1 flex flex-col">
          <PublicNavbar
            onOpenOnboarding={() => setShowOnboarding(true)}
            onNavigateToRole={(r) => handleSelectRole(r)}
            onOpenAuth={() => setShowAuthModal(true)}
            isSignedIn={Boolean(user)}
          />

          <main className="flex-1">
            <Hero
              onOpenOnboarding={() => setShowOnboarding(true)}
              onNavigateToRole={(r) => handleSelectRole(r)}
            />

            <FeaturesShowcase />

            <PricingSection
              onOpenOnboarding={() => setShowOnboarding(true)}
              onNavigateToRole={(r) => handleSelectRole(r)}
            />
          </main>

          {/* Footer */}
          <footer className="border-t border-[#1F3D30] bg-[#0A0A0B] py-12 text-center text-xs text-[#D8D1C5]/60 space-y-3">
            <div className="flex items-center justify-center gap-2 font-bold text-white text-sm">
              <span className="w-6 h-6 rounded-lg gold-gradient-bg text-[#0A0A0B] flex items-center justify-center text-xs font-black">
                n.
              </span>
              <span className="tracking-tight text-base">nextkept<span className="text-[#C9A86A]">.</span></span>
            </div>
            <p>
              Modern, affordable business management and online scheduling for the beauty and
              wellness industry.
            </p>
            <p className="text-[#C9A86A] font-mono font-semibold">
              Solo $39.99/mo • +$15/extra pro • Salon &amp; Teams $89.99/mo • Full Book Mode™ Strategic Scheduling
            </p>
          </footer>
        </div>
      )}

      {/* 3a. Cloud Auth Gate if signed out while trying to open Cloud Dashboard */}
      {isCloudSignedOutDashboard && (
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-3xl bg-[#10261E] border border-white/15 p-8 text-center space-y-4 shadow-2xl">
            <h2 className="text-2xl font-bold text-white">Sign In to Your Private Workspace</h2>
            <p className="text-sm text-[#D8D1C5]/80">
              Each business workspace is isolated and protected by account authentication and Row Level Security.
            </p>
            <button
              onClick={() => setShowAuthModal(true)}
              className="w-full py-3 rounded-xl gold-gradient-bg text-[#0A0A0B] font-extrabold text-sm cursor-pointer hover:brightness-105"
            >
              Sign In or Create Account
            </button>
          </div>
        </div>
      )}

      {/* 3b. First-time Cloud Account Prompt (no studios created yet) */}
      {isCloudEmpty && (
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-3xl bg-[#10261E] border border-white/15 p-8 text-center space-y-4 shadow-2xl">
            <h2 className="text-2xl font-bold text-white">Welcome to Your Private Cloud Workspace</h2>
            <p className="text-sm text-[#D8D1C5]/80">
              You are signed in as <span className="text-[#C9A86A] font-mono">{user?.email}</span>.
              Create your isolated business workspace to manage services, clients, consent forms, and bookings.
            </p>
            <button
              onClick={() => setShowOnboarding(true)}
              className="w-full py-3 rounded-xl gold-gradient-bg text-[#0A0A0B] font-extrabold text-sm cursor-pointer hover:brightness-105"
            >
              Create My Business Workspace
            </button>
          </div>
        </div>
      )}

      {/* 4. Professional Business Management Dashboard (Solo or Salon) */}
      {isDashboardRole && !isCloudEmpty && !isCloudSignedOutDashboard && (
        <DashboardLayout
          business={currentBusiness}
          workspaces={myBusinesses}
          onSelectWorkspace={(handle) => {
            setCurrentHandle(handle);
            setActiveMember(null);
          }}
          onCreateWorkspace={() => setShowOnboarding(true)}
          isCloudWorkspace={dataMode === 'cloud' && Boolean(user)}
          activeMember={activeRoleMember}
          onExitMemberView={() => setActiveMember(null)}
          activeTab={dashboardTab}
          onSelectTab={(tab) => setDashboardTab(tab)}
          pendingCount={pendingCount}
          onOpenBookingSite={() => setActiveRole('client_booking')}
        >
          {dashboardTab === 'calendar' && (
            <CalendarView
              business={currentBusiness}
              appointments={scopedAppointments}
              providers={activeRoleMember ? [activeRoleMember] : currentProviders}
              services={currentServices}
              onUpdateStatus={handleUpdateAppointmentStatus}
              onUpdateBusiness={handleUpdateBusinessProfile}
              onOpenPOSForAppointment={(apt) => {
                setPosAppointment(apt);
                setDashboardTab('pos');
              }}
              onCreateAppointment={handleCreateAppointment}
            />
          )}

          {dashboardTab === 'clients' && (
            <ClientManager
              businessId={currentBusiness.id}
              businessName={currentBusiness.name}
              businessHandle={currentBusiness.handle}
              rebookingIntervalDays={currentBusiness.rebookingIntervalDays || 28}
              loyaltyProgram={currentBusiness.loyaltyProgram}
              onChangeRebookingDays={(days) =>
                handleUpdateBusinessProfile({ ...currentBusiness, rebookingIntervalDays: days })
              }
              clients={currentClients}
              onSaveClient={(cl) => {
                const taggedClient: Client =
                  activeRoleMember?.role === 'booth_renter' && !cl.ownerProviderId
                    ? { ...cl, ownerProviderId: activeRoleMember.id }
                    : cl;
                if (dataMode === 'cloud') {
                  void runMutation(() => supabaseStorageService.saveClient(taggedClient));
                  return;
                }
                storageService.saveClient(taggedClient);
                void refreshData();
              }}
            />
          )}

          {dashboardTab === 'services' && (
            <ServiceCatalog
              businessId={currentBusiness.id}
              defaultProviderIds={currentProviders.map((p) => p.id)}
              services={currentServices}
              onAddService={(srv) => {
                if (dataMode === 'cloud') {
                  void runMutation(() => supabaseStorageService.addService(srv));
                  return;
                }
                storageService.addService(srv);
                void refreshData();
              }}
              onUpdateService={(srv) => {
                if (dataMode === 'cloud') {
                  void runMutation(() => supabaseStorageService.updateService(srv));
                  return;
                }
                storageService.updateService(srv);
                void refreshData();
              }}
              onDeleteService={(id) => {
                if (dataMode === 'cloud') {
                  void runMutation(() => supabaseStorageService.deleteService(id));
                  return;
                }
                storageService.deleteService(id);
                void refreshData();
              }}
            />
          )}

          {dashboardTab === 'packages' && (
            <PackagesGiftsManager
              business={currentBusiness}
              services={currentServices}
              onUpdateBusiness={handleUpdateBusinessProfile}
            />
          )}

          {dashboardTab === 'specialty' && (
            <ProfessionModulePanel business={currentBusiness} />
          )}

          {dashboardTab === 'pos' && (
            <CheckoutPOS
              business={currentBusiness}
              products={currentProducts}
              services={currentServices}
              initialAppointment={posAppointment}
              onUpdateBusiness={handleUpdateBusinessProfile}
              onSaveProduct={handleSaveProduct}
              onDeleteProduct={handleDeleteProduct}
              onCompleteCheckout={handleCompleteTransaction}
            />
          )}

          {dashboardTab === 'forms' && (
            <FormsManager
              business={currentBusiness}
              services={currentServices}
              onUpdateBusiness={handleUpdateBusinessProfile}
            />
          )}

          {dashboardTab === 'team' && (
            <TeamManager
              business={currentBusiness}
              providers={currentProviders}
              activeMember={activeRoleMember}
              onSaveProvider={handleSaveProvider}
              onImpersonateMember={(member) => setActiveMember(member)}
            />
          )}

          {dashboardTab === 'analytics' && (
            <AnalyticsReports
              business={currentBusiness}
              transactions={currentTransactions}
              appointments={scopedAppointments}
            />
          )}

          {dashboardTab === 'settings' && (
            <BusinessSettings
              business={currentBusiness}
              onUpdateBusiness={handleUpdateBusinessProfile}
              onExportBackup={handleExportBackup}
              isCloudMode={dataMode === 'cloud' && Boolean(user)}
            />
          )}
        </DashboardLayout>
      )}

      {/* 5. Client Booking Microsite View */}
      {activeRole === 'client_booking' && (
        <BookingMicrosite
          business={currentBusiness}
          services={currentServices}
          providers={currentProviders}
          existingAppointments={rawBusinessAppointments}
          isCloudMode={dataMode === 'cloud'}
          canCustomizeTheme={!isDirectGuestBooking}
          onUpdateBusiness={handleUpdateBusinessProfile}
          onBookAppointment={handleClientBooking}
          onBackToDirectory={() => setActiveRole('marketplace')}
        />
      )}

      {/* 6. Searchable Public Discovery Marketplace View */}
      {activeRole === 'marketplace' && (
        <DirectoryView
          businesses={directoryBusinesses}
          onSelectBusinessToBook={(handle) => {
            setCurrentHandle(handle);
            setActiveRole('client_booking');
          }}
        />
      )}

      {/* Onboarding Wizard Modal */}
      <OnboardingModal
        isOpen={showOnboarding}
        onClose={() => setShowOnboarding(false)}
        onCreateBusiness={handleCreateBusiness}
        onBusinessCreated={handleBusinessCreated}
      />

      {/* Cloud Auth Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onAuthSuccess={() => {
          setActiveRole('solo_dashboard');
          setDashboardTab('calendar');
        }}
      />
    </div>
  );
}

export default App;
