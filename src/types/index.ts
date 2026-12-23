export type PlanTier = 'solo' | 'solo_plus' | 'salon';

export type LookBusyMode = 'off' | 'conservative' | 'moderate' | 'aggressive';

export interface IntakeFormField {
  id: string;
  label: string;
  type: 'text' | 'textarea' | 'select' | 'checkbox';
  options?: string[];
  required: boolean;
  enabled: boolean;
}

export interface ServiceConsentForm {
  id: string;
  title: string;
  serviceIds: string[];
  waiverText: string;
  requireSignature: boolean;
  questions: IntakeFormField[];
}

export type MicrositePreset =
  | 'upscale'
  | 'funky'
  | 'trendy'
  | 'basic'
  | 'custom';

export type MicrositeFont =
  | 'editorial'
  | 'modern'
  | 'luxury_serif'
  | 'architectural';

export interface MicrositeTheme {
  preset: MicrositePreset;
  backgroundColor: string;
  cardColor: string;
  textColor: string;
  accentColor: string;
  fontStyle: MicrositeFont;
}

export type LicenseVerificationStatus = 'pending_review' | 'verified';

export interface ProfessionalLicense {
  licenseType: string;
  licenseNumber: string;
  issuingState: string;
  expirationDate: string;
  documentName?: string;
  documentDataUrl?: string;
  status: LicenseVerificationStatus;
  submittedAt: string;
}

export interface MembershipPlan {
  id: string;
  name: string;
  monthlyPrice: number;
  billingCycle: 'monthly' | 'quarterly' | 'annual';
  includedCreditsPerCycle: number;
  discountPercentage: number;
  perks: string;
  activeMembers: number;
  enabled: boolean;
}

export interface ServicePackage {
  id: string;
  name: string;
  serviceName: string;
  totalSessions: number;
  packagePrice: number;
  regularPrice: number;
  expirationDays: number;
  activeHolders: number;
  enabled: boolean;
}

export interface GiftCertificate {
  id: string;
  code: string;
  recipientName: string;
  recipientEmail?: string;
  purchaserName: string;
  originalAmount: number;
  remainingBalance: number;
  issuedDate: string;
  expiresDate?: string;
  status: 'active' | 'redeemed' | 'expired';
  note?: string;
}

export interface WaitlistEntry {
  id: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  serviceName: string;
  preferredDate: string; // YYYY-MM-DD
  preferredWindow: 'any' | 'morning' | 'afternoon' | 'evening';
  status: 'waiting' | 'notified' | 'booked';
  createdAt: string;
}

export interface LoyaltyProgramConfig {
  enabled: boolean;
  pointsPerDollar: number;
  rewardThresholdPoints: number;
  rewardValueDollars: number;
  referralEnabled: boolean;
  referrerRewardDollars: number;
  refereeDiscountDollars: number;
  referralsCompleted: number;
}

export interface ReminderSettings {
  emailConfirmations: boolean;
  smsConfirmations: boolean;
  email24hReminder: boolean;
  sms24hReminder: boolean;
  sms2hReminder: boolean;
  smsTemplate: string;
  emailSubject: string;
}

export interface BusinessProfile {
  id: string;
  name: string;
  handle: string;
  tier: PlanTier;
  planPrice: number; // 39.99, 54.99/69.99 (solo + $15/pro), or 89.99
  extraSeats?: number; // 1 or 2 additional pros on solo_plus tier
  category: string;
  tagline: string;
  bio: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  rating: number;
  reviewCount: number;
  coverImage: string;
  avatar: string;
  accentColor: string;
  bookingApprovalMode: 'instant' | 'requires_approval';
  depositRequired: boolean;
  depositPercentage: number;
  cancellationHours: number;
  instagram?: string;
  website?: string;
  amenities: string[];

  // Full Book Mode™ / Strategic Scheduling Slot Pacing
  lookBusyMode: LookBusyMode;
  showScarcityBadge: boolean; // e.g. "Only 2 slots remaining today!"

  // Customizable Forms & Waivers
  customWaiverTitle: string;
  customWaiverText: string;
  requireSignature: boolean;
  intakeFields: IntakeFormField[];
  serviceConsentForms?: ServiceConsentForm[];

  // Customizable Booking Microsite Theme & Typography
  micrositeTheme?: MicrositeTheme;

  // Professional License Verification
  licenseVerification?: ProfessionalLicense;

  // Memberships, Packages & Gift Certificates
  memberships?: MembershipPlan[];
  packages?: ServicePackage[];
  giftCertificates?: GiftCertificate[];

  // Automated Waitlist & Rebooking Reminders
  waitlist?: WaitlistEntry[];
  rebookingIntervalDays?: number; // default 28 days (4 weeks)

  // Client Loyalty & Referral Program
  loyaltyProgram?: LoyaltyProgramConfig;

  // Automated SMS & Email Appointment Reminders
  reminderSettings?: ReminderSettings;
}

export type ProviderRole = 'owner' | 'manager' | 'staff' | 'booth_renter';

export interface Provider {
  id: string;
  businessId: string;
  name: string;
  role: ProviderRole;
  title: string;
  avatar: string;
  bio: string;
  specialties: string[];
  commissionRate: number; // e.g. 60 for 60%, 0 for booth renter
  boothRentFee?: number; // e.g. 250 / week
  scheduleSummary: string;
  workingDays: string[];
  email?: string;
  isolateData?: boolean; // true by default for booth_renter
}

export interface Service {
  id: string;
  businessId: string;
  name: string;
  category: string;
  durationMinutes: number;
  bufferMinutes: number;
  price: number;
  depositAmount: number;
  description: string;
  providerIds: string[];
  popular?: boolean;
}

export type AppointmentStatus =
  | 'pending_approval'
  | 'confirmed'
  | 'arrived'
  | 'in_service'
  | 'completed'
  | 'declined'
  | 'cancelled';

export interface Appointment {
  id: string;
  businessId: string;
  providerId: string;
  providerName: string;
  clientId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  serviceIds: string[];
  serviceNames: string[];
  date: string; // YYYY-MM-DD
  startTime: string; // e.g. "10:00 AM"
  endTime: string;
  durationMinutes: number;
  totalPrice: number;
  depositPaid: number;
  status: AppointmentStatus;
  notes?: string;
  declineReason?: string;
  intakeFormAnswers?: Record<string, any>;
  createdAt: string;
}

export interface TreatmentPhoto {
  id: string;
  url: string;
  label: 'before' | 'after' | 'healed' | 'reference';
  caption?: string;
  takenAt: string;
}

export interface TreatmentRecord {
  id: string;
  date: string;
  serviceName: string;
  providerName?: string;
  productsUsed: string;
  technicalNotes: string;
  aftercareNotes?: string;
  followUpDate?: string;
  photos: TreatmentPhoto[];
}

export interface Client {
  id: string;
  businessId: string;
  ownerProviderId?: string; // locks client to an isolated booth renter
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  tags: string[];
  formulaNotes: string;
  allergies?: string;
  totalSpend: number;
  totalVisits: number;
  lastVisitDate: string;
  lastRebookingReminderAt?: string;
  intakeFormCompleted: boolean;
  treatmentRecords?: TreatmentRecord[];
}

export interface RetailProduct {
  id: string;
  businessId: string;
  name: string;
  category: string;
  price: number;
  cost: number;
  stock: number;
  sku: string;
}

export type TipChoice = 0 | 18 | 20 | 25 | 'custom';

export interface Transaction {
  id: string;
  businessId: string;
  appointmentId?: string;
  providerId?: string; // associates earnings with a provider / booth renter
  clientName: string;
  date: string;
  subtotal: number;
  tipPercentage: number;
  tipAmount: number;
  tax: number;
  total: number;
  paymentMethod: 'card' | 'cash' | 'apple_pay' | 'card_on_file';
  items: {
    name: string;
    type: 'service' | 'retail';
    price: number;
    quantity: number;
  }[];
  receiptNumber: string;
}

export type ActiveRole =
  | 'public_marketing'
  | 'solo_dashboard'
  | 'salon_dashboard'
  | 'client_booking'
  | 'marketplace';
