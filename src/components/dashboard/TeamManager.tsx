import React, { useState } from 'react';
import { Building, ShieldCheck, Lock, Eye, Plus, X, Check } from 'lucide-react';
import { BusinessProfile, Provider, ProviderRole } from '../../types';
import { ROLE_PERMISSIONS } from '../../lib/permissions';

interface Props {
  business: BusinessProfile;
  providers: Provider[];
  activeMember: Provider | null;
  onSaveProvider: (provider: Provider) => void;
  onImpersonateMember: (provider: Provider | null) => void;
}

const ROLE_OPTIONS: { value: ProviderRole; label: string }[] = [
  { value: 'owner', label: 'Owner (Full Admin)' },
  { value: 'manager', label: 'Manager' },
  { value: 'staff', label: 'Staff Provider' },
  { value: 'booth_renter', label: 'Booth Renter (Private Book)' }
];

export const TeamManager: React.FC<Props> = ({
  business,
  providers,
  activeMember,
  onSaveProvider,
  onImpersonateMember
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newRole, setNewRole] = useState<ProviderRole>('booth_renter');
  const [newSpecialties, setNewSpecialties] = useState('Fine Line Tattoo, Permanent Makeup');
  const [newSchedule, setNewSchedule] = useState('Tue – Sat, 10:00 AM – 6:00 PM');
  const [newBoothRent, setNewBoothRent] = useState(250);
  const [newCommission, setNewCommission] = useState(60);

  const canManageTeam = !activeMember || ROLE_PERMISSIONS[activeMember.role].canManageTeam;

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const newProv: Provider = {
      id: `prov_${Date.now()}`,
      businessId: business.id,
      name: newName.trim(),
      role: newRole,
      title: newTitle.trim() || (newRole === 'booth_renter' ? 'Independent Suite Renter' : 'Team Specialist'),
      avatar:
        'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80',
      bio:
        newRole === 'booth_renter'
          ? 'Independent booth renter with private client book and isolated earnings.'
          : 'Dedicated studio specialist.',
      specialties: newSpecialties
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      commissionRate: newRole === 'booth_renter' ? 0 : newCommission,
      boothRentFee: newRole === 'booth_renter' ? newBoothRent : undefined,
      scheduleSummary: newSchedule,
      workingDays: ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      isolateData: newRole === 'booth_renter'
    };

    onSaveProvider(newProv);
    setShowAddModal(false);
    setNewName('');
    setNewTitle('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#10261E] p-4 rounded-3xl border border-white/10 shadow-xl">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Building className="w-5 h-5 text-[#C9A86A]" />
            <span>Role-Based Permissions & Booth Renter Isolation</span>
          </h3>
          <p className="text-xs text-[#D8D1C5]">
            {business.tier === 'salon'
              ? 'Assign granular roles (Owner, Manager, Staff, Booth Renter) and enforce private book isolation.'
              : business.tier === 'solo_plus'
              ? `Solo + Team Add-On ($39.99 + $15/extra pro). Manage your additional team member(s) with full RBAC & isolation.`
              : 'Solo plan ($39.99/mo) includes 1 pro. Add 1–2 extra pros for +$15/mo each, or upgrade to Salon & Teams ($89.99/mo) for up to 10 pros.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[#C9A86A] font-bold bg-[#C9A86A]/15 border border-white/20/40 px-3.5 py-1.5 rounded-xl font-mono">
            {providers.length} Active Pro{providers.length !== 1 ? 's' : ''}
          </span>
          {canManageTeam && (
            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 rounded-xl gold-gradient-bg text-[#0A0A0B] font-bold text-xs flex items-center gap-1.5 cursor-pointer hover:brightness-105"
            >
              <Plus className="w-4 h-4" />
              <span>Add Team / Renter</span>
            </button>
          )}
        </div>
      </div>

      {/* Booth Renter Isolation Banner */}
      <div className="p-4 rounded-3xl bg-[#10261E] border border-white/10 flex items-start gap-3 shadow-md">
        <Lock className="w-5 h-5 text-[#C9A86A] shrink-0 mt-0.5" />
        <div className="text-xs text-[#D8D1C5] space-y-1">
          <p className="font-bold text-white">Active Booth Renter Data Isolation</p>
          <p className="text-[#D8D1C5]/80">
            Booth renters with Private Book Isolation enabled maintain completely separate client lists, treatment documentation, before/after photos, and revenue reports. Click <strong>Preview Role View</strong> on any team member below to verify exactly what each role can and cannot see.
          </p>
        </div>
      </div>

      {/* Role-Based Permissions Matrix */}
      <div className="bg-[#10261E] rounded-3xl border border-white/10 p-5 shadow-xl overflow-x-auto">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#C9A86A] mb-3 flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4" />
          <span>Role Permissions Matrix</span>
        </h4>
        <table className="w-full text-left text-xs border-collapse min-w-[600px]">
          <thead>
            <tr className="border-b border-white/10 text-white/60 text-[11px]">
              <th className="py-2 pr-3">Role</th>
              <th className="py-2 px-2">Calendar</th>
              <th className="py-2 px-2">Clients & Photos</th>
              <th className="py-2 px-2">POS & Reports</th>
              <th className="py-2 px-2">Services & Forms</th>
              <th className="py-2 pl-2">Team & Policies</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-[#D8D1C5]">
            <tr>
              <td className="py-2.5 pr-3 font-bold text-amber-300">Owner</td>
              <td className="py-2.5 px-2">All salon slots</td>
              <td className="py-2.5 px-2">Salon clients (renter books hidden)</td>
              <td className="py-2.5 px-2">Salon revenue (excludes renters)</td>
              <td className="py-2.5 px-2 text-[#C9A86A]">Full edit</td>
              <td className="py-2.5 pl-2 text-[#C9A86A]">Full admin</td>
            </tr>
            <tr>
              <td className="py-2.5 pr-3 font-bold text-[#E7D0A1]">Manager</td>
              <td className="py-2.5 px-2">All salon slots</td>
              <td className="py-2.5 px-2">Salon clients (renter books hidden)</td>
              <td className="py-2.5 px-2">Salon revenue</td>
              <td className="py-2.5 px-2 text-[#C9A86A]">Full edit</td>
              <td className="py-2.5 pl-2 text-white/50">View team only</td>
            </tr>
            <tr>
              <td className="py-2.5 pr-3 font-bold text-white">Staff</td>
              <td className="py-2.5 px-2">Own schedule only</td>
              <td className="py-2.5 px-2">Assigned clients only</td>
              <td className="py-2.5 px-2">Own POS checkout only</td>
              <td className="py-2.5 px-2 text-[#B8AFA0]">Restricted</td>
              <td className="py-2.5 pl-2 text-[#B8AFA0]">Restricted</td>
            </tr>
            <tr>
              <td className="py-2.5 pr-3 font-bold text-[#F5F1E8]">Booth Renter</td>
              <td className="py-2.5 px-2">Own schedule only</td>
              <td className="py-2.5 px-2 text-[#C9A86A] font-semibold">100% Private Isolated Book</td>
              <td className="py-2.5 px-2 text-[#C9A86A] font-semibold">Own Private Earnings Only</td>
              <td className="py-2.5 px-2 text-[#B8AFA0]">Restricted</td>
              <td className="py-2.5 pl-2 text-[#B8AFA0]">Restricted</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Providers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {providers.map((prov) => {
          const isBoothRenter = prov.role === 'booth_renter';
          const isOwner = prov.role === 'owner';
          const isPreviewingThis = activeMember?.id === prov.id;
          const isIsolated = isBoothRenter && prov.isolateData !== false;

          return (
            <div
              key={prov.id}
              className={`bg-[#10261E] rounded-3xl border p-6 shadow-xl space-y-5 flex flex-col justify-between transition-all ${
                isPreviewingThis ? 'border-[#C9A86A] ring-1 ring-[#C9A86A]/40' : 'border-white/10'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <img
                      src={prov.avatar}
                      alt={prov.name}
                      className="w-14 h-14 rounded-2xl object-cover border border-white/20 shadow-xl"
                    />
                    <div>
                      <h4 className="font-bold text-base text-white">{prov.name}</h4>
                      <p className="text-xs text-[#C9A86A] font-semibold">{prov.title}</p>
                      <p className="text-[11px] text-[#D8D1C5]/70 font-mono mt-0.5">
                        {prov.scheduleSummary}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full ${
                      isOwner
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        : isBoothRenter
                        ? 'bg-[#F5F1E8]/15 text-[#F5F1E8] border border-[#F5F1E8]/30'
                        : 'bg-[#C9A86A]/15 text-[#E7D0A1] border border-[#C9A86A]/35'
                    }`}
                  >
                    {prov.role.replace('_', ' ')}
                  </span>
                </div>

                <p className="text-xs text-[#D8D1C5] leading-relaxed italic">&ldquo;{prov.bio}&rdquo;</p>

                {/* Role & Isolation Controls */}
                {canManageTeam && (
                  <div className="p-3 rounded-2xl bg-[#0A0A0B] border border-white/10 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-white/70 font-medium">Assigned Role:</span>
                      <select
                        value={prov.role}
                        onChange={(e) => {
                          const nextRole = e.target.value as ProviderRole;
                          onSaveProvider({
                            ...prov,
                            role: nextRole,
                            isolateData: nextRole === 'booth_renter' ? true : false
                          });
                        }}
                        className="bg-[#10261E] border border-white/15 rounded-lg px-2.5 py-1 text-white text-xs focus:outline-none focus:border-[#C9A86A]"
                      >
                        {ROLE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {isBoothRenter && (
                      <label className="flex items-center justify-between pt-2 border-t border-white/10 cursor-pointer">
                        <span className="text-[#F5F1E8] font-medium flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5" />
                          Isolate Renter Client Book & Earnings
                        </span>
                        <input
                          type="checkbox"
                          checked={isIsolated}
                          onChange={(e) =>
                            onSaveProvider({ ...prov, isolateData: e.target.checked })
                          }
                          className="w-4 h-4 accent-[#C9A86A] cursor-pointer"
                        />
                      </label>
                    )}
                  </div>
                )}
              </div>

              {/* Compensation & Preview Role Button */}
              <div className="p-3.5 bg-[#0A0A0B] rounded-2xl border border-white/10 text-xs flex items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] text-[#D8D1C5]/60 uppercase font-bold block">
                    {isBoothRenter ? 'Booth Rent Rate' : 'Commission Split'}
                  </span>
                  <span className="font-mono font-bold text-white text-sm">
                    {isBoothRenter
                      ? `$${prov.boothRentFee ?? 250} / week`
                      : `${prov.commissionRate}% Provider Split`}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onImpersonateMember(isPreviewingThis ? null : prov)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                    isPreviewingThis
                      ? 'bg-[#C9A86A]/15 border border-[#C9A86A]/40 text-[#E7D0A1]'
                      : 'bg-[#10261E] hover:bg-[#163328] border border-white/15 text-[#C9A86A]'
                  }`}
                >
                  {isPreviewingThis ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Active View</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview Role View</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Team Member / Booth Renter Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-3xl bg-[#10261E] border border-white/20 p-6 shadow-2xl text-white space-y-4">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-5 right-5 text-white/60 hover:text-white p-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-white">Add Team Member or Booth Renter</h3>

            <form onSubmit={handleAddMember} className="space-y-3 text-xs">
              <div>
                <label className="block text-white/80 font-medium mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Jordan Reyes"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#C9A86A]"
                />
              </div>

              <div>
                <label className="block text-white/80 font-medium mb-1">Role & Permissions *</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as ProviderRole)}
                  className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#C9A86A]"
                >
                  {ROLE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-white/80 font-medium mb-1">Title</label>
                <input
                  type="text"
                  placeholder="e.g. Tattoo & PMU Artist"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#C9A86A]"
                />
              </div>

              <div>
                <label className="block text-white/80 font-medium mb-1">
                  Specialties (comma-separated)
                </label>
                <input
                  type="text"
                  value={newSpecialties}
                  onChange={(e) => setNewSpecialties(e.target.value)}
                  className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#C9A86A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-white/80 font-medium mb-1">Working Hours</label>
                  <input
                    type="text"
                    value={newSchedule}
                    onChange={(e) => setNewSchedule(e.target.value)}
                    className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>
                {newRole === 'booth_renter' ? (
                  <div>
                    <label className="block text-white/80 font-medium mb-1">Booth Rent ($/wk)</label>
                    <input
                      type="number"
                      value={newBoothRent}
                      onChange={(e) => setNewBoothRent(Number(e.target.value))}
                      className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#C9A86A]"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-white/80 font-medium mb-1">Commission (%)</label>
                    <input
                      type="number"
                      value={newCommission}
                      onChange={(e) => setNewCommission(Number(e.target.value))}
                      className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#C9A86A]"
                    />
                  </div>
                )}
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl gold-gradient-bg text-[#0A0A0B] font-extrabold text-xs cursor-pointer hover:brightness-105"
                >
                  Save Team Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
