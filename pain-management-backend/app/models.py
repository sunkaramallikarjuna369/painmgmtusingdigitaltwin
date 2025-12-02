from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum
import uuid


class OrganType(str, Enum):
    KNEE_JOINT = "knee_joint"
    LUMBAR_SPINE = "lumbar_spine"
    CERVICAL_SPINE = "cervical_spine"
    SHOULDER = "shoulder"
    HIP = "hip"
    HEART = "heart"
    LIVER = "liver"
    KIDNEY = "kidney"
    STOMACH = "stomach"
    HEAD = "head"
    CHEST = "chest"
    ABDOMEN = "abdomen"
    HAND = "hand"
    FOOT = "foot"
    ELBOW = "elbow"
    WRIST = "wrist"
    ANKLE = "ankle"


class PainQuality(str, Enum):
    SHARP = "sharp"
    DULL = "dull"
    BURNING = "burning"
    THROBBING = "throbbing"
    ACHING = "aching"
    STABBING = "stabbing"
    CRAMPING = "cramping"
    RADIATING = "radiating"


class PainPattern(str, Enum):
    ACUTE = "acute"
    CHRONIC = "chronic"
    INTERMITTENT = "intermittent"
    CONSTANT = "constant"


class MedicationClass(str, Enum):
    NON_OPIOID_ANALGESIC = "non_opioid_analgesic"
    NSAID = "nsaid"
    WEAK_OPIOID = "weak_opioid"
    STRONG_OPIOID = "strong_opioid"
    MUSCLE_RELAXANT = "muscle_relaxant"
    ANTICONVULSANT = "anticonvulsant"
    ANTIDEPRESSANT = "antidepressant"
    TOPICAL_THERAPY = "topical_therapy"
    LOCAL_ANESTHETIC = "local_anesthetic"
    CORTICOSTEROID = "corticosteroid"


class MedicationRoute(str, Enum):
    ORAL = "oral"
    IV = "intravenous"
    IM = "intramuscular"
    TOPICAL = "topical"
    TRANSDERMAL = "transdermal"
    SUBLINGUAL = "sublingual"


class ActivityLevel(str, Enum):
    SEDENTARY = "sedentary"
    LIGHT = "light"
    MODERATE = "moderate"
    HIGH = "high"


class TreatmentStatus(str, Enum):
    PLANNED = "planned"
    ADMINISTERED = "administered"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class Patient(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    age: int
    sex: str
    weight_kg: float
    height_cm: float
    blood_type: Optional[str] = None
    comorbidities: List[str] = []
    allergies: List[str] = []
    current_medications: List[str] = []
    emergency_contact: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)


class PatientCreate(BaseModel):
    name: str
    age: int
    sex: str
    weight_kg: float
    height_cm: float
    blood_type: Optional[str] = None
    comorbidities: List[str] = []
    allergies: List[str] = []
    current_medications: List[str] = []
    emergency_contact: Optional[str] = None


class Vitals(BaseModel):
    heart_rate: int = Field(ge=30, le=250)
    systolic_bp: int = Field(ge=60, le=250)
    diastolic_bp: int = Field(ge=30, le=150)
    respiratory_rate: int = Field(ge=8, le=40)
    spo2: float = Field(ge=70, le=100)
    temperature: float = Field(ge=35, le=42)
    recorded_at: datetime = Field(default_factory=datetime.utcnow)


class LabResults(BaseModel):
    crp: Optional[float] = None  # C-reactive protein
    wbc: Optional[float] = None  # White blood cell count
    esr: Optional[float] = None  # Erythrocyte sedimentation rate
    hemoglobin: Optional[float] = None
    glucose: Optional[float] = None
    creatinine: Optional[float] = None


class DigitalTwinOrganModel(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    patient_id: str
    organ_type: OrganType
    side: Optional[str] = None  # left/right/center
    baseline_pain_threshold: float = Field(default=0.5, ge=0, le=1)
    inflammation_level: float = Field(default=0.0, ge=0, le=1)
    nerve_sensitivity: float = Field(default=0.5, ge=0, le=1)
    structural_damage_score: float = Field(default=0.0, ge=0, le=1)
    perfusion_score: float = Field(default=1.0, ge=0, le=1)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class DigitalTwinCreate(BaseModel):
    patient_id: str
    organ_type: OrganType
    side: Optional[str] = None
    baseline_pain_threshold: float = 0.5
    inflammation_level: float = 0.0
    nerve_sensitivity: float = 0.5
    structural_damage_score: float = 0.0
    perfusion_score: float = 1.0


class PainAssessment(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    patient_id: str
    organ_id: str
    encounter_id: str
    pain_score: int = Field(ge=0, le=10)  # NRS 0-10
    pain_quality: List[PainQuality] = []
    pain_pattern: PainPattern
    onset_description: Optional[str] = None
    duration_hours: Optional[float] = None
    aggravating_factors: List[str] = []
    relieving_factors: List[str] = []
    sleep_interference: int = Field(default=0, ge=0, le=10)
    activity_interference: int = Field(default=0, ge=0, le=10)
    mood_impact: int = Field(default=0, ge=0, le=10)
    vitals: Optional[Vitals] = None
    labs: Optional[LabResults] = None
    notes: Optional[str] = None
    assessed_at: datetime = Field(default_factory=datetime.utcnow)


class PainAssessmentCreate(BaseModel):
    patient_id: str
    organ_id: str
    encounter_id: str
    pain_score: int = Field(ge=0, le=10)
    pain_quality: List[PainQuality] = []
    pain_pattern: PainPattern
    onset_description: Optional[str] = None
    duration_hours: Optional[float] = None
    aggravating_factors: List[str] = []
    relieving_factors: List[str] = []
    sleep_interference: int = 0
    activity_interference: int = 0
    mood_impact: int = 0
    vitals: Optional[Vitals] = None
    labs: Optional[LabResults] = None
    notes: Optional[str] = None


class DigitalTwinSimulationInput(BaseModel):
    patient_id: str
    organ_id: str
    current_pain_report: int = Field(ge=0, le=10)
    vitals: Vitals
    labs: Optional[LabResults] = None
    recent_activity: ActivityLevel = ActivityLevel.LIGHT
    current_medications: List[str] = []
    hours_since_last_medication: Optional[float] = None


class DigitalTwinSimulationOutput(BaseModel):
    pain_probability: float
    predicted_pain_severity: float
    pain_detected: bool
    acute_pain_suspected: bool
    chronic_pain_pattern: bool
    red_flag_warning: bool
    red_flag_reasons: List[str] = []
    contributing_factors: dict
    recommendations: List[str] = []
    confidence_score: float


class MedicationOption(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    medication_class: MedicationClass
    route: MedicationRoute
    typical_indication_severity: str  # mild, moderate, severe
    contraindications: List[str] = []
    cautions: List[str] = []
    onset_time_minutes: int
    duration_hours: float
    suggested_dose_info: str
    side_effects: List[str] = []


class MedicationRecommendation(BaseModel):
    medication: MedicationOption
    rationale: str
    risk_warnings: List[str] = []
    predicted_pain_reduction: float
    time_to_relief_minutes: int
    suitability_score: float


class TreatmentPlan(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    patient_id: str
    encounter_id: str
    doctor_id: str
    selected_medications: List[str]  # medication IDs
    non_pharmacological_interventions: List[str] = []
    goals: str
    target_pain_score: int = Field(ge=0, le=10)
    instructions: Optional[str] = None
    status: TreatmentStatus = TreatmentStatus.PLANNED
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class TreatmentPlanCreate(BaseModel):
    patient_id: str
    encounter_id: str
    doctor_id: str
    selected_medications: List[str]
    non_pharmacological_interventions: List[str] = []
    goals: str
    target_pain_score: int = Field(ge=0, le=10)
    instructions: Optional[str] = None


class Doctor(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    specialty: str
    license_number: str
    email: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)


class DoctorCreate(BaseModel):
    name: str
    specialty: str
    license_number: str
    email: Optional[str] = None


class Encounter(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    patient_id: str
    doctor_id: str
    reason_for_visit: str
    location: str = "clinic"
    start_time: datetime = Field(default_factory=datetime.utcnow)
    end_time: Optional[datetime] = None
    pain_assessments: List[str] = []  # assessment IDs
    digital_twin_snapshots: List[str] = []  # snapshot IDs
    treatment_plans: List[str] = []  # plan IDs
    notes: Optional[str] = None
    status: str = "active"


class EncounterCreate(BaseModel):
    patient_id: str
    doctor_id: str
    reason_for_visit: str
    location: str = "clinic"
    notes: Optional[str] = None


class EMRRecord(BaseModel):
    patient: Patient
    encounters: List[Encounter] = []
    pain_assessments: List[PainAssessment] = []
    digital_twins: List[DigitalTwinOrganModel] = []
    treatment_plans: List[TreatmentPlan] = []
    last_updated: datetime = Field(default_factory=datetime.utcnow)


class PainTrendPoint(BaseModel):
    timestamp: datetime
    pain_score: float
    medication_applied: Optional[str] = None


class SimulationScenario(BaseModel):
    medication_id: str
    predicted_pain_curve: List[PainTrendPoint]
    time_to_relief_minutes: int
    max_pain_reduction: float
    duration_of_effect_hours: float
