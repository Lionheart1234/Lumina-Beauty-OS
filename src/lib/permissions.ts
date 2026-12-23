import { Appointment, Client, Provider, ProviderRole, Transaction } from '../types';
import type { DashboardTab } from '../components/dashboard/DashboardLayout';

export interface RolePermissionSpec {
  role: ProviderRole;
  label: string;
  summary: string;
  allowedTabs: DashboardTab[];
  canManageTeam: boolean;
  canEditSettings: boolean;
  canViewAllRevenue: boolean;
  isolatedPrivateBook: boolean;
}

export const ROLE_PERMISSIONS: Record<ProviderRole, RolePermissionSpec> = {
  owner: {
    role: 'owner',
    label: 'Owner (Full Admin)',
    summary: 'Full salon control, team & policies. Respects booth renter private book isolation.',
    allowedTabs: ['calendar', 'clients', 'services', 'packages', 'specialty', 'pos', 'forms', 'team', 'analytics', 'settings'],
    canManageTeam: true,
    canEditSettings: true,
    canViewAllRevenue: true,
    isolatedPrivateBook: false,
  },
  manager: {
    role: 'manager',
    label: 'Manager',
    summary: 'Manages daily schedule, staff, services, forms, POS, and salon reports.',
    allowedTabs: ['calendar', 'clients', 'services', 'packages', 'specialty', 'pos', 'forms', 'team', 'analytics'],
    canManageTeam: false,
    canEditSettings: false,
    canViewAllRevenue: true,
    isolatedPrivateBook: false,
  },
  staff: {
    role: 'staff',
    label: 'Staff Provider',
    summary: 'Views and checks out their own appointments and assigned clients only.',
    allowedTabs: ['calendar', 'clients', 'specialty', 'pos'],
    canManageTeam: false,
    canEditSettings: false,
    canViewAllRevenue: false,
    isolatedPrivateBook: false,
  },
  booth_renter: {
    role: 'booth_renter',
    label: 'Booth Renter (Private Book)',
    summary: '100% isolated clients, treatment docs, photos, calendar, and private earnings.',
    allowedTabs: ['calendar', 'clients', 'specialty', 'pos', 'analytics'],
    canManageTeam: false,
    canEditSettings: false,
    canViewAllRevenue: false,
    isolatedPrivateBook: true,
  },
};

export function canAccessTab(role: ProviderRole, tab: DashboardTab): boolean {
  return ROLE_PERMISSIONS[role].allowedTabs.includes(tab);
}

/**
 * Booth renter IDs whose books are isolated from salon owners/managers/other staff.
 */
function getIsolatedRenterIds(providers: Provider[]): Set<string> {
  return new Set(
    providers
      .filter((p) => p.role === 'booth_renter' && p.isolateData !== false)
      .map((p) => p.id)
  );
}

export function filterAppointmentsForMember(
  appointments: Appointment[],
  activeMember: Provider | null,
  allProviders: Provider[]
): Appointment[] {
  if (!activeMember) return appointments;

  // Staff & Booth Renters only ever see their own appointments
  if (activeMember.role === 'staff' || activeMember.role === 'booth_renter') {
    return appointments.filter((a) => a.providerId === activeMember.id);
  }

  // Owners & Managers see all salon appointments (renter slots still appear on calendar as busy,
  // but private client notes/formulas remain isolated in Client CRM)
  return appointments;
}

export function filterClientsForMember(
  clients: Client[],
  appointments: Appointment[],
  activeMember: Provider | null,
  allProviders: Provider[]
): Client[] {
  if (!activeMember) return clients;
  const renterIds = getIsolatedRenterIds(allProviders);

  // Map each client ID to the providers who have appointments with them
  const clientProviderMap = new Map<string, Set<string>>();
  appointments.forEach((apt) => {
    const set = clientProviderMap.get(apt.clientId) || new Set<string>();
    set.add(apt.providerId);
    clientProviderMap.set(apt.clientId, set);
  });

  if (activeMember.role === 'booth_renter') {
    // Booth renter sees ONLY their own clients (tagged to them or booked with them)
    return clients.filter((c) => {
      if (c.ownerProviderId) return c.ownerProviderId === activeMember.id;
      const bookedWith = clientProviderMap.get(c.id);
      return bookedWith ? bookedWith.has(activeMember.id) : false;
    });
  }

  if (activeMember.role === 'staff') {
    // Staff sees clients they have appointments with (never isolated renter-only clients)
    return clients.filter((c) => {
      if (c.ownerProviderId && renterIds.has(c.ownerProviderId)) return false;
      const bookedWith = clientProviderMap.get(c.id);
      return bookedWith ? bookedWith.has(activeMember.id) : false;
    });
  }

  // Owner & Manager: see all salon clients EXCEPT clients exclusively belonging to an isolated booth renter
  return clients.filter((c) => {
    if (c.ownerProviderId && renterIds.has(c.ownerProviderId)) return false;
    const bookedWith = clientProviderMap.get(c.id);
    if (bookedWith && bookedWith.size > 0) {
      const onlyRenters = Array.from(bookedWith).every((pid) => renterIds.has(pid));
      if (onlyRenters) return false;
    }
    return true;
  });
}

export function filterTransactionsForMember(
  transactions: Transaction[],
  appointments: Appointment[],
  activeMember: Provider | null,
  allProviders: Provider[]
): Transaction[] {
  if (!activeMember) return transactions;
  const renterIds = getIsolatedRenterIds(allProviders);
  const aptProviderMap = new Map(appointments.map((a) => [a.id, a.providerId]));

  const getTxProviderId = (tx: Transaction): string | undefined =>
    tx.providerId || (tx.appointmentId ? aptProviderMap.get(tx.appointmentId) : undefined);

  if (activeMember.role === 'booth_renter') {
    // Booth renter sees ONLY their own private earnings
    return transactions.filter((tx) => getTxProviderId(tx) === activeMember.id);
  }

  if (activeMember.role === 'staff') {
    return transactions.filter((tx) => getTxProviderId(tx) === activeMember.id);
  }

  // Owner & Manager: exclude isolated booth renter private transactions from salon gross reports
  return transactions.filter((tx) => {
    const pid = getTxProviderId(tx);
    return !(pid && renterIds.has(pid));
  });
}
