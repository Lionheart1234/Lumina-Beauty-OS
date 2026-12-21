import React, { useState, useEffect } from 'react';
import {
  FileCheck2,
  Check,
  FileSignature,
  Plus,
  Trash2,
  Sparkles,
  Eye,
  Settings2,
  Layers,
  ShieldCheck
} from 'lucide-react';
import { BusinessProfile, IntakeFormField, Service, ServiceConsentForm } from '../../types';

interface Props {
  business: BusinessProfile;
  services: Service[];
  onUpdateBusiness: (updated: BusinessProfile) => void;
}

const CONSENT_TEMPLATES: {
  key: string;
  label: string;
  title: string;
  waiverText: string;
  questions: Omit<IntakeFormField, 'id'>[];
}[] = [
  {
    key: 'tattoo',
    label: '+ Tattoo Consent Template',
    title: 'Tattoo Procedure & Bloodborne Safety Consent',
    waiverText:
      'I confirm that I am at least 18 years of age with valid government-issued photo ID. I understand that a tattoo is a permanent alteration to my skin, carries minor risks of infection or allergic reaction to pigments, and requires strict adherence to aftercare instructions. I confirm I am not under the influence of alcohol or blood-thinning substances and have disclosed all relevant medical conditions.',
    questions: [
      {
        label: 'Do you take blood thinners, antibiotics, or have a clotting disorder?',
        type: 'select',
        options: ['No', 'Yes (will discuss with artist before session)'],
        required: true,
        enabled: true
      },
      {
        label: 'Known skin sensitivities (Latex, Adhesives, Lidocaine, Pigments)',
        type: 'text',
        required: false,
        enabled: true
      },
      {
        label: 'Placement area & approximate size',
        type: 'text',
        required: true,
        enabled: true
      }
    ]
  },
  {
    key: 'pmu',
    label: '+ Permanent Makeup (PMU) Template',
    title: 'Permanent Makeup & Cosmetic Tattooing Consent',
    waiverText:
      'I understand that permanent makeup (microblading, powder brows, lip blush, or eyeliner) is a semi-permanent/permanent cosmetic tattoo procedure. Pigment retention varies by skin type, lifestyle, and aftercare, and a follow-up touch-up session may be required. I confirm I am not pregnant or nursing, have not used Accutane in the past 12 months, and have discontinued retinoids around the treatment area.',
    questions: [
      {
        label: 'Are you currently pregnant, nursing, or on Accutane (past 12 months)?',
        type: 'select',
        options: ['No', 'Yes'],
        required: true,
        enabled: true
      },
      {
        label: 'History of keloid scarring, cold sores, or previous PMU work',
        type: 'textarea',
        required: true,
        enabled: true
      }
    ]
  },
  {
    key: 'peel',
    label: '+ Chemical Peel / Esthetics Template',
    title: 'Clinical Peel & Active Skincare Consent',
    waiverText:
      'I understand that chemical exfoliation, enzyme treatments, and clinical facials may cause temporary redness, tightness, dryness, or mild peeling. I have truthfully disclosed all retinoids, prescription topicals, waxing, laser treatments, and allergies. I agree to avoid direct sun exposure and wear broad-spectrum SPF 30+ daily after treatment.',
    questions: [
      {
        label: 'Have you used Retinol, Tretinoin, AHAs, or waxed in the past 7 days?',
        type: 'select',
        options: ['No', 'Discontinued 7+ days ago', 'Yes, within the last 7 days'],
        required: true,
        enabled: true
      },
      {
        label: 'Recent Botox, Fillers, or Lasers (Past 14 Days)',
        type: 'select',
        options: ['None', 'Botox / Dysport', 'Dermal Filler', 'Laser / Microneedling'],
        required: true,
        enabled: true
      }
    ]
  },
  {
    key: 'lash',
    label: '+ Lash & Brow Chemical Template',
    title: 'Lash Extensions / Brow Lamination Consent',
    waiverText:
      'I understand that lash adhesives and lifting/lamination lotions contain active chemical ingredients that can occasionally cause eye or skin sensitivity. I confirm I do not have active eye infections, recent eye surgery, or known cyanoacrylate allergies, and I agree to keep my eyes fully closed during the procedure.',
    questions: [
      {
        label: 'Do you wear contact lenses or have sensitive/watery eyes?',
        type: 'select',
        options: ['No', 'Wear contacts (will remove)', 'Sensitive eyes'],
        required: true,
        enabled: true
      }
    ]
  }
];

export const FormsManager: React.FC<Props> = ({ business, services, onUpdateBusiness }) => {
  const [waiverTitle, setWaiverTitle] = useState(
    business.customWaiverTitle || 'Client Consultation & Service Consent'
  );
  const [waiverText, setWaiverText] = useState(
    business.customWaiverText ||
      'I confirm that I have disclosed all active medical conditions, medications, topicals, and allergies truthfully. I understand the post-care guidelines provided by my practitioner.'
  );
  const [requireSignature, setRequireSignature] = useState(business.requireSignature ?? true);
  const [fields, setFields] = useState<IntakeFormField[]>(
    business.intakeFields || [
      {
        id: 'fld_1',
        label: 'Primary Skin / Hair Concerns',
        type: 'select',
        options: ['General Maintenance', 'Sensitive / Barrier Care', 'Acne & Congestion', 'Anti-Aging'],
        required: true,
        enabled: true
      },
      {
        id: 'fld_2',
        label: 'Known Allergies (Latex, Acrylates, Fragrance)',
        type: 'text',
        required: false,
        enabled: true
      }
    ]
  );
  const [serviceForms, setServiceForms] = useState<ServiceConsentForm[]>(
    business.serviceConsentForms || []
  );

  // Sync local state if user switches businesses
  useEffect(() => {
    setWaiverTitle(business.customWaiverTitle || 'Client Consultation & Service Consent');
    setWaiverText(
      business.customWaiverText ||
        'I confirm that I have disclosed all active medical conditions, medications, topicals, and allergies truthfully.'
    );
    setRequireSignature(business.requireSignature ?? true);
    setFields(business.intakeFields || []);
    setServiceForms(business.serviceConsentForms || []);
  }, [business]);

  const [newQuestionLabel, setNewQuestionLabel] = useState('');
  const [newQuestionType, setNewQuestionType] = useState<'text' | 'textarea' | 'select'>('text');
  const [newQuestionOptions, setNewQuestionOptions] = useState('Option 1, Option 2, Option 3');
  const [questionTargetFormId, setQuestionTargetFormId] = useState<string | null>(null); // null = studio default
  const [showAddQuestionModal, setShowAddQuestionModal] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState<'service_forms' | 'default_form' | 'preview'>(
    'service_forms'
  );
  const [previewServiceId, setPreviewServiceId] = useState<string>(services[0]?.id || '');

  const handleCreateFromTemplate = (templateKey: string) => {
    const tpl = CONSENT_TEMPLATES.find((t) => t.key === templateKey);
    const now = Date.now();
    const newForm: ServiceConsentForm = tpl
      ? {
          id: `cform_${now}`,
          title: tpl.title,
          serviceIds: [],
          waiverText: tpl.waiverText,
          requireSignature: true,
          questions: tpl.questions.map((q, idx) => ({ ...q, id: `qf_${now}_${idx}` }))
        }
      : {
          id: `cform_${now}`,
          title: 'Custom Service Consent Form',
          serviceIds: [],
          waiverText:
            'I acknowledge the procedure details, potential risks, and aftercare requirements for this service.',
          requireSignature: true,
          questions: []
        };
    setServiceForms((prev) => [newForm, ...prev]);
  };

  const handleUpdateServiceForm = (formId: string, patch: Partial<ServiceConsentForm>) => {
    setServiceForms((prev) => prev.map((f) => (f.id === formId ? { ...f, ...patch } : f)));
  };

  const handleToggleServiceAssignment = (formId: string, serviceId: string) => {
    setServiceForms((prev) =>
      prev.map((f) => {
        if (f.id !== formId) return f;
        const exists = f.serviceIds.includes(serviceId);
        return {
          ...f,
          serviceIds: exists
            ? f.serviceIds.filter((id) => id !== serviceId)
            : [...f.serviceIds, serviceId]
        };
      })
    );
  };

  const handleDeleteServiceForm = (formId: string) => {
    setServiceForms((prev) => prev.filter((f) => f.id !== formId));
  };

  const handleDeleteServiceFormQuestion = (formId: string, questionId: string) => {
    setServiceForms((prev) =>
      prev.map((f) =>
        f.id === formId ? { ...f, questions: f.questions.filter((q) => q.id !== questionId) } : f
      )
    );
  };

  const handleToggleField = (id: string) => {
    setFields(fields.map((f) => (f.id === id ? { ...f, enabled: !f.enabled } : f)));
  };

  const handleDeleteField = (id: string) => {
    setFields(fields.filter((f) => f.id !== id));
  };

  const handleAddField = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestionLabel.trim()) return;

    const newField: IntakeFormField = {
      id: `fld_${Date.now()}`,
      label: newQuestionLabel,
      type: newQuestionType,
      options:
        newQuestionType === 'select'
          ? newQuestionOptions.split(',').map((s) => s.trim())
          : undefined,
      required: true,
      enabled: true
    };

    if (questionTargetFormId) {
      setServiceForms((prev) =>
        prev.map((f) =>
          f.id === questionTargetFormId ? { ...f, questions: [...f.questions, newField] } : f
        )
      );
    } else {
      setFields([...fields, newField]);
    }

    setNewQuestionLabel('');
    setQuestionTargetFormId(null);
    setShowAddQuestionModal(false);
  };

  const handleSave = () => {
    const updated: BusinessProfile = {
      ...business,
      customWaiverTitle: waiverTitle,
      customWaiverText: waiverText,
      requireSignature: requireSignature,
      intakeFields: fields,
      serviceConsentForms: serviceForms
    };
    onUpdateBusiness(updated);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const activePreviewForm = serviceForms.find((f) => f.serviceIds.includes(previewServiceId));
  const previewFields = activePreviewForm
    ? activePreviewForm.questions.filter((q) => q.enabled)
    : fields.filter((f) => f.enabled);
  const previewTitle = activePreviewForm ? activePreviewForm.title : waiverTitle;
  const previewWaiver = activePreviewForm ? activePreviewForm.waiverText : waiverText;
  const previewSig = activePreviewForm ? activePreviewForm.requireSignature : requireSignature;

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#0D221A] p-4 rounded-3xl border border-white/10 shadow-xl">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-[#C9A86A]" />
            <span>Service-Specific Digital Consent Forms & Waivers</span>
          </h3>
          <p className="text-xs text-[#D5DFDA]">
            Assign tailored digital consent forms to specific services (Tattoo, PMU, Peels, Lashes) or set a studio-wide default waiver.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {savedSuccess && (
            <span className="text-xs text-emerald-400 bg-emerald-950/60 border border-emerald-700/50 px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5">
              <Check className="w-4 h-4" /> Saved to Booking Site
            </span>
          )}

          <button
            onClick={handleSave}
            className="px-5 py-2.5 rounded-xl gold-gradient-bg text-[#07130E] font-bold text-xs flex items-center gap-1.5 shadow-md cursor-pointer hover:brightness-105"
          >
            <Check className="w-4 h-4" />
            <span>Publish to Booking Site</span>
          </button>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={() => setActiveTab('service_forms')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'service_forms'
              ? 'gold-gradient-bg text-[#07130E] shadow-md'
              : 'bg-[#0D221A] text-[#D5DFDA] border border-white/10 hover:border-white/30'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Service-Specific Forms ({serviceForms.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('default_form')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'default_form'
              ? 'gold-gradient-bg text-[#07130E] shadow-md'
              : 'bg-[#0D221A] text-[#D5DFDA] border border-white/10 hover:border-white/30'
          }`}
        >
          <Settings2 className="w-3.5 h-3.5" />
          <span>Studio Default Waiver</span>
        </button>

        <button
          onClick={() => setActiveTab('preview')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'preview'
              ? 'gold-gradient-bg text-[#07130E] shadow-md'
              : 'bg-[#0D221A] text-[#D5DFDA] border border-white/10 hover:border-white/30'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Live Booking Preview</span>
        </button>
      </div>

      {/* TAB 1: SERVICE-SPECIFIC CONSENT FORMS */}
      {activeTab === 'service_forms' && (
        <div className="space-y-6">
          {/* Quick-Add Templates Bar */}
          <div className="bg-[#0D221A] rounded-3xl border border-white/10 p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#C9A86A]" />
                  <span>Create a Service-Specific Consent Form</span>
                </h4>
                <p className="text-xs text-[#D5DFDA]/75 mt-0.5">
                  Start from an industry template or create a blank custom consent form, then check which services require it.
                </p>
              </div>
              <button
                onClick={() => handleCreateFromTemplate('blank')}
                className="px-3.5 py-2 rounded-xl bg-[#091712] hover:bg-[#1B362A] border border-white/15 text-[#C9A86A] font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Blank Consent Form</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {CONSENT_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.key}
                  onClick={() => handleCreateFromTemplate(tpl.key)}
                  className="px-3 py-1.5 rounded-xl bg-[#07130E] hover:bg-[#143327] border border-white/10 hover:border-[#C9A86A]/50 text-xs text-[#D5DFDA] hover:text-white font-medium transition-colors cursor-pointer"
                >
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>

          {serviceForms.length === 0 ? (
            <div className="bg-[#0D221A] rounded-3xl border border-dashed border-white/15 p-10 text-center space-y-2">
              <FileSignature className="w-8 h-8 text-[#C9A86A]/70 mx-auto" />
              <h4 className="text-sm font-bold text-white">No service-specific consent forms yet</h4>
              <p className="text-xs text-[#D5DFDA]/70 max-w-md mx-auto">
                Click any template above (like Tattoo, Permanent Makeup, or Chemical Peel) to attach a dedicated legal consent form to specific services. Any unassigned service uses your Studio Default Waiver.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {serviceForms.map((form) => (
                <div
                  key={form.id}
                  className="bg-[#0D221A] rounded-3xl border border-white/15 p-6 space-y-5 shadow-xl"
                >
                  <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#1B362A]">
                    <div className="flex-1 space-y-2">
                      <label className="text-[10px] uppercase tracking-wider font-bold text-[#C9A86A]">
                        Consent Form Title
                      </label>
                      <input
                        type="text"
                        value={form.title}
                        onChange={(e) => handleUpdateServiceForm(form.id, { title: e.target.value })}
                        className="w-full bg-[#07130E] border border-white/10 rounded-xl px-3.5 py-2 text-sm font-bold text-white focus:outline-none focus:border-[#C9A86A]"
                      />
                    </div>
                    <button
                      onClick={() => handleDeleteServiceForm(form.id)}
                      title="Delete consent form"
                      className="p-2 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 border border-rose-500/30 text-rose-300 cursor-pointer mt-5"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Assign to Services */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-white block">
                      Apply this consent form to these services ({form.serviceIds.length} selected):
                    </label>
                    {services.length === 0 ? (
                      <p className="text-xs text-[#D5DFDA]/60 italic">
                        Add services in the Services tab first to assign them here.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {services.map((srv) => {
                          const assigned = form.serviceIds.includes(srv.id);
                          return (
                            <button
                              key={srv.id}
                              type="button"
                              onClick={() => handleToggleServiceAssignment(form.id, srv.id)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer flex items-center gap-1.5 ${
                                assigned
                                  ? 'bg-[#C9A86A]/20 border-[#C9A86A] text-white font-semibold'
                                  : 'bg-[#07130E] border-white/10 text-[#D5DFDA]/75 hover:border-white/30'
                              }`}
                            >
                              <span
                                className={`w-3.5 h-3.5 rounded flex items-center justify-center border ${
                                  assigned
                                    ? 'bg-[#C9A86A] border-[#C9A86A] text-[#07130E]'
                                    : 'border-white/25'
                                }`}
                              >
                                {assigned && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                              </span>
                              <span>{srv.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Consent Legal Text */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-white block">
                      Service-Specific Consent & Liability Terms
                    </label>
                    <textarea
                      rows={4}
                      value={form.waiverText}
                      onChange={(e) =>
                        handleUpdateServiceForm(form.id, { waiverText: e.target.value })
                      }
                      className="w-full bg-[#07130E] border border-white/10 rounded-xl p-3.5 text-xs text-white leading-relaxed focus:outline-none focus:border-[#C9A86A]"
                    />
                  </div>

                  {/* Service-Specific Safety Questions */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-white">
                        Service-Specific Screening Questions ({form.questions.length})
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setQuestionTargetFormId(form.id);
                          setShowAddQuestionModal(true);
                        }}
                        className="px-3 py-1 rounded-lg bg-[#091712] hover:bg-[#1B362A] border border-white/15 text-[#C9A86A] text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add Question</span>
                      </button>
                    </div>

                    {form.questions.length > 0 && (
                      <div className="space-y-2">
                        {form.questions.map((q) => (
                          <div
                            key={q.id}
                            className="p-3 rounded-xl bg-[#07130E] border border-white/10 flex items-center justify-between gap-3 text-xs"
                          >
                            <div>
                              <p className="font-medium text-white">{q.label}</p>
                              {q.options && (
                                <p className="text-[11px] text-[#D5DFDA]/60 mt-0.5">
                                  Options: {q.options.join(' • ')}
                                </p>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteServiceFormQuestion(form.id, q.id)}
                              className="text-[#D5DFDA]/50 hover:text-rose-400 p-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Digital Signature Toggle */}
                  <div className="flex items-center gap-2.5 pt-2 border-t border-[#1B362A]">
                    <input
                      type="checkbox"
                      id={`sig_${form.id}`}
                      checked={form.requireSignature}
                      onChange={(e) =>
                        handleUpdateServiceForm(form.id, { requireSignature: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#C9A86A] cursor-pointer"
                    />
                    <label
                      htmlFor={`sig_${form.id}`}
                      className="text-xs font-medium text-white cursor-pointer"
                    >
                      Require ESIGN Digital Signature before booking this service
                    </label>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: STUDIO DEFAULT WAIVER */}
      {activeTab === 'default_form' && (
        <div className="space-y-6">
          {/* Section 1: Custom Questionnaire Fields */}
          <div className="bg-[#0D221A] rounded-3xl border border-white/10 p-6 md:p-8 space-y-6 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-[#1B362A]">
              <div>
                <h4 className="text-base font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#C9A86A]" />
                  <span>Default Pre-Service Questions</span>
                </h4>
                <p className="text-xs text-[#D5DFDA]/80 mt-0.5">
                  Shown during Step 3 of online booking for any service without a custom service-specific form.
                </p>
              </div>

              <button
                onClick={() => {
                  setQuestionTargetFormId(null);
                  setShowAddQuestionModal(true);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-[#091712] hover:bg-[#1B362A] border border-white/20/40 text-[#C9A86A] font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Question</span>
              </button>
            </div>

            <div className="space-y-3">
              {fields.map((field) => (
                <div
                  key={field.id}
                  className={`p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 text-xs ${
                    field.enabled
                      ? 'bg-[#07130E] border-white/10'
                      : 'bg-[#07130E]/50 border-[#1B362A] opacity-60'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-sm">{field.label}</span>
                      <span className="text-[10px] font-mono uppercase bg-[#091712] text-[#C9A86A] px-2 py-0.5 rounded border border-white/10">
                        {field.type}
                      </span>
                      {field.required && (
                        <span className="text-[10px] font-bold text-rose-400 bg-rose-950/40 px-1.5 py-0.2 rounded">
                          Required
                        </span>
                      )}
                    </div>
                    {field.options && (
                      <p className="text-[11px] text-[#D5DFDA]/70">
                        Options: {field.options.join(' • ')}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleToggleField(field.id)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                        field.enabled
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/60'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {field.enabled ? 'Active on Microsite' : 'Hidden'}
                    </button>

                    <button
                      onClick={() => handleDeleteField(field.id)}
                      className="text-[#D5DFDA]/60 hover:text-rose-400 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 2: Custom Liability Waiver & Signature */}
          <div className="bg-[#0D221A] rounded-3xl border border-white/10 p-6 md:p-8 space-y-6 shadow-xl">
            <div className="pb-4 border-b border-[#1B362A]">
              <h4 className="text-base font-bold text-white flex items-center gap-2">
                <FileSignature className="w-4 h-4 text-[#C9A86A]" />
                <span>Default Studio Liability Waiver & Consent Text</span>
              </h4>
              <p className="text-xs text-[#D5DFDA]/80 mt-0.5">
                Used automatically for any service that does not have its own dedicated consent form.
              </p>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-white font-medium mb-1.5">Waiver Title</label>
                <input
                  type="text"
                  value={waiverTitle}
                  onChange={(e) => setWaiverTitle(e.target.value)}
                  className="w-full bg-[#07130E] border border-white/10 rounded-xl px-3.5 py-2.5 text-white text-xs focus:outline-none focus:border-white/30"
                />
              </div>

              <div>
                <label className="block text-white font-medium mb-1.5">
                  Liability Release Terms & Disclaimers
                </label>
                <textarea
                  rows={4}
                  value={waiverText}
                  onChange={(e) => setWaiverText(e.target.value)}
                  className="w-full bg-[#07130E] border border-white/10 rounded-xl p-3.5 text-white text-xs leading-relaxed focus:outline-none focus:border-white/30"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="req_sig"
                  checked={requireSignature}
                  onChange={(e) => setRequireSignature(e.target.checked)}
                  className="w-4 h-4 accent-[#C9A86A] cursor-pointer"
                />
                <label htmlFor="req_sig" className="text-sm font-medium text-white cursor-pointer">
                  Require Mandatory Client Digital Touch Signature (ESIGN Compliant)
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: LIVE PREVIEW OF MICROSITE INTAKE SECTION */}
      {activeTab === 'preview' && (
        <div className="bg-[#0D221A] rounded-3xl border border-white/20 p-6 md:p-8 space-y-6 shadow-2xl">
          <div className="pb-4 border-b border-[#1B362A] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold text-[#C9A86A] uppercase tracking-wider">
                {activePreviewForm ? 'Service-Specific Consent Form' : 'Studio Default Waiver'}
              </span>
              <h4 className="text-lg font-bold text-white mt-0.5">{previewTitle}</h4>
            </div>

            {services.length > 0 && (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-[#D5DFDA]/70">Preview for service:</span>
                <select
                  value={previewServiceId}
                  onChange={(e) => setPreviewServiceId(e.target.value)}
                  className="bg-[#07130E] border border-white/15 rounded-xl px-3 py-1.5 text-white text-xs focus:outline-none focus:border-[#C9A86A]"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="bg-[#07130E] rounded-2xl p-6 border border-white/10 space-y-5 text-xs">
            <h5 className="font-bold text-white text-sm">Client Pre-Service Consultation</h5>

            {previewFields.map((field) => (
              <div key={field.id} className="space-y-1">
                <label className="block font-medium text-[#D5DFDA]">
                  {field.label} {field.required && <span className="text-rose-400">*</span>}
                </label>
                {field.type === 'select' ? (
                  <select className="w-full bg-[#091712] border border-white/10 rounded-xl px-3 py-2 text-white">
                    {field.options?.map((opt, i) => (
                      <option key={i}>{opt}</option>
                    ))}
                  </select>
                ) : field.type === 'textarea' ? (
                  <textarea
                    rows={2}
                    className="w-full bg-[#091712] border border-white/10 rounded-xl px-3 py-2 text-white"
                  />
                ) : (
                  <input
                    type="text"
                    placeholder="Client answer..."
                    className="w-full bg-[#091712] border border-white/10 rounded-xl px-3 py-2 text-white"
                  />
                )}
              </div>
            ))}

            <div className="p-4 bg-[#091712] rounded-xl border border-white/10 space-y-2">
              <p className="font-bold text-white">{previewTitle}</p>
              <p className="text-[#D5DFDA] leading-relaxed text-[11px]">{previewWaiver}</p>
            </div>

            {previewSig && (
              <div className="p-4 bg-[#07130E] rounded-xl border border-white/10 space-y-2">
                <span className="font-bold text-white text-xs block">
                  Client Digital Touch Signature *
                </span>
                <div className="h-14 rounded-lg bg-[#091712] border border-dashed border-white/15 flex items-center justify-center font-serif italic text-[#C9A86A] text-base select-none">
                  Taylor Morgan (Digitally Signed)
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add Custom Question Modal */}
      {showAddQuestionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-md rounded-3xl bg-[#0D221A] border border-white/20 p-6 shadow-2xl text-white space-y-4">
            <h4 className="text-base font-bold text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#C9A86A]" />
              <span>Add Custom Consent Question</span>
            </h4>

            <form onSubmit={handleAddField} className="space-y-3 text-xs">
              <div>
                <label className="block text-white font-medium mb-1">Question Title / Label *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Any history of keloid scarring or blood thinners?"
                  value={newQuestionLabel}
                  onChange={(e) => setNewQuestionLabel(e.target.value)}
                  className="w-full bg-[#07130E] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-white/30"
                />
              </div>

              <div>
                <label className="block text-white font-medium mb-1">Answer Type</label>
                <select
                  value={newQuestionType}
                  onChange={(e) => setNewQuestionType(e.target.value as 'text' | 'textarea' | 'select')}
                  className="w-full bg-[#07130E] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-white/30"
                >
                  <option value="text">Single-line Text</option>
                  <option value="textarea">Multi-line Paragraph</option>
                  <option value="select">Dropdown Choice</option>
                </select>
              </div>

              {newQuestionType === 'select' && (
                <div>
                  <label className="block text-white font-medium mb-1">Comma-separated Options</label>
                  <input
                    type="text"
                    value={newQuestionOptions}
                    onChange={(e) => setNewQuestionOptions(e.target.value)}
                    placeholder="Option 1, Option 2, Option 3"
                    className="w-full bg-[#07130E] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-white/30"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddQuestionModal(false);
                    setQuestionTargetFormId(null);
                  }}
                  className="py-2.5 rounded-xl bg-[#091712] text-[#D5DFDA] font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2.5 rounded-xl gold-gradient-bg text-[#07130E] font-bold shadow-md cursor-pointer"
                >
                  Add Question
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
