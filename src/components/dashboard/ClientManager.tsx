import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Plus,
  FileCheck2,
  Calendar,
  Edit3,
  X,
  Check,
  Mail,
  Phone,
  Clock,
  Camera,
  ClipboardList,
  Image as ImageIcon,
  Trash2,
  Upload,
  Sparkles,
  Bell,
  Send,
  Award,
  Share2
} from 'lucide-react';
import { Client, LoyaltyProgramConfig, TreatmentPhoto, TreatmentRecord } from '../../types';

interface Props {
  businessId: string;
  businessName?: string;
  businessHandle?: string;
  rebookingIntervalDays?: number;
  loyaltyProgram?: LoyaltyProgramConfig;
  onChangeRebookingDays?: (days: number) => void;
  clients: Client[];
  onSaveClient: (client: Client) => void;
}

const PHOTO_LABELS: { value: TreatmentPhoto['label']; label: string; color: string }[] = [
  { value: 'before', label: 'Before', color: 'bg-amber-500/20 text-amber-300 border-amber-500/40' },
  { value: 'after', label: 'After', color: 'bg-[#C9A86A]/15 text-[#E7D0A1] border-[#C9A86A]/40' },
  { value: 'healed', label: 'Healed', color: 'bg-[#F5F1E8]/15 text-[#F5F1E8] border-[#F5F1E8]/35' },
  { value: 'reference', label: 'Reference', color: 'bg-[#163328] text-[#D8D1C5] border-white/20' }
];

async function compressImageFile(file: File, maxDim = 1000, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export const ClientManager: React.FC<Props> = ({
  businessId,
  businessName = 'our studio',
  businessHandle = '',
  rebookingIntervalDays = 28,
  loyaltyProgram,
  onChangeRebookingDays,
  clients,
  onSaveClient
}) => {
  const loyaltyPtsPerDollar = loyaltyProgram?.pointsPerDollar ?? 1;
  const loyaltyGoalPts = loyaltyProgram?.rewardThresholdPoints ?? 500;
  const loyaltyRewardAmt = loyaltyProgram?.rewardValueDollars ?? 25;
  const referralGive = loyaltyProgram?.refereeDiscountDollars ?? 25;
  const referralGet = loyaltyProgram?.referrerRewardDollars ?? 25;
  const [reminderToast, setReminderToast] = useState<string | null>(null);

  const daysSince = (dateStr?: string): number => {
    if (!dateStr) return 0;
    const ms = Date.now() - new Date(dateStr).getTime();
    return Number.isNaN(ms) ? 0 : Math.floor(ms / (1000 * 60 * 60 * 24));
  };

  const clientsDueForRebooking = clients.filter(
    (c) => daysSince(c.lastVisitDate) >= rebookingIntervalDays
  );

  const handleSendRebookingReminder = (client: Client) => {
    const days = daysSince(client.lastVisitDate);
    const bookUrl = `${window.location.origin}${window.location.pathname}${businessHandle ? `?book=${businessHandle}` : ''}`;
    const message = `Hi ${client.name}! It's been ${days} days since your last visit to ${businessName}. Ready to reserve your next session? Book anytime here: ${bookUrl}`;
    void navigator.clipboard?.writeText(message);
    onSaveClient({
      ...client,
      lastRebookingReminderAt: new Date().toISOString().split('T')[0]
    });
    setReminderToast(`Rebooking reminder copied for ${client.name} & logged!`);
    setTimeout(() => setReminderToast(null), 4000);
  };
  const [search, setSearch] = useState('');
  const [selectedClient, setSelectedClient] = useState<Client | null>(clients[0] || null);
  const [dossierTab, setDossierTab] = useState<'overview' | 'treatments' | 'photos'>('overview');
  const [editingFormula, setEditingFormula] = useState(false);
  const [formulaText, setFormulaText] = useState(selectedClient?.formulaNotes || '');
  const [showNewClientModal, setShowNewClientModal] = useState(false);
  const [showNewTreatmentModal, setShowNewTreatmentModal] = useState(false);
  const [photoFilter, setPhotoFilter] = useState<'all' | TreatmentPhoto['label']>('all');
  const [lightboxPhoto, setLightboxPhoto] = useState<(TreatmentPhoto & { serviceName?: string; date?: string }) | null>(null);

  // Keep selectedClient synced when parent refreshes from Supabase/localStorage
  useEffect(() => {
    if (!selectedClient && clients.length > 0) {
      setSelectedClient(clients[0]);
      setFormulaText(clients[0].formulaNotes);
      return;
    }
    if (selectedClient) {
      const fresh = clients.find((c) => c.id === selectedClient.id);
      if (fresh) {
        setSelectedClient(fresh);
      } else if (clients.length > 0) {
        setSelectedClient(clients[0]);
        setFormulaText(clients[0].formulaNotes);
      } else {
        setSelectedClient(null);
      }
    }
  }, [clients, selectedClient]);

  // New Client Form state
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newTag, setNewTag] = useState('VIP Client');
  const [newFormula, setNewFormula] = useState('');

  // New Treatment Record Form state
  const [txDate, setTxDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [txService, setTxService] = useState('');
  const [txProducts, setTxProducts] = useState('');
  const [txNotes, setTxNotes] = useState('');
  const [txAftercare, setTxAftercare] = useState('');
  const [txFollowUp, setTxFollowUp] = useState('');
  const [txPhotos, setTxPhotos] = useState<TreatmentPhoto[]>([]);
  const [txUploadLabel, setTxUploadLabel] = useState<TreatmentPhoto['label']>('after');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const filteredClients = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search) ||
      c.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelectClient = (cl: Client) => {
    setSelectedClient(cl);
    setFormulaText(cl.formulaNotes);
    setEditingFormula(false);
  };

  const handleSaveFormula = () => {
    if (selectedClient) {
      const updated = { ...selectedClient, formulaNotes: formulaText };
      onSaveClient(updated);
      setSelectedClient(updated);
      setEditingFormula(false);
    }
  };

  const handleCreateClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const newClient: Client = {
      id: `cl_${Date.now()}`,
      businessId,
      name: newName.trim(),
      email: newEmail.trim() || 'client@example.com',
      phone: newPhone.trim() || '(555) 123-4567',
      avatar:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      tags: [newTag],
      formulaNotes: newFormula.trim() || 'No formula recorded yet.',
      allergies: 'None reported',
      totalSpend: 0,
      totalVisits: 0,
      lastVisitDate: new Date().toISOString().split('T')[0],
      intakeFormCompleted: true,
      treatmentRecords: []
    };

    onSaveClient(newClient);
    setSelectedClient(newClient);
    setShowNewClientModal(false);
    setNewName('');
    setNewEmail('');
    setNewPhone('');
    setNewFormula('');
  };

  const handleTxFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingPhoto(true);
    try {
      const added: TreatmentPhoto[] = [];
      for (const file of Array.from(files)) {
        const compressed = await compressImageFile(file);
        added.push({
          id: `ph_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          url: compressed,
          label: txUploadLabel,
          caption: file.name.replace(/\.[^.]+$/, ''),
          takenAt: new Date().toISOString().split('T')[0]
        });
      }
      setTxPhotos((prev) => [...prev, ...added]);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Photo upload failed.');
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handleSaveTreatmentRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClient || !txService.trim()) return;

    const newRecord: TreatmentRecord = {
      id: `txr_${Date.now()}`,
      date: txDate,
      serviceName: txService.trim(),
      productsUsed: txProducts.trim() || 'Standard studio protocol',
      technicalNotes: txNotes.trim() || 'No additional notes.',
      aftercareNotes: txAftercare.trim() || undefined,
      followUpDate: txFollowUp || undefined,
      photos: txPhotos
    };

    const existing = selectedClient.treatmentRecords || [];
    const updated: Client = {
      ...selectedClient,
      lastVisitDate: txDate,
      treatmentRecords: [newRecord, ...existing]
    };

    onSaveClient(updated);
    setSelectedClient(updated);
    setShowNewTreatmentModal(false);
    setTxService('');
    setTxProducts('');
    setTxNotes('');
    setTxAftercare('');
    setTxFollowUp('');
    setTxPhotos([]);
    setDossierTab('treatments');
  };

  const handleAddPhotoToExistingRecord = async (
    recordId: string,
    label: TreatmentPhoto['label'],
    file: File
  ) => {
    if (!selectedClient) return;
    setUploadingPhoto(true);
    try {
      const compressed = await compressImageFile(file);
      const newPhoto: TreatmentPhoto = {
        id: `ph_${Date.now()}`,
        url: compressed,
        label,
        takenAt: new Date().toISOString().split('T')[0]
      };
      const updatedRecords = (selectedClient.treatmentRecords || []).map((rec) =>
        rec.id === recordId ? { ...rec, photos: [...rec.photos, newPhoto] } : rec
      );
      const updated = { ...selectedClient, treatmentRecords: updatedRecords };
      onSaveClient(updated);
      setSelectedClient(updated);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Could not add photo.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleDeleteRecord = (recordId: string) => {
    if (!selectedClient) return;
    if (!window.confirm('Delete this treatment record and its attached photos?')) return;
    const updated: Client = {
      ...selectedClient,
      treatmentRecords: (selectedClient.treatmentRecords || []).filter((r) => r.id !== recordId)
    };
    onSaveClient(updated);
    setSelectedClient(updated);
  };

  const handleDeletePhoto = (recordId: string, photoId: string) => {
    if (!selectedClient) return;
    const updated: Client = {
      ...selectedClient,
      treatmentRecords: (selectedClient.treatmentRecords || []).map((r) =>
        r.id === recordId ? { ...r, photos: r.photos.filter((p) => p.id !== photoId) } : r
      )
    };
    onSaveClient(updated);
    setSelectedClient(updated);
  };

  const treatmentRecords = selectedClient?.treatmentRecords || [];
  const allClientPhotos = treatmentRecords.flatMap((rec) =>
    rec.photos.map((p) => ({ ...p, recordId: rec.id, serviceName: rec.serviceName, date: rec.date }))
  );
  const filteredPhotos =
    photoFilter === 'all'
      ? allClientPhotos
      : allClientPhotos.filter((p) => p.label === photoFilter);

  const latestBefore = allClientPhotos.find((p) => p.label === 'before');
  const latestAfter =
    allClientPhotos.find((p) => p.label === 'healed') ||
    allClientPhotos.find((p) => p.label === 'after');

  const getLabelBadge = (label: TreatmentPhoto['label']) =>
    PHOTO_LABELS.find((l) => l.value === label) || PHOTO_LABELS[1];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#10261E] p-5 rounded-2xl border border-white/10 shadow-lg">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-[#C9A86A]" />
            <span>Client CRM, Treatment Docs & Photo Storage</span>
          </h3>
          <p className="text-xs text-white/60">
            Client profiles, technical treatment logs, pigment/formula lot numbers, and before/after/healed photo storage.
          </p>
        </div>

        <button
          onClick={() => setShowNewClientModal(true)}
          className="px-4 py-2 rounded-xl gold-gradient-bg text-[#0A0A0B] font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer hover:brightness-105"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Client</span>
        </button>
      </div>

      {/* Automated Rebooking Reminders Engine */}
      <div className="bg-[#10261E] p-4 sm:p-5 rounded-2xl border border-[#C9A86A]/35 space-y-3 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#C9A86A]" />
              <span>Automated Rebooking Reminders ({clientsDueForRebooking.length} Due)</span>
            </h4>
            <p className="text-xs text-[#D8D1C5]/75">
              Flags clients who haven&apos;t visited within your studio&apos;s rebooking cycle so you can fill upcoming weeks effortlessly.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#D8D1C5]/70">Cycle:</span>
            <select
              value={rebookingIntervalDays}
              onChange={(e) => onChangeRebookingDays?.(Number(e.target.value))}
              className="bg-[#0A0A0B] border border-white/15 rounded-xl px-2.5 py-1.5 text-white text-xs focus:outline-none focus:border-[#C9A86A]"
            >
              <option value={14}>Every 2 Weeks (Lashes / Brows)</option>
              <option value={28}>Every 4 Weeks (Facials / Nails)</option>
              <option value={42}>Every 6 Weeks (Hair Color / Cuts)</option>
              <option value={56}>Every 8 Weeks (Tattoo / PMU Touch-Up)</option>
            </select>
          </div>
        </div>

        {reminderToast && (
          <p className="text-xs font-semibold text-[#E7D0A1] bg-[#C9A86A]/15 border border-[#C9A86A]/40 rounded-xl px-3 py-2">
            ✓ {reminderToast}
          </p>
        )}

        {clientsDueForRebooking.length === 0 ? (
          <p className="text-xs text-[#D8D1C5]/60 italic">
            All clients are within your {rebookingIntervalDays}-day rebooking window.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {clientsDueForRebooking.slice(0, 6).map((cl) => (
              <div
                key={cl.id}
                className="p-3 rounded-xl bg-[#0A0A0B] border border-white/10 flex items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-bold text-white truncate">{cl.name}</p>
                  <p className="text-[11px] text-[#C9A86A] font-mono">
                    {daysSince(cl.lastVisitDate)} days since last visit
                  </p>
                  {cl.lastRebookingReminderAt && (
                    <p className="text-[10px] text-[#D8D1C5]/50">
                      Reminded {cl.lastRebookingReminderAt}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleSendRebookingReminder(cl)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#C9A86A]/15 hover:bg-[#C9A86A]/25 border border-[#C9A86A]/40 text-[#E7D0A1] font-bold text-[11px] flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <Send className="w-3 h-3" />
                  <span>Remind</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Search & Client List */}
        <div className="lg:col-span-4 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name, phone, or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#0C1B15] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-white/40 focus:outline-none focus:border-white/30"
            />
          </div>

          <div className="space-y-2 max-h-[660px] overflow-y-auto pr-1">
            {filteredClients.map((client) => {
              const isSelected = selectedClient?.id === client.id;
              const recCount = client.treatmentRecords?.length || 0;
              const photoCount = (client.treatmentRecords || []).reduce(
                (acc, r) => acc + r.photos.length,
                0
              );
              return (
                <div
                  key={client.id}
                  onClick={() => handleSelectClient(client)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-[#163328] border-[#C9A86A]/60 text-white shadow-sm'
                      : 'bg-[#10261E] border-white/5 hover:border-white/15'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={
                        client.avatar ||
                        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'
                      }
                      alt={client.name}
                      className="w-10 h-10 rounded-full object-cover border border-white/10 shrink-0"
                    />
                    <div className="truncate">
                      <h4 className="font-semibold text-xs text-white truncate">{client.name}</h4>
                      <p className="text-[11px] text-white/50 font-mono truncate">{client.phone}</p>
                      {(recCount > 0 || photoCount > 0) && (
                        <p className="text-[10px] text-[#C9A86A] mt-0.5">
                          {recCount} docs • {photoCount} photos
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xs font-bold text-white font-mono">
                      ${client.totalSpend}
                    </span>
                    <p className="text-[10px] text-white/40">{client.totalVisits} visits</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Client Detail Dossier */}
        <div className="lg:col-span-8">
          {selectedClient ? (
            <div className="bg-[#10261E] rounded-2xl border border-white/10 p-6 md:p-7 space-y-6 shadow-xl">
              {/* Header Profile */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
                <div className="flex items-center gap-4">
                  <img
                    src={
                      selectedClient.avatar ||
                      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'
                    }
                    alt={selectedClient.name}
                    className="w-16 h-16 rounded-2xl object-cover border border-white/20 shadow-md"
                  />
                  <div>
                    <h3 className="text-xl font-bold text-white">{selectedClient.name}</h3>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-white/60 font-mono mt-0.5">
                      <span className="flex items-center gap-1">
                        <Phone className="w-3 h-3 text-white/40" /> {selectedClient.phone}
                      </span>
                      <span className="flex items-center gap-1">
                        <Mail className="w-3 h-3 text-white/40" /> {selectedClient.email}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                      {selectedClient.tags.map((tag, i) => (
                        <span
                          key={i}
                          className="text-[10px] font-medium bg-white/10 text-white/90 px-2.5 py-0.5 rounded-full border border-white/10"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-1 bg-[#0C1B15] p-3 rounded-xl border border-white/5">
                  <span className="text-[10px] uppercase font-semibold text-white/40">
                    Lifetime Value
                  </span>
                  <span className="text-base font-bold text-white font-mono">
                    ${selectedClient.totalSpend}
                  </span>
                  <span className="text-[10px] text-white/40">
                    {selectedClient.totalVisits} appointments
                  </span>
                </div>
              </div>

              {/* Dossier Sub-Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    onClick={() => setDossierTab('overview')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      dossierTab === 'overview'
                        ? 'gold-gradient-bg text-[#0A0A0B] shadow-md'
                        : 'bg-[#0C1B15] text-white/75 border border-white/10 hover:text-white'
                    }`}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Overview & Formulas</span>
                  </button>
                  <button
                    onClick={() => setDossierTab('treatments')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      dossierTab === 'treatments'
                        ? 'gold-gradient-bg text-[#0A0A0B] shadow-md'
                        : 'bg-[#0C1B15] text-white/75 border border-white/10 hover:text-white'
                    }`}
                  >
                    <ClipboardList className="w-3.5 h-3.5" />
                    <span>Treatment Log ({treatmentRecords.length})</span>
                  </button>
                  <button
                    onClick={() => setDossierTab('photos')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      dossierTab === 'photos'
                        ? 'gold-gradient-bg text-[#0A0A0B] shadow-md'
                        : 'bg-[#0C1B15] text-white/75 border border-white/10 hover:text-white'
                    }`}
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Photo Gallery ({allClientPhotos.length})</span>
                  </button>
                </div>

                <button
                  onClick={() => setShowNewTreatmentModal(true)}
                  className="px-3.5 py-2 rounded-xl bg-[#C9A86A]/15 hover:bg-[#C9A86A]/25 border border-[#C9A86A]/40 text-[#C9A86A] font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Log Treatment & Photos</span>
                </button>
              </div>

              {/* TAB 1: OVERVIEW & FORMULAS */}
              {dossierTab === 'overview' && (
                <div className="space-y-5">
                  <div className="bg-[#0C1B15] rounded-xl p-5 border border-white/5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-semibold text-white/90 uppercase tracking-wider flex items-center gap-1.5">
                        <Edit3 className="w-3.5 h-3.5 text-white/60" />
                        <span>Technical Treatment & Formula Card</span>
                      </h4>

                      {editingFormula ? (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={handleSaveFormula}
                            className="px-3 py-1 rounded-lg bg-[#C9A86A] hover:bg-[#D9BC84] text-[#0A0A0B] text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Check className="w-3 h-3" /> Save
                          </button>
                          <button
                            onClick={() => setEditingFormula(false)}
                            className="px-3 py-1 rounded-lg bg-white/10 text-white text-xs transition-colors cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setEditingFormula(true)}
                          className="text-xs text-white/70 hover:text-white underline cursor-pointer"
                        >
                          Edit Formula
                        </button>
                      )}
                    </div>

                    {editingFormula ? (
                      <textarea
                        rows={4}
                        value={formulaText}
                        onChange={(e) => setFormulaText(e.target.value)}
                        className="w-full bg-[#163328] border border-white/20 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-white/40 font-mono"
                      />
                    ) : (
                      <p className="text-xs text-[#D8D1C5] leading-relaxed font-mono bg-[#163328] p-3 rounded-xl border border-white/5">
                        {selectedClient.formulaNotes}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="bg-[#0C1B15] p-4 rounded-xl border border-white/5 space-y-1">
                      <p className="text-white/50 font-medium">Recorded Allergies:</p>
                      <p className="text-[#D8D1C5] font-medium">
                        {selectedClient.allergies || 'None reported'}
                      </p>
                    </div>

                    <div className="bg-[#0C1B15] p-4 rounded-xl border border-white/5 space-y-1">
                      <p className="text-white/50 font-medium">Intake & Liability Waiver:</p>
                      <p className="text-[#C9A86A] font-medium flex items-center gap-1.5">
                        <FileCheck2 className="w-4 h-4 text-[#C9A86A]" /> Signed & Verified
                      </p>
                    </div>
                  </div>

                  {/* Client Loyalty Points & Personal Referral Card */}
                  {(() => {
                    const clientPts = Math.round(selectedClient.totalSpend * loyaltyPtsPerDollar);
                    const pct = Math.min(100, Math.round((clientPts / Math.max(1, loyaltyGoalPts)) * 100));
                    const rewardReady = clientPts >= loyaltyGoalPts;
                    const refCode = `${selectedClient.name.split(' ')[0].toUpperCase().replace(/[^A-Z]/g, '')}${selectedClient.id.slice(-3)}`;
                    return (
                      <div className="bg-[#0C1B15] p-4 rounded-xl border border-[#C9A86A]/35 space-y-3 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-white flex items-center gap-1.5">
                            <Award className="w-4 h-4 text-[#C9A86A]" />
                            <span>Loyalty Points:</span>
                            <span className="font-mono text-[#C9A86A]">{clientPts} / {loyaltyGoalPts} pts</span>
                          </span>
                          <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#C9A86A]/15 border border-[#C9A86A]/40 text-[#E7D0A1]">
                            {rewardReady ? `$${loyaltyRewardAmt} Reward Ready!` : `${loyaltyGoalPts - clientPts} pts to $${loyaltyRewardAmt} off`}
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-[#0A0A0B] overflow-hidden">
                          <div className="h-full gold-gradient-bg rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/10">
                          <span className="text-[11px] text-[#D8D1C5]/75">
                            Personal Referral Code: <strong className="font-mono text-white">{refCode}</strong> (Give ${referralGive} / Get ${referralGet})
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const url = `${window.location.origin}${window.location.pathname}${businessHandle ? `?book=${businessHandle}&ref=${refCode}` : ''}`;
                              void navigator.clipboard?.writeText(
                                `Hi! Book ${businessName} with my referral code ${refCode} for $${referralGive} off your first visit: ${url}`
                              );
                              setReminderToast(`Copied ${selectedClient.name}'s referral link (${refCode})!`);
                              setTimeout(() => setReminderToast(null), 3500);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#10261E] hover:bg-[#163328] border border-[#C9A86A]/40 text-[#C9A86A] font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                          >
                            <Share2 className="w-3 h-3" />
                            <span>Copy Referral Link</span>
                          </button>
                        </div>
                      </div>
                    );
                  })()}

                  <div className="p-3 bg-[#0C1B15] rounded-xl border border-white/5 flex items-center justify-between text-xs text-white/60">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-white/40" />
                      Last Visit:{' '}
                      <strong className="text-white font-mono">{selectedClient.lastVisitDate}</strong>
                    </span>
                    <span>
                      Client ID: <span className="font-mono text-white/40">{selectedClient.id}</span>
                    </span>
                  </div>
                </div>
              )}

              {/* TAB 2: ADVANCED TREATMENT DOCUMENTATION LOG */}
              {dossierTab === 'treatments' && (
                <div className="space-y-4">
                  {treatmentRecords.length === 0 ? (
                    <div className="p-10 rounded-2xl bg-[#0C1B15] border border-dashed border-white/15 text-center space-y-3">
                      <ClipboardList className="w-8 h-8 text-[#C9A86A]/70 mx-auto" />
                      <h4 className="text-sm font-bold text-white">
                        No treatment sessions documented yet
                      </h4>
                      <p className="text-xs text-white/60 max-w-md mx-auto">
                        Record pigment lot numbers, needle configurations, peel layers, voltage settings, aftercare notes, and before/after/healed photos for {selectedClient.name}.
                      </p>
                      <button
                        onClick={() => setShowNewTreatmentModal(true)}
                        className="px-4 py-2 rounded-xl gold-gradient-bg text-[#0A0A0B] font-bold text-xs cursor-pointer"
                      >
                        + Log First Treatment Session
                      </button>
                    </div>
                  ) : (
                    treatmentRecords.map((rec) => (
                      <div
                        key={rec.id}
                        className="p-5 rounded-2xl bg-[#0C1B15] border border-white/10 space-y-4"
                      >
                        <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/10">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-mono font-bold text-[#C9A86A] flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5" /> {rec.date}
                              </span>
                              <h4 className="text-sm font-bold text-white">{rec.serviceName}</h4>
                            </div>
                            {rec.followUpDate && (
                              <p className="text-[11px] text-[#E7D0A1] mt-1">
                                Follow-up / Touch-up target: <span className="font-mono">{rec.followUpDate}</span>
                              </p>
                            )}
                          </div>
                          <button
                            onClick={() => handleDeleteRecord(rec.id)}
                            title="Delete treatment record"
                            className="text-white/40 hover:text-[#F5F1E8] p-1 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                          <div className="p-3 rounded-xl bg-[#10261E] border border-white/5 space-y-1">
                            <span className="text-[10px] uppercase tracking-wider font-bold text-[#C9A86A]">
                              Products / Pigments / Needles / Lot #
                            </span>
                            <p className="text-white/90 font-mono leading-relaxed">
                              {rec.productsUsed}
                            </p>
                          </div>

                          <div className="p-3 rounded-xl bg-[#10261E] border border-white/5 space-y-1">
                            <span className="text-[10px] uppercase tracking-wider font-bold text-[#C9A86A]">
                              Technical & Clinical Notes
                            </span>
                            <p className="text-[#D8D1C5] leading-relaxed">{rec.technicalNotes}</p>
                          </div>
                        </div>

                        {rec.aftercareNotes && (
                          <div className="p-3 rounded-xl bg-[#10261E] border border-white/5 text-xs">
                            <span className="text-[10px] uppercase tracking-wider font-bold text-[#C9A86A] block mb-1">
                              Aftercare Instructions Given
                            </span>
                            <p className="text-[#D8D1C5]">{rec.aftercareNotes}</p>
                          </div>
                        )}

                        {/* Attached Session Photos + Quick Add Healed Photo */}
                        <div className="space-y-2.5 pt-1">
                          <div className="flex items-center justify-between flex-wrap gap-2">
                            <span className="text-[11px] font-semibold text-white/80 flex items-center gap-1.5">
                              <ImageIcon className="w-3.5 h-3.5 text-[#C9A86A]" />
                              Session Photos ({rec.photos.length})
                            </span>
                            <label className="px-2.5 py-1 rounded-lg bg-[#10261E] hover:bg-[#163328] border border-white/15 text-[11px] text-[#C9A86A] font-semibold cursor-pointer inline-flex items-center gap-1">
                              <Upload className="w-3 h-3" />
                              <span>+ Add Healed / Follow-Up Photo</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) void handleAddPhotoToExistingRecord(rec.id, 'healed', f);
                                  e.target.value = '';
                                }}
                              />
                            </label>
                          </div>

                          {rec.photos.length > 0 && (
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                              {rec.photos.map((photo) => {
                                const badge = getLabelBadge(photo.label);
                                return (
                                  <div
                                    key={photo.id}
                                    className="relative group rounded-xl overflow-hidden border border-white/10 bg-black/40 aspect-square"
                                  >
                                    <img
                                      src={photo.url}
                                      alt={photo.caption || photo.label}
                                      onClick={() =>
                                        setLightboxPhoto({
                                          ...photo,
                                          serviceName: rec.serviceName,
                                          date: rec.date
                                        })
                                      }
                                      className="w-full h-full object-cover cursor-pointer group-hover:scale-105 transition-transform"
                                    />
                                    <span
                                      className={`absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold border ${badge.color}`}
                                    >
                                      {badge.label}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleDeletePhoto(rec.id, photo.id)}
                                      className="absolute top-1.5 right-1.5 p-1 rounded-md bg-black/70 text-white/70 hover:text-[#F5F1E8] opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* TAB 3: PHOTO STORAGE & BEFORE/AFTER GALLERY */}
              {dossierTab === 'photos' && (
                <div className="space-y-5">
                  {/* Side-by-side Before vs After Comparison */}
                  {latestBefore && latestAfter && (
                    <div className="p-4 rounded-2xl bg-[#0C1B15] border border-[#C9A86A]/30 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#C9A86A] flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Before & After Comparison</span>
                        </span>
                        <span className="text-[11px] text-white/50">Click either image to zoom</span>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="relative rounded-xl overflow-hidden border border-white/10 aspect-[4/3]">
                          <img
                            src={latestBefore.url}
                            alt="Before"
                            onClick={() => setLightboxPhoto(latestBefore)}
                            className="w-full h-full object-cover cursor-pointer"
                          />
                          <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/80 text-black">
                            BEFORE • {latestBefore.date}
                          </span>
                        </div>
                        <div className="relative rounded-xl overflow-hidden border border-white/10 aspect-[4/3]">
                          <img
                            src={latestAfter.url}
                            alt="After"
                            onClick={() => setLightboxPhoto(latestAfter)}
                            className="w-full h-full object-cover cursor-pointer"
                          />
                          <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-[#C9A86A] text-[#0A0A0B] uppercase">
                            {latestAfter.label} • {latestAfter.date}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Filter Pills */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {(['all', 'before', 'after', 'healed', 'reference'] as const).map((f) => (
                      <button
                        key={f}
                        onClick={() => setPhotoFilter(f)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize cursor-pointer transition-all ${
                          photoFilter === f
                            ? 'bg-[#C9A86A] text-[#0A0A0B] font-bold'
                            : 'bg-[#0C1B15] text-white/70 border border-white/10 hover:text-white'
                        }`}
                      >
                        {f === 'all' ? `All Photos (${allClientPhotos.length})` : f}
                      </button>
                    ))}
                  </div>

                  {filteredPhotos.length === 0 ? (
                    <div className="p-10 rounded-2xl bg-[#0C1B15] border border-dashed border-white/15 text-center space-y-2">
                      <Camera className="w-8 h-8 text-[#C9A86A]/70 mx-auto" />
                      <p className="text-xs text-white/60">
                        No photos stored yet. Click <strong>Log Treatment & Photos</strong> above to upload before, after, healed, or reference photos.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {filteredPhotos.map((photo) => {
                        const badge = getLabelBadge(photo.label);
                        return (
                          <div
                            key={photo.id}
                            className="relative group rounded-xl overflow-hidden border border-white/10 bg-black/40"
                          >
                            <div className="aspect-square overflow-hidden">
                              <img
                                src={photo.url}
                                alt={photo.caption || photo.label}
                                onClick={() => setLightboxPhoto(photo)}
                                className="w-full h-full object-cover cursor-pointer group-hover:scale-105 transition-transform"
                              />
                            </div>
                            <span
                              className={`absolute top-2 left-2 px-2 py-0.5 rounded-md text-[10px] font-bold border ${badge.color}`}
                            >
                              {badge.label}
                            </span>
                            <div className="p-2 bg-[#0C1B15] text-[10px] text-white/75 truncate">
                              <p className="font-semibold text-white truncate">{photo.serviceName}</p>
                              <p className="font-mono text-white/50">{photo.date}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="bg-[#10261E] rounded-2xl border border-white/10 p-12 text-center text-white/50">
              Select a client to view their dossier, treatment records, and photos.
            </div>
          )}
        </div>
      </div>

      {/* Log Treatment Session & Photo Upload Modal */}
      {showNewTreatmentModal && selectedClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
          <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#10261E] border border-white/20 p-6 shadow-2xl text-white space-y-4">
            <button
              onClick={() => setShowNewTreatmentModal(false)}
              className="absolute top-5 right-5 text-white/60 hover:text-white p-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#C9A86A]">
                Treatment Documentation
              </span>
              <h3 className="text-lg font-bold text-white">
                Log Session for {selectedClient.name}
              </h3>
            </div>

            <form onSubmit={handleSaveTreatmentRecord} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-white/80 font-medium mb-1">Treatment Date *</label>
                  <input
                    type="date"
                    required
                    value={txDate}
                    onChange={(e) => setTxDate(e.target.value)}
                    className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>
                <div>
                  <label className="block text-white/80 font-medium mb-1">Service Performed *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Fine Line Tattoo, Powder Brows, BioRePeel"
                    value={txService}
                    onChange={(e) => setTxService(e.target.value)}
                    className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-white/80 font-medium mb-1">
                  Products, Pigments, Needles & Lot Numbers
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Dynamic Black Lot #4821, 3RL & 7RM cartridges, 7.5V • OR • Permablend Espresso 2:1, 1RL 0.30mm"
                  value={txProducts}
                  onChange={(e) => setTxProducts(e.target.value)}
                  className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-3 text-white font-mono focus:outline-none focus:border-[#C9A86A]"
                />
              </div>

              <div>
                <label className="block text-white/80 font-medium mb-1">
                  Technical & Clinical Observations
                </label>
                <textarea
                  rows={3}
                  placeholder="Skin tolerance, placement, depth/passes, redness response, client comfort..."
                  value={txNotes}
                  onChange={(e) => setTxNotes(e.target.value)}
                  className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-[#C9A86A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-white/80 font-medium mb-1">
                    Aftercare Notes Given
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. SecondSkin 4 days, fragrance-free balm"
                    value={txAftercare}
                    onChange={(e) => setTxAftercare(e.target.value)}
                    className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>
                <div>
                  <label className="block text-white/80 font-medium mb-1">
                    Recommended Follow-Up / Touch-Up Date
                  </label>
                  <input
                    type="date"
                    value={txFollowUp}
                    onChange={(e) => setTxFollowUp(e.target.value)}
                    className="w-full bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>
              </div>

              {/* Photo Uploader */}
              <div className="p-4 rounded-2xl bg-[#0A0A0B] border border-white/10 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-white flex items-center gap-1.5">
                    <Camera className="w-4 h-4 text-[#C9A86A]" />
                    <span>Attach Treatment Photos</span>
                  </span>
                  <div className="flex items-center gap-1">
                    {PHOTO_LABELS.map((pl) => (
                      <button
                        key={pl.value}
                        type="button"
                        onClick={() => setTxUploadLabel(pl.value)}
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border cursor-pointer ${
                          txUploadLabel === pl.value
                            ? pl.color
                            : 'bg-white/5 text-white/50 border-white/10'
                        }`}
                      >
                        {pl.label}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-center justify-center gap-2 py-4 rounded-xl border border-dashed border-white/20 hover:border-[#C9A86A] bg-[#0C1B15] text-white/80 hover:text-white cursor-pointer transition-colors">
                  <Upload className="w-4 h-4 text-[#C9A86A]" />
                  <span>
                    {uploadingPhoto
                      ? 'Compressing & attaching...'
                      : `Upload ${txUploadLabel.toUpperCase()} Photo(s) from Camera or Device`}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => void handleTxFileUpload(e)}
                  />
                </label>

                {txPhotos.length > 0 && (
                  <div className="grid grid-cols-4 gap-2">
                    {txPhotos.map((p) => (
                      <div
                        key={p.id}
                        className="relative rounded-lg overflow-hidden border border-white/15 aspect-square"
                      >
                        <img src={p.url} alt={p.label} className="w-full h-full object-cover" />
                        <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/75 text-[9px] uppercase font-bold text-[#C9A86A]">
                          {p.label}
                        </span>
                        <button
                          type="button"
                          onClick={() => setTxPhotos((prev) => prev.filter((x) => x.id !== p.id))}
                          className="absolute top-1 right-1 p-0.5 rounded bg-black/75 text-white hover:text-[#F5F1E8] cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewTreatmentModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-[#0C1B15] text-white/80 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploadingPhoto}
                  className="px-6 py-2.5 rounded-xl gold-gradient-bg text-[#0A0A0B] font-extrabold cursor-pointer hover:brightness-105 disabled:opacity-50"
                >
                  Save Treatment Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Full-Size Photo Lightbox */}
      {lightboxPhoto && (
        <div
          onClick={() => setLightboxPhoto(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full rounded-2xl overflow-hidden bg-[#10261E] border border-white/20 shadow-2xl"
          >
            <button
              onClick={() => setLightboxPhoto(null)}
              className="absolute top-3 right-3 p-1.5 rounded-full bg-black/70 text-white hover:bg-black cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={lightboxPhoto.url}
              alt={lightboxPhoto.caption || lightboxPhoto.label}
              className="w-full max-h-[75vh] object-contain bg-black"
            />
            <div className="p-4 flex items-center justify-between text-xs text-white/80">
              <div>
                <span className="uppercase font-bold text-[#C9A86A] mr-2">
                  {lightboxPhoto.label}
                </span>
                <span className="font-semibold text-white">{lightboxPhoto.serviceName}</span>
              </div>
              <span className="font-mono text-white/60">{lightboxPhoto.date}</span>
            </div>
          </div>
        </div>
      )}

      {/* New Client Modal */}
      {showNewClientModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-md rounded-2xl bg-[#10261E] border border-white/15 p-6 shadow-2xl text-white space-y-4">
            <button
              onClick={() => setShowNewClientModal(false)}
              className="absolute top-4 right-4 text-white/50 hover:text-white p-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Plus className="w-5 h-5 text-white/70" />
              <span>Add Client Profile</span>
            </h3>

            <form onSubmit={handleCreateClient} className="space-y-3 text-xs">
              <div>
                <label className="block text-white/80 font-medium mb-1">Full Legal Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Vanessa Cole"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-[#0C1B15] border border-white/10 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-white/30"
                />
              </div>

              <div>
                <label className="block text-white/80 font-medium mb-1">Phone Number</label>
                <input
                  type="text"
                  placeholder="(555) 000-0000"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="w-full bg-[#0C1B15] border border-white/10 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-white/30"
                />
              </div>

              <div>
                <label className="block text-white/80 font-medium mb-1">Email</label>
                <input
                  type="email"
                  placeholder="vanessa@example.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full bg-[#0C1B15] border border-white/10 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-white/30"
                />
              </div>

              <div>
                <label className="block text-white/80 font-medium mb-1">Client Tag</label>
                <select
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  className="w-full bg-[#0C1B15] border border-white/10 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-white/30"
                >
                  <option value="VIP Client">VIP Client</option>
                  <option value="Regular">Regular</option>
                  <option value="First Time Client">First Time Client</option>
                  <option value="Sensitive Skin">Sensitive Skin</option>
                  <option value="Tattoo / PMU">Tattoo / PMU</option>
                </select>
              </div>

              <div>
                <label className="block text-white/80 font-medium mb-1">
                  Initial Treatment Formula Notes
                </label>
                <textarea
                  rows={3}
                  placeholder="Add technical formulas, pigment mixes, needle configs, or allergy notes..."
                  value={newFormula}
                  onChange={(e) => setNewFormula(e.target.value)}
                  className="w-full bg-[#0C1B15] border border-white/10 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-white/30 font-mono"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl gold-gradient-bg text-[#0A0A0B] font-bold text-xs transition-colors cursor-pointer"
                >
                  Create Client Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
