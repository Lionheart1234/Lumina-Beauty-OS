import { supabase } from '../lib/supabase';
import { Appointment, BusinessProfile, ReminderSettings } from '../types';

export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = {
  emailConfirmations: true,
  smsConfirmations: true,
  email24hReminder: true,
  sms24hReminder: true,
  sms2hReminder: false,
  emailSubject: 'Appointment Reminder: {{service_name}} at {{studio_name}}',
  smsTemplate:
    'Hi {{client_name}}! Friendly reminder for your {{service_name}} at {{studio_name}} on {{date}} at {{time}}. Reply C to confirm or call {{studio_phone}} to reschedule.',
};

export function renderReminderTemplate(
  template: string,
  apt: Appointment,
  business: BusinessProfile
): string {
  return template
    .replace(/\{\{client_name\}\}/g, apt.clientName)
    .replace(/\{\{service_name\}\}/g, apt.serviceNames.join(', '))
    .replace(/\{\{date\}\}/g, apt.date)
    .replace(/\{\{time\}\}/g, apt.startTime)
    .replace(/\{\{studio_name\}\}/g, business.name)
    .replace(/\{\{studio_phone\}\}/g, business.phone || '');
}

export async function dispatchAppointmentReminder(
  channel: 'email' | 'sms',
  apt: Appointment,
  business: BusinessProfile
): Promise<{ deliveredVia: 'cloud_edge' | 'device_fallback'; message: string }> {
  const settings = business.reminderSettings || DEFAULT_REMINDER_SETTINGS;
  const body = renderReminderTemplate(settings.smsTemplate, apt, business);
  const subject = renderReminderTemplate(settings.emailSubject, apt, business);

  // 1. Try live Supabase Edge Function (Resend for email / Twilio for SMS) if deployed
  if (supabase) {
    try {
      const { data, error } = await supabase.functions.invoke('send-appointment-reminder', {
        body: {
          channel,
          toEmail: apt.clientEmail,
          toPhone: apt.clientPhone,
          subject,
          message: body,
          businessName: business.name,
          appointmentId: apt.id,
        },
      });
      if (!error && data?.sent) {
        return {
          deliveredVia: 'cloud_edge',
          message: `Live ${channel.toUpperCase()} reminder sent to ${
            channel === 'email' ? apt.clientEmail : apt.clientPhone
          }!`,
        };
      }
    } catch {
      // Edge Function not yet deployed or keys not configured — fall back cleanly below
    }
  }

  // 2. Clean device fallback (opens mailto: / sms: and copies message to clipboard)
  void navigator.clipboard?.writeText(body);
  if (channel === 'email' && apt.clientEmail) {
    const mailto = `mailto:${encodeURIComponent(apt.clientEmail)}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
    window.open(mailto, '_blank');
    return {
      deliveredVia: 'device_fallback',
      message: `Email draft opened for ${apt.clientEmail} & message copied to clipboard.`,
    };
  }

  const cleanPhone = (apt.clientPhone || '').replace(/[^\d+]/g, '');
  if (cleanPhone) {
    window.open(`sms:${cleanPhone}?body=${encodeURIComponent(body)}`, '_self');
  }
  return {
    deliveredVia: 'device_fallback',
    message: `SMS reminder copied & ready for ${apt.clientPhone || apt.clientName}.`,
  };
}
