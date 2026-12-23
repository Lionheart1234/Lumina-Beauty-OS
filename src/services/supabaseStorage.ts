import { supabase } from '../lib/supabase';
import {
  Appointment,
  AppointmentStatus,
  BusinessProfile,
  Client,
  Provider,
  RetailProduct,
  Service,
  Transaction,
} from '../types';

// ----------------------------------------------------------------------------
// Row <-> Domain Mappers (snake_case DB <-> camelCase TypeScript)
// ----------------------------------------------------------------------------

/* eslint-disable @typescript-eslint/no-explicit-any */
function mapBusinessFromDb(row: any): BusinessProfile {
  const rawIntake = row.intake_fields;
  const intakeFields = Array.isArray(rawIntake)
    ? rawIntake
    : Array.isArray(rawIntake?.fields)
    ? rawIntake.fields
    : [];
  const serviceConsentForms =
    !Array.isArray(rawIntake) && Array.isArray(rawIntake?.serviceConsentForms)
      ? rawIntake.serviceConsentForms
      : [];
  const micrositeTheme =
    !Array.isArray(rawIntake) && rawIntake?.micrositeTheme
      ? rawIntake.micrositeTheme
      : undefined;
  const licenseVerification =
    !Array.isArray(rawIntake) && rawIntake?.licenseVerification
      ? rawIntake.licenseVerification
      : undefined;
  const memberships =
    !Array.isArray(rawIntake) && Array.isArray(rawIntake?.memberships)
      ? rawIntake.memberships
      : [];
  const packages =
    !Array.isArray(rawIntake) && Array.isArray(rawIntake?.packages)
      ? rawIntake.packages
      : [];
  const giftCertificates =
    !Array.isArray(rawIntake) && Array.isArray(rawIntake?.giftCertificates)
      ? rawIntake.giftCertificates
      : [];
  const waitlist =
    !Array.isArray(rawIntake) && Array.isArray(rawIntake?.waitlist)
      ? rawIntake.waitlist
      : [];
  const rebookingIntervalDays =
    !Array.isArray(rawIntake) && typeof rawIntake?.rebookingIntervalDays === 'number'
      ? rawIntake.rebookingIntervalDays
      : 28;
  const loyaltyProgram =
    !Array.isArray(rawIntake) && rawIntake?.loyaltyProgram
      ? rawIntake.loyaltyProgram
      : undefined;
  const reminderSettings =
    !Array.isArray(rawIntake) && rawIntake?.reminderSettings
      ? rawIntake.reminderSettings
      : undefined;

  const extraSeats =
    !Array.isArray(rawIntake) && typeof rawIntake?.extraSeats === 'number'
      ? rawIntake.extraSeats
      : 0;
  const resolvedTier =
    row.tier === 'solo' && (extraSeats > 0 || Number(row.plan_price) > 45)
      ? 'solo_plus'
      : row.tier;

  return {
    id: row.id,
    name: row.name,
    handle: row.handle,
    tier: resolvedTier,
    planPrice: Number(row.plan_price),
    extraSeats: extraSeats || undefined,
    category: row.category,
    tagline: row.tagline ?? '',
    bio: row.bio ?? '',
    phone: row.phone ?? '',
    email: row.email ?? '',
    address: row.address ?? '',
    city: row.city ?? '',
    state: row.state ?? '',
    zip: row.zip ?? '',
    rating: Number(row.rating ?? 5),
    reviewCount: Number(row.review_count ?? 0),
    coverImage: row.cover_image ?? '',
    avatar: row.avatar ?? '',
    accentColor: row.accent_color ?? '#C9A86A',
    bookingApprovalMode: row.booking_approval_mode ?? 'requires_approval',
    depositRequired: Boolean(row.deposit_required),
    depositPercentage: Number(row.deposit_percentage ?? 25),
    cancellationHours: Number(row.cancellation_hours ?? 24),
    instagram: row.instagram ?? undefined,
    website: row.website ?? undefined,
    amenities: Array.isArray(row.amenities) ? row.amenities : [],
    lookBusyMode: row.look_busy_mode ?? 'moderate',
    showScarcityBadge: Boolean(row.show_scarcity_badge),
    customWaiverTitle: row.custom_waiver_title ?? '',
    customWaiverText: row.custom_waiver_text ?? '',
    requireSignature: Boolean(row.require_signature),
    intakeFields,
    serviceConsentForms,
    micrositeTheme,
    licenseVerification,
    memberships,
    packages,
    giftCertificates,
    waitlist,
    rebookingIntervalDays,
    loyaltyProgram,
    reminderSettings,
  };
}

function mapBusinessToDb(b: BusinessProfile, ownerId: string) {
  return {
    id: b.id,
    owner_id: ownerId,
    name: b.name,
    handle: b.handle,
    tier: b.tier === 'solo_plus' ? 'solo' : b.tier,
    plan_price: b.planPrice,
    category: b.category,
    tagline: b.tagline,
    bio: b.bio,
    phone: b.phone,
    email: b.email,
    address: b.address,
    city: b.city,
    state: b.state,
    zip: b.zip,
    rating: b.rating,
    review_count: b.reviewCount,
    cover_image: b.coverImage,
    avatar: b.avatar,
    accent_color: b.accentColor,
    booking_approval_mode: b.bookingApprovalMode,
    deposit_required: b.depositRequired,
    deposit_percentage: b.depositPercentage,
    cancellation_hours: b.cancellationHours,
    instagram: b.instagram ?? null,
    website: b.website ?? null,
    amenities: b.amenities,
    look_busy_mode: b.lookBusyMode,
    show_scarcity_badge: b.showScarcityBadge,
    custom_waiver_title: b.customWaiverTitle,
    custom_waiver_text: b.customWaiverText,
    require_signature: b.requireSignature,
    intake_fields:
      (b.serviceConsentForms && b.serviceConsentForms.length > 0) ||
      b.micrositeTheme ||
      b.extraSeats ||
      b.licenseVerification ||
      (b.memberships && b.memberships.length > 0) ||
      (b.packages && b.packages.length > 0) ||
      (b.giftCertificates && b.giftCertificates.length > 0) ||
      (b.waitlist && b.waitlist.length > 0) ||
      b.rebookingIntervalDays ||
      b.loyaltyProgram ||
      b.reminderSettings
        ? {
            fields: b.intakeFields,
            serviceConsentForms: b.serviceConsentForms || [],
            micrositeTheme: b.micrositeTheme,
            extraSeats: b.extraSeats || 0,
            licenseVerification: b.licenseVerification,
            memberships: b.memberships || [],
            packages: b.packages || [],
            giftCertificates: b.giftCertificates || [],
            waitlist: b.waitlist || [],
            rebookingIntervalDays: b.rebookingIntervalDays || 28,
            loyaltyProgram: b.loyaltyProgram,
            reminderSettings: b.reminderSettings,
          }
        : b.intakeFields,
  };
}

function mapProviderFromDb(row: any): Provider {
  return {
    id: row.id,
    businessId: row.business_id,
    name: row.name,
    role: row.role,
    title: row.title ?? '',
    avatar: row.avatar ?? '',
    bio: row.bio ?? '',
    specialties: Array.isArray(row.specialties) ? row.specialties : [],
    commissionRate: Number(row.commission_rate ?? 100),
    boothRentFee: row.booth_rent_fee != null ? Number(row.booth_rent_fee) : undefined,
    scheduleSummary: row.schedule_summary ?? '',
    workingDays: Array.isArray(row.working_days) ? row.working_days : [],
  };
}

function mapProviderToDb(p: Provider) {
  return {
    id: p.id,
    business_id: p.businessId,
    name: p.name,
    role: p.role,
    title: p.title,
    avatar: p.avatar,
    bio: p.bio,
    specialties: p.specialties,
    commission_rate: p.commissionRate,
    booth_rent_fee: p.boothRentFee ?? null,
    schedule_summary: p.scheduleSummary,
    working_days: p.workingDays,
  };
}

function mapServiceFromDb(row: any): Service {
  return {
    id: row.id,
    businessId: row.business_id,
    name: row.name,
    category: row.category,
    durationMinutes: Number(row.duration_minutes),
    bufferMinutes: Number(row.buffer_minutes ?? 0),
    price: Number(row.price),
    depositAmount: Number(row.deposit_amount ?? 0),
    description: row.description ?? '',
    providerIds: Array.isArray(row.provider_ids) ? row.provider_ids : [],
    popular: Boolean(row.popular),
  };
}

function mapServiceToDb(s: Service) {
  return {
    id: s.id,
    business_id: s.businessId,
    name: s.name,
    category: s.category,
    duration_minutes: s.durationMinutes,
    buffer_minutes: s.bufferMinutes,
    price: s.price,
    deposit_amount: s.depositAmount,
    description: s.description,
    provider_ids: s.providerIds,
    popular: Boolean(s.popular),
  };
}

function mapClientFromDb(row: any): Client {
  const rawTags = row.tags;
  const tags = Array.isArray(rawTags)
    ? rawTags
    : Array.isArray(rawTags?.tags)
    ? rawTags.tags
    : [];
  const treatmentRecords =
    !Array.isArray(rawTags) && Array.isArray(rawTags?.treatmentRecords)
      ? rawTags.treatmentRecords
      : [];

  const ownerProviderId =
    !Array.isArray(rawTags) && typeof rawTags?.ownerProviderId === 'string'
      ? rawTags.ownerProviderId
      : undefined;

  return {
    id: row.id,
    businessId: row.business_id,
    ownerProviderId,
    name: row.name,
    email: row.email ?? '',
    phone: row.phone ?? '',
    avatar: row.avatar ?? undefined,
    tags,
    formulaNotes: row.formula_notes ?? '',
    allergies: row.allergies ?? undefined,
    totalSpend: Number(row.total_spend ?? 0),
    totalVisits: Number(row.total_visits ?? 0),
    lastVisitDate: row.last_visit_date ?? '',
    intakeFormCompleted: Boolean(row.intake_form_completed),
    treatmentRecords,
  };
}

function mapClientToDb(c: Client) {
  return {
    id: c.id,
    business_id: c.businessId,
    name: c.name,
    email: c.email,
    phone: c.phone,
    avatar: c.avatar ?? null,
    tags:
      (c.treatmentRecords && c.treatmentRecords.length > 0) || c.ownerProviderId
        ? {
            tags: c.tags,
            treatmentRecords: c.treatmentRecords || [],
            ownerProviderId: c.ownerProviderId,
          }
        : c.tags,
    formula_notes: c.formulaNotes,
    allergies: c.allergies ?? null,
    total_spend: c.totalSpend,
    total_visits: c.totalVisits,
    last_visit_date: c.lastVisitDate,
    intake_form_completed: c.intakeFormCompleted,
  };
}

function mapAppointmentFromDb(row: any): Appointment {
  return {
    id: row.id,
    businessId: row.business_id,
    providerId: row.provider_id,
    providerName: row.provider_name,
    clientId: row.client_id,
    clientName: row.client_name,
    clientEmail: row.client_email ?? '',
    clientPhone: row.client_phone ?? '',
    serviceIds: Array.isArray(row.service_ids) ? row.service_ids : [],
    serviceNames: Array.isArray(row.service_names) ? row.service_names : [],
    date: row.date,
    startTime: row.start_time,
    endTime: row.end_time,
    durationMinutes: Number(row.duration_minutes),
    totalPrice: Number(row.total_price),
    depositPaid: Number(row.deposit_paid ?? 0),
    status: row.status,
    notes: row.notes ?? undefined,
    declineReason: row.decline_reason ?? undefined,
    intakeFormAnswers: row.intake_form_answers ?? undefined,
    createdAt: row.created_at ?? new Date().toISOString(),
  };
}

function mapAppointmentToDb(a: Appointment) {
  return {
    id: a.id,
    business_id: a.businessId,
    provider_id: a.providerId,
    provider_name: a.providerName,
    client_id: a.clientId,
    client_name: a.clientName,
    client_email: a.clientEmail,
    client_phone: a.clientPhone,
    service_ids: a.serviceIds,
    service_names: a.serviceNames,
    date: a.date,
    start_time: a.startTime,
    end_time: a.endTime,
    duration_minutes: a.durationMinutes,
    total_price: a.totalPrice,
    deposit_paid: a.depositPaid,
    status: a.status,
    notes: a.notes ?? null,
    decline_reason: a.declineReason ?? null,
    intake_form_answers: a.intakeFormAnswers ?? null,
  };
}

function mapProductFromDb(row: any): RetailProduct {
  return {
    id: row.id,
    businessId: row.business_id,
    name: row.name,
    category: row.category,
    price: Number(row.price),
    cost: Number(row.cost ?? 0),
    stock: Number(row.stock ?? 0),
    sku: row.sku ?? '',
  };
}

function mapProductToDb(p: RetailProduct) {
  return {
    id: p.id,
    business_id: p.businessId,
    name: p.name,
    category: p.category,
    price: p.price,
    cost: p.cost,
    stock: p.stock,
    sku: p.sku,
  };
}

function mapTransactionFromDb(row: any): Transaction {
  return {
    id: row.id,
    businessId: row.business_id,
    appointmentId: row.appointment_id ?? undefined,
    clientName: row.client_name,
    date: row.date,
    subtotal: Number(row.subtotal),
    tipPercentage: Number(row.tip_percentage ?? 0),
    tipAmount: Number(row.tip_amount ?? 0),
    tax: Number(row.tax ?? 0),
    total: Number(row.total),
    paymentMethod: row.payment_method,
    items: Array.isArray(row.items) ? row.items : [],
    receiptNumber: row.receipt_number,
  };
}

function mapTransactionToDb(t: Transaction) {
  return {
    id: t.id,
    business_id: t.businessId,
    appointment_id: t.appointmentId ?? null,
    client_name: t.clientName,
    date: t.date,
    subtotal: t.subtotal,
    tip_percentage: t.tipPercentage,
    tip_amount: t.tipAmount,
    tax: t.tax,
    total: t.total,
    payment_method: t.paymentMethod,
    items: t.items,
    receipt_number: t.receiptNumber,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

function requireClient() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
  }
  return supabase;
}

// ----------------------------------------------------------------------------
// Cloud Storage Service
// ----------------------------------------------------------------------------

class SupabaseStorageService {
  async getBusinesses(ownerId?: string): Promise<BusinessProfile[]> {
    const client = requireClient();
    let query = client.from('businesses').select('*').order('created_at', { ascending: false });
    if (ownerId) {
      query = query.eq('owner_id', ownerId);
    }
    const { data, error } = await query;
    if (error) throw error;
    return (data ?? []).map(mapBusinessFromDb);
  }

  async addBusiness(biz: BusinessProfile, ownerId: string): Promise<BusinessProfile> {
    const client = requireClient();
    const { data, error } = await client
      .from('businesses')
      .insert(mapBusinessToDb(biz, ownerId))
      .select()
      .single();
    if (error) throw error;

    // Seed a default owner provider & starter service so the new dashboard is immediately usable
    const ownerProvider: Provider = {
      id: `prov_${Date.now()}`,
      businessId: biz.id,
      name: biz.name,
      role: 'owner',
      title: 'Founder & Lead Specialist',
      avatar: biz.avatar,
      bio: biz.bio,
      specialties: [biz.category],
      commissionRate: 100,
      scheduleSummary: 'Tue–Sat, 9 AM – 6 PM',
      workingDays: ['Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    };
    await client.from('providers').insert(mapProviderToDb(ownerProvider));

    const starterService: Service = {
      id: `srv_${Date.now()}`,
      businessId: biz.id,
      name: 'Signature Consultation & Treatment',
      category: biz.category,
      durationMinutes: 60,
      bufferMinutes: 15,
      price: 120,
      depositAmount: biz.depositRequired ? Math.round(120 * (biz.depositPercentage / 100)) : 0,
      description: 'Customized session tailored to your goals.',
      providerIds: [ownerProvider.id],
      popular: true,
    };
    await client.from('services').insert(mapServiceToDb(starterService));

    return mapBusinessFromDb(data);
  }

  async updateBusiness(biz: BusinessProfile, ownerId: string): Promise<void> {
    const client = requireClient();
    const { error } = await client
      .from('businesses')
      .update(mapBusinessToDb(biz, ownerId))
      .eq('id', biz.id);
    if (error) throw error;
  }

  async getProviders(businessId?: string): Promise<Provider[]> {
    const client = requireClient();
    let query = client.from('providers').select('*');
    if (businessId) query = query.eq('business_id', businessId);
    const { data, error } = await query;
    if (error) throw error;
    return (data ?? []).map(mapProviderFromDb);
  }

  async saveProvider(provider: Provider): Promise<void> {
    const client = requireClient();
    const { error } = await client.from('providers').upsert(mapProviderToDb(provider));
    if (error) throw error;
  }

  async getServices(businessId?: string): Promise<Service[]> {
    const client = requireClient();
    let query = client.from('services').select('*').order('created_at', { ascending: true });
    if (businessId) query = query.eq('business_id', businessId);
    const { data, error } = await query;
    if (error) throw error;
    return (data ?? []).map(mapServiceFromDb);
  }

  async addService(service: Service): Promise<void> {
    const client = requireClient();
    const { error } = await client.from('services').insert(mapServiceToDb(service));
    if (error) throw error;
  }

  async updateService(service: Service): Promise<void> {
    const client = requireClient();
    const { error } = await client
      .from('services')
      .update(mapServiceToDb(service))
      .eq('id', service.id);
    if (error) throw error;
  }

  async deleteService(serviceId: string): Promise<void> {
    const client = requireClient();
    const { error } = await client.from('services').delete().eq('id', serviceId);
    if (error) throw error;
  }

  async getAppointments(businessId?: string): Promise<Appointment[]> {
    const client = requireClient();
    let query = client.from('appointments').select('*').order('created_at', { ascending: false });
    if (businessId) query = query.eq('business_id', businessId);
    const { data, error } = await query;
    if (error) throw error;
    return (data ?? []).map(mapAppointmentFromDb);
  }

  async createAppointment(apt: Appointment): Promise<void> {
    const client = requireClient();
    const { error } = await client.from('appointments').insert(mapAppointmentToDb(apt));
    if (error) {
      if (error.code === '23505') {
        throw new Error('That time slot was just booked. Please choose another time.');
      }
      throw error;
    }
  }

  async getBookedSlots(
    businessId: string
  ): Promise<{ providerId: string; date: string; startTime: string; endTime: string; durationMinutes: number }[]> {
    const client = requireClient();
    const { data, error } = await client.rpc('get_booked_slots', { p_business_id: businessId });
    if (error) throw error;
    return (data ?? []).map((r: { provider_id: string; date: string; start_time: string; end_time: string; duration_minutes: number }) => ({
      providerId: r.provider_id,
      date: r.date,
      startTime: r.start_time,
      endTime: r.end_time,
      durationMinutes: Number(r.duration_minutes ?? 60),
    }));
  }

  async createPublicBooking(apt: Appointment): Promise<Appointment> {
    const client = requireClient();
    const { data, error } = await client.rpc('create_public_booking', {
      p_id: apt.id,
      p_business_id: apt.businessId,
      p_provider_id: apt.providerId,
      p_provider_name: apt.providerName,
      p_client_id: apt.clientId,
      p_client_name: apt.clientName,
      p_client_email: apt.clientEmail,
      p_client_phone: apt.clientPhone,
      p_service_ids: apt.serviceIds,
      p_service_names: apt.serviceNames,
      p_date: apt.date,
      p_start_time: apt.startTime,
      p_end_time: apt.endTime,
      p_duration_minutes: apt.durationMinutes,
      p_total_price: apt.totalPrice,
      p_deposit_paid: apt.depositPaid,
      p_notes: apt.notes ?? null,
      p_intake_form_answers: apt.intakeFormAnswers ?? null,
    });
    if (error) {
      if (error.code === '23505') {
        throw new Error('That time slot was just taken. Please pick another available time.');
      }
      throw error;
    }
    return mapAppointmentFromDb(data);
  }

  async updateAppointmentStatus(
    appointmentId: string,
    status: AppointmentStatus,
    declineReason?: string
  ): Promise<void> {
    const client = requireClient();
    const patch: Record<string, unknown> = { status };
    if (declineReason !== undefined) patch.decline_reason = declineReason;
    const { error } = await client.from('appointments').update(patch).eq('id', appointmentId);
    if (error) throw error;
  }

  async getClients(businessId?: string): Promise<Client[]> {
    const client = requireClient();
    let query = client.from('clients').select('*').order('created_at', { ascending: false });
    if (businessId) query = query.eq('business_id', businessId);
    const { data, error } = await query;
    if (error) throw error;
    return (data ?? []).map(mapClientFromDb);
  }

  async saveClient(c: Client): Promise<void> {
    const client = requireClient();
    const { error } = await client.from('clients').upsert(mapClientToDb(c));
    if (error) throw error;
  }

  async getProducts(businessId?: string): Promise<RetailProduct[]> {
    const client = requireClient();
    let query = client.from('products').select('*').order('created_at', { ascending: false });
    if (businessId) query = query.eq('business_id', businessId);
    const { data, error } = await query;
    if (error) throw error;
    return (data ?? []).map(mapProductFromDb);
  }

  async saveProduct(product: RetailProduct): Promise<void> {
    const client = requireClient();
    const { error } = await client.from('products').upsert(mapProductToDb(product));
    if (error) throw error;
  }

  async deleteProduct(productId: string): Promise<void> {
    const client = requireClient();
    const { error } = await client.from('products').delete().eq('id', productId);
    if (error) throw error;
  }

  async getTransactions(businessId?: string): Promise<Transaction[]> {
    const client = requireClient();
    let query = client.from('transactions').select('*').order('created_at', { ascending: false });
    if (businessId) query = query.eq('business_id', businessId);
    const { data, error } = await query;
    if (error) throw error;
    return (data ?? []).map(mapTransactionFromDb);
  }

  async recordTransaction(tx: Transaction): Promise<void> {
    const client = requireClient();
    const { error } = await client.from('transactions').insert(mapTransactionToDb(tx));
    if (error) throw error;
  }
}

export const supabaseStorageService = new SupabaseStorageService();
