from typing import Dict, List, Optional
from datetime import datetime
from .models import (
    Patient,
    Doctor,
    Encounter,
    PainAssessment,
    DigitalTwinOrganModel,
    TreatmentPlan,
    MedicationOption,
    MedicationClass,
    MedicationRoute,
    EMRRecord,
)


class InMemoryDatabase:
    """
    In-memory database for the Pain Management Digital Twin system.
    
    Note: This is a proof-of-concept implementation. In production, this would
    be replaced with a proper cloud database (e.g., PostgreSQL, MongoDB) with
    persistent storage.
    """
    
    def __init__(self):
        self.patients: Dict[str, Patient] = {}
        self.doctors: Dict[str, Doctor] = {}
        self.encounters: Dict[str, Encounter] = {}
        self.pain_assessments: Dict[str, PainAssessment] = {}
        self.digital_twins: Dict[str, DigitalTwinOrganModel] = {}
        self.treatment_plans: Dict[str, TreatmentPlan] = {}
        self.medications: Dict[str, MedicationOption] = {}
        
        # Initialize with default medications
        self._initialize_medications()
    
    def _initialize_medications(self):
        """Initialize the medication knowledge base."""
        default_medications = [
            MedicationOption(
                id="med_001",
                name="Acetaminophen (Paracetamol)",
                medication_class=MedicationClass.NON_OPIOID_ANALGESIC,
                route=MedicationRoute.ORAL,
                typical_indication_severity="mild",
                contraindications=["severe liver disease", "acetaminophen allergy"],
                cautions=["chronic alcohol use", "malnutrition"],
                onset_time_minutes=30,
                duration_hours=4,
                suggested_dose_info="500-1000mg every 4-6 hours, max 4g/day",
                side_effects=["rare hepatotoxicity at high doses"]
            ),
            MedicationOption(
                id="med_002",
                name="Ibuprofen",
                medication_class=MedicationClass.NSAID,
                route=MedicationRoute.ORAL,
                typical_indication_severity="mild",
                contraindications=["peptic ulcer", "NSAID allergy", "severe renal disease", "third trimester pregnancy"],
                cautions=["elderly", "cardiovascular disease", "anticoagulant use"],
                onset_time_minutes=30,
                duration_hours=6,
                suggested_dose_info="200-400mg every 4-6 hours, max 1.2g/day",
                side_effects=["GI upset", "increased bleeding risk", "renal effects"]
            ),
            MedicationOption(
                id="med_003",
                name="Naproxen",
                medication_class=MedicationClass.NSAID,
                route=MedicationRoute.ORAL,
                typical_indication_severity="moderate",
                contraindications=["peptic ulcer", "NSAID allergy", "severe renal disease"],
                cautions=["elderly", "cardiovascular disease"],
                onset_time_minutes=60,
                duration_hours=12,
                suggested_dose_info="250-500mg twice daily",
                side_effects=["GI upset", "increased bleeding risk"]
            ),
            MedicationOption(
                id="med_004",
                name="Diclofenac Gel",
                medication_class=MedicationClass.TOPICAL_THERAPY,
                route=MedicationRoute.TOPICAL,
                typical_indication_severity="mild",
                contraindications=["NSAID allergy", "open wounds"],
                cautions=["avoid sun exposure on treated area"],
                onset_time_minutes=30,
                duration_hours=8,
                suggested_dose_info="Apply 2-4g to affected area 3-4 times daily",
                side_effects=["local skin irritation", "rash"]
            ),
            MedicationOption(
                id="med_005",
                name="Tramadol",
                medication_class=MedicationClass.WEAK_OPIOID,
                route=MedicationRoute.ORAL,
                typical_indication_severity="moderate",
                contraindications=["MAO inhibitor use", "uncontrolled epilepsy", "opioid allergy"],
                cautions=["elderly", "renal impairment", "seizure history", "respiratory disease"],
                onset_time_minutes=60,
                duration_hours=6,
                suggested_dose_info="50-100mg every 4-6 hours, max 400mg/day",
                side_effects=["nausea", "dizziness", "constipation", "seizure risk"]
            ),
            MedicationOption(
                id="med_006",
                name="Codeine with Acetaminophen",
                medication_class=MedicationClass.WEAK_OPIOID,
                route=MedicationRoute.ORAL,
                typical_indication_severity="moderate",
                contraindications=["opioid allergy", "respiratory depression", "liver disease"],
                cautions=["elderly", "renal impairment", "CYP2D6 poor metabolizers"],
                onset_time_minutes=30,
                duration_hours=4,
                suggested_dose_info="30-60mg codeine every 4-6 hours",
                side_effects=["constipation", "nausea", "drowsiness"]
            ),
            MedicationOption(
                id="med_007",
                name="Morphine",
                medication_class=MedicationClass.STRONG_OPIOID,
                route=MedicationRoute.IV,
                typical_indication_severity="severe",
                contraindications=["respiratory depression", "paralytic ileus", "opioid allergy"],
                cautions=["elderly", "renal impairment", "hepatic impairment", "head injury"],
                onset_time_minutes=5,
                duration_hours=4,
                suggested_dose_info="2-10mg IV every 4 hours as needed (physician supervised)",
                side_effects=["respiratory depression", "sedation", "nausea", "constipation", "dependence risk"]
            ),
            MedicationOption(
                id="med_008",
                name="Cyclobenzaprine",
                medication_class=MedicationClass.MUSCLE_RELAXANT,
                route=MedicationRoute.ORAL,
                typical_indication_severity="moderate",
                contraindications=["MAO inhibitor use", "hyperthyroidism", "heart block", "arrhythmias"],
                cautions=["elderly", "urinary retention", "glaucoma"],
                onset_time_minutes=60,
                duration_hours=12,
                suggested_dose_info="5-10mg three times daily",
                side_effects=["drowsiness", "dry mouth", "dizziness"]
            ),
            MedicationOption(
                id="med_009",
                name="Gabapentin",
                medication_class=MedicationClass.ANTICONVULSANT,
                route=MedicationRoute.ORAL,
                typical_indication_severity="moderate",
                contraindications=["gabapentin allergy"],
                cautions=["renal impairment", "elderly", "respiratory disease"],
                onset_time_minutes=120,
                duration_hours=8,
                suggested_dose_info="300mg day 1, titrate up to 300-600mg three times daily",
                side_effects=["dizziness", "somnolence", "peripheral edema"]
            ),
            MedicationOption(
                id="med_010",
                name="Pregabalin",
                medication_class=MedicationClass.ANTICONVULSANT,
                route=MedicationRoute.ORAL,
                typical_indication_severity="moderate",
                contraindications=["pregabalin allergy"],
                cautions=["renal impairment", "heart failure", "elderly"],
                onset_time_minutes=60,
                duration_hours=12,
                suggested_dose_info="75mg twice daily, may increase to 150-300mg twice daily",
                side_effects=["dizziness", "somnolence", "weight gain", "peripheral edema"]
            ),
            MedicationOption(
                id="med_011",
                name="Lidocaine Patch",
                medication_class=MedicationClass.LOCAL_ANESTHETIC,
                route=MedicationRoute.TRANSDERMAL,
                typical_indication_severity="moderate",
                contraindications=["lidocaine allergy", "severe hepatic disease"],
                cautions=["cardiac disease", "hepatic impairment"],
                onset_time_minutes=30,
                duration_hours=12,
                suggested_dose_info="Apply up to 3 patches for 12 hours, then 12 hours off",
                side_effects=["local skin reactions", "rare systemic effects"]
            ),
            MedicationOption(
                id="med_012",
                name="Prednisone",
                medication_class=MedicationClass.CORTICOSTEROID,
                route=MedicationRoute.ORAL,
                typical_indication_severity="moderate",
                contraindications=["systemic fungal infection", "live vaccines"],
                cautions=["diabetes", "osteoporosis", "peptic ulcer", "hypertension"],
                onset_time_minutes=60,
                duration_hours=24,
                suggested_dose_info="Short course: 20-40mg daily for 5-7 days with taper",
                side_effects=["hyperglycemia", "mood changes", "insomnia", "GI upset"]
            ),
            MedicationOption(
                id="med_013",
                name="Duloxetine",
                medication_class=MedicationClass.ANTIDEPRESSANT,
                route=MedicationRoute.ORAL,
                typical_indication_severity="moderate",
                contraindications=["MAO inhibitor use", "uncontrolled glaucoma", "severe renal impairment"],
                cautions=["hepatic impairment", "seizure history", "bleeding risk"],
                onset_time_minutes=120,
                duration_hours=24,
                suggested_dose_info="30mg daily for 1 week, then 60mg daily",
                side_effects=["nausea", "dry mouth", "fatigue", "constipation"]
            ),
            MedicationOption(
                id="med_014",
                name="Ketorolac",
                medication_class=MedicationClass.NSAID,
                route=MedicationRoute.IV,
                typical_indication_severity="severe",
                contraindications=["peptic ulcer", "renal impairment", "bleeding disorders", "NSAID allergy"],
                cautions=["elderly", "dehydration", "max 5 days use"],
                onset_time_minutes=10,
                duration_hours=6,
                suggested_dose_info="15-30mg IV every 6 hours, max 5 days",
                side_effects=["GI bleeding", "renal effects", "bleeding"]
            ),
        ]
        
        for med in default_medications:
            self.medications[med.id] = med
    
    # Patient operations
    def create_patient(self, patient: Patient) -> Patient:
        self.patients[patient.id] = patient
        return patient
    
    def get_patient(self, patient_id: str) -> Optional[Patient]:
        return self.patients.get(patient_id)
    
    def get_all_patients(self) -> List[Patient]:
        return list(self.patients.values())
    
    def update_patient(self, patient_id: str, patient: Patient) -> Optional[Patient]:
        if patient_id in self.patients:
            self.patients[patient_id] = patient
            return patient
        return None
    
    def delete_patient(self, patient_id: str) -> bool:
        if patient_id in self.patients:
            del self.patients[patient_id]
            return True
        return False
    
    # Doctor operations
    def create_doctor(self, doctor: Doctor) -> Doctor:
        self.doctors[doctor.id] = doctor
        return doctor
    
    def get_doctor(self, doctor_id: str) -> Optional[Doctor]:
        return self.doctors.get(doctor_id)
    
    def get_all_doctors(self) -> List[Doctor]:
        return list(self.doctors.values())
    
    # Encounter operations
    def create_encounter(self, encounter: Encounter) -> Encounter:
        self.encounters[encounter.id] = encounter
        return encounter
    
    def get_encounter(self, encounter_id: str) -> Optional[Encounter]:
        return self.encounters.get(encounter_id)
    
    def get_patient_encounters(self, patient_id: str) -> List[Encounter]:
        return [e for e in self.encounters.values() if e.patient_id == patient_id]
    
    def update_encounter(self, encounter_id: str, encounter: Encounter) -> Optional[Encounter]:
        if encounter_id in self.encounters:
            self.encounters[encounter_id] = encounter
            return encounter
        return None
    
    # Pain Assessment operations
    def create_pain_assessment(self, assessment: PainAssessment) -> PainAssessment:
        self.pain_assessments[assessment.id] = assessment
        # Update encounter with assessment reference
        if assessment.encounter_id in self.encounters:
            encounter = self.encounters[assessment.encounter_id]
            encounter.pain_assessments.append(assessment.id)
        return assessment
    
    def get_pain_assessment(self, assessment_id: str) -> Optional[PainAssessment]:
        return self.pain_assessments.get(assessment_id)
    
    def get_patient_assessments(self, patient_id: str) -> List[PainAssessment]:
        return [a for a in self.pain_assessments.values() if a.patient_id == patient_id]
    
    def get_encounter_assessments(self, encounter_id: str) -> List[PainAssessment]:
        return [a for a in self.pain_assessments.values() if a.encounter_id == encounter_id]
    
    # Digital Twin operations
    def create_digital_twin(self, twin: DigitalTwinOrganModel) -> DigitalTwinOrganModel:
        self.digital_twins[twin.id] = twin
        return twin
    
    def get_digital_twin(self, twin_id: str) -> Optional[DigitalTwinOrganModel]:
        return self.digital_twins.get(twin_id)
    
    def get_patient_digital_twins(self, patient_id: str) -> List[DigitalTwinOrganModel]:
        return [t for t in self.digital_twins.values() if t.patient_id == patient_id]
    
    def update_digital_twin(self, twin_id: str, twin: DigitalTwinOrganModel) -> Optional[DigitalTwinOrganModel]:
        if twin_id in self.digital_twins:
            twin.updated_at = datetime.utcnow()
            self.digital_twins[twin_id] = twin
            return twin
        return None
    
    # Treatment Plan operations
    def create_treatment_plan(self, plan: TreatmentPlan) -> TreatmentPlan:
        self.treatment_plans[plan.id] = plan
        # Update encounter with plan reference
        if plan.encounter_id in self.encounters:
            encounter = self.encounters[plan.encounter_id]
            encounter.treatment_plans.append(plan.id)
        return plan
    
    def get_treatment_plan(self, plan_id: str) -> Optional[TreatmentPlan]:
        return self.treatment_plans.get(plan_id)
    
    def get_patient_treatment_plans(self, patient_id: str) -> List[TreatmentPlan]:
        return [p for p in self.treatment_plans.values() if p.patient_id == patient_id]
    
    def update_treatment_plan(self, plan_id: str, plan: TreatmentPlan) -> Optional[TreatmentPlan]:
        if plan_id in self.treatment_plans:
            plan.updated_at = datetime.utcnow()
            self.treatment_plans[plan_id] = plan
            return plan
        return None
    
    # Medication operations
    def get_medication(self, medication_id: str) -> Optional[MedicationOption]:
        return self.medications.get(medication_id)
    
    def get_all_medications(self) -> List[MedicationOption]:
        return list(self.medications.values())
    
    def get_medications_by_class(self, med_class: MedicationClass) -> List[MedicationOption]:
        return [m for m in self.medications.values() if m.medication_class == med_class]
    
    def get_medications_by_severity(self, severity: str) -> List[MedicationOption]:
        return [m for m in self.medications.values() if m.typical_indication_severity == severity]
    
    # EMR operations
    def get_patient_emr(self, patient_id: str) -> Optional[EMRRecord]:
        patient = self.get_patient(patient_id)
        if not patient:
            return None
        
        return EMRRecord(
            patient=patient,
            encounters=self.get_patient_encounters(patient_id),
            pain_assessments=self.get_patient_assessments(patient_id),
            digital_twins=self.get_patient_digital_twins(patient_id),
            treatment_plans=self.get_patient_treatment_plans(patient_id),
            last_updated=datetime.utcnow()
        )
    
    def get_all_emr_records(self) -> List[EMRRecord]:
        return [self.get_patient_emr(p.id) for p in self.patients.values()]


# Global database instance
db = InMemoryDatabase()
