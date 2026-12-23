import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  CheckCircle2,
  ChevronRight,
  ArrowLeft,
  MapPin,
  Phone,
  Star,
  FileCheck2,
  FileSignature,
  Sparkles,
  Flame,
  User,
  ShieldCheck,
  Filter,
  Palette,
  Type,
  X
} from 'lucide-react';
import { BusinessProfile, Service, Provider, Appointment, MicrositeFont, MicrositeTheme, WaitlistEntry } from '../../types';
import { computeEndTime, findConflictingSlot, BookedSlotWindow } from '../../lib/scheduling';
import { MICROSITE_FONTS, MICROSITE_PRESETS, resolveMicrositeTheme, isLightHex } from '../../lib/micrositeThemes';
import { supabaseStorageService } from '../../services/supabaseStorage';

interface Props {
  business: BusinessProfile;
  services: Service[];
  providers: Provider[];
  existingAppointments?: Appointment[];
  isCloudMode?: boolean;
  canCustomizeTheme?: boolean;
  onUpdateBusiness?: (updated: BusinessProfile) => void;
  onBookAppointment: (appointment: Appointment) => void;
  onBackToDirectory?: () => void;
}

export const BookingMicrosite: React.FC<Props> = ({
  business,
  services,
  providers,
  existingAppointments = [],
  isCloudMode = false,
  canCustomizeTheme = false,
  onUpdateBusiness,
  onBookAppointment,
  onBackToDirectory
}) => {
  const [showThemeDrawer, setShowThemeDrawer] = useState(false);
  const [liveTheme, setLiveTheme] = useState<MicrositeTheme>(() =>
    resolveMicrositeTheme(business.micrositeTheme, business.accentColor)
  );

  useEffect(() => {
    setLiveTheme(resolveMicrositeTheme(business.micrositeTheme, business.accentColor));
  }, [business.id, business.micrositeTheme, business.accentColor]);

  const applyThemePatch = (patch: Partial<MicrositeTheme>) => {
    const next: MicrositeTheme = { ...liveTheme, ...patch };
    setLiveTheme(next);
    if (onUpdateBusiness) {
      onUpdateBusiness({
        ...business,
        accentColor: next.accentColor,
        micrositeTheme: next,
      });
    }
  };

  const activeFont = MICROSITE_FONTS[liveTheme.fontStyle] || MICROSITE_FONTS.editorial;
  const lightBg = isLightHex(liveTheme.backgroundColor);
  const lightCard = isLightHex(liveTheme.cardColor);
  const lightAccent = isLightHex(liveTheme.accentColor);
  const subtleBorder = lightCard ? 'rgba(18, 18, 20, 0.10)' : 'rgba(245, 241, 232, 0.12)';
  const recessedBg = lightCard ? 'rgba(18, 18, 20, 0.04)' : 'rgba(255, 255, 255, 0.04)';
  const accentTextColor = lightAccent ? '#0A0A0B' : '#FFFFFF';
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedService, setSelectedService] = useState<Service>(services[0]);
  const [selectedProvider, setSelectedProvider] = useState<Provider | undefined>(providers[0]);
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [selectedTime, setSelectedTime] = useState('11:00 AM');
  const [qualificationFilters, setQualificationFilters] = useState<string[]>([]);
  const [hoursFilter, setHoursFilter] = useState<'any' | 'morning' | 'afternoon' | 'evening'>('any');
  const [onlyAvailableOnDate, setOnlyAvailableOnDate] = useState<boolean>(true);

  const toggleQualification = (qual: string) => {
    if (qual === 'All') {
      setQualificationFilters([]);
      return;
    }
    setQualificationFilters((prev) =>
      prev.includes(qual) ? prev.filter((q) => q !== qual) : [...prev, qual]
    );
  };

  // Client form states
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientNotes, setClientNotes] = useState('');
  const [signature, setSignature] = useState('');
  const [agreePolicy, setAgreePolicy] = useState(false);
  const [dynamicAnswers, setDynamicAnswers] = useState<Record<string, any>>({});
  const [submittedApt, setSubmittedApt] = useState<Appointment | null>(null);
  const [showWaitlistForm, setShowWaitlistForm] = useState(false);
  const [wlName, setWlName] = useState('');
  const [wlEmail, setWlEmail] = useState('');
  const [wlPhone, setWlPhone] = useState('');
  const [wlJoined, setWlJoined] = useState(false);
  const [cloudBookedSlots, setCloudBookedSlots] = useState<BookedSlotWindow[]>([]);

  const handleJoinWaitlist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wlName.trim() || !wlPhone.trim()) return;
    const entry: WaitlistEntry = {
      id: `wl_${Date.now()}`,
      clientName: wlName.trim(),
      clientEmail: wlEmail.trim() || 'waitlist@client.com',
      clientPhone: wlPhone.trim(),
      serviceName: selectedService?.name || 'Studio Service',
      preferredDate: selectedDate,
      preferredWindow: hoursFilter,
      status: 'waiting',
      createdAt: new Date().toISOString()
    };
    if (onUpdateBusiness) {
      onUpdateBusiness({
        ...business,
        waitlist: [entry, ...(business.waitlist || [])]
      });
    }
    setWlJoined(true);
    setWlName('');
    setWlEmail('');
    setWlPhone('');
  };

  // Fetch live booked slots from Supabase RPC (returns timestamps only, zero PII)
  useEffect(() => {
    if (!isCloudMode) {
      setCloudBookedSlots([]);
      return;
    }
    let active = true;
    supabaseStorageService
      .getBookedSlots(business.id)
      .then((slots) => {
        if (active) setCloudBookedSlots(slots);
      })
      .catch(() => {
        if (active) setCloudBookedSlots([]);
      });
    return () => {
      active = false;
    };
  }, [business.id, isCloudMode, submittedApt]);

  const activeBookedSlots: BookedSlotWindow[] = useMemo(() => {
    if (isCloudMode && cloudBookedSlots.length > 0) return cloudBookedSlots;
    return existingAppointments
      .filter((a) => a.businessId === business.id && a.status !== 'cancelled' && a.status !== 'declined')
      .map((a) => ({
        providerId: a.providerId,
        date: a.date,
        startTime: a.startTime,
        endTime: a.endTime,
        durationMinutes: a.durationMinutes,
      }));
  }, [isCloudMode, cloudBookedSlots, existingAppointments, business.id]);

  // Helpers for matching day-of-week & provider working hours
  const getDayNamesForDate = (dateStr: string) => {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1);
    const full = dt.toLocaleDateString('en-US', { weekday: 'long' });
    const short = dt.toLocaleDateString('en-US', { weekday: 'short' });
    return { full, short };
  };

  const parseTimeToMinutes = (label: string): number => {
    const match = label.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/i);
    if (!match) return 0;
    let h = parseInt(match[1], 10);
    const mins = parseInt(match[2] || '0', 10);
    const period = match[3].toUpperCase();
    if (period === 'PM' && h !== 12) h += 12;
    if (period === 'AM' && h === 12) h = 0;
    return h * 60 + mins;
  };

  const getProviderHourRange = (prov?: Provider): { start: number; end: number } => {
    if (!prov?.scheduleSummary) return { start: 9 * 60, end: 18 * 60 };
    const matches = prov.scheduleSummary.match(/\d{1,2}(?::\d{2})?\s*(?:AM|PM)/gi);
    if (matches && matches.length >= 2) {
      return {
        start: parseTimeToMinutes(matches[0]),
        end: parseTimeToMinutes(matches[1]),
      };
    }
    return { start: 9 * 60, end: 18 * 60 };
  };

  const isProviderWorkingOnDate = (prov: Provider, dateStr: string): boolean => {
    if (!prov.workingDays || prov.workingDays.length === 0) return true;
    const { full, short } = getDayNamesForDate(dateStr);
    return prov.workingDays.some(
      (day) =>
        day.toLowerCase() === full.toLowerCase() ||
        day.toLowerCase() === short.toLowerCase()
    );
  };

  // 1. Filter providers qualified for the selected service
  const serviceQualifiedProviders = useMemo(() => {
    if (!selectedService?.providerIds || selectedService.providerIds.length === 0) {
      return providers;
    }
    const matched = providers.filter((p) => selectedService.providerIds.includes(p.id));
    return matched.length > 0 ? matched : providers;
  }, [providers, selectedService]);

  // Collect unique qualifications/specialties among service-qualified providers
  const availableQualifications = useMemo(() => {
    const set = new Set<string>();
    serviceQualifiedProviders.forEach((p) => {
      p.specialties?.forEach((s) => set.add(s));
    });
    return ['All', ...Array.from(set)];
  }, [serviceQualifiedProviders]);

  // 2. Apply qualification (multi-select) + working day + hours window filters
  const filteredProviders = useMemo(() => {
    return serviceQualifiedProviders.filter((prov) => {
      // Qualification / specialty match (matches if provider has ANY of the selected qualifications)
      if (
        qualificationFilters.length > 0 &&
        !qualificationFilters.some((qf) =>
          prov.specialties?.some((s) => s.toLowerCase() === qf.toLowerCase())
        )
      ) {
        return false;
      }

      // Working day match
      if (onlyAvailableOnDate && !isProviderWorkingOnDate(prov, selectedDate)) {
        return false;
      }

      // Hours-of-day match
      const { start, end } = getProviderHourRange(prov);
      if (hoursFilter === 'morning' && start >= 12 * 60) return false;
      if (hoursFilter === 'afternoon' && (end <= 12 * 60 || start >= 17 * 60)) return false;
      if (hoursFilter === 'evening' && end <= 17 * 60) return false;

      return true;
    });
  }, [serviceQualifiedProviders, qualificationFilters, onlyAvailableOnDate, selectedDate, hoursFilter]);

  // Keep selectedProvider synced with filteredProviders
  useEffect(() => {
    if (filteredProviders.length === 0) {
      setSelectedProvider(undefined);
    } else if (!selectedProvider || !filteredProviders.some((p) => p.id === selectedProvider.id)) {
      setSelectedProvider(filteredProviders[0]);
    }
  }, [filteredProviders, selectedProvider]);

  // Reset qualification filters when service changes
  useEffect(() => {
    setQualificationFilters([]);
  }, [selectedService]);

  // Raw slots across the day (filtered to the chosen provider's working hours)
  const allDaySlots = [
    '09:00 AM',
    '10:00 AM',
    '11:00 AM',
    '12:00 PM',
    '01:00 PM',
    '02:00 PM',
    '03:00 PM',
    '04:00 PM',
    '05:00 PM',
    '06:00 PM'
  ];

  // Full Book Mode™ Strategic Scheduling + Provider Hours Filtering
  const getVisibleSlots = () => {
    const { start, end } = getProviderHourRange(selectedProvider);
    let slots = allDaySlots.filter((slot) => {
      const mins = parseTimeToMinutes(slot);
      return mins >= start && mins < end;
    });

    if (hoursFilter === 'morning') {
      slots = slots.filter((s) => parseTimeToMinutes(s) < 12 * 60);
    } else if (hoursFilter === 'afternoon') {
      slots = slots.filter((s) => {
        const m = parseTimeToMinutes(s);
        return m >= 12 * 60 && m < 17 * 60;
      });
    } else if (hoursFilter === 'evening') {
      slots = slots.filter((s) => parseTimeToMinutes(s) >= 17 * 60);
    }

    const mode = business.lookBusyMode || 'off';
    if (mode === 'off') {
      return slots;
    }
    if (mode === 'conservative') {
      return slots.filter((_, idx) => idx % 3 !== 1);
    }
    if (mode === 'moderate') {
      return slots.filter((_, idx) => idx % 2 === 0);
    }
    if (mode === 'aggressive') {
      return slots.filter((_, idx) => idx === 0 || idx === Math.floor(slots.length / 2) || idx === slots.length - 1);
    }
    return slots;
  };

  const visibleSlots = getVisibleSlots();

  const isSlotBooked = (slot: string): boolean => {
    const provId = selectedProvider?.id || providers[0]?.id;
    if (!provId || !selectedService) return false;
    return Boolean(
      findConflictingSlot(
        {
          providerId: provId,
          date: selectedDate,
          startTime: slot,
          durationMinutes: selectedService.durationMinutes,
          bufferMinutes: selectedService.bufferMinutes,
        },
        activeBookedSlots
      )
    );
  };

  const openBookableSlots = visibleSlots.filter((slot) => !isSlotBooked(slot));

  // Keep selectedTime valid & unbooked when slots or date change
  useEffect(() => {
    if (openBookableSlots.length > 0 && !openBookableSlots.includes(selectedTime)) {
      setSelectedTime(openBookableSlots[0]);
    }
  }, [openBookableSlots, selectedTime]);

  // Resolve service-specific digital consent form (falls back to studio default)
  const activeServiceConsent = useMemo(() => {
    if (!selectedService || !business.serviceConsentForms) return undefined;
    return business.serviceConsentForms.find((f) => f.serviceIds.includes(selectedService.id));
  }, [business.serviceConsentForms, selectedService]);

  const activeIntakeFields = activeServiceConsent
    ? activeServiceConsent.questions.filter((q) => q.enabled)
    : (business.intakeFields || []).filter((f) => f.enabled);

  const activeWaiverTitle =
    activeServiceConsent?.title || business.customWaiverTitle || 'Service & Liability Acknowledgment';

  const activeWaiverText =
    activeServiceConsent?.waiverText ||
    business.customWaiverText ||
    'I confirm that I have disclosed all active medical conditions, medications, and allergies truthfully.';

  const activeRequireSignature = activeServiceConsent
    ? activeServiceConsent.requireSignature
    : business.requireSignature !== false;

  const handleAnswerChange = (fieldId: string, value: any) => {
    setDynamicAnswers((prev) => ({ ...prev, [fieldId]: value }));
  };

  const handleSubmitBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !agreePolicy) return;

    const provId = selectedProvider?.id || providers[0]?.id || 'prov_default';

    // Final client-side conflict check (backed by Postgres unique index on submit)
    const conflict = findConflictingSlot(
      {
        providerId: provId,
        date: selectedDate,
        startTime: selectedTime,
        durationMinutes: selectedService.durationMinutes,
        bufferMinutes: selectedService.bufferMinutes,
      },
      activeBookedSlots
    );
    if (conflict) {
      alert('That time slot is no longer available. Please pick another open time.');
      setStep(2);
      return;
    }

    const newApt: Appointment = {
      id: `apt_${Date.now()}`,
      businessId: business.id,
      providerId: provId,
      providerName: selectedProvider?.name || providers[0]?.name || 'Staff Provider',
      clientId: `cl_${Date.now()}`,
      clientName: clientName.trim(),
      clientEmail: clientEmail.trim() || 'client@example.com',
      clientPhone: clientPhone.trim() || '(555) 000-0000',
      serviceIds: [selectedService.id],
      serviceNames: [selectedService.name],
      date: selectedDate,
      startTime: selectedTime,
      endTime: computeEndTime(selectedTime, selectedService.durationMinutes),
      durationMinutes: selectedService.durationMinutes,
      totalPrice: selectedService.price,
      depositPaid: business.depositRequired ? selectedService.depositAmount : 0,
      status: business.bookingApprovalMode === 'requires_approval' ? 'pending_approval' : 'confirmed',
      notes: clientNotes.trim() || undefined,
      intakeFormAnswers: {
        ...dynamicAnswers,
        consentFormId: activeServiceConsent?.id || 'studio_default',
        consentFormTitle: activeWaiverTitle,
        digitalSignature: signature.trim() || clientName.trim(),
        signedAt: new Date().toISOString()
      },
      createdAt: new Date().toISOString()
    };

    onBookAppointment(newApt);
    setSubmittedApt(newApt);
    setStep(4);
  };

  const handleDownloadIcs = () => {
    if (!submittedApt) return;
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//nextkept.//Booking Confirmation//EN
BEGIN:VEVENT
UID:${submittedApt.id}@nextkept.app
DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z
SUMMARY:${submittedApt.serviceNames.join(', ')} with ${submittedApt.providerName}
DESCRIPTION:Confirmed booking at ${business.name}. Address: ${business.address}, ${business.city}.
LOCATION:${business.address}, ${business.city}
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${business.name.replace(/\s+/g, '_')}_Appointment.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      className="min-h-screen pb-24 transition-colors duration-300"
      style={{
        backgroundColor: liveTheme.backgroundColor,
        color: liveTheme.textColor,
        fontFamily: activeFont.bodyFamily,
      }}
    >
      {/* Editorial Full-Bleed Cover Hero */}
      <div className="relative h-56 sm:h-72 md:h-88 w-full overflow-hidden">
        <img
          src={business.coverImage}
          alt={business.name}
          className="w-full h-full object-cover scale-[1.01]"
        />
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(to top, ${liveTheme.backgroundColor} 4%, ${liveTheme.backgroundColor}99 42%, rgba(0,0,0,0.35) 100%)`,
          }}
        />

        {/* Top Floating Controls */}
        <div className="absolute top-3 sm:top-5 left-3 sm:left-5 right-3 sm:right-5 z-20 flex items-center justify-between gap-2">
          {onBackToDirectory ? (
            <button
              onClick={onBackToDirectory}
              className="px-3 py-1.5 rounded-full bg-black/65 hover:bg-black/85 backdrop-blur-md text-[11px] sm:text-xs font-medium text-[#F5F1E8] border border-white/15 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Directory</span>
            </button>
          ) : (
            <div />
          )}

          {canCustomizeTheme && (
            <button
              type="button"
              onClick={() => setShowThemeDrawer((v) => !v)}
              className="px-3 sm:px-4 py-1.5 rounded-full bg-black/75 hover:bg-black backdrop-blur-md text-[11px] sm:text-xs font-bold text-[#F5F1E8] border border-[#C9A86A]/60 flex items-center gap-1.5 transition-all cursor-pointer shadow-lg"
            >
              <Palette className="w-3.5 h-3.5 text-[#C9A86A]" />
              <span className="hidden sm:inline">Customize Colors &amp; Fonts</span>
              <span className="sm:hidden">Customize</span>
            </button>
          )}
        </div>
      </div>

      {/* Live Inline Microsite Theme & Font Studio Drawer */}
      {canCustomizeTheme && showThemeDrawer && (
        <div className="max-w-3xl mx-auto px-4 -mt-32 mb-6 relative z-30">
          <div className="rounded-2xl bg-[#10261E]/95 backdrop-blur-xl border border-[#C9A86A]/50 p-5 shadow-2xl text-[#F5F1E8] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-[#C9A86A]" />
                <span className="text-xs font-bold uppercase tracking-wider text-[#C9A86A]">
                  Microsite Style Studio (Auto-Saves)
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowThemeDrawer(false)}
                className="text-white/60 hover:text-white p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(Object.keys(MICROSITE_PRESETS) as (keyof typeof MICROSITE_PRESETS)[]).map((key) => {
                const p = MICROSITE_PRESETS[key];
                const active = liveTheme.preset === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => applyThemePatch({ ...p.theme })}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      active ? 'border-[#C9A86A] bg-[#C9A86A]/15' : 'border-white/10 bg-[#0A0A0B]'
                    }`}
                  >
                    <div className="flex items-center gap-1 mb-1.5">
                      <span className="w-3.5 h-3.5 rounded-full border border-white/25" style={{ backgroundColor: p.theme.backgroundColor }} />
                      <span className="w-3.5 h-3.5 rounded-full border border-white/25" style={{ backgroundColor: p.theme.cardColor }} />
                      <span className="w-3.5 h-3.5 rounded-full border border-white/25" style={{ backgroundColor: p.theme.accentColor }} />
                    </div>
                    <p className="text-[11px] font-bold text-white">{p.label}</p>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
              {(
                [
                  { key: 'backgroundColor', label: 'Background' },
                  { key: 'cardColor', label: 'Cards' },
                  { key: 'textColor', label: 'Text' },
                  { key: 'accentColor', label: 'Accent' },
                ] as const
              ).map((c) => (
                <label key={c.key} className="flex items-center gap-2 bg-[#0A0A0B] border border-white/10 rounded-xl px-2.5 py-1.5 cursor-pointer">
                  <input
                    type="color"
                    value={liveTheme[c.key]}
                    onChange={(e) => applyThemePatch({ preset: 'custom', [c.key]: e.target.value })}
                    className="w-5 h-5 rounded bg-transparent cursor-pointer"
                  />
                  <span className="text-[#D8D1C5]">{c.label}</span>
                </label>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <Type className="w-3.5 h-3.5 text-[#C9A86A] mr-1" />
              {(Object.keys(MICROSITE_FONTS) as MicrositeFont[]).map((fk) => (
                <button
                  key={fk}
                  type="button"
                  onClick={() => applyThemePatch({ fontStyle: fk })}
                  className={`px-3 py-1.5 rounded-xl text-xs border transition-all cursor-pointer ${
                    liveTheme.fontStyle === fk
                      ? 'bg-[#C9A86A] text-[#0A0A0B] border-[#C9A86A] font-bold'
                      : 'bg-[#0A0A0B] text-[#D8D1C5] border-white/10 hover:border-white/30'
                  }`}
                  style={{ fontFamily: MICROSITE_FONTS[fk].headingFamily }}
                >
                  {MICROSITE_FONTS[fk].label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Container */}
      <div className={`max-w-3xl mx-auto px-4 ${showThemeDrawer ? 'mt-2' : '-mt-28'} relative z-10 space-y-6`}>
        {/* Editorial Studio Profile Header Card */}
        <div
          className="rounded-3xl p-6 md:p-8 shadow-2xl border flex flex-col md:flex-row items-center md:items-start gap-6 text-center md:text-left transition-colors"
          style={{
            backgroundColor: liveTheme.cardColor,
            borderColor: subtleBorder,
          }}
        >
          <img
            src={business.avatar}
            alt={business.name}
            className="w-24 h-24 md:w-28 md:h-28 rounded-2xl object-cover shadow-xl shrink-0 -mt-14 md:-mt-16"
            style={{ border: `2px solid ${liveTheme.accentColor}` }}
          />

          <div className="flex-1 space-y-2.5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
              <div>
                <p
                  className="text-[10px] font-bold uppercase tracking-[0.22em]"
                  style={{ color: liveTheme.accentColor }}
                >
                  {business.category}
                </p>
                <h1
                  className="text-3xl sm:text-4xl font-semibold tracking-tight mt-0.5"
                  style={{ fontFamily: activeFont.headingFamily, color: liveTheme.textColor }}
                >
                  {business.name}
                </h1>
              </div>

              <div
                className="inline-flex items-center justify-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full self-center md:self-auto border"
                style={{ backgroundColor: recessedBg, borderColor: subtleBorder }}
              >
                <Star className="w-3.5 h-3.5" style={{ fill: liveTheme.accentColor, color: liveTheme.accentColor }} />
                <span className="font-semibold">{business.rating}</span>
                <span className="opacity-60">({business.reviewCount})</span>
              </div>
            </div>

            <p className="text-xs sm:text-sm opacity-80 leading-relaxed max-w-xl">
              {business.bio}
            </p>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 text-xs opacity-75 pt-1">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" style={{ color: liveTheme.accentColor }} />
                {business.address}, {business.city}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Phone className="w-3.5 h-3.5" style={{ color: liveTheme.accentColor }} />
                {business.phone}
              </span>
              {business.licenseVerification?.licenseNumber && (
                <>
                  <span>•</span>
                  <span className="flex items-center gap-1 font-semibold" style={{ color: liveTheme.accentColor }}>
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Licensed ({business.licenseVerification.issuingState} #{business.licenseVerification.licenseNumber})
                  </span>
                </>
              )}
            </div>

            {business.amenities && business.amenities.length > 0 && (
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-1.5 pt-2">
                {business.amenities.map((amenity) => (
                  <span
                    key={amenity}
                    className="text-[10px] font-medium px-2.5 py-0.5 rounded-full border opacity-80"
                    style={{ backgroundColor: recessedBg, borderColor: subtleBorder }}
                  >
                    {amenity}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Editorial 4-Step Progress Bar */}
        <div className="grid grid-cols-4 gap-2 text-center text-xs">
          {[
            { num: 1, label: 'Service' },
            { num: 2, label: 'Time' },
            { num: 3, label: 'Consent' },
            { num: 4, label: 'Confirmed' }
          ].map((s) => {
            const isActive = step === s.num;
            const isDone = step > s.num;
            return (
              <div
                key={s.num}
                className="py-2.5 px-2 rounded-2xl transition-all border"
                style={{
                  backgroundColor: isActive ? liveTheme.cardColor : 'transparent',
                  borderColor: isActive ? liveTheme.accentColor : subtleBorder,
                  opacity: isActive || isDone ? 1 : 0.45,
                }}
              >
                <div className="flex items-center justify-center gap-1.5">
                  <span
                    className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold"
                    style={{
                      backgroundColor: isActive || isDone ? liveTheme.accentColor : recessedBg,
                      color: isActive || isDone ? accentTextColor : liveTheme.textColor,
                    }}
                  >
                    {isDone ? '✓' : `0${s.num}`}
                  </span>
                  <span className="font-semibold hidden sm:inline">{s.label}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* STEP 1: SERVICE MENU */}
        {step === 1 && (
          <div className="space-y-5">
            {/* Active Studio Memberships & Packages Showcase (if any enabled) */}
            {((business.memberships && business.memberships.some((m) => m.enabled)) ||
              (business.packages && business.packages.some((p) => p.enabled))) && (
              <div
                className="rounded-3xl border p-5 md:p-6 space-y-3 shadow-lg"
                style={{ backgroundColor: liveTheme.cardColor, borderColor: subtleBorder }}
              >
                <p
                  className="text-[10px] font-bold uppercase tracking-[0.2em]"
                  style={{ color: liveTheme.accentColor }}
                >
                  Memberships &amp; Multi-Session Packages
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(business.memberships || [])
                    .filter((m) => m.enabled)
                    .map((m) => (
                      <div
                        key={m.id}
                        className="p-4 rounded-2xl border space-y-1.5"
                        style={{ backgroundColor: recessedBg, borderColor: subtleBorder }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-sm" style={{ fontFamily: activeFont.headingFamily }}>
                            {m.name}
                          </span>
                          <span className="font-mono font-bold text-xs" style={{ color: liveTheme.accentColor }}>
                            ${m.monthlyPrice}/{m.billingCycle}
                          </span>
                        </div>
                        <p className="text-[11px] opacity-75">{m.perks}</p>
                      </div>
                    ))}
                  {(business.packages || [])
                    .filter((p) => p.enabled)
                    .map((p) => (
                      <div
                        key={p.id}
                        className="p-4 rounded-2xl border space-y-1.5"
                        style={{ backgroundColor: recessedBg, borderColor: subtleBorder }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-sm" style={{ fontFamily: activeFont.headingFamily }}>
                            {p.name}
                          </span>
                          <span className="font-mono font-bold text-xs" style={{ color: liveTheme.accentColor }}>
                            ${p.packagePrice} ({p.totalSessions}x)
                          </span>
                        </div>
                        <p className="text-[11px] opacity-75">
                          {p.serviceName} • Save ${Math.max(0, p.regularPrice - p.packagePrice)}
                        </p>
                      </div>
                    ))}
                </div>
              </div>
            )}

          <div
            className="rounded-3xl border p-6 md:p-8 space-y-5 shadow-xl transition-colors"
            style={{ backgroundColor: liveTheme.cardColor, borderColor: subtleBorder }}
          >
            <div
              className="flex justify-between items-center pb-4 border-b"
              style={{ borderColor: subtleBorder }}
            >
              <div>
                <h3
                  className="text-2xl font-semibold tracking-tight"
                  style={{ fontFamily: activeFont.headingFamily, color: liveTheme.textColor }}
                >
                  Select a Treatment
                </h3>
                <p className="text-xs opacity-65 mt-0.5">Choose a service to view live availability.</p>
              </div>
              <span
                className="text-xs font-mono px-3 py-1 rounded-full border opacity-80"
                style={{ backgroundColor: recessedBg, borderColor: subtleBorder }}
              >
                {services.length} Services
              </span>
            </div>

            <div className="space-y-3">
              {services.map((srv) => {
                const isSelected = selectedService?.id === srv.id;
                return (
                  <div
                    key={srv.id}
                    onClick={() => setSelectedService(srv)}
                    className="p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:-translate-y-0.5"
                    style={{
                      backgroundColor: isSelected ? recessedBg : 'transparent',
                      borderColor: isSelected ? liveTheme.accentColor : subtleBorder,
                      boxShadow: isSelected ? `0 0 0 1px ${liveTheme.accentColor}40` : undefined,
                    }}
                  >
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4
                          className="font-semibold text-base sm:text-lg"
                          style={{ fontFamily: activeFont.headingFamily, color: liveTheme.textColor }}
                        >
                          {srv.name}
                        </h4>
                        {srv.popular && (
                          <span
                            className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full"
                            style={{
                              backgroundColor: `${liveTheme.accentColor}22`,
                              color: liveTheme.accentColor,
                            }}
                          >
                            Most Requested
                          </span>
                        )}
                      </div>

                      <p className="text-xs opacity-75 leading-relaxed max-w-xl">{srv.description}</p>

                      <div className="flex items-center gap-2 text-xs opacity-60 pt-1 font-mono">
                        <Clock className="w-3.5 h-3.5" style={{ color: liveTheme.accentColor }} />
                        <span>{srv.durationMinutes} mins</span>
                        {business.depositRequired && (
                          <>
                            <span>•</span>
                            <span>Deposit: ${srv.depositAmount}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div
                      className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-0"
                      style={{ borderColor: subtleBorder }}
                    >
                      <span
                        className="text-xl font-semibold font-mono"
                        style={{ color: liveTheme.textColor }}
                      >
                        ${srv.price}
                      </span>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedService(srv);
                          setStep(2);
                        }}
                        className="px-5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm"
                        style={{
                          backgroundColor: isSelected ? liveTheme.accentColor : recessedBg,
                          color: isSelected ? accentTextColor : liveTheme.textColor,
                          border: `1px solid ${isSelected ? liveTheme.accentColor : subtleBorder}`,
                        }}
                      >
                        Select & Continue
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          </div>
        )}

        {/* STEP 2: PROVIDER & TIME SLOT */}
        {step === 2 && (
          <div className="bg-[#10261E] rounded-2xl border border-white/10 p-6 md:p-8 space-y-6 shadow-xl">
            <button
              onClick={() => setStep(1)}
              className="text-xs text-white/60 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Services
            </button>

            <div className="pb-4 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-bold text-white">Choose Date & Time</h3>
                <p className="text-xs text-white/60">
                  {selectedService.name} • ${selectedService.price} ({selectedService.durationMinutes} mins)
                </p>
              </div>
            </div>

            {/* Full Book Mode Open Slots Notice */}
            {business.showScarcityBadge && (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-between text-xs text-amber-200">
                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Curated Availability: <strong>{visibleSlots.length} open windows</strong> available for this date.</span>
                </div>
                <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 hidden sm:inline">
                  Open
                </span>
              </div>
            )}

            {/* Date Picker */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-white/80 uppercase tracking-wider block">
                  Select Date ({getDayNamesForDate(selectedDate).full})
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full bg-[#0C1B15] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#C9A86A]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-white/80 uppercase tracking-wider block">
                  Preferred Hours
                </label>
                <div className="grid grid-cols-4 gap-1 bg-[#0C1B15] p-1 rounded-xl border border-white/10 text-[11px]">
                  {(
                    [
                      { id: 'any', label: 'Any' },
                      { id: 'morning', label: 'AM' },
                      { id: 'afternoon', label: '12-5' },
                      { id: 'evening', label: '5PM+' }
                    ] as const
                  ).map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => setHoursFilter(h.id)}
                      className={`py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                        hoursFilter === h.id
                          ? 'bg-[#C9A86A] text-[#0A0A0B]'
                          : 'text-white/70 hover:text-white'
                      }`}
                    >
                      {h.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Multi-Provider Picker filtered by Service, Qualifications & Working Hours */}
            {providers.length > 1 && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-white/80 uppercase tracking-wider flex items-center gap-1.5">
                    <Filter className="w-3.5 h-3.5 text-[#C9A86A]" />
                    <span>
                      Qualified Providers ({filteredProviders.length} of {serviceQualifiedProviders.length})
                    </span>
                  </label>
                  <label className="flex items-center gap-1.5 text-[11px] text-white/70 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={onlyAvailableOnDate}
                      onChange={(e) => setOnlyAvailableOnDate(e.target.checked)}
                      className="accent-[#C9A86A] cursor-pointer"
                    />
                    <span>Working on {getDayNamesForDate(selectedDate).full}s only</span>
                  </label>
                </div>

                {/* Qualification / Specialty Filter Chips (Multi-Select) */}
                {availableQualifications.length > 2 && (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] uppercase tracking-wider text-white/50 font-semibold mr-1">
                      Qualifications:
                    </span>
                    {availableQualifications.map((qual) => {
                      const isActive =
                        qual === 'All'
                          ? qualificationFilters.length === 0
                          : qualificationFilters.includes(qual);
                      return (
                        <button
                          key={qual}
                          type="button"
                          onClick={() => toggleQualification(qual)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer ${
                            isActive
                              ? 'bg-[#C9A86A] text-[#0A0A0B] font-bold'
                              : 'bg-[#0C1B15] text-white/75 border border-white/10 hover:border-white/25'
                          }`}
                        >
                          {qual}
                        </button>
                      );
                    })}
                  </div>
                )}

                {filteredProviders.length === 0 ? (
                  <div className="p-4 rounded-xl bg-[#0C1B15] border border-amber-500/30 text-xs text-amber-200 space-y-2">
                    <p className="font-semibold">
                      No qualified providers match this date and hour filter for {selectedService.name}.
                    </p>
                    <p className="text-white/60">
                      Try picking another day of the week, switching preferred hours to &ldquo;Any&rdquo;, or unchecking the working-day filter.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {filteredProviders.map((prov) => {
                      const isSelected = selectedProvider?.id === prov.id;
                      const workingToday = isProviderWorkingOnDate(prov, selectedDate);
                      return (
                        <div
                          key={prov.id}
                          onClick={() => setSelectedProvider(prov)}
                          className={`p-3.5 rounded-xl border cursor-pointer transition-all space-y-2 ${
                            isSelected
                              ? 'bg-[#163328] border-[#C9A86A] text-white shadow-sm ring-1 ring-[#C9A86A]/40'
                              : 'bg-[#0C1B15] border-white/10 text-white/80 hover:border-white/25'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <img src={prov.avatar} alt={prov.name} className="w-9 h-9 rounded-full object-cover shrink-0" />
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-white truncate">{prov.name}</p>
                              <p className="text-[10px] text-white/60 truncate">{prov.title}</p>
                            </div>
                            <span
                              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                                workingToday
                                  ? 'bg-[#C9A86A]/15 text-[#E7D0A1] border border-[#C9A86A]/35'
                                  : 'bg-white/5 text-white/50 border border-white/10'
                              }`}
                            >
                              {workingToday ? 'Available' : 'Off Day'}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 text-[10px] text-[#C9A86A]/90 font-mono">
                            <Clock className="w-3 h-3 shrink-0" />
                            <span>{prov.scheduleSummary}</span>
                          </div>

                          {prov.specialties && prov.specialties.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {prov.specialties.slice(0, 3).map((spec) => (
                                <span
                                  key={spec}
                                  className="text-[10px] px-2 py-0.5 rounded bg-white/5 border border-white/10 text-white/75"
                                >
                                  {spec}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Time Slots */}
            <div className="space-y-2.5">
              <label className="text-xs font-semibold text-white/80 uppercase tracking-wider block">
                Available Times on {selectedDate}
              </label>
              
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2">
                {visibleSlots.map((slot) => {
                  const booked = isSlotBooked(slot);
                  const isSelected = !booked && selectedTime === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={booked}
                      onClick={() => setSelectedTime(slot)}
                      title={booked ? 'Already booked or overlaps cleanup buffer' : `Book ${slot}`}
                      className={`py-3 sm:py-2.5 rounded-xl text-xs font-mono font-medium transition-all ${
                        booked
                          ? 'bg-white/5 text-white/25 border border-white/5 line-through cursor-not-allowed'
                          : isSelected
                          ? 'bg-[#C9A86A] text-[#0A0A0B] font-bold shadow-md cursor-pointer'
                          : 'bg-[#0C1B15] text-white/80 border border-white/5 hover:border-white/20 hover:text-white cursor-pointer'
                      }`}
                    >
                      {booked ? `${slot}` : slot}
                    </button>
                  );
                })}
              </div>
              {openBookableSlots.length === 0 && (
                <p className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3">
                  All slots on {selectedDate} are booked for this provider. Join the Priority Waitlist below to be notified first if an opening pops up!
                </p>
              )}

              {/* Priority Waitlist Sign-Up Box */}
              <div className="mt-3 p-4 rounded-2xl bg-[#0C1B15] border border-[#C9A86A]/30 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-white">
                      Don&apos;t see your ideal time on {selectedDate}?
                    </p>
                    <p className="text-[11px] text-[#D8D1C5]/70">
                      Join the automated Priority Waitlist to get first dibs if a cancellation opens up.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowWaitlistForm((v) => !v);
                      setWlJoined(false);
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-[#C9A86A]/15 hover:bg-[#C9A86A]/25 border border-[#C9A86A]/50 text-[#E7D0A1] font-bold text-xs cursor-pointer"
                  >
                    {showWaitlistForm ? 'Hide Waitlist' : 'Join Priority Waitlist'}
                  </button>
                </div>

                {wlJoined && (
                  <p className="text-xs text-[#C9A86A] font-semibold bg-[#C9A86A]/10 border border-[#C9A86A]/30 rounded-xl p-2.5">
                    ✓ You&apos;re on the Priority Waitlist for {selectedService?.name} on {selectedDate}! We&apos;ll reach out immediately if a slot opens.
                  </p>
                )}

                {showWaitlistForm && !wlJoined && (
                  <form onSubmit={handleJoinWaitlist} className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-xs">
                    <input
                      type="text"
                      required
                      placeholder="Your Full Name *"
                      value={wlName}
                      onChange={(e) => setWlName(e.target.value)}
                      className="bg-[#0A0A0B] border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#C9A86A]"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Mobile Phone *"
                      value={wlPhone}
                      onChange={(e) => setWlPhone(e.target.value)}
                      className="bg-[#0A0A0B] border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#C9A86A]"
                    />
                    <input
                      type="email"
                      placeholder="Email (optional)"
                      value={wlEmail}
                      onChange={(e) => setWlEmail(e.target.value)}
                      className="bg-[#0A0A0B] border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#C9A86A]"
                    />
                    <button
                      type="submit"
                      className="sm:col-span-3 py-2.5 rounded-xl gold-gradient-bg text-[#0A0A0B] font-extrabold cursor-pointer hover:brightness-105"
                    >
                      Save Me on Priority Waitlist
                    </button>
                  </form>
                )}
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                onClick={() => setStep(3)}
                disabled={openBookableSlots.length === 0 || (providers.length > 1 && !selectedProvider)}
                className="px-6 py-3 rounded-xl bg-[#C9A86A] hover:bg-[#D4B26F] text-[#0A0A0B] font-bold text-xs flex items-center gap-2 cursor-pointer shadow-md transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span>Continue to Intake Details</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: CUSTOM INTAKE & WAIVER FORM */}
        {step === 3 && (
          <form onSubmit={handleSubmitBooking} className="bg-[#10261E] rounded-2xl border border-white/10 p-6 md:p-8 space-y-6 shadow-xl">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="text-xs text-white/60 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Time Selection
            </button>

            <div className="pb-4 border-b border-white/10">
              <h3 className="text-lg font-bold text-white">Client Information & Consultation</h3>
              <p className="text-xs text-white/60">
                Please provide your contact information and review the pre-service health waiver.
              </p>
            </div>

            {/* Client Info Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-white/90 font-medium mb-1">Full Legal Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Taylor Morgan"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full bg-[#0C1B15] border border-white/10 rounded-xl px-3.5 py-2.5 text-white text-xs focus:outline-none focus:border-white/40"
                />
              </div>

              <div>
                <label className="block text-white/90 font-medium mb-1">Mobile Phone *</label>
                <input
                  type="text"
                  required
                  placeholder="(555) 000-0000"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  className="w-full bg-[#0C1B15] border border-white/10 rounded-xl px-3.5 py-2.5 text-white text-xs focus:outline-none focus:border-white/40"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-white/90 font-medium mb-1">Email Address</label>
                <input
                  type="email"
                  placeholder="taylor@example.com"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  className="w-full bg-[#0C1B15] border border-white/10 rounded-xl px-3.5 py-2.5 text-white text-xs focus:outline-none focus:border-white/40"
                />
              </div>
            </div>

            {/* DYNAMIC CUSTOM INTAKE & SERVICE-SPECIFIC CONSENT FORM */}
            <div className="bg-[#0C1B15] rounded-xl p-5 border border-white/5 space-y-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-semibold text-white flex items-center gap-2">
                  <FileCheck2 className="w-4 h-4 text-[#C9A86A]" />
                  <span>
                    {activeServiceConsent
                      ? `${selectedService.name} — Digital Consent & Screening`
                      : 'Pre-Service Safety & Consultation Questionnaire'}
                  </span>
                </h4>
                {activeServiceConsent && (
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#C9A86A]/15 border border-[#C9A86A]/40 text-[#C9A86A]">
                    Service-Specific Consent
                  </span>
                )}
              </div>

              {activeIntakeFields.length > 0 ? (
                activeIntakeFields.map((field) => (
                    <div key={field.id} className="space-y-1">
                      <label className="block font-medium text-white/80">
                        {field.label} {field.required && <span className="text-[#C9A86A]">*</span>}
                      </label>

                      {field.type === 'select' ? (
                        <select
                          required={field.required}
                          value={dynamicAnswers[field.id] || ''}
                          onChange={(e) => handleAnswerChange(field.id, e.target.value)}
                          className="w-full bg-[#163328] border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-white/30"
                        >
                          <option value="">Select an option...</option>
                          {field.options?.map((opt, i) => (
                            <option key={i} value={opt} className="bg-[#0C1B15] text-white">
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : field.type === 'textarea' ? (
                        <textarea
                          rows={2}
                          required={field.required}
                          value={dynamicAnswers[field.id] || ''}
                          onChange={(e) => handleAnswerChange(field.id, e.target.value)}
                          className="w-full bg-[#163328] border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-white/30"
                        />
                      ) : (
                        <input
                          type="text"
                          required={field.required}
                          value={dynamicAnswers[field.id] || ''}
                          onChange={(e) => handleAnswerChange(field.id, e.target.value)}
                          className="w-full bg-[#163328] border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-white/30"
                        />
                      )}
                    </div>
                  ))
              ) : (
                <p className="text-white/50 italic">Standard pre-service protocol applied.</p>
              )}

              {/* DYNAMIC CUSTOM WAIVER TEXT */}
              <div className="p-4 bg-[#163328] rounded-xl border border-white/5 space-y-1.5">
                <p className="font-semibold text-white">{activeWaiverTitle}</p>
                <p className="text-[#D8D1C5] leading-relaxed text-[11px]">
                  {activeWaiverText}
                </p>
              </div>

              {/* DIGITAL SIGNATURE */}
              {activeRequireSignature && (
                <div className="pt-2 border-t border-white/10 space-y-2">
                  <label className="block text-white/90 font-medium flex items-center gap-1.5">
                    <FileSignature className="w-3.5 h-3.5 text-white/70" />
                    Type Full Legal Name for Digital Signature *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Type legal name to sign liability release"
                    value={signature}
                    onChange={(e) => setSignature(e.target.value)}
                    className="w-full bg-[#163328] border border-white/10 rounded-xl px-3.5 py-2.5 text-white font-serif italic text-sm focus:outline-none focus:border-white/30"
                  />
                </div>
              )}
            </div>

            {/* Policy & Deposit Box */}
            <div className="p-4 bg-[#0C1B15] rounded-xl border border-white/5 text-xs space-y-2">
              <div className="flex justify-between items-center text-white">
                <span>Service Total:</span>
                <span className="font-mono font-bold text-white text-sm">${selectedService.price}</span>
              </div>
              {business.depositRequired && (
                <div className="flex justify-between items-center text-white/80">
                  <span>Required Deposit Hold:</span>
                  <span className="font-mono font-bold text-white">${selectedService.depositAmount}</span>
                </div>
              )}
              <p className="text-white/50 text-[11px] pt-1 border-t border-white/5">
                Cancellation policy: Free cancellation up to {business.cancellationHours} hours prior to appointment time.
              </p>
            </div>

            <div className="flex items-start gap-2 pt-1 text-xs">
              <input
                type="checkbox"
                id="policy"
                required
                checked={agreePolicy}
                onChange={(e) => setAgreePolicy(e.target.checked)}
                className="mt-0.5 rounded cursor-pointer accent-[#C9A86A]"
              />
              <label htmlFor="policy" className="text-white/80 cursor-pointer leading-normal">
                I agree to the cancellation terms and verify that all health disclosures provided are true and accurate.
              </label>
            </div>

            <button
              type="submit"
              disabled={!clientName.trim() || !agreePolicy}
              className="w-full py-3.5 rounded-xl bg-[#C9A86A] hover:bg-[#D4B26F] text-[#0A0A0B] font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {business.bookingApprovalMode === 'requires_approval'
                  ? 'Submit Appointment Request'
                  : 'Confirm Appointment Instantly'}
              </span>
            </button>
          </form>
        )}

        {/* STEP 4: SUCCESS CONFIRMATION */}
        {step === 4 && submittedApt && (
          <div className="bg-[#10261E] rounded-2xl border border-white/15 p-8 md:p-12 text-center space-y-6 shadow-xl animate-in zoom-in-95">
            <div className="w-14 h-14 rounded-full bg-[#C9A86A]/15 text-[#C9A86A] mx-auto flex items-center justify-center border border-[#C9A86A]/40">
              <CheckCircle2 className="w-7 h-7" />
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl font-bold text-white">
                {business.bookingApprovalMode === 'requires_approval'
                  ? 'Appointment Request Received'
                  : 'Your Appointment is Confirmed'}
              </h3>
              <p className="text-white/70 text-sm max-w-md mx-auto leading-relaxed">
                {business.bookingApprovalMode === 'requires_approval'
                  ? `Thank you, ${submittedApt.clientName}. ${business.name} has received your request and will review your consultation details shortly.`
                  : `We look forward to hosting you, ${submittedApt.clientName}. A confirmation has been recorded.`}
              </p>
            </div>

            {/* Appointment Summary Box */}
            <div className="max-w-md mx-auto bg-[#0C1B15] rounded-xl p-5 border border-white/5 text-left text-xs space-y-2.5">
              <div className="flex justify-between text-white/60">
                <span>Treatment:</span>
                <span className="font-semibold text-white">{submittedApt.serviceNames[0]}</span>
              </div>
              <div className="flex justify-between text-white/60">
                <span>Professional:</span>
                <span className="font-semibold text-white">{submittedApt.providerName}</span>
              </div>
              <div className="flex justify-between text-white/60">
                <span>Scheduled Time:</span>
                <span className="font-semibold text-white font-mono">{submittedApt.date} at {submittedApt.startTime}</span>
              </div>
              <div className="flex justify-between text-white/60">
                <span>Location:</span>
                <span className="text-white">{business.address}, {business.city}</span>
              </div>
              <div className="flex justify-between text-white/60 pt-2 border-t border-white/5">
                <span>Status:</span>
                <span className={`font-semibold uppercase text-[10px] px-2 py-0.5 rounded ${
                  submittedApt.status === 'confirmed' ? 'bg-[#C9A86A]/15 text-[#C9A86A]' : 'bg-amber-500/20 text-amber-300'
                }`}>
                  {submittedApt.status.replace('_', ' ')}
                </span>
              </div>
            </div>

            {/* Calendar Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                onClick={handleDownloadIcs}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-medium text-xs border border-white/10 transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <CalendarIcon className="w-4 h-4 text-white/70" />
                <span>Add to Calendar (.ics)</span>
              </button>

              <button
                onClick={() => setStep(1)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#C9A86A] hover:bg-[#D4B26F] text-[#0A0A0B] font-bold text-xs transition-colors cursor-pointer"
              >
                Book Another Service
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
