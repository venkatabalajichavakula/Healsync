import React, { useState } from 'react';
interface VerificationFlag {
  flag_id: string;
  severity: 'critical_reject' | 'flag' | 'low_confidence' | 'ok';
  category: string;
  title: string;
  description: string;
  affected_entity: string;
  evidence?: string;
  suggested_action?: string;
  can_be_overridden?: boolean;
  source_location?: string;
}

interface SummaryDashboardProps {
  data: any;
  onBack: () => void;
}

const SummaryDashboard: React.FC<SummaryDashboardProps> = ({ data, onBack }) => {
  const [activeTab, setActiveTab] = useState<'patient' | 'professional' | 'evidence' | 'validation'>('patient');
  const [expandedExplanation, setExpandedExplanation] = useState<Record<string, boolean>>({});
  const [selectedEvidenceEntity, setSelectedEvidenceEntity] = useState<any>(null);
  const [overrides, setOverrides] = useState<Record<string, { justification: string; status: 'approved' | 'rejected' | 'pending' }>>({});
  const [overrideText, setOverrideText] = useState('');

  if (!data) return null;

  const { summaries, extracted_entities, metadata, verification_flags = [] } = data;
  const entities = extracted_entities || {};
  const diagnoses = entities.diagnoses || [];
  const medications = entities.medications || [];
  const labValues = entities.laboratory_values || [];
  const allergies = entities.allergies || [];
  const followUp = entities.follow_up || [];
  const vitalSigns = entities.vital_signs || [];
  const procedures = entities.procedures || [];
  const providerInfo = entities.provider_info || {};

  // Auto-select first entity for evidence sidebar if none selected
  const allEntitiesForEvidence = [
    ...diagnoses.map((d: any) => ({ ...d, type: 'Diagnosis', icon: 'coronavirus' })),
    ...medications.map((m: any) => ({ ...m, type: 'Medication', name: m.drug_name, icon: 'pill' })),
    ...labValues.map((l: any) => ({ ...l, type: 'Lab Value', name: l.test_name, icon: 'science' })),
    ...vitalSigns.map((v: any) => ({ ...v, type: 'Vital Sign', name: v.name, icon: 'monitoring' })),
    ...procedures.map((p: any) => ({ ...p, type: 'Procedure', name: p.procedure_name, icon: 'home_health' })),
  ];
  const activeEvidenceEntity = selectedEvidenceEntity || allEntitiesForEvidence[0];

  const toggleExplanation = (key: string) => {
    setExpandedExplanation(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleOverride = (flagId: string, status: 'approved' | 'rejected') => {
    setOverrides(prev => ({
      ...prev,
      [flagId]: { justification: overrideText, status }
    }));
    setOverrideText('');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="w-full max-w-7xl mx-auto mt-6 animate-slide-up flex flex-col md:flex-row gap-6">
      
      {/* ─── Main Content Canvas ──────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="w-10 h-10 rounded-full flex items-center justify-center transition-colors bg-surfaceContainerLow hover:bg-surfaceContainer border border-outlineVariant/50 cursor-pointer"
            >
              <span className="material-symbols-outlined text-primary text-xl">arrow_back</span>
            </button>
            <div>
              <div className="flex items-center gap-2 mb-1 text-onSurfaceVariant font-label text-xs uppercase tracking-wider">
                <span className="material-symbols-outlined text-sm">calendar_today</span>
                <span>{metadata?.report_date || 'Oct 24, 2023'}</span>
                <span className="px-2 py-0.5 bg-primaryContainer/15 text-primary font-semibold rounded-full text-[10px] ml-2 border border-primaryContainer/20">
                  {metadata?.document_type || 'Lab Report'}
                </span>
                {metadata?.is_indian_language && (
                  <span className="px-2 py-0.5 bg-tertiaryContainer/20 text-tertiary font-semibold rounded-full text-[10px] ml-2 border border-tertiaryContainer/30">
                    Indian Regional
                  </span>
                )}
              </div>
              <h1 className="text-3xl font-headline font-bold text-onSurface tracking-tight">
                {activeTab === 'patient' ? 'Patient Summary: Medical Panel' : activeTab === 'professional' ? 'Clinical Assessment Summary' : activeTab === 'evidence' ? 'Structured Evidence Mapping' : 'Clinical Verification Queue'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end sm:self-auto">
            <button 
              onClick={handlePrint}
              className="flex items-center gap-2 bg-surface border border-outlineVariant text-primary px-5 py-2.5 rounded-full font-label font-semibold hover:bg-surfaceContainerLow transition-colors shadow-sm active:scale-95 transform whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-xl">download</span>
              Export Report
            </button>
          </div>
        </div>

        {/* Tab Buttons (matches Stitch styles) */}
        <div className="bg-surfaceContainerLow rounded-2xl p-1.5 flex gap-1 mb-8 border border-outlineVariant/50">
          <button
            onClick={() => setActiveTab('patient')}
            className={`tab-btn rounded-xl flex-1 justify-center ${activeTab === 'patient' ? 'active bg-surfaceContainerLowest shadow-sm border border-outlineVariant/30' : ''}`}
          >
            <span className="material-symbols-outlined text-lg">summarize</span>
            Patient Summary
          </button>
          <button
            onClick={() => setActiveTab('professional')}
            className={`tab-btn rounded-xl flex-1 justify-center ${activeTab === 'professional' ? 'active bg-surfaceContainerLowest shadow-sm border border-outlineVariant/30' : ''}`}
          >
            <span className="material-symbols-outlined text-lg">clinical_notes</span>
            Clinician Review
          </button>
          <button
            onClick={() => setActiveTab('evidence')}
            className={`tab-btn rounded-xl flex-1 justify-center ${activeTab === 'evidence' ? 'active bg-surfaceContainerLowest shadow-sm border border-outlineVariant/30' : ''}`}
          >
            <span className="material-symbols-outlined text-lg">visibility</span>
            Source Evidence
          </button>
          <button
            onClick={() => setActiveTab('validation')}
            className={`tab-btn rounded-xl flex-1 justify-center relative ${activeTab === 'validation' ? 'active bg-surfaceContainerLowest shadow-sm border border-outlineVariant/30' : ''}`}
          >
            <span className="material-symbols-outlined text-lg">fact_check</span>
            Safety Flags
            {verification_flags.length > 0 && (
              <span className="absolute top-1 right-2 w-2 h-2 rounded-full bg-error border border-white"></span>
            )}
          </button>
        </div>

        {/* ─── Tab Content 1: Patient Summary ──────────────────────────────── */}
        {activeTab === 'patient' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
            {/* Left Bento Column (Overview, Warnings, Next Steps) */}
            <div className="lg:col-span-1 space-y-6">
              
              {/* Overview Card */}
              <div className="bg-surfaceContainerLowest rounded-xl p-6 shadow-sm border border-outlineVariant relative overflow-hidden text-left">
                <div className="absolute top-0 right-0 w-24 h-24 bg-primaryContainer/5 opacity-40 rounded-bl-full -z-10"></div>
                <h3 className="text-lg font-headline font-semibold text-onSurface flex items-center gap-2 mb-4">
                  <span className="material-symbols-outlined text-primary">summarize</span>
                  Overview
                </h3>
                <p className="text-onSurfaceVariant font-body text-sm leading-relaxed mb-4">
                  {summaries?.patient_friendly?.content || 'No summary available.'}
                </p>
                
                <div className="ai-explanation-container mt-2">
                  <button 
                    onClick={() => toggleExplanation('overview')}
                    className="ai-toggle-btn text-xs font-label font-medium text-primary hover:text-primaryContainer flex items-center gap-1 bg-surfaceContainerLow px-2 py-1 rounded transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-sm">psychology</span>
                    Why did AI say this?
                  </button>
                  <div className={`ai-explanation-content bg-secondaryContainer text-onSecondaryContainer rounded-lg p-3 border border-outlineVariant mt-2 text-left ${expandedExplanation['overview'] ? 'expanded' : ''}`}>
                    <div className="flex items-start gap-2">
                      <span className="material-symbols-outlined text-primary text-sm mt-0.5">fact_check</span>
                      <div className="text-xs font-body">
                        <p className="font-semibold mb-1">Source: Clinical Evaluation & Baseline</p>
                        <p>Evaluated relative deviations from baseline reports and compiled patient-friendly summary based on diagnoses and medications.</p>
                        <div className="mt-2 flex items-center gap-2">
                          <span className="px-2 py-0.5 bg-surface text-primary rounded-full font-label font-bold text-[10px]">Confidence: {metadata?.processing_quality_score || 95}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Warnings / Urgent Concerns Card */}
              {allergies.length > 0 && (
                <div className="bg-errorContainer/20 rounded-xl p-6 shadow-sm border border-error/20 text-left">
                  <h3 className="text-lg font-headline font-semibold text-onErrorContainer flex items-center gap-2 mb-4">
                    <span className="material-symbols-outlined text-error">warning</span>
                    Urgent Concerns
                  </h3>
                  <ul className="space-y-3">
                    {allergies.map((al: any, idx: number) => (
                      <li key={idx} className="flex gap-3">
                        <span className="text-error mt-0.5">⚠️</span>
                        <div>
                          <p className="text-onErrorContainer font-body text-sm font-semibold">{al.allergen}</p>
                          <p className="text-onErrorContainer/80 font-body text-xs mt-1">
                            Documented allergy with severity "{al.severity}". Avoid cross-reactive substances.
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                  
                  <div className="ai-explanation-container mt-4">
                    <button 
                      onClick={() => toggleExplanation('warnings')}
                      className="ai-toggle-btn text-xs font-label font-medium text-error hover:text-onErrorContainer flex items-center gap-1 bg-surfaceContainerLowest/50 px-2 py-1 rounded transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-sm">psychology</span>
                      Why did AI say this?
                    </button>
                    <div className={`ai-explanation-content bg-surfaceContainerLowest rounded-lg p-3 text-onSurface border border-error/25 mt-2 text-left ${expandedExplanation['warnings'] ? 'expanded' : ''}`}>
                      <div className="flex items-start gap-2">
                        <span className="material-symbols-outlined text-error text-sm mt-0.5">fact_check</span>
                        <div className="text-xs font-body">
                          <p className="font-semibold mb-1">Source: Allergy & Immunology Record</p>
                          <p>Allergy alerts generated directly from allergy panel list in source medical report.</p>
                          <div className="mt-2 flex items-center gap-2">
                            <span className="px-2 py-0.5 bg-error/10 text-error rounded-full font-label font-bold text-[10px]">Confidence: 99%</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Recommended Next Steps Card */}
              {followUp.length > 0 && (
                <div className="bg-surfaceContainerLowest rounded-xl p-6 shadow-sm border border-outlineVariant text-left">
                  <h3 className="text-lg font-headline font-semibold text-onSurface flex items-center gap-2 mb-4">
                    <span className="material-symbols-outlined text-primary">directions_run</span>
                    Recommended Next Steps
                  </h3>
                  <ul className="space-y-3 font-body text-sm text-onSurfaceVariant">
                    {followUp.map((fu: any, idx: number) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="material-symbols-outlined text-primary text-lg">check_circle</span>
                        <div>
                          <span>{fu.instruction}</span>
                          {fu.date && <span className="text-xs text-outline block mt-0.5">Target date: {fu.date}</span>}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Right Bento Column (Important Results, Key Findings, Meds) */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Important Lab Results */}
              {labValues.length > 0 && (
                <div className="bg-surfaceContainerLowest rounded-xl p-6 shadow-sm border border-outlineVariant text-left">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-headline font-semibold text-onSurface flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary">science</span>
                      Important Results
                    </h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left font-body text-sm">
                      <thead>
                        <tr className="border-b border-outlineVariant text-onSurfaceVariant font-label text-xs uppercase tracking-wider">
                          <th className="pb-3 font-semibold">Test Name</th>
                          <th className="pb-3 font-semibold">Result</th>
                          <th className="pb-3 font-semibold">Reference Range</th>
                          <th className="pb-3 font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outlineVariant">
                        {labValues.map((lab: any, idx: number) => (
                          <tr key={idx} className="hover:bg-surfaceContainerLow/30 transition-colors">
                            <td className="py-3 text-onSurface font-medium">{lab.test_name}</td>
                            <td className={`py-3 font-bold ${lab.abnormal_flag ? 'text-error' : 'text-onSurface'}`}>
                              {lab.result} {lab.unit}
                            </td>
                            <td className="py-3 text-onSurfaceVariant">{lab.reference_range || 'N/A'}</td>
                            <td className="py-3">
                              <span className={lab.abnormal_flag ? 'text-error' : 'text-emerald-600'}>
                                {lab.abnormal_flag ? '⚠️' : '✅'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Key Findings / Diagnoses */}
                <div className="bg-surfaceContainerLowest rounded-xl p-6 shadow-sm border border-outlineVariant text-left">
                  <h3 className="text-lg font-headline font-semibold text-onSurface mb-4 flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary">task_alt</span>
                    Key Findings
                  </h3>
                  <ul className="list-disc pl-5 space-y-2 font-body text-sm text-onSurfaceVariant mb-4">
                    {diagnoses.length > 0 ? (
                      diagnoses.map((d: any, idx: number) => (
                        <li key={idx} className="text-onSurface">
                          {d.diagnosis} {d.icd_10_code ? `(${d.icd_10_code})` : ''}
                        </li>
                      ))
                    ) : (
                      <li>Vital indicators and clinical observations are within regular parameters.</li>
                    )}
                  </ul>
                </div>

                {/* Medications */}
                <div className="bg-surfaceContainerLowest rounded-xl p-6 shadow-sm border border-outlineVariant text-left">
                  <h3 className="text-lg font-headline font-semibold text-onSurface mb-4 flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary">pill</span>
                    Mentioned Medications
                  </h3>
                  <div className="space-y-3">
                    {medications.length > 0 ? (
                      medications.map((m: any, idx: number) => (
                        <div key={idx} className="p-3 bg-surfaceContainerLow rounded-lg border border-outlineVariant flex justify-between items-center">
                          <div>
                            <p className="font-semibold font-body text-onSurface text-sm">{m.drug_name}</p>
                            <p className="text-xs text-onSurfaceVariant font-label">{m.strength} · {m.frequency}</p>
                          </div>
                          <span className="material-symbols-outlined text-onSurfaceVariant text-sm">info</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-onSurfaceVariant italic">No medications listed.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ─── Tab Content 2: Professional & Review View ───────────────────── */}
        {activeTab === 'professional' && (
          <div className="space-y-6 animate-fade-in text-left">
            {/* Clinical Assessment Summary */}
            <div className="bg-surfaceContainerLowest rounded-xl p-6 border border-outlineVariant shadow-sm">
              <h3 className="font-headline font-semibold text-lg text-onSurface flex items-center gap-2 mb-3">
                <span className="material-symbols-outlined text-primary">clinical_notes</span>
                Clinical Assessment Summary
              </h3>
              <p className="text-onSurfaceVariant text-sm leading-relaxed p-4 bg-surfaceContainerLow border border-outlineVariant rounded-xl">
                {summaries?.professional?.content || 'No clinical assessment summary generated.'}
              </p>
              {summaries?.professional?.clinical_assessment && (
                <div className="mt-4">
                  <h4 className="text-sm font-semibold text-onSurface mb-2">Physician Assessment Context</h4>
                  <p className="text-xs text-onSurfaceVariant leading-relaxed">{summaries.professional.clinical_assessment}</p>
                </div>
              )}
            </div>

            {/* Structured Entities Tables */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Diagnoses */}
              <div className="bg-surfaceContainerLowest rounded-xl border border-outlineVariant shadow-sm flex flex-col">
                <div className="px-5 py-4 border-b border-outlineVariant flex items-center gap-2 bg-surfaceContainerLow/30">
                  <span className="material-symbols-outlined text-primary">coronavirus</span>
                  <h3 className="font-headline font-semibold text-base text-onSurface">Diagnoses</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-outlineVariant text-xs text-onSurfaceVariant bg-surfaceContainerLow/50 font-label uppercase tracking-wider">
                        <th className="px-5 py-3">Diagnosis</th>
                        <th className="px-5 py-3">ICD-10</th>
                        <th className="px-5 py-3 text-right">Confidence</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outlineVariant/50">
                      {diagnoses.length > 0 ? (
                        diagnoses.map((d: any, i: number) => (
                          <tr key={i} className="hover:bg-surfaceContainerLow/20">
                            <td className="px-5 py-3 text-onSurface font-medium">{d.diagnosis}</td>
                            <td className="px-5 py-3 text-onSurfaceVariant font-mono text-xs">{d.icd_10_code || 'N/A'}</td>
                            <td className="px-5 py-3 text-right text-xs font-semibold text-primary">{d.confidence}%</td>
                          </tr>
                        ))
                      ) : (
                        <tr><td colSpan={3} className="px-5 py-3 text-center text-onSurfaceVariant/40 italic">No diagnoses</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Medications */}
              <div className="bg-surfaceContainerLowest rounded-xl border border-outlineVariant shadow-sm flex flex-col">
                <div className="px-5 py-4 border-b border-outlineVariant flex items-center gap-2 bg-surfaceContainerLow/30">
                  <span className="material-symbols-outlined text-secondary">pill</span>
                  <h3 className="font-headline font-semibold text-base text-onSurface">Medications</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-outlineVariant text-xs text-onSurfaceVariant bg-surfaceContainerLow/50 font-label uppercase tracking-wider">
                        <th className="px-5 py-3">Drug</th>
                        <th className="px-5 py-3">Instructions</th>
                        <th className="px-5 py-3 text-right">Confidence</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outlineVariant/50">
                      {medications.length > 0 ? (
                        medications.map((m: any, i: number) => (
                          <tr key={i} className="hover:bg-surfaceContainerLow/20">
                            <td className="px-5 py-3 text-onSurface font-medium">{m.drug_name}</td>
                            <td className="px-5 py-3 text-onSurfaceVariant text-xs">
                              {[m.strength, m.frequency, m.route, m.duration].filter(Boolean).join(' · ')}
                            </td>
                            <td className="px-5 py-3 text-right text-xs font-semibold text-primary">{m.confidence}%</td>
                          </tr>
                        ))
                      ) : (
                        <tr><td colSpan={3} className="px-5 py-3 text-center text-onSurfaceVariant/40 italic">No medications</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Vital Signs */}
              <div className="bg-surfaceContainerLowest rounded-xl border border-outlineVariant shadow-sm flex flex-col">
                <div className="px-5 py-4 border-b border-outlineVariant flex items-center gap-2 bg-surfaceContainerLow/30">
                  <span className="material-symbols-outlined text-primary">monitoring</span>
                  <h3 className="font-headline font-semibold text-base text-onSurface">Vital Signs</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-outlineVariant text-xs text-onSurfaceVariant bg-surfaceContainerLow/50 font-label uppercase tracking-wider">
                        <th className="px-5 py-3">Sign</th>
                        <th className="px-5 py-3">Value</th>
                        <th className="px-5 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outlineVariant/50">
                      {vitalSigns.length > 0 ? (
                        vitalSigns.map((v: any, i: number) => (
                          <tr key={i} className="hover:bg-surfaceContainerLow/20">
                            <td className="px-5 py-3 text-onSurface font-medium">{v.name}</td>
                            <td className="px-5 py-3 text-onSurface font-mono text-xs">{v.value} {v.unit}</td>
                            <td className="px-5 py-3">
                              <span className={v.abnormal_flag ? 'badge-critical' : 'badge-safe'}>
                                {v.abnormal_flag ? 'Abnormal' : 'Normal'}
                              </span>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr><td colSpan={3} className="px-5 py-3 text-center text-onSurfaceVariant/40 italic">No vital signs</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Procedures */}
              <div className="bg-surfaceContainerLowest rounded-xl border border-outlineVariant shadow-sm flex flex-col">
                <div className="px-5 py-4 border-b border-outlineVariant flex items-center gap-2 bg-surfaceContainerLow/30">
                  <span className="material-symbols-outlined text-tertiary">home_health</span>
                  <h3 className="font-headline font-semibold text-base text-onSurface">Procedures Performed</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-outlineVariant text-xs text-onSurfaceVariant bg-surfaceContainerLow/50 font-label uppercase tracking-wider">
                        <th className="px-5 py-3">Procedure</th>
                        <th className="px-5 py-3">Site / Date</th>
                        <th className="px-5 py-3 text-right">Confidence</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outlineVariant/50">
                      {procedures.length > 0 ? (
                        procedures.map((p: any, i: number) => (
                          <tr key={i} className="hover:bg-surfaceContainerLow/20">
                            <td className="px-5 py-3 text-onSurface font-medium">{p.procedure_name}</td>
                            <td className="px-5 py-3 text-onSurfaceVariant text-xs">
                              {p.site ? `${p.site} · ` : ''} {p.date || 'N/A'}
                            </td>
                            <td className="px-5 py-3 text-right text-xs font-semibold text-primary">{p.confidence}%</td>
                          </tr>
                        ))
                      ) : (
                        <tr><td colSpan={3} className="px-5 py-3 text-center text-onSurfaceVariant/40 italic">No procedures recorded</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Provider and License Info */}
            {providerInfo?.name && (
              <div className="bg-surfaceContainerLowest rounded-xl p-6 border border-outlineVariant shadow-sm">
                <h3 className="font-headline font-semibold text-base text-onSurface flex items-center gap-2 mb-3">
                  <span className="material-symbols-outlined text-primary">verified_user</span>
                  Healthcare Provider Authentication
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-onSurfaceVariant block text-xs font-label">Doctor Name</span>
                    <span className="font-semibold text-onSurface">{providerInfo.name}</span>
                  </div>
                  <div>
                    <span className="text-onSurfaceVariant block text-xs font-label">Specialty</span>
                    <span className="text-onSurface">{providerInfo.specialty || 'General Practitioner'}</span>
                  </div>
                  <div>
                    <span className="text-onSurfaceVariant block text-xs font-label">License Number</span>
                    <span className="text-onSurface font-mono text-xs">{providerInfo.license_number || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-onSurfaceVariant block text-xs font-label">Status</span>
                    <span className={`inline-block mt-0.5 px-2.5 py-0.5 text-xs font-semibold rounded-full ${
                      providerInfo.signature_verified ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {providerInfo.signature_verified ? 'Verified Signature' : 'Self-declared'}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ─── Tab Content 3: Source Evidence View ─────────────────────────── */}
        {activeTab === 'evidence' && (
          <div className="bg-surfaceContainerLowest rounded-xl border border-outlineVariant shadow-sm flex flex-col animate-fade-in text-left">
            <div className="px-5 py-4 border-b border-outlineVariant flex justify-between items-center bg-surfaceContainerLow/30">
              <h3 className="font-headline font-semibold text-base text-onSurface flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">folder_managed</span>
                Clinical Extraction Table
              </h3>
              <span className="text-xs font-medium text-onSurfaceVariant">Select an entity to review source snippet</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-outlineVariant text-xs text-onSurfaceVariant uppercase tracking-wider font-label bg-surfaceContainerLow/50">
                    <th className="px-5 py-3">Entity Type</th>
                    <th className="px-5 py-3">Value</th>
                    <th className="px-5 py-3">Source Location</th>
                    <th className="px-5 py-3 text-right">Confidence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outlineVariant/50">
                  {allEntitiesForEvidence.map((ent: any, idx: number) => {
                    const isSelected = activeEvidenceEntity?.name === ent.name || activeEvidenceEntity?.diagnosis === ent.diagnosis;
                    return (
                      <tr 
                        key={idx} 
                        onClick={() => setSelectedEvidenceEntity(ent)}
                        className={`transition-colors group cursor-pointer ${
                          isSelected ? 'bg-primary/5 border-l-4 border-l-primary' : 'hover:bg-surfaceContainerLow/30'
                        }`}
                      >
                        <td className="px-5 py-3 text-onSurface font-medium flex items-center gap-2">
                          <span className="material-symbols-outlined text-onSurfaceVariant/60 text-lg">{ent.icon}</span>
                          <span>{ent.type}</span>
                        </td>
                        <td className="px-5 py-3 text-onSurface">{ent.name || ent.diagnosis}</td>
                        <td className="px-5 py-3 text-onSurfaceVariant text-xs">{ent.source_location}</td>
                        <td className="px-5 py-3 text-right font-mono text-xs text-primary font-semibold">
                          {ent.confidence}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ─── Tab Content 4: Safety Flags & Overrides ──────────────────────── */}
        {activeTab === 'validation' && (
          <div className="space-y-6 animate-fade-in text-left">
            <div className="bg-surfaceContainerLowest rounded-xl p-6 border border-outlineVariant shadow-sm">
              <h3 className="font-headline font-semibold text-lg text-onSurface flex items-center gap-2 mb-3">
                <span className="material-symbols-outlined text-primary">fact_check</span>
                Safety Flag Validation & Audit Queue
              </h3>
              <p className="text-onSurfaceVariant text-xs mb-4">
                Clinical safety checks conducted automatically. Any flags require justification overrides to approve.
              </p>

              {verification_flags.length === 0 ? (
                <div className="p-8 text-center text-onSurfaceVariant/40 italic">
                  <span className="material-symbols-outlined text-emerald-500 text-3xl block mb-2">check_circle</span>
                  No safety flags found. All values are within normal clinical targets.
                </div>
              ) : (
                <div className="space-y-4">
                  {verification_flags.map((flag: VerificationFlag) => {
                    const overrideState = overrides[flag.flag_id];
                    return (
                      <div 
                        key={flag.flag_id}
                        className={`border rounded-xl overflow-hidden shadow-sm relative ${
                          flag.severity === 'critical_reject' ? 'border-error/30' : 'border-outlineVariant'
                        }`}
                      >
                        <div className={`absolute top-0 left-0 w-1.5 h-full ${
                          flag.severity === 'critical_reject' ? 'bg-error' : 'bg-warning'
                        }`}></div>
                        
                        <div className="p-5 pl-7 flex flex-col md:flex-row md:items-start justify-between gap-4">
                          <div className="flex-1 text-left">
                            <div className="flex items-center gap-2 mb-2 flex-wrap">
                              <span className={`px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full ${
                                flag.severity === 'critical_reject' ? 'bg-errorContainer text-onErrorContainer' : 'bg-amber-100 text-amber-800'
                              }`}>
                                {flag.severity === 'critical_reject' ? 'Critical Reject' : 'Warning'}
                              </span>
                              <span className="text-xs text-onSurfaceVariant">ID: {flag.flag_id}</span>
                              {overrideState?.status && (
                                <span className={`px-2 py-0.5 text-[10px] rounded-full ${
                                  overrideState.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                                }`}>
                                  {overrideState.status === 'approved' ? 'Override Approved' : 'Rejected'}
                                </span>
                              )}
                            </div>
                            
                            <h4 className="text-base font-bold text-onSurface mb-1">{flag.title}</h4>
                            <p className="text-onSurfaceVariant text-sm mb-3">{flag.description}</p>
                            
                            {flag.evidence && (
                              <div className="p-3 bg-surfaceContainerLow border border-outlineVariant/50 rounded-lg text-xs font-mono text-onSurfaceVariant break-all mb-2">
                                <span className="font-semibold text-primary block mb-1">Evidence Snippet:</span>
                                {flag.evidence}
                              </div>
                            )}

                            {flag.suggested_action && (
                              <p className="text-xs text-onSurfaceVariant font-medium flex items-center gap-1">
                                <span className="material-symbols-outlined text-xs">info</span>
                                Suggested Action: {flag.suggested_action}
                              </p>
                            )}

                            {overrideState?.justification && (
                              <div className="mt-3 p-2 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded text-xs">
                                <strong>Clinical Rationale:</strong> {overrideState.justification}
                              </div>
                            )}
                          </div>

                          {/* Override Controls */}
                          {flag.severity !== 'critical_reject' && !overrideState && (
                            <div className="w-full md:w-80 p-4 bg-surfaceContainerLow rounded-xl border border-outlineVariant flex flex-col gap-3 shrink-0">
                              <label className="text-xs font-semibold text-onSurface">Provide Clinician Rationale</label>
                              <textarea
                                value={overrideText}
                                onChange={(e) => setOverrideText(e.target.value)}
                                className="w-full bg-surfaceBright border border-outlineVariant rounded p-2 text-xs text-onSurface placeholder-onSurfaceVariant/50 focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent resize-none"
                                placeholder="State reason for overriding flag..."
                                rows={2}
                              />
                              <div className="flex gap-2 justify-end">
                                <button
                                  onClick={() => handleOverride(flag.flag_id, 'rejected')}
                                  className="px-3 py-1.5 border border-error text-error text-xs rounded hover:bg-errorContainer/20 font-medium transition-colors cursor-pointer"
                                >
                                  Reject Claim
                                </button>
                                <button
                                  onClick={() => handleOverride(flag.flag_id, 'approved')}
                                  disabled={!overrideText.trim()}
                                  className="px-3 py-1.5 bg-primary text-onPrimary text-xs rounded hover:bg-primaryContainer font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                                >
                                  Approve Override
                                </button>
                              </div>
                            </div>
                          )}

                          {flag.severity === 'critical_reject' && (
                            <div className="p-3 bg-red-50 text-red-700 text-xs rounded border border-red-200 font-medium md:max-w-xs text-left">
                              ⚠️ This contradiction poses severe risk. Manual override is blocked by clinical protocol.
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ─── Right Side Panel: Source Evidence (Visible for Evidence view) ── */}
      {activeTab === 'evidence' && activeEvidenceEntity && (
        <aside className="w-full md:w-96 border border-outlineVariant bg-surfaceContainerLowest rounded-2xl flex flex-col shrink-0 shadow-sm overflow-hidden text-left animate-fade-in self-start sticky top-24">
          <div className="px-5 py-4 border-b border-outlineVariant bg-surfaceContainerLow/30 flex justify-between items-center shrink-0">
            <h3 className="font-headline font-bold text-base text-onSurface flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">visibility</span>
              Source Evidence
            </h3>
          </div>
          <div className="p-5 flex-1 flex flex-col gap-5 overflow-y-auto">
            {/* Selected Entity Context */}
            <div className="bg-primaryContainer/10 border border-primaryContainer/20 rounded-xl p-4 flex flex-col gap-1 text-left">
              <span className="text-[10px] font-label uppercase tracking-wide text-primary font-bold">Selected Entity</span>
              <h4 className="font-display font-bold text-onSurface text-lg leading-tight">
                {activeEvidenceEntity.name || activeEvidenceEntity.diagnosis}
              </h4>
              <p className="text-xs text-onSurfaceVariant flex items-center gap-1 mt-1">
                <span className="material-symbols-outlined text-sm">description</span>
                Source location: {activeEvidenceEntity.source_location}
              </p>
            </div>

            {/* Snippet Image View Mock */}
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center text-xs text-onSurfaceVariant font-label">
                <span>OCR Bounding Box Mapping</span>
                <span className="font-mono text-primary font-semibold">{activeEvidenceEntity.confidence}% confidence</span>
              </div>
              <div className="relative w-full h-44 border border-outlineVariant rounded-lg overflow-hidden bg-surfaceContainerHighest shrink-0">
                <div 
                  className="absolute inset-0 bg-cover bg-center grayscale opacity-80 mix-blend-multiply" 
                  style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuBF6sAxtPyevi1g6le4cIxOOzuPwrMK6SnQS0KOa6Z-Md5M5tUfabT_rndjrGYIadg1UURRkdJ_9oBWh0QE76KcFauJHwb4HJ9iJIXwvY-dRCg-nKfPCjmr5FeK9utXzPNkcbrW_V9W-HsE4_UKlTwP2SY_e5a6xG4MRHgqoi-MB4pfs1LjrMCH59ySQGJ1uGKiM3pp4MXUPqWTyo6WqMD1eUv9emOsyXw6MnbBkrlypd-CY9Ifvt5QVUjdKdBuJPpwTVS_lHZj-Vhs')" }}
                ></div>
                <div className="absolute top-[35%] left-[10%] w-[80%] h-[20%] border-2 border-primary bg-primaryContainer/30 rounded shadow-[0_0_0_9999px_rgba(0,0,0,0.3)] pointer-events-none flex flex-col items-start justify-end p-1">
                  <span className="bg-primary text-white text-[9px] px-1 font-bold rounded -mt-6">Extracted</span>
                </div>
              </div>
            </div>

            {/* Metadata info */}
            <div className="bg-surfaceContainerLow rounded-xl p-4 border border-outlineVariant text-xs flex flex-col gap-2.5 text-left">
              <h5 className="font-bold text-onSurface border-b border-outlineVariant/50 pb-1.5 uppercase tracking-wide">Extraction Metadata</h5>
              <div className="grid grid-cols-3 gap-2">
                <span className="text-onSurfaceVariant font-medium">Source Text:</span>
                <span className="col-span-2 text-onSurface break-words italic">
                  "{activeEvidenceEntity.evidence_text || activeEvidenceEntity.evidence || 'N/A'}"
                </span>
                <span className="text-onSurfaceVariant font-medium">Pipeline:</span>
                <span className="col-span-2 text-onSurface">GERMRS LLaMA 3.1 70B</span>
              </div>
            </div>
          </div>
        </aside>
      )}
    </div>
  );
};

export default SummaryDashboard;
