import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  ShieldCheck,
  Palette,
  Droplets,
  Scissors,
  Eye,
  HeartPulse,
  Plus,
  Check,
  Trash2,
  ClipboardCheck
} from 'lucide-react';
import { BusinessProfile } from '../../types';

export type ProfessionKey =
  | 'tattoo'
  | 'pmu'
  | 'esthetics'
  | 'hair_barber'
  | 'lashes_brows'
  | 'massage';

interface LogItem {
  id: string;
  title: string;
  detail: string;
  meta: string;
  status: string;
}

interface Props {
  business: BusinessProfile;
}

const MODULES: {
  key: ProfessionKey;
  label: string;
  shortLabel: string;
  icon: typeof Sparkles;
  tagline: string;
  matchKeywords: string[];
}[] = [
  {
    key: 'tattoo',
    label: 'Tattoo Studio Suite',
    shortLabel: 'Tattoo',
    icon: ShieldCheck,
    tagline: 'Autoclave spore logs, pigment/needle lot compliance & custom stencil queue.',
    matchKeywords: ['tattoo', 'body art']
  },
  {
    key: 'pmu',
    label: 'PMU Artist Lab',
    shortLabel: 'PMU',
    icon: Palette,
    tagline: 'Fitzpatrick pigment modifiers, retention tracking & 6–8 week touch-up tracker.',
    matchKeywords: ['permanent makeup', 'pmu', 'microblading']
  },
  {
    key: 'esthetics',
    label: 'Clinical Esthetics Lab',
    shortLabel: 'Esthetics',
    icon: Droplets,
    tagline: 'Peel protocol safety checks, Fitzpatrick guides & homecare regimen builder.',
    matchKeywords: ['esthetic', 'skincare', 'skin', 'facial', 'spa']
  },
  {
    key: 'hair_barber',
    label: 'Color Bar & Chair Tools',
    shortLabel: 'Hair & Barber',
    icon: Scissors,
    tagline: 'Color mixing ratio calculator, developer math & backbar gram tracker.',
    matchKeywords: ['hair', 'salon', 'barber', 'grooming', 'color']
  },
  {
    key: 'lashes_brows',
    label: 'Lash & Brow Studio',
    shortLabel: 'Lashes & Brows',
    icon: Eye,
    tagline: 'Adhesive humidity/temp sweet-spot monitor & lash curl mapping reference.',
    matchKeywords: ['lash', 'brow', 'nail']
  },
  {
    key: 'massage',
    label: 'Massage & SOAP Suite',
    shortLabel: 'Massage',
    icon: HeartPulse,
    tagline: 'Quick SOAP session builder, pressure zones & modality tracking.',
    matchKeywords: ['massage', 'wellness', 'therapy']
  }
];

function detectProfessions(category: string): ProfessionKey[] {
  const lower = (category || '').toLowerCase();
  const matched = MODULES.filter((m) => m.matchKeywords.some((kw) => lower.includes(kw))).map(
    (m) => m.key
  );
  return matched.length > 0 ? matched : ['esthetics'];
}

export const ProfessionModulePanel: React.FC<Props> = ({ business }) => {
  const detected = useMemo(() => detectProfessions(business.category), [business.category]);
  const [activeKey, setActiveKey] = useState<ProfessionKey>(detected[0]);

  // Persistent local studio toolkit logs per business + module
  const storageKey = `nextkept_prof_logs_${business.id}_${activeKey}`;
  const loadLogs = (key: string, fallback: LogItem[]): LogItem[] => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  };

  const defaultLogsByModule: Record<ProfessionKey, LogItem[]> = {
    tattoo: [
      {
        id: 't1',
        title: 'Autoclave Spore Test — Weekly Pass',
        detail: 'Steam cycle 273°F / 30 PSI • Biological indicator negative',
        meta: 'Next due in 7 days',
        status: 'Passed'
      },
      {
        id: 't2',
        title: 'Dynamic Triple Black Ink • Lot #DTB-9042',
        detail: 'Exp 11/2028 • Paired with Kwadron 3RL & 7RM Sterile Cartridges',
        meta: 'Health Dept Log',
        status: 'Verified'
      }
    ],
    pmu: [
      {
        id: 'p1',
        title: 'Powder Brows — Neutral Brown + Warm Modifier (3:1)',
        detail: 'Fitzpatrick III • Cool undertone neutralized with 2 drops Honey Gold',
        meta: '0.30mm 1RL @ 6.2V',
        status: 'Saved Mix'
      },
      {
        id: 'p2',
        title: '6-Week Healed Touch-Up Queue',
        detail: 'Review pigment retention before color boost session',
        meta: 'Follow-up Protocol',
        status: 'Active'
      }
    ],
    esthetics: [
      {
        id: 'e1',
        title: 'BioRePeel Cl3 35% — Protocol Checklist',
        detail: 'Verify 7-day retinoid hold • Apply 2 passes • Finish with SPF 50',
        meta: 'Fitzpatrick I–VI Safe',
        status: 'Protocol'
      },
      {
        id: 'e2',
        title: 'Barrier Repair Homecare Kit',
        detail: 'Gentle Milky Cleanser + Ceramide Serum + Mineral SPF 40',
        meta: 'Post-Peel Regimen',
        status: 'Recommended'
      }
    ],
    hair_barber: [
      {
        id: 'h1',
        title: 'Dimensional Lived-In Blonde Formula',
        detail: '40g Lightener + 60g 20Vol (1:1.5) • Tone 9V + 9NB equal parts',
        meta: '35 min processing',
        status: 'Formula'
      }
    ],
    lashes_brows: [
      {
        id: 'l1',
        title: 'Wispy Cat-Eye Lash Map',
        detail: 'Inner 9–10mm C • Mid 11–12mm CC • Outer 13–14mm D (0.03 fans)',
        meta: 'Optimal Adhesive: 52% RH',
        status: 'Saved Map'
      }
    ],
    massage: [
      {
        id: 'm1',
        title: 'Upper Trapezius & Cervical Release (SOAP)',
        detail: 'S: Desk tension • O: Hypertonic upper traps • A: Trigger points • P: 60m deep tissue + heat',
        meta: 'Firm Pressure',
        status: 'Template'
      }
    ]
  };

  const [logs, setLogs] = useState<LogItem[]>(() =>
    loadLogs(storageKey, defaultLogsByModule[activeKey])
  );
  const [newTitle, setNewTitle] = useState('');
  const [newDetail, setNewDetail] = useState('');
  const [newMeta, setNewMeta] = useState('');

  // Interactive calculators for specific professions
  const [colorGrams, setColorGrams] = useState(40);
  const [mixRatio, setMixRatio] = useState(1.5);
  const [roomHumidity, setRoomHumidity] = useState(50);
  const [roomTemp, setRoomTemp] = useState(70);

  const switchModule = (key: ProfessionKey) => {
    setActiveKey(key);
    const nextKey = `nextkept_prof_logs_${business.id}_${key}`;
    setLogs(loadLogs(nextKey, defaultLogsByModule[key]));
  };

  const persistLogs = (next: LogItem[]) => {
    setLogs(next);
    try {
      localStorage.setItem(`nextkept_prof_logs_${business.id}_${activeKey}`, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  };

  const handleAddLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const item: LogItem = {
      id: `log_${Date.now()}`,
      title: newTitle.trim(),
      detail: newDetail.trim() || 'Recorded in studio log.',
      meta: newMeta.trim() || new Date().toISOString().split('T')[0],
      status: 'Logged'
    };
    persistLogs([item, ...logs]);
    setNewTitle('');
    setNewDetail('');
    setNewMeta('');
  };

  const activeModule = MODULES.find((m) => m.key === activeKey) || MODULES[0];
  const ActiveIcon = activeModule.icon;
  const humidityOptimal = roomHumidity >= 45 && roomHumidity <= 60;

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="bg-[#10261E] p-5 rounded-3xl border border-white/10 shadow-xl space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-[10px] uppercase tracking-widest font-bold text-[#C9A86A]">
              Auto-Matched to Your Specialties: {business.category}
            </span>
            <h3 className="text-lg font-bold text-white flex items-center gap-2 mt-0.5">
              <ActiveIcon className="w-5 h-5 text-[#C9A86A]" />
              <span>{activeModule.label}</span>
            </h3>
            <p className="text-xs text-[#D8D1C5]/80 mt-0.5">{activeModule.tagline}</p>
          </div>
        </div>

        {/* Profession Module Switcher */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pt-1 pb-1">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            const isDetected = detected.includes(mod.key);
            const isSelected = activeKey === mod.key;
            return (
              <button
                key={mod.key}
                type="button"
                onClick={() => switchModule(mod.key)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-all border ${
                  isSelected
                    ? 'gold-gradient-bg text-[#0A0A0B] border-[#C9A86A] shadow-md'
                    : 'bg-[#0A0A0B] text-[#D8D1C5] border-white/10 hover:border-white/30'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{mod.shortLabel}</span>
                {isDetected && !isSelected && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C9A86A]" title="Matched to your studio" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Profession-Specific Widget */}
      {activeKey === 'hair_barber' && (
        <div className="bg-[#10261E] rounded-3xl border border-[#C9A86A]/35 p-5 space-y-3 shadow-lg">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#C9A86A] flex items-center gap-1.5">
            <Scissors className="w-4 h-4" />
            <span>Color Bar Formula Ratio Calculator</span>
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[#0A0A0B] border border-white/10">
              <label className="block text-[#D8D1C5]/70 mb-1">Color / Lightener (grams)</label>
              <input
                type="number"
                min="5"
                value={colorGrams}
                onChange={(e) => setColorGrams(Number(e.target.value) || 0)}
                className="w-full bg-[#10261E] border border-white/15 rounded-lg px-2.5 py-1.5 text-white font-mono"
              />
            </div>
            <div className="p-3 rounded-xl bg-[#0A0A0B] border border-white/10">
              <label className="block text-[#D8D1C5]/70 mb-1">Developer Ratio</label>
              <select
                value={mixRatio}
                onChange={(e) => setMixRatio(Number(e.target.value))}
                className="w-full bg-[#10261E] border border-white/15 rounded-lg px-2.5 py-1.5 text-white font-mono"
              >
                <option value={1}>1 : 1 (Standard)</option>
                <option value={1.5}>1 : 1.5 (Demi / Gloss)</option>
                <option value={2}>1 : 2 (High-Lift / Bleach)</option>
              </select>
            </div>
            <div className="p-3 rounded-xl bg-[#0A0A0B] border border-[#C9A86A]/40 flex flex-col justify-center">
              <span className="text-[10px] uppercase font-bold text-[#C9A86A]">Developer Needed</span>
              <span className="text-xl font-mono font-bold text-white mt-0.5">
                {Math.round(colorGrams * mixRatio)}g{' '}
                <span className="text-xs text-[#D8D1C5]/60 font-normal">
                  (Total {Math.round(colorGrams * (1 + mixRatio))}g)
                </span>
              </span>
            </div>
          </div>
        </div>
      )}

      {activeKey === 'lashes_brows' && (
        <div className="bg-[#10261E] rounded-3xl border border-[#C9A86A]/35 p-5 space-y-3 shadow-lg">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#C9A86A] flex items-center gap-1.5">
            <Eye className="w-4 h-4" />
            <span>Lash Adhesive Environment Monitor</span>
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[#0A0A0B] border border-white/10">
              <label className="block text-[#D8D1C5]/70 mb-1">Room Humidity (%)</label>
              <input
                type="number"
                min="10"
                max="95"
                value={roomHumidity}
                onChange={(e) => setRoomHumidity(Number(e.target.value) || 0)}
                className="w-full bg-[#10261E] border border-white/15 rounded-lg px-2.5 py-1.5 text-white font-mono"
              />
            </div>
            <div className="p-3 rounded-xl bg-[#0A0A0B] border border-white/10">
              <label className="block text-[#D8D1C5]/70 mb-1">Studio Temp (°F)</label>
              <input
                type="number"
                min="55"
                max="85"
                value={roomTemp}
                onChange={(e) => setRoomTemp(Number(e.target.value) || 0)}
                className="w-full bg-[#10261E] border border-white/15 rounded-lg px-2.5 py-1.5 text-white font-mono"
              />
            </div>
            <div className="p-3 rounded-xl bg-[#0A0A0B] border border-[#C9A86A]/40 flex flex-col justify-center">
              <span className="text-[10px] uppercase font-bold text-[#C9A86A]">Cure Speed Status</span>
              <span className="text-sm font-bold text-white mt-0.5">
                {humidityOptimal
                  ? '✓ Optimal Retention Band (45–60%)'
                  : roomHumidity < 45
                  ? 'Low Humidity — Slower Cure (Use Booster)'
                  : 'High Humidity — Fast Cure (Watch Shock Cure)'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Quick-Add Entry Form */}
      <form
        onSubmit={handleAddLog}
        className="bg-[#10261E] rounded-3xl border border-white/10 p-5 space-y-3 shadow-lg text-xs"
      >
        <h4 className="font-bold text-white flex items-center gap-1.5">
          <ClipboardCheck className="w-4 h-4 text-[#C9A86A]" />
          <span>
            Add Entry to {activeModule.label}
          </span>
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <input
            type="text"
            required
            placeholder={
              activeKey === 'tattoo'
                ? 'e.g. Ink Lot # or Spore Test'
                : activeKey === 'pmu'
                ? 'e.g. Pigment Mix / Touch-Up Note'
                : 'Entry title *'
            }
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#C9A86A]"
          />
          <input
            type="text"
            placeholder="Details, settings, ratios, or compliance note"
            value={newDetail}
            onChange={(e) => setNewDetail(e.target.value)}
            className="bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#C9A86A]"
          />
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Tag / Date / Lot"
              value={newMeta}
              onChange={(e) => setNewMeta(e.target.value)}
              className="flex-1 bg-[#0A0A0B] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#C9A86A]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl gold-gradient-bg text-[#0A0A0B] font-extrabold flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>
      </form>

      {/* Saved Studio Entries */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {logs.map((item) => (
          <div
            key={item.id}
            className="p-4 rounded-2xl bg-[#10261E] border border-white/10 space-y-2 shadow-md flex flex-col justify-between"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h5 className="font-bold text-sm text-white">{item.title}</h5>
                <p className="text-xs text-[#D8D1C5]/80 mt-1 leading-relaxed">{item.detail}</p>
              </div>
              <button
                type="button"
                onClick={() => persistLogs(logs.filter((x) => x.id !== item.id))}
                className="text-white/40 hover:text-white p-1 cursor-pointer shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-white/10 text-[11px]">
              <span className="font-mono text-[#D8D1C5]/70">{item.meta}</span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#C9A86A]/15 border border-[#C9A86A]/35 text-[#E7D0A1] font-bold text-[10px]">
                <Check className="w-3 h-3" /> {item.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
