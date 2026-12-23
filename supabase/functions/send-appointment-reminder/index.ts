// ============================================================================
// nextkept. — Supabase Edge Function: SMS (Twilio) & Email (Resend) Reminders
// Deploy via Supabase CLI:
//   supabase secrets set RESEND_API_KEY=... TWILIO_ACCOUNT_SID=... TWILIO_AUTH_TOKEN=... TWILIO_FROM_NUMBER=+1...
//   supabase functions deploy send-appointment-reminder
// ============================================================================

import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { channel, toEmail, toPhone, subject, message, businessName } = await req.json();

    if (channel === 'email') {
      const resendKey = Deno.env.get('RESEND_API_KEY');
      const fromEmail = Deno.env.get('RESEND_FROM_EMAIL') || 'reminders@nextkept.app';
      if (!resendKey) {
        return new Response(JSON.stringify({ sent: false, reason: 'RESEND_API_KEY not configured' }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: `${businessName || 'nextkept.'} <${fromEmail}>`,
          to: [toEmail],
          subject: subject || `Appointment Reminder from ${businessName || 'nextkept.'}`,
          text: message,
        }),
      });

      const payload = await res.json();
      return new Response(JSON.stringify({ sent: res.ok, provider: 'resend', payload }), {
        status: res.ok ? 200 : 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (channel === 'sms') {
      const sid = Deno.env.get('TWILIO_ACCOUNT_SID');
      const token = Deno.env.get('TWILIO_AUTH_TOKEN');
      const fromNumber = Deno.env.get('TWILIO_FROM_NUMBER');
      if (!sid || !token || !fromNumber) {
        return new Response(JSON.stringify({ sent: false, reason: 'Twilio secrets not configured' }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const form = new URLSearchParams({
        To: toPhone,
        From: fromNumber,
        Body: message,
      });

      const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${btoa(`${sid}:${token}`)}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: form.toString(),
      });

      const payload = await res.json();
      return new Response(JSON.stringify({ sent: res.ok, provider: 'twilio', payload }), {
        status: res.ok ? 200 : 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ sent: false, reason: 'Invalid channel' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ sent: false, error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
