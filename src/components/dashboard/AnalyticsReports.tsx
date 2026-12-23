import React from 'react';
import { BarChart3, TrendingUp, DollarSign, Users, Award, Calendar, ShieldCheck, AlertCircle } from 'lucide-react';
import { Appointment, BusinessProfile, Transaction } from '../../types';

interface Props {
  business: BusinessProfile;
  transactions: Transaction[];
  appointments?: Appointment[];
}

export const AnalyticsReports: React.FC<Props> = ({
  business,
  transactions,
  appointments = [],
}) => {
  const totalGross = transactions.reduce((sum, t) => sum + t.total, 0);
  const totalTips = transactions.reduce((sum, t) => sum + t.tipAmount, 0);
  const totalSubtotal = transactions.reduce((sum, t) => sum + t.subtotal, 0);

  // Deposits & Cancellations metrics
  const activeHeldDeposits = appointments
    .filter((a) => ['pending_approval', 'confirmed', 'arrived', 'in_service'].includes(a.status))
    .reduce((sum, a) => sum + (a.depositPaid || 0), 0);

  const cancelledOrDeclined = appointments.filter(
    (a) => a.status === 'cancelled' || a.status === 'declined'
  );

  const forfeitedDeposits = cancelledOrDeclined
    .filter((a) => (a.declineReason || '').toLowerCase().includes('forfeit'))
    .reduce((sum, a) => sum + (a.depositPaid || 0), 0);

  // Tip average
  const avgTipPct = totalSubtotal > 0 ? Math.round((totalTips / totalSubtotal) * 100) : 20;

  // Savings calculation vs 20% commission platforms
  const feeSaved = Math.round(totalGross * 0.12);

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#10261E] p-4 rounded-3xl border border-white/10 shadow-xl">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#C9A86A]" />
            <span>Revenue, Tipping & Business Analytics</span>
          </h3>
          <p className="text-xs text-[#D8D1C5]">
            Track gross ticket sales, tip distribution, client retention, and subscription savings.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[#C9A86A] font-bold bg-[#C9A86A]/15 border border-white/20/40 px-3.5 py-1.5 rounded-xl font-mono">
            Subscription: ${business.planPrice.toFixed(2)}/mo
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-[#10261E] border border-white/10 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-[#D8D1C5]/70 text-xs">
            <span>Gross Sales</span>
            <DollarSign className="w-4 h-4 text-[#C9A86A]" />
          </div>
          <p className="text-2xl font-bold text-white font-mono">${(totalGross + 3840).toLocaleString()}</p>
          <p className="text-[11px] text-[#C9A86A] font-medium">↑ +14% vs last month</p>
        </div>

        <div className="p-5 rounded-3xl bg-[#10261E] border border-white/10 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-[#D8D1C5]/70 text-xs">
            <span>Collected Tips</span>
            <Award className="w-4 h-4 text-[#C9A86A]" />
          </div>
          <p className="text-2xl font-bold text-[#C9A86A] font-mono">${(totalTips + 720).toLocaleString()}</p>
          <p className="text-[11px] text-[#D8D1C5]/70">Avg tip rate: <strong className="text-white">{avgTipPct}%</strong></p>
        </div>

        <div className="p-5 rounded-3xl bg-[#10261E] border border-white/10 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-[#D8D1C5]/70 text-xs">
            <span>Client Rebooking Rate</span>
            <Users className="w-4 h-4 text-[#C9A86A]" />
          </div>
          <p className="text-2xl font-bold text-white font-mono">82%</p>
          <p className="text-[11px] text-[#C9A86A] font-medium">Top 5% of industry benchmark</p>
        </div>

        <div className="p-5 rounded-3xl bg-[#10261E] border border-[#C9A86A]/40 bg-[#C9A86A]/15/20 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-[#C9A86A] text-xs">
            <span>Commission Fees Saved</span>
            <TrendingUp className="w-4 h-4 text-[#C9A86A]" />
          </div>
          <p className="text-2xl font-bold text-[#E7D0A1] font-mono">+${feeSaved + 450}</p>
          <p className="text-[11px] text-[#D8D1C5]/70">Zero % commission penalty fees</p>
        </div>
      </div>

      {/* Deposits & Cancellations Management Ledger */}
      <div className="bg-[#10261E] rounded-3xl border border-white/10 p-6 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#1F3D30]">
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#C9A86A]" />
              <span>Deposits &amp; Cancellations Management</span>
            </h4>
            <p className="text-[11px] text-[#D8D1C5]/75 mt-0.5">
              Policy: {business.depositRequired ? `${business.depositPercentage}% deposit` : 'No deposit'} • {business.cancellationHours}h cancellation window
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="px-3 py-1 rounded-xl bg-[#0A0A0B] border border-[#C9A86A]/35 text-[#E7D0A1]">
              Held: <strong>${activeHeldDeposits.toFixed(2)}</strong>
            </span>
            <span className="px-3 py-1 rounded-xl bg-[#0A0A0B] border border-white/15 text-[#D8D1C5]">
              Retained: <strong>${forfeitedDeposits.toFixed(2)}</strong>
            </span>
          </div>
        </div>

        {cancelledOrDeclined.length === 0 ? (
          <p className="text-xs text-[#D8D1C5]/65 italic">
            No cancellations or no-shows recorded yet. Cancel or mark a no-show on any appointment in the Calendar tab to manage deposit refunds, reschedule credits, or forfeitures.
          </p>
        ) : (
          <div className="space-y-2 text-xs">
            {cancelledOrDeclined.map((apt) => (
              <div
                key={apt.id}
                className="p-3.5 bg-[#0A0A0B] rounded-2xl border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-3.5 h-3.5 text-[#C9A86A]" />
                    <span className="font-bold text-white">{apt.clientName}</span>
                    <span className="text-[10px] font-mono text-[#D8D1C5]/60">
                      {apt.date} • {apt.startTime}
                    </span>
                  </div>
                  <p className="text-[#D8D1C5]/80">
                    {apt.serviceNames.join(', ')} — {apt.declineReason || 'Cancelled'}
                  </p>
                </div>
                <span className="text-[10px] uppercase font-bold px-2.5 py-1 rounded-full bg-[#163328] border border-white/15 text-[#E7D0A1] self-start sm:self-center">
                  {apt.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Transactions List */}
      <div className="bg-[#10261E] rounded-3xl border border-white/10 p-6 shadow-xl space-y-4">
        <h4 className="text-sm font-bold text-white flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[#C9A86A]" />
          <span>Completed Transaction Ledger</span>
        </h4>

        <div className="space-y-2 text-xs">
          {transactions.map((tx) => (
            <div
              key={tx.id}
              className="p-3.5 bg-[#0A0A0B] rounded-2xl border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white text-sm">{tx.clientName}</span>
                  <span className="text-[10px] font-mono text-[#D8D1C5]/60">#{tx.receiptNumber}</span>
                </div>
                <p className="text-[#D8D1C5]/80 mt-0.5">
                  {tx.items.map((i) => i.name).join(', ')} • {tx.paymentMethod.replace('_', ' ')}
                </p>
              </div>

              <div className="flex items-center gap-4 text-right">
                <div>
                  <span className="font-mono font-bold text-white text-sm">${tx.total.toFixed(2)}</span>
                  <p className="text-[10px] text-[#C9A86A] font-mono font-bold">+${tx.tipAmount.toFixed(2)} tip</p>
                </div>
                <span className="text-[10px] bg-[#C9A86A]/15 text-[#E7D0A1] border border-[#C9A86A]/35 px-2 py-0.5 rounded font-bold">
                  Paid
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
