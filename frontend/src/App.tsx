import { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import ReportHistory from './components/ReportHistory';
import SecureUpload from './components/SecureUpload';
import SummaryDashboard from './components/SummaryDashboard';
import LoginPage from './components/LoginPage';
import AuditLog from './components/AuditLog';
import { AuthProvider, useAuth } from './context/AuthContext';
import { collection, doc, getDocs, query, where, setDoc } from 'firebase/firestore';
import { db } from './lib/firebase';

interface ReportItem {
  id: string;
  name: string;
  type: string;
  date: string;
  size: string;
  status: 'Ready' | 'Processing' | 'Requires Attention';
  data?: any;
}

const INITIAL_REPORTS: ReportItem[] = [
  { 
    id: 'rep-1', 
    name: 'Annual Blood Panel 2023', 
    type: 'Lab Results', 
    date: 'Oct 12, 2023', 
    size: '1.2 MB', 
    status: 'Ready',
    data: {
      metadata: {
        report_date: 'Oct 24, 2023',
        document_type: 'Lab Report',
        processing_quality_score: 98,
        target_language: 'en',
        target_language_name: 'English'
      },
      summaries: {
        patient_friendly: {
          content: 'Your blood panel results are generally stable. Kidney and liver functions are normal. There are mild elevations in total cholesterol and blood glucose that require attention.',
          claims_with_evidence: [
            { claim: 'Total cholesterol is elevated', confidence: 98, explanation: 'Cholesterol, Total is 240 mg/dL (Reference: < 200 mg/dL)' }
          ]
        },
        professional: {
          content: 'Lipid profile indicates hypercholesterolemia with elevated total cholesterol (240 mg/dL) and LDL-C (165 mg/dL). Fasting glucose is slightly impaired at 105 mg/dL. Renal and hepatic panels are within normal limits.',
          evidence_coverage: '98%'
        }
      },
      extracted_entities: {
        diagnoses: [
          { diagnosis: 'Hyperlipidemia', icd_10_code: 'E78.5', confidence: 95, source_location: 'Page 2, Assessment' }
        ],
        medications: [
          { drug_name: 'Atorvastatin', strength: '20mg', frequency: 'Daily', route: 'Oral', duration: 'Ongoing', confidence: 99, source_location: 'Page 3, Med List' }
        ],
        laboratory_values: [
          { test_name: 'Cholesterol, Total', result: '240', unit: 'mg/dL', reference_range: '< 200 mg/dL', abnormal_flag: true, confidence: 98 },
          { test_name: 'LDL Cholesterol', result: '165', unit: 'mg/dL', reference_range: '< 100 mg/dL', abnormal_flag: true, confidence: 99 },
          { test_name: 'HDL Cholesterol', result: '55', unit: 'mg/dL', reference_range: '> 40 mg/dL', abnormal_flag: false, confidence: 95 }
        ],
        allergies: [
          { allergen: 'Penicillin', reaction: 'Anaphylaxis', severity: 'Critical', confidence: 99, source_location: 'Page 1, Allergies' }
        ],
        follow_up: [
          { instruction: 'Fasting Lipid Panel repeat', date: '3 months', urgency: 'Routine', confidence: 90 }
        ],
        vital_signs: [
          { name: 'Blood Pressure', value: '120/80', unit: 'mmHg', abnormal_flag: false, confidence: 99 }
        ],
        procedures: [
          { procedure_name: 'Venipuncture for blood draw', date: 'Oct 12, 2023', outcome: 'Successful', confidence: 98 }
        ]
      },
      verification_flags: [
        {
          flag_id: 'v-01', severity: 'flag', category: 'abnormal_lab',
          title: 'Abnormal Lab Value: Cholesterol, Total',
          description: 'Total cholesterol of 240 mg/dL exceeds safety threshold.',
          affected_entity: 'Cholesterol, Total', evidence: 'Cholesterol: 240 mg/dL',
          suggested_action: 'Recommend dietary changes and lipid-lowering review.'
        }
      ]
    }
  },

  {
    id: 'rep-2', name: 'Cardiology: Chest Tightness — HSY-9011',
    type: 'Cardiology Report', date: 'Aug 15, 2026', size: '2.1 MB', status: 'Ready',
    data: {
      metadata: { report_date: 'Aug 15, 2026', document_type: 'Cardiology Report', processing_quality_score: 96, target_language: 'en', target_language_name: 'English', record_id: 'HSY-9011', patient_name: 'Shoyo Hinata', patient_age_gender: '22 / Male', department: 'Cardiology', physician: 'Dr. Amir Hassan, MD', follow_up_date: 'Sep 10, 2026', status: 'Active' },
      summaries: {
        patient_friendly: {
          content: 'You came in with chest tightness during high-intensity training. Tests show your heart rhythm was temporarily faster than usual (sinus tachycardia) caused by exercise. This is manageable with medication and lifestyle changes. Avoid stimulants and follow up with your cardiologist.',
          claims_with_evidence: [
            { claim: 'Chest tightness linked to exercise-induced tachycardia', confidence: 94, explanation: 'Resting ECG shows sinus tachycardia; patient reports high-intensity training' },
            { claim: 'Propranolol prescribed to regulate heart rate', confidence: 99, explanation: 'Propranolol 10mg PO QD x 30 days ordered by Dr. Hassan' },
            { claim: 'Stimulant avoidance advised', confidence: 90, explanation: 'Treatment plan includes avoid stimulant intake' }
          ]
        },
        professional: {
          content: 'Patient presents with exercise-induced sinus tachycardia manifesting as chest tightness, shortness of breath, mild palpitations, and fatigue during high-intensity activity. ECG confirms sinus tachycardia. Beta-blocker therapy initiated. Cardiac monitor tracking ordered.',
          clinical_assessment: 'Exercise-Induced Sinus Tachycardia',
          evidence_coverage: '96%'
        }
      },
      extracted_entities: {
        diagnoses: [{ diagnosis: 'Exercise-induced sinus tachycardia', icd_10_code: 'R00.0', confidence: 94, source_location: 'Assessment Section', evidence_text: 'ECG confirms sinus tachycardia during high-intensity training' }],
        medications: [{ drug_name: 'Propranolol', strength: '10mg', frequency: 'QD', route: 'PO', duration: '30 days', confidence: 99, source_location: 'Medications Section', evidence_text: 'Propranolol 10mg PO QD x 30 days' }],
        laboratory_values: [{ test_name: 'Resting ECG', result: 'Sinus tachycardia', unit: '', reference_range: 'Normal sinus rhythm', abnormal_flag: true, confidence: 94 }],
        allergies: [],
        follow_up: [
          { instruction: 'Cardiac monitor tracking review', date: 'Sep 10, 2026', urgency: 'Soon', confidence: 95 },
          { instruction: 'Avoid stimulants (caffeine, pre-workout)', date: 'Ongoing', urgency: 'Routine', confidence: 90 }
        ],
        vital_signs: [
          { name: 'Heart Rate', value: '108', unit: 'bpm', abnormal_flag: true, confidence: 96 },
          { name: 'Blood Pressure', value: '128/84', unit: 'mmHg', abnormal_flag: false, confidence: 98 }
        ],
        procedures: [{ procedure_name: 'Resting ECG', date: 'Aug 15, 2026', outcome: 'Sinus tachycardia noted', confidence: 96 }]
      },
      verification_flags: [{ flag_id: 'v-02', severity: 'flag', category: 'abnormal_vitals', title: 'Elevated Resting Heart Rate', description: 'Resting HR of 108 bpm suggests tachycardia.', affected_entity: 'Heart Rate', evidence: 'HR: 108 bpm', suggested_action: 'Monitor with beta-blocker and follow-up ECG.' }]
    }
  },

  {
    id: 'rep-3', name: 'Endocrinology: Diabetes Follow-up — HSY-1022',
    type: 'Endocrinology Report', date: 'Jul 28, 2026', size: '1.8 MB', status: 'Ready',
    data: {
      metadata: { report_date: 'Jul 28, 2026', document_type: 'Endocrinology Report', processing_quality_score: 97, target_language: 'en', target_language_name: 'English', record_id: 'HSY-1022', patient_name: 'Jane Doe', patient_age_gender: '48 / Female', department: 'Endocrinology', physician: 'Dr. Priya Sharma, MD', follow_up_date: 'Nov 15, 2026', status: 'Active' },
      summaries: {
        patient_friendly: {
          content: 'You came in because your blood sugar levels have been high and you have been urinating frequently. Your tests show you have Type 2 Diabetes that needs better management. We are starting you on Metformin and advising diet changes and daily exercise.',
          claims_with_evidence: [
            { claim: 'Blood sugar is significantly elevated', confidence: 97, explanation: 'Fasting glucose 210 mg/dL (Reference: 70–100 mg/dL) — ABNORMAL HIGH' },
            { claim: 'HbA1c shows poor long-term control', confidence: 96, explanation: 'HbA1c 9.2% (Reference: <7.0%) — ABNORMAL HIGH' },
            { claim: 'Metformin prescribed to lower blood sugar', confidence: 99, explanation: 'Metformin 500mg PO BID x 90 days' }
          ]
        },
        professional: {
          content: 'Patient presents with uncontrolled Type 2 Diabetes Mellitus (ICD-10: E11.9). HbA1c 9.2% and fasting glucose 210 mg/dL indicate poor glycaemic control. Initiating Metformin 500mg BID. Lifestyle intervention: diabetic diet, exercise. Endocrinology referral placed.',
          clinical_assessment: 'Uncontrolled Type 2 Diabetes Mellitus',
          evidence_coverage: '97%'
        }
      },
      extracted_entities: {
        diagnoses: [{ diagnosis: 'Type 2 Diabetes Mellitus (uncontrolled)', icd_10_code: 'E11.9', confidence: 97, source_location: 'Diagnosis Section', evidence_text: 'HbA1c 9.2%, Fasting Glucose 210 mg/dL' }],
        medications: [{ drug_name: 'Metformin', strength: '500mg', frequency: 'BID', route: 'PO', duration: '90 days', confidence: 99, source_location: 'Medications Section', evidence_text: 'Metformin 500mg PO BID x 90 days' }],
        laboratory_values: [
          { test_name: 'HbA1c', result: '9.2', unit: '%', reference_range: '<7.0%', abnormal_flag: true, confidence: 97 },
          { test_name: 'Fasting Blood Glucose', result: '210', unit: 'mg/dL', reference_range: '70–100 mg/dL', abnormal_flag: true, confidence: 96 }
        ],
        allergies: [],
        follow_up: [
          { instruction: 'Repeat HbA1c and fasting glucose in 3 months', date: 'Nov 15, 2026', urgency: 'Routine', confidence: 95 },
          { instruction: 'Referral to Endocrinologist', date: 'Soon', urgency: 'Soon', confidence: 93 }
        ],
        vital_signs: [
          { name: 'Blood Pressure', value: '138/88', unit: 'mmHg', abnormal_flag: true, confidence: 95 },
          { name: 'Weight', value: '82', unit: 'kg', abnormal_flag: false, confidence: 90 }
        ],
        procedures: []
      },
      verification_flags: [
        { flag_id: 'v-03', severity: 'flag', category: 'abnormal_lab', title: 'Critical HbA1c Level', description: 'HbA1c of 9.2% indicates poor long-term glycaemic control.', affected_entity: 'HbA1c', evidence: 'HbA1c: 9.2%', suggested_action: 'Intensify pharmacotherapy and lifestyle counselling.' },
        { flag_id: 'v-04', severity: 'flag', category: 'abnormal_vitals', title: 'Elevated Blood Pressure', description: 'BP 138/88 mmHg above target for diabetic patients.', affected_entity: 'Blood Pressure', evidence: 'BP: 138/88', suggested_action: 'Consider antihypertensive therapy.' }
      ]
    }
  },

  {
    id: 'rep-4', name: 'Neurology: Migraine Assessment — HSY-3047',
    type: 'Neurology Report', date: 'Jun 10, 2026', size: '1.5 MB', status: 'Ready',
    data: {
      metadata: { report_date: 'Jun 10, 2026', document_type: 'Neurology Report', processing_quality_score: 95, target_language: 'en', target_language_name: 'English', record_id: 'HSY-3047', patient_name: 'Aditya Rao', patient_age_gender: '34 / Male', department: 'Neurology', physician: 'Dr. Kavitha Menon, MD', follow_up_date: 'Aug 20, 2026', status: 'Active' },
      summaries: {
        patient_friendly: {
          content: 'You have been experiencing frequent, severe headaches with light sensitivity and nausea. Based on your symptoms and history, this is diagnosed as migraines. We are starting you on Sumatriptan for acute attacks and Topiramate for prevention.',
          claims_with_evidence: [
            { claim: 'Recurring severe headaches diagnosed as migraine', confidence: 93, explanation: 'Patient reports throbbing headaches 3–4 times/month with photophobia and nausea' },
            { claim: 'Sumatriptan prescribed for acute migraine relief', confidence: 99, explanation: 'Sumatriptan 50mg PO PRN x 30 days' },
            { claim: 'Topiramate for migraine prophylaxis', confidence: 98, explanation: 'Topiramate 25mg PO QD x 90 days' }
          ]
        },
        professional: {
          content: 'Chronic migraine (ICD-10: G43.909) — 3–4 episodes/month with aura, photophobia, phonophobia, and nausea. MRI Brain unremarkable. Acute treatment: Sumatriptan 50mg PRN. Prophylaxis: Topiramate 25mg QD. Lifestyle trigger avoidance counselled.',
          clinical_assessment: 'Chronic Migraine with Aura',
          evidence_coverage: '95%'
        }
      },
      extracted_entities: {
        diagnoses: [{ diagnosis: 'Chronic Migraine with Aura', icd_10_code: 'G43.909', confidence: 93, source_location: 'Diagnosis Section', evidence_text: 'Throbbing headaches, photophobia, nausea 3–4x/month' }],
        medications: [
          { drug_name: 'Sumatriptan', strength: '50mg', frequency: 'PRN', route: 'PO', duration: '30 days', confidence: 99, source_location: 'Medications Section' },
          { drug_name: 'Topiramate', strength: '25mg', frequency: 'QD', route: 'PO', duration: '90 days', confidence: 98, source_location: 'Medications Section' }
        ],
        laboratory_values: [{ test_name: 'MRI Brain', result: 'No structural abnormality', unit: '', reference_range: 'Normal', abnormal_flag: false, confidence: 95 }],
        allergies: [{ allergen: 'NSAIDs', reaction: 'GI upset', severity: 'Low', confidence: 80, source_location: 'Allergies' }],
        follow_up: [{ instruction: 'Headache diary review and medication efficacy assessment', date: 'Aug 20, 2026', urgency: 'Routine', confidence: 92 }],
        vital_signs: [{ name: 'Blood Pressure', value: '118/76', unit: 'mmHg', abnormal_flag: false, confidence: 97 }],
        procedures: [{ procedure_name: 'MRI Brain', date: 'Jun 10, 2026', outcome: 'Unremarkable', confidence: 97 }]
      },
      verification_flags: []
    }
  },

  {
    id: 'rep-5', name: 'Pulmonology: Asthma Review — HSY-5033',
    type: 'Pulmonology Report', date: 'May 22, 2026', size: '2.0 MB', status: 'Requires Attention',
    data: {
      metadata: { report_date: 'May 22, 2026', document_type: 'Pulmonology Report', processing_quality_score: 94, target_language: 'en', target_language_name: 'English', record_id: 'HSY-5033', patient_name: 'Meera Pillai', patient_age_gender: '29 / Female', department: 'Pulmonology', physician: 'Dr. Sameer Joshi, MD', follow_up_date: 'Jul 05, 2026', status: 'Requires Attention' },
      summaries: {
        patient_friendly: {
          content: 'Your asthma has not been well controlled recently. You are having more frequent attacks with wheezing, chest tightness, and shortness of breath. We are adjusting your inhaler regimen and adding a steroid inhaler to help manage inflammation in your airways.',
          claims_with_evidence: [
            { claim: 'Asthma is poorly controlled — frequent attacks', confidence: 92, explanation: 'Spirometry: FEV1/FVC 0.65 (below 0.70 threshold)' },
            { claim: 'Budesonide inhaler added for airway inflammation', confidence: 98, explanation: 'Budesonide 200mcg inhaled BID x 60 days' }
          ]
        },
        professional: {
          content: 'Poorly controlled persistent asthma (ICD-10: J45.1). Spirometry: FEV1/FVC 0.65, FEV1 72% predicted. Stepping up: Budesonide 200mcg BID + Salbutamol PRN. Allergen avoidance counselled.',
          clinical_assessment: 'Poorly Controlled Persistent Asthma',
          evidence_coverage: '94%'
        }
      },
      extracted_entities: {
        diagnoses: [{ diagnosis: 'Poorly Controlled Persistent Asthma', icd_10_code: 'J45.1', confidence: 92, source_location: 'Diagnosis Section', evidence_text: 'FEV1/FVC 0.65, increased reliever use' }],
        medications: [
          { drug_name: 'Budesonide', strength: '200mcg', frequency: 'BID', route: 'Inhaled', duration: '60 days', confidence: 98, source_location: 'Medications Section' },
          { drug_name: 'Salbutamol', strength: '100mcg', frequency: 'PRN', route: 'Inhaled', duration: 'Ongoing', confidence: 97, source_location: 'Medications Section' }
        ],
        laboratory_values: [
          { test_name: 'FEV1/FVC Ratio', result: '0.65', unit: 'ratio', reference_range: '>0.70', abnormal_flag: true, confidence: 94 },
          { test_name: 'FEV1 % Predicted', result: '72', unit: '%', reference_range: '>80%', abnormal_flag: true, confidence: 93 },
          { test_name: 'SpO2', result: '95', unit: '%', reference_range: '95–100%', abnormal_flag: false, confidence: 97 }
        ],
        allergies: [{ allergen: 'House dust mites', reaction: 'Bronchospasm', severity: 'Moderate', confidence: 85, source_location: 'Allergy History' }],
        follow_up: [{ instruction: 'Spirometry repeat and inhaler technique check', date: 'Jul 05, 2026', urgency: 'Soon', confidence: 93 }],
        vital_signs: [
          { name: 'Respiratory Rate', value: '20', unit: 'breaths/min', abnormal_flag: false, confidence: 92 },
          { name: 'SpO2', value: '95', unit: '%', abnormal_flag: false, confidence: 97 }
        ],
        procedures: [{ procedure_name: 'Spirometry', date: 'May 22, 2026', outcome: 'Obstructive pattern confirmed', confidence: 94 }]
      },
      verification_flags: [{ flag_id: 'v-05', severity: 'flag', category: 'abnormal_lab', title: 'Low FEV1/FVC — Obstructive Pattern', description: 'FEV1/FVC 0.65 confirms airflow obstruction.', affected_entity: 'FEV1/FVC', evidence: 'FEV1/FVC: 0.65', suggested_action: 'Step up ICS therapy and schedule follow-up spirometry.' }]
    }
  },

  {
    id: 'rep-6', name: 'Orthopaedics: Knee Pain — HSY-7018',
    type: 'Orthopaedics Report', date: 'Apr 05, 2026', size: '3.2 MB', status: 'Ready',
    data: {
      metadata: { report_date: 'Apr 05, 2026', document_type: 'Orthopaedics Report', processing_quality_score: 93, target_language: 'en', target_language_name: 'English', record_id: 'HSY-7018', patient_name: 'Vikram Nair', patient_age_gender: '55 / Male', department: 'Orthopaedics', physician: 'Dr. Rajesh Patel, MD', follow_up_date: 'Jun 15, 2026', status: 'Active' },
      summaries: {
        patient_friendly: {
          content: 'You have been having knee pain and stiffness, especially in the morning. Your X-ray and examination indicate osteoarthritis — wear and tear of the knee joint. We recommend physiotherapy, pain relief medication, and weight management to reduce pressure on the joint.',
          claims_with_evidence: [
            { claim: 'Knee osteoarthritis confirmed on X-ray', confidence: 93, explanation: 'X-ray: Grade II medial compartment osteoarthritis' },
            { claim: 'Physiotherapy recommended as primary treatment', confidence: 95, explanation: 'Treatment plan includes referral to physiotherapy' }
          ]
        },
        professional: {
          content: 'Right knee OA Grade II (ICD-10: M17.11) confirmed on X-ray with medial compartment narrowing. Morning stiffness >30 mins, crepitus, antalgic gait. Management: physiotherapy referral, Naproxen 500mg BD PRN, weight management.',
          clinical_assessment: 'Grade II Right Knee Osteoarthritis',
          evidence_coverage: '93%'
        }
      },
      extracted_entities: {
        diagnoses: [{ diagnosis: 'Right Knee Osteoarthritis Grade II', icd_10_code: 'M17.11', confidence: 93, source_location: 'Diagnosis Section', evidence_text: 'X-ray: medial compartment narrowing, Grade II' }],
        medications: [{ drug_name: 'Naproxen', strength: '500mg', frequency: 'BD PRN', route: 'PO', duration: '30 days', confidence: 97, source_location: 'Medications Section' }],
        laboratory_values: [{ test_name: 'X-Ray Right Knee', result: 'Grade II medial compartment OA', unit: '', reference_range: 'Normal joint space', abnormal_flag: true, confidence: 93 }],
        allergies: [],
        follow_up: [
          { instruction: 'Physiotherapy referral and weight management programme', date: 'Ongoing', urgency: 'Routine', confidence: 95 },
          { instruction: 'Follow-up X-ray in 2 months', date: 'Jun 15, 2026', urgency: 'Routine', confidence: 90 }
        ],
        vital_signs: [{ name: 'BMI', value: '29.4', unit: 'kg/m²', abnormal_flag: true, confidence: 92 }],
        procedures: [{ procedure_name: 'X-Ray Right Knee (AP & Lateral)', date: 'Apr 05, 2026', outcome: 'Grade II OA confirmed', confidence: 95 }]
      },
      verification_flags: [{ flag_id: 'v-06', severity: 'low_confidence', category: 'abnormal_vitals', title: 'Elevated BMI', description: 'BMI 29.4 kg/m² increases mechanical load on knee joint.', affected_entity: 'BMI', evidence: 'BMI: 29.4 kg/m²', suggested_action: 'Initiate weight management programme alongside physiotherapy.' }]
    }
  },

  {
    id: 'rep-7', name: 'Psychiatry: Anxiety Disorder — HSY-2091',
    type: 'Psychiatry Report', date: 'Mar 18, 2026', size: '0.9 MB', status: 'Ready',
    data: {
      metadata: { report_date: 'Mar 18, 2026', document_type: 'Psychiatry Report', processing_quality_score: 91, target_language: 'en', target_language_name: 'English', record_id: 'HSY-2091', patient_name: 'Priya Menon', patient_age_gender: '26 / Female', department: 'Psychiatry', physician: 'Dr. Anita Deshpande, MD', follow_up_date: 'May 01, 2026', status: 'Active' },
      summaries: {
        patient_friendly: {
          content: 'You have been feeling very anxious, with racing thoughts and difficulty sleeping. Based on our assessment, you have Generalised Anxiety Disorder. We are starting with therapy sessions and a low-dose medication to help you manage your symptoms.',
          claims_with_evidence: [
            { claim: 'GAD-7 score of 16 indicates moderate-severe anxiety', confidence: 96, explanation: 'GAD-7: 16/21 — moderate-to-severe anxiety range' },
            { claim: 'CBT therapy and Sertraline prescribed', confidence: 98, explanation: 'Sertraline 50mg PO QD x 60 days + CBT referral' }
          ]
        },
        professional: {
          content: 'Generalised Anxiety Disorder (ICD-10: F41.1). GAD-7 score 16/21. Persistent worry, insomnia, palpitations, muscle tension >6 months. Initiating Sertraline 50mg QD. CBT referral placed. Safety assessment negative for suicidal ideation.',
          clinical_assessment: 'Generalised Anxiety Disorder — Moderate-Severe',
          evidence_coverage: '91%'
        }
      },
      extracted_entities: {
        diagnoses: [{ diagnosis: 'Generalised Anxiety Disorder', icd_10_code: 'F41.1', confidence: 96, source_location: 'Psychiatric Assessment', evidence_text: 'GAD-7 score 16/21, 6+ months persistent worry' }],
        medications: [{ drug_name: 'Sertraline', strength: '50mg', frequency: 'QD', route: 'PO', duration: '60 days', confidence: 99, source_location: 'Medications Section' }],
        laboratory_values: [
          { test_name: 'GAD-7 Score', result: '16', unit: '/21', reference_range: '<5 (normal)', abnormal_flag: true, confidence: 97 },
          { test_name: 'PHQ-9 Score', result: '8', unit: '/27', reference_range: '<5 (normal)', abnormal_flag: true, confidence: 90 }
        ],
        allergies: [],
        follow_up: [
          { instruction: 'CBT therapy sessions (weekly)', date: 'Ongoing', urgency: 'Soon', confidence: 95 },
          { instruction: 'Medication review and GAD-7 reassessment', date: 'May 01, 2026', urgency: 'Routine', confidence: 93 }
        ],
        vital_signs: [{ name: 'Heart Rate', value: '88', unit: 'bpm', abnormal_flag: false, confidence: 90 }],
        procedures: []
      },
      verification_flags: []
    }
  },

  {
    id: 'rep-8', name: 'Gastroenterology: GERD Follow-up — HSY-4055',
    type: 'Gastroenterology Report', date: 'Feb 14, 2026', size: '1.6 MB', status: 'Ready',
    data: {
      metadata: { report_date: 'Feb 14, 2026', document_type: 'Gastroenterology Report', processing_quality_score: 95, target_language: 'en', target_language_name: 'English', record_id: 'HSY-4055', patient_name: 'Ravi Kumar', patient_age_gender: '42 / Male', department: 'Gastroenterology', physician: 'Dr. Leena George, MD', follow_up_date: 'Apr 30, 2026', status: 'Active' },
      summaries: {
        patient_friendly: {
          content: 'You have been experiencing frequent heartburn and acid reflux, especially after meals and at night. Your endoscopy shows mild inflammation of the food pipe. We are prescribing a medication to reduce stomach acid and recommending dietary changes.',
          claims_with_evidence: [
            { claim: 'Endoscopy confirms oesophagitis Grade A', confidence: 94, explanation: 'EGD: Los Angeles Grade A oesophagitis noted' },
            { claim: 'Omeprazole prescribed to suppress acid', confidence: 99, explanation: 'Omeprazole 20mg PO QD x 60 days before breakfast' }
          ]
        },
        professional: {
          content: "GERD with LA Grade A oesophagitis (ICD-10: K21.0) confirmed on EGD. Post-prandial heartburn, regurgitation, nocturnal symptoms x4 months. Biopsy: no Barrett's changes. PPI: Omeprazole 20mg QD. Lifestyle and dietary modification advised.",
          clinical_assessment: 'GERD — Grade A Oesophagitis',
          evidence_coverage: '95%'
        }
      },
      extracted_entities: {
        diagnoses: [{ diagnosis: "GERD with Grade A Reflux Oesophagitis", icd_10_code: 'K21.0', confidence: 94, source_location: 'Endoscopy Report', evidence_text: "EGD: LA Grade A oesophagitis; no Barrett's changes" }],
        medications: [{ drug_name: 'Omeprazole', strength: '20mg', frequency: 'QD', route: 'PO', duration: '60 days', confidence: 99, source_location: 'Medications Section', evidence_text: 'Omeprazole 20mg PO QD x 60 days, before breakfast' }],
        laboratory_values: [
          { test_name: 'EGD (Endoscopy)', result: 'LA Grade A oesophagitis', unit: '', reference_range: 'Normal mucosa', abnormal_flag: true, confidence: 94 },
          { test_name: 'Biopsy', result: "No Barrett's oesophagus", unit: '', reference_range: 'Negative', abnormal_flag: false, confidence: 96 }
        ],
        allergies: [],
        follow_up: [
          { instruction: 'Repeat EGD if symptoms persist after 8 weeks of PPI therapy', date: 'Apr 30, 2026', urgency: 'Routine', confidence: 92 },
          { instruction: 'Dietary modification: avoid spicy food, caffeine, late meals', date: 'Ongoing', urgency: 'Routine', confidence: 90 }
        ],
        vital_signs: [
          { name: 'Blood Pressure', value: '124/80', unit: 'mmHg', abnormal_flag: false, confidence: 96 },
          { name: 'Weight', value: '78', unit: 'kg', abnormal_flag: false, confidence: 91 }
        ],
        procedures: [
          { procedure_name: 'Esophagogastroduodenoscopy (EGD)', date: 'Feb 14, 2026', outcome: 'Grade A oesophagitis confirmed', confidence: 95 },
          { procedure_name: 'Mucosal Biopsy', date: 'Feb 14, 2026', outcome: "No dysplasia or Barrett's changes", confidence: 96 }
        ]
      },
      verification_flags: []
    }
  }
];

function AppContent() {
  const { user, session, loading, role, username, signOut } = useAuth();
  const [reports, setReports] = useState<ReportItem[]>(INITIAL_REPORTS);
  const [activeView, setActiveView] = useState<'history' | 'upload' | 'summary' | 'audit'>('history');
  const [activeReportData, setActiveReportData] = useState<any>(null);
  const [selectedLanguage, setSelectedLanguage] = useState('en');

  // Guest Override States
  const [isGuest, setIsGuest] = useState<boolean>(false);

  // Sync token to localStorage for axios request attachments
  useEffect(() => {
    if (session?.access_token) {
      localStorage.setItem('healsync_token', session.access_token);
      localStorage.removeItem('healsync_guest');
    } else if (!isGuest) {
      localStorage.removeItem('healsync_token');
    }
  }, [session, isGuest]);

  // Restore guest session on load if present
  useEffect(() => {
    const savedGuest = localStorage.getItem('healsync_guest') === 'true';
    if (savedGuest) {
      setIsGuest(true);
    }
  }, []);

  // Fetch reports from Firestore if authenticated
  useEffect(() => {
    if (user && !isGuest) {
      const loadReports = async () => {
        try {
          const reportsRef = collection(db, 'reports');
          const q = query(reportsRef, where('user_id', '==', user.uid));
          const querySnap = await getDocs(q);
          const loadedReports: ReportItem[] = [];
          
          querySnap.forEach((docSnap) => {
            const data = docSnap.data();
            loadedReports.push({
              id: docSnap.id,
              name: data.name,
              type: data.type,
              date: data.date,
              size: data.size,
              status: data.status,
              data: data.data
            });
          });
          
          // Sort descending by ID timestamp
          loadedReports.sort((a, b) => b.id.localeCompare(a.id));
          setReports(loadedReports.length > 0 ? loadedReports : INITIAL_REPORTS);
        } catch (err) {
          console.error('Error loading reports from firestore:', err);
          setReports(INITIAL_REPORTS);
        }
      };
      loadReports();
    } else {
      setReports(INITIAL_REPORTS);
    }
  }, [user, isGuest]);

  // Re-fetch / translate active medical report in real-time when language selector changes
  useEffect(() => {
    if (activeReportData?.report_id) {
      const fetchTranslatedReport = async () => {
        try {
          const response = await axios.get(`/api/reports/${activeReportData.report_id}?language=${selectedLanguage}`);
          if (response.data) {
            setActiveReportData(response.data);
          }
        } catch (err) {
          console.error('Failed to translate active report:', err);
        }
      };
      fetchTranslatedReport();
    }
  }, [selectedLanguage]);

  const handleContinueAsGuest = () => {
    setIsGuest(true);
    localStorage.setItem('healsync_guest', 'true');
    localStorage.removeItem('healsync_token');
    setActiveView('history');
  };

  const handleSignOut = async () => {
    if (isGuest) {
      setIsGuest(false);
      localStorage.removeItem('healsync_guest');
    } else {
      try {
        await signOut();
      } catch (err) {
        console.error('Failed to sign out', err);
      }
    }
    setActiveReportData(null);
    setActiveView('history');
  };

  const handleUploadSuccess = async (data: any) => {
    const reportName = data.metadata?.document_type ? `${data.metadata.document_type} Analysis` : 'Uploaded Medical Report';
    const reportType = data.metadata?.document_type || 'Clinical Report';
    const reportDate = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });

    const newReport: ReportItem = {
      id: `rep-${Date.now()}`,
      name: reportName,
      type: reportType,
      date: reportDate,
      size: '1.4 MB',
      status: 'Ready',
      data: data
    };

    if (user && !isGuest) {
      try {
        const reportsRef = collection(db, 'reports');
        await setDoc(doc(reportsRef, newReport.id), {
          user_id: user.uid,
          name: newReport.name,
          type: newReport.type,
          date: newReport.date,
          size: newReport.size,
          status: newReport.status,
          data: newReport.data // Complete JSON payload stored inside document
        });
      } catch (err) {
        console.error('Failed to save report to firestore:', err);
      }
    }

    setReports(prev => [newReport, ...prev]);
    setActiveReportData(data);
    setActiveView('summary');
  };

  const handleSelectReport = (report: ReportItem) => {
    setActiveReportData(report.data);
    setActiveView('summary');
  };

  const handleNavigate = (view: 'history' | 'upload' | 'summary' | 'audit') => {
    if (view !== 'summary') {
      setActiveReportData(null);
    }
    setActiveView(view);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <span className="material-symbols-outlined text-primary text-3xl animate-spin">sync</span>
      </div>
    );
  }

  // If not authenticated via Firebase AND not running in Guest mode, render the Login Portal
  if (!user && !isGuest) {
    return (
      <LoginPage 
        onContinueAsGuest={handleContinueAsGuest}
      />
    );
  }

  const activeRole = isGuest ? 'patient' : (role || 'patient');
  const activeUsername = isGuest ? 'Guest Patient' : username;
  const pageTitle = activeView === 'history' 
    ? 'Health Records' 
    : activeView === 'upload' 
    ? 'Document Upload' 
    : activeView === 'audit'
    ? 'Compliance Audit Log'
    : activeReportData?.metadata?.document_type || 'Report Analysis';

  return (
    <div className="min-h-screen flex bg-background text-onSurface font-body antialiased">
      {/* Sidebar navigation */}
      <Sidebar
        activeView={activeReportData ? 'summary' : activeView}
        onNavigate={handleNavigate}
        role={activeRole}
      />

      {/* Main content wrapper */}
      <div className="flex-1 flex flex-col md:ml-64 min-w-0 min-h-screen">
        <Header
          title={pageTitle}
          selectedLanguage={selectedLanguage}
          onLanguageChange={setSelectedLanguage}
          role={activeRole}
          username={activeUsername}
          onSignOut={handleSignOut}
          isGuest={isGuest}
        />

        <main className="flex-1 p-6 md:p-10 lg:p-12 w-full">
          {activeView === 'history' && (
            <ReportHistory
              reports={reports}
              onSelectReport={handleSelectReport}
              onNavigateToUpload={() => handleNavigate('upload')}
            />
          )}

          {activeView === 'upload' && (
            <SecureUpload
              onUploadSuccess={handleUploadSuccess}
              selectedLanguage={selectedLanguage}
            />
          )}

          {activeView === 'summary' && activeReportData && (
            <SummaryDashboard
              data={{
                ...activeReportData,
                metadata: {
                  ...activeReportData.metadata,
                  target_language: selectedLanguage,
                  target_language_name: selectedLanguage === 'en' ? 'English' : selectedLanguage === 'hi' ? 'Hindi' : selectedLanguage === 'te' ? 'Telugu' : selectedLanguage === 'es' ? 'Spanish' : 'Multilingual'
                }
              }}
              onBack={() => handleNavigate('history')}
            />
          )}

          {activeView === 'audit' && session?.access_token && (
            <AuditLog token={session.access_token} />
          )}
        </main>

        {/* Footer */}
        <footer className="bg-surfaceContainerHighest text-onSurfaceVariant font-body text-xs py-6 px-8 border-t border-outlineVariant flex flex-col md:flex-row justify-between items-center gap-4 relative z-10">
          <div className="font-headline text-sm font-semibold text-primary">
            HealSync Portal
          </div>
          <div className="text-center md:text-left">
            © {new Date().getFullYear()} HealSync Systems. All rights reserved. For emergencies, call 911 immediately.
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            <a href="#" className="hover:text-primary transition-colors" onClick={e => e.preventDefault()}>Privacy Policy</a>
            <a href="#" className="hover:text-primary transition-colors" onClick={e => e.preventDefault()}>Terms of Service</a>
            <a href="#" className="hover:text-primary transition-colors" onClick={e => e.preventDefault()}>HIPAA Compliance</a>
          </div>
        </footer>
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
