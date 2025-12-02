const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export interface Patient {
  id: string;
  name: string;
  age: number;
  sex: string;
  weight_kg: number;
  height_cm: number;
  blood_type?: string;
  comorbidities: string[];
  allergies: string[];
  current_medications: string[];
  emergency_contact?: string;
  created_at: string;
}

export interface PatientCreate {
  name: string;
  age: number;
  sex: string;
  weight_kg: number;
  height_cm: number;
  blood_type?: string;
  comorbidities: string[];
  allergies: string[];
  current_medications: string[];
  emergency_contact?: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  license_number: string;
  email?: string;
  created_at: string;
}

export interface DoctorCreate {
  name: string;
  specialty: string;
  license_number: string;
  email?: string;
}

export interface Vitals {
  heart_rate: number;
  systolic_bp: number;
  diastolic_bp: number;
  respiratory_rate: number;
  spo2: number;
  temperature: number;
  recorded_at?: string;
}

export interface DigitalTwin {
  id: string;
  patient_id: string;
  organ_type: string;
  side?: string;
  baseline_pain_threshold: number;
  inflammation_level: number;
  nerve_sensitivity: number;
  structural_damage_score: number;
  perfusion_score: number;
  created_at: string;
  updated_at: string;
}

export interface DigitalTwinCreate {
  patient_id: string;
  organ_type: string;
  side?: string;
  baseline_pain_threshold?: number;
  inflammation_level?: number;
  nerve_sensitivity?: number;
  structural_damage_score?: number;
  perfusion_score?: number;
}

export interface Encounter {
  id: string;
  patient_id: string;
  doctor_id: string;
  reason_for_visit: string;
  location: string;
  start_time: string;
  end_time?: string;
  pain_assessments: string[];
  digital_twin_snapshots: string[];
  treatment_plans: string[];
  notes?: string;
  status: string;
}

export interface EncounterCreate {
  patient_id: string;
  doctor_id: string;
  reason_for_visit: string;
  location?: string;
  notes?: string;
}

export interface PainAssessment {
  id: string;
  patient_id: string;
  organ_id: string;
  encounter_id: string;
  pain_score: number;
  pain_quality: string[];
  pain_pattern: string;
  onset_description?: string;
  duration_hours?: number;
  aggravating_factors: string[];
  relieving_factors: string[];
  sleep_interference: number;
  activity_interference: number;
  mood_impact: number;
  vitals?: Vitals;
  notes?: string;
  assessed_at: string;
}

export interface PainAssessmentCreate {
  patient_id: string;
  organ_id: string;
  encounter_id: string;
  pain_score: number;
  pain_quality: string[];
  pain_pattern: string;
  onset_description?: string;
  duration_hours?: number;
  aggravating_factors: string[];
  relieving_factors: string[];
  sleep_interference?: number;
  activity_interference?: number;
  mood_impact?: number;
  vitals?: Vitals;
  notes?: string;
}

export interface SimulationInput {
  patient_id: string;
  organ_id: string;
  current_pain_report: number;
  vitals: Vitals;
  labs?: Record<string, number>;
  recent_activity: string;
  current_medications: string[];
  hours_since_last_medication?: number;
}

export interface SimulationOutput {
  pain_probability: number;
  predicted_pain_severity: number;
  pain_detected: boolean;
  acute_pain_suspected: boolean;
  chronic_pain_pattern: boolean;
  red_flag_warning: boolean;
  red_flag_reasons: string[];
  contributing_factors: Record<string, number>;
  recommendations: string[];
  confidence_score: number;
}

export interface Medication {
  id: string;
  name: string;
  medication_class: string;
  route: string;
  typical_indication_severity: string;
  contraindications: string[];
  cautions: string[];
  onset_time_minutes: number;
  duration_hours: number;
  suggested_dose_info: string;
  side_effects: string[];
}

export interface MedicationRecommendation {
  medication: Medication;
  rationale: string;
  risk_warnings: string[];
  predicted_pain_reduction: number;
  time_to_relief_minutes: number;
  suitability_score: number;
}

export interface PainTrendPoint {
  timestamp: string;
  pain_score: number;
  medication_applied?: string;
}

export interface SimulationScenario {
  medication_id: string;
  predicted_pain_curve: PainTrendPoint[];
  time_to_relief_minutes: number;
  max_pain_reduction: number;
  duration_of_effect_hours: number;
}

export interface TreatmentPlan {
  id: string;
  patient_id: string;
  encounter_id: string;
  doctor_id: string;
  selected_medications: string[];
  non_pharmacological_interventions: string[];
  goals: string;
  target_pain_score: number;
  instructions?: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface TreatmentPlanCreate {
  patient_id: string;
  encounter_id: string;
  doctor_id: string;
  selected_medications: string[];
  non_pharmacological_interventions: string[];
  goals: string;
  target_pain_score: number;
  instructions?: string;
}

export interface EMRRecord {
  patient: Patient;
  encounters: Encounter[];
  pain_assessments: PainAssessment[];
  digital_twins: DigitalTwin[];
  treatment_plans: TreatmentPlan[];
  last_updated: string;
}

async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
    throw new Error(error.detail || `HTTP error! status: ${response.status}`);
  }
  
  return response.json();
}

export const api = {
  // Patients
  createPatient: (data: PatientCreate) => 
    fetchApi<Patient>('/patients', { method: 'POST', body: JSON.stringify(data) }),
  getPatients: () => fetchApi<Patient[]>('/patients'),
  getPatient: (id: string) => fetchApi<Patient>(`/patients/${id}`),
  
  // Doctors
  createDoctor: (data: DoctorCreate) => 
    fetchApi<Doctor>('/doctors', { method: 'POST', body: JSON.stringify(data) }),
  getDoctors: () => fetchApi<Doctor[]>('/doctors'),
  getDoctor: (id: string) => fetchApi<Doctor>(`/doctors/${id}`),
  
  // Encounters
  createEncounter: (data: EncounterCreate) => 
    fetchApi<Encounter>('/encounters', { method: 'POST', body: JSON.stringify(data) }),
  getEncounter: (id: string) => fetchApi<Encounter>(`/encounters/${id}`),
  getPatientEncounters: (patientId: string) => 
    fetchApi<Encounter[]>(`/patients/${patientId}/encounters`),
  
  // Digital Twins
  createDigitalTwin: (data: DigitalTwinCreate) => 
    fetchApi<DigitalTwin>('/digital-twins', { method: 'POST', body: JSON.stringify(data) }),
  getDigitalTwin: (id: string) => fetchApi<DigitalTwin>(`/digital-twins/${id}`),
  getPatientDigitalTwins: (patientId: string) => 
    fetchApi<DigitalTwin[]>(`/patients/${patientId}/digital-twins`),
  simulateDigitalTwin: (data: SimulationInput) => 
    fetchApi<SimulationOutput>('/digital-twins/simulate', { method: 'POST', body: JSON.stringify(data) }),
  simulateScenario: (organId: string, medicationId: string, currentPain: number, hours: number = 24) =>
    fetchApi<SimulationScenario>(
      `/digital-twins/simulate-scenario?organ_id=${organId}&medication_id=${medicationId}&current_pain=${currentPain}&hours_to_simulate=${hours}`,
      { method: 'POST' }
    ),
  
  // Pain Assessments
  createPainAssessment: (data: PainAssessmentCreate) => 
    fetchApi<PainAssessment>('/pain-assessments', { method: 'POST', body: JSON.stringify(data) }),
  getPainAssessment: (id: string) => fetchApi<PainAssessment>(`/pain-assessments/${id}`),
  getPatientPainAssessments: (patientId: string) => 
    fetchApi<PainAssessment[]>(`/patients/${patientId}/pain-assessments`),
  
  // Medications
  getMedications: () => fetchApi<Medication[]>('/medications'),
  getMedication: (id: string) => fetchApi<Medication>(`/medications/${id}`),
  
  // Treatment
  getRecommendations: (patientId: string, organId: string, assessmentId: string) =>
    fetchApi<MedicationRecommendation[]>(
      `/treatment/recommendations?patient_id=${patientId}&organ_id=${organId}&assessment_id=${assessmentId}`,
      { method: 'POST' }
    ),
  createTreatmentPlan: (data: TreatmentPlanCreate) => 
    fetchApi<TreatmentPlan>('/treatment/plans', { method: 'POST', body: JSON.stringify(data) }),
  getPatientTreatmentPlans: (patientId: string) => 
    fetchApi<TreatmentPlan[]>(`/patients/${patientId}/treatment-plans`),
  
  // EMR
  getPatientEMR: (patientId: string) => fetchApi<EMRRecord>(`/emr/${patientId}`),
  
  // Utilities
  getOrganTypes: () => fetchApi<string[]>('/organ-types'),
  getMedicationClasses: () => fetchApi<string[]>('/medication-classes'),
  getApiInfo: () => fetchApi<{ name: string; version: string; statistics: Record<string, number>; disclaimer: string }>('/api-info'),
};
