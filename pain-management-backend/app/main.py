from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional
from datetime import datetime

from .models import (
    Patient, PatientCreate,
    Doctor, DoctorCreate,
    Encounter, EncounterCreate,
    PainAssessment, PainAssessmentCreate,
    DigitalTwinOrganModel, DigitalTwinCreate,
    TreatmentPlan, TreatmentPlanCreate,
    MedicationOption, MedicationRecommendation,
    DigitalTwinSimulationInput, DigitalTwinSimulationOutput,
    EMRRecord, PainTrendPoint, SimulationScenario,
    MedicationClass, OrganType, TreatmentStatus,
)
from .database import db
from .digital_twin_engine import DigitalTwinEngine

app = FastAPI(
    title="Pain Management Digital Twin API",
    description="""
    A comprehensive API for pain management using Digital Twin technology.
    
    This system provides:
    - Patient and doctor management
    - Digital twin organ modeling for pain simulation
    - Pain assessment and tracking
    - AI-powered medication recommendations
    - Treatment planning and EMR storage
    
    **DISCLAIMER**: This is an educational prototype for decision support only.
    It must NOT be used for actual clinical decisions without proper medical oversight.
    """,
    version="1.0.0"
)

# Disable CORS. Do not remove this for full-stack development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)


@app.get("/healthz")
async def healthz():
    return {"status": "ok"}


# ==================== Patient Endpoints ====================

@app.post("/patients", response_model=Patient, tags=["Patients"])
async def create_patient(patient_data: PatientCreate):
    """Create a new patient record."""
    patient = Patient(**patient_data.model_dump())
    return db.create_patient(patient)


@app.get("/patients", response_model=List[Patient], tags=["Patients"])
async def get_all_patients():
    """Get all patients."""
    return db.get_all_patients()


@app.get("/patients/{patient_id}", response_model=Patient, tags=["Patients"])
async def get_patient(patient_id: str):
    """Get a specific patient by ID."""
    patient = db.get_patient(patient_id)
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return patient


@app.put("/patients/{patient_id}", response_model=Patient, tags=["Patients"])
async def update_patient(patient_id: str, patient_data: PatientCreate):
    """Update a patient record."""
    existing = db.get_patient(patient_id)
    if not existing:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    updated = Patient(id=patient_id, **patient_data.model_dump())
    return db.update_patient(patient_id, updated)


@app.delete("/patients/{patient_id}", tags=["Patients"])
async def delete_patient(patient_id: str):
    """Delete a patient record."""
    if not db.delete_patient(patient_id):
        raise HTTPException(status_code=404, detail="Patient not found")
    return {"message": "Patient deleted successfully"}


# ==================== Doctor Endpoints ====================

@app.post("/doctors", response_model=Doctor, tags=["Doctors"])
async def create_doctor(doctor_data: DoctorCreate):
    """Create a new doctor record."""
    doctor = Doctor(**doctor_data.model_dump())
    return db.create_doctor(doctor)


@app.get("/doctors", response_model=List[Doctor], tags=["Doctors"])
async def get_all_doctors():
    """Get all doctors."""
    return db.get_all_doctors()


@app.get("/doctors/{doctor_id}", response_model=Doctor, tags=["Doctors"])
async def get_doctor(doctor_id: str):
    """Get a specific doctor by ID."""
    doctor = db.get_doctor(doctor_id)
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return doctor


# ==================== Encounter Endpoints ====================

@app.post("/encounters", response_model=Encounter, tags=["Encounters"])
async def create_encounter(encounter_data: EncounterCreate):
    """Create a new patient encounter."""
    # Validate patient and doctor exist
    if not db.get_patient(encounter_data.patient_id):
        raise HTTPException(status_code=404, detail="Patient not found")
    if not db.get_doctor(encounter_data.doctor_id):
        raise HTTPException(status_code=404, detail="Doctor not found")
    
    encounter = Encounter(**encounter_data.model_dump())
    return db.create_encounter(encounter)


@app.get("/encounters/{encounter_id}", response_model=Encounter, tags=["Encounters"])
async def get_encounter(encounter_id: str):
    """Get a specific encounter by ID."""
    encounter = db.get_encounter(encounter_id)
    if not encounter:
        raise HTTPException(status_code=404, detail="Encounter not found")
    return encounter


@app.get("/patients/{patient_id}/encounters", response_model=List[Encounter], tags=["Encounters"])
async def get_patient_encounters(patient_id: str):
    """Get all encounters for a patient."""
    if not db.get_patient(patient_id):
        raise HTTPException(status_code=404, detail="Patient not found")
    return db.get_patient_encounters(patient_id)


@app.put("/encounters/{encounter_id}/close", response_model=Encounter, tags=["Encounters"])
async def close_encounter(encounter_id: str, notes: Optional[str] = None):
    """Close an encounter."""
    encounter = db.get_encounter(encounter_id)
    if not encounter:
        raise HTTPException(status_code=404, detail="Encounter not found")
    
    encounter.end_time = datetime.utcnow()
    encounter.status = "closed"
    if notes:
        encounter.notes = notes
    
    return db.update_encounter(encounter_id, encounter)


# ==================== Digital Twin Endpoints ====================

@app.post("/digital-twins", response_model=DigitalTwinOrganModel, tags=["Digital Twin"])
async def create_digital_twin(twin_data: DigitalTwinCreate):
    """Create a digital twin model for a patient's organ."""
    if not db.get_patient(twin_data.patient_id):
        raise HTTPException(status_code=404, detail="Patient not found")
    
    twin = DigitalTwinOrganModel(**twin_data.model_dump())
    return db.create_digital_twin(twin)


@app.get("/digital-twins/{twin_id}", response_model=DigitalTwinOrganModel, tags=["Digital Twin"])
async def get_digital_twin(twin_id: str):
    """Get a specific digital twin by ID."""
    twin = db.get_digital_twin(twin_id)
    if not twin:
        raise HTTPException(status_code=404, detail="Digital twin not found")
    return twin


@app.get("/patients/{patient_id}/digital-twins", response_model=List[DigitalTwinOrganModel], tags=["Digital Twin"])
async def get_patient_digital_twins(patient_id: str):
    """Get all digital twins for a patient."""
    if not db.get_patient(patient_id):
        raise HTTPException(status_code=404, detail="Patient not found")
    return db.get_patient_digital_twins(patient_id)


@app.put("/digital-twins/{twin_id}", response_model=DigitalTwinOrganModel, tags=["Digital Twin"])
async def update_digital_twin(twin_id: str, twin_data: DigitalTwinCreate):
    """Update a digital twin model."""
    existing = db.get_digital_twin(twin_id)
    if not existing:
        raise HTTPException(status_code=404, detail="Digital twin not found")
    
    updated = DigitalTwinOrganModel(id=twin_id, **twin_data.model_dump())
    return db.update_digital_twin(twin_id, updated)


@app.post("/digital-twins/simulate", response_model=DigitalTwinSimulationOutput, tags=["Digital Twin"])
async def simulate_digital_twin(simulation_input: DigitalTwinSimulationInput):
    """
    Run a digital twin simulation to detect pain and predict severity.
    
    This endpoint uses the digital twin model to:
    - Analyze current physiological state
    - Detect presence of pain
    - Predict pain severity
    - Identify red flag conditions
    - Generate treatment recommendations
    """
    # Get the digital twin model
    twin = db.get_digital_twin(simulation_input.organ_id)
    if not twin:
        raise HTTPException(status_code=404, detail="Digital twin not found")
    
    # Validate patient
    if twin.patient_id != simulation_input.patient_id:
        raise HTTPException(status_code=400, detail="Patient ID mismatch with digital twin")
    
    # Run simulation
    result = DigitalTwinEngine.simulate(twin, simulation_input)
    return result


@app.post("/digital-twins/simulate-scenario", response_model=SimulationScenario, tags=["Digital Twin"])
async def simulate_treatment_scenario(
    organ_id: str,
    medication_id: str,
    current_pain: int = Query(ge=0, le=10),
    hours_to_simulate: int = Query(default=24, ge=1, le=72)
):
    """
    Simulate how pain would evolve over time with a specific medication.
    
    Returns a predicted pain curve showing the expected pain levels
    over the simulation period.
    """
    twin = db.get_digital_twin(organ_id)
    if not twin:
        raise HTTPException(status_code=404, detail="Digital twin not found")
    
    medication = db.get_medication(medication_id)
    if not medication:
        raise HTTPException(status_code=404, detail="Medication not found")
    
    pain_curve = DigitalTwinEngine.simulate_treatment_scenario(
        twin, current_pain, medication, hours_to_simulate
    )
    
    # Calculate summary metrics
    min_pain = min(p.pain_score for p in pain_curve)
    time_to_relief = next(
        (i for i, p in enumerate(pain_curve) if p.pain_score < current_pain * 0.7),
        len(pain_curve)
    ) * 60  # Convert to minutes
    
    return SimulationScenario(
        medication_id=medication_id,
        predicted_pain_curve=pain_curve,
        time_to_relief_minutes=time_to_relief,
        max_pain_reduction=current_pain - min_pain,
        duration_of_effect_hours=medication.duration_hours
    )


# ==================== Pain Assessment Endpoints ====================

@app.post("/pain-assessments", response_model=PainAssessment, tags=["Pain Assessment"])
async def create_pain_assessment(assessment_data: PainAssessmentCreate):
    """Create a new pain assessment."""
    # Validate references
    if not db.get_patient(assessment_data.patient_id):
        raise HTTPException(status_code=404, detail="Patient not found")
    if not db.get_digital_twin(assessment_data.organ_id):
        raise HTTPException(status_code=404, detail="Digital twin not found")
    if not db.get_encounter(assessment_data.encounter_id):
        raise HTTPException(status_code=404, detail="Encounter not found")
    
    assessment = PainAssessment(**assessment_data.model_dump())
    return db.create_pain_assessment(assessment)


@app.get("/pain-assessments/{assessment_id}", response_model=PainAssessment, tags=["Pain Assessment"])
async def get_pain_assessment(assessment_id: str):
    """Get a specific pain assessment by ID."""
    assessment = db.get_pain_assessment(assessment_id)
    if not assessment:
        raise HTTPException(status_code=404, detail="Pain assessment not found")
    return assessment


@app.get("/patients/{patient_id}/pain-assessments", response_model=List[PainAssessment], tags=["Pain Assessment"])
async def get_patient_pain_assessments(patient_id: str):
    """Get all pain assessments for a patient."""
    if not db.get_patient(patient_id):
        raise HTTPException(status_code=404, detail="Patient not found")
    return db.get_patient_assessments(patient_id)


@app.get("/encounters/{encounter_id}/pain-assessments", response_model=List[PainAssessment], tags=["Pain Assessment"])
async def get_encounter_pain_assessments(encounter_id: str):
    """Get all pain assessments for an encounter."""
    if not db.get_encounter(encounter_id):
        raise HTTPException(status_code=404, detail="Encounter not found")
    return db.get_encounter_assessments(encounter_id)


# ==================== Medication Endpoints ====================

@app.get("/medications", response_model=List[MedicationOption], tags=["Medications"])
async def get_all_medications():
    """Get all available medications."""
    return db.get_all_medications()


@app.get("/medications/{medication_id}", response_model=MedicationOption, tags=["Medications"])
async def get_medication(medication_id: str):
    """Get a specific medication by ID."""
    medication = db.get_medication(medication_id)
    if not medication:
        raise HTTPException(status_code=404, detail="Medication not found")
    return medication


@app.get("/medications/by-class/{med_class}", response_model=List[MedicationOption], tags=["Medications"])
async def get_medications_by_class(med_class: MedicationClass):
    """Get medications by class."""
    return db.get_medications_by_class(med_class)


@app.get("/medications/by-severity/{severity}", response_model=List[MedicationOption], tags=["Medications"])
async def get_medications_by_severity(severity: str):
    """Get medications by indication severity (mild, moderate, severe)."""
    if severity not in ["mild", "moderate", "severe"]:
        raise HTTPException(status_code=400, detail="Severity must be mild, moderate, or severe")
    return db.get_medications_by_severity(severity)


# ==================== Treatment Recommendation Endpoints ====================

@app.post("/treatment/recommendations", response_model=List[MedicationRecommendation], tags=["Treatment"])
async def get_treatment_recommendations(
    patient_id: str,
    organ_id: str,
    assessment_id: str
):
    """
    Get medication recommendations based on patient assessment.
    
    This endpoint analyzes the patient's condition and returns
    suitable medication options with rationale and risk warnings.
    
    **Note**: These are suggestions only. Final medication decisions
    must be made by a qualified healthcare provider.
    """
    # Validate inputs
    patient = db.get_patient(patient_id)
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    twin = db.get_digital_twin(organ_id)
    if not twin:
        raise HTTPException(status_code=404, detail="Digital twin not found")
    
    assessment = db.get_pain_assessment(assessment_id)
    if not assessment:
        raise HTTPException(status_code=404, detail="Pain assessment not found")
    
    recommendations = []
    all_medications = db.get_all_medications()
    
    # Determine severity category
    pain_score = assessment.pain_score
    if pain_score <= 3:
        target_severity = "mild"
    elif pain_score <= 6:
        target_severity = "moderate"
    else:
        target_severity = "severe"
    
    for med in all_medications:
        # Check contraindications
        contraindicated = False
        risk_warnings = []
        
        for contraindication in med.contraindications:
            if any(c.lower() in contraindication.lower() for c in patient.comorbidities):
                contraindicated = True
                risk_warnings.append(f"Contraindicated due to: {contraindication}")
            if any(a.lower() in contraindication.lower() for a in patient.allergies):
                contraindicated = True
                risk_warnings.append(f"Patient allergic: {contraindication}")
        
        if contraindicated:
            continue
        
        # Check cautions
        for caution in med.cautions:
            if patient.age > 65 and "elderly" in caution.lower():
                risk_warnings.append(f"Caution in elderly: {caution}")
            if any(c.lower() in caution.lower() for c in patient.comorbidities):
                risk_warnings.append(f"Use with caution: {caution}")
        
        # Calculate suitability score
        suitability = 0.5
        if med.typical_indication_severity == target_severity:
            suitability += 0.3
        elif (target_severity == "moderate" and med.typical_indication_severity in ["mild", "severe"]):
            suitability += 0.1
        
        # Adjust for inflammation
        if twin.inflammation_level > 0.5 and med.medication_class == MedicationClass.NSAID:
            suitability += 0.15
        
        # Adjust for neuropathic indicators
        if twin.nerve_sensitivity > 0.6 and med.medication_class in [
            MedicationClass.ANTICONVULSANT, MedicationClass.ANTIDEPRESSANT
        ]:
            suitability += 0.15
        
        # Penalize for risk warnings
        suitability -= len(risk_warnings) * 0.1
        suitability = max(0.1, min(1.0, suitability))
        
        # Generate rationale
        rationale_parts = []
        if med.typical_indication_severity == target_severity:
            rationale_parts.append(f"Appropriate for {target_severity} pain")
        rationale_parts.append(f"Onset: {med.onset_time_minutes} minutes")
        rationale_parts.append(f"Duration: {med.duration_hours} hours")
        if twin.inflammation_level > 0.3 and med.medication_class == MedicationClass.NSAID:
            rationale_parts.append("Anti-inflammatory effect beneficial for elevated inflammation")
        
        # Predict pain reduction
        base_reduction = 0.3 if med.typical_indication_severity == "mild" else (
            0.5 if med.typical_indication_severity == "moderate" else 0.7
        )
        predicted_reduction = pain_score * base_reduction
        
        recommendations.append(MedicationRecommendation(
            medication=med,
            rationale=". ".join(rationale_parts),
            risk_warnings=risk_warnings,
            predicted_pain_reduction=round(predicted_reduction, 1),
            time_to_relief_minutes=med.onset_time_minutes,
            suitability_score=round(suitability, 2)
        ))
    
    # Sort by suitability score
    recommendations.sort(key=lambda x: x.suitability_score, reverse=True)
    
    return recommendations[:10]  # Return top 10 recommendations


# ==================== Treatment Plan Endpoints ====================

@app.post("/treatment/plans", response_model=TreatmentPlan, tags=["Treatment"])
async def create_treatment_plan(plan_data: TreatmentPlanCreate):
    """
    Create a treatment plan based on doctor's decision.
    
    This records the doctor's medication choices and treatment goals
    in the patient's EMR.
    """
    # Validate references
    if not db.get_patient(plan_data.patient_id):
        raise HTTPException(status_code=404, detail="Patient not found")
    if not db.get_encounter(plan_data.encounter_id):
        raise HTTPException(status_code=404, detail="Encounter not found")
    if not db.get_doctor(plan_data.doctor_id):
        raise HTTPException(status_code=404, detail="Doctor not found")
    
    # Validate medications
    for med_id in plan_data.selected_medications:
        if not db.get_medication(med_id):
            raise HTTPException(status_code=404, detail=f"Medication {med_id} not found")
    
    plan = TreatmentPlan(**plan_data.model_dump())
    return db.create_treatment_plan(plan)


@app.get("/treatment/plans/{plan_id}", response_model=TreatmentPlan, tags=["Treatment"])
async def get_treatment_plan(plan_id: str):
    """Get a specific treatment plan by ID."""
    plan = db.get_treatment_plan(plan_id)
    if not plan:
        raise HTTPException(status_code=404, detail="Treatment plan not found")
    return plan


@app.get("/patients/{patient_id}/treatment-plans", response_model=List[TreatmentPlan], tags=["Treatment"])
async def get_patient_treatment_plans(patient_id: str):
    """Get all treatment plans for a patient."""
    if not db.get_patient(patient_id):
        raise HTTPException(status_code=404, detail="Patient not found")
    return db.get_patient_treatment_plans(patient_id)


@app.put("/treatment/plans/{plan_id}/status", response_model=TreatmentPlan, tags=["Treatment"])
async def update_treatment_plan_status(plan_id: str, status: TreatmentStatus):
    """Update the status of a treatment plan."""
    plan = db.get_treatment_plan(plan_id)
    if not plan:
        raise HTTPException(status_code=404, detail="Treatment plan not found")
    
    plan.status = status
    return db.update_treatment_plan(plan_id, plan)


# ==================== EMR Endpoints ====================

@app.get("/emr/{patient_id}", response_model=EMRRecord, tags=["EMR"])
async def get_patient_emr(patient_id: str):
    """
    Get the complete Electronic Medical Record for a patient.
    
    This includes all encounters, pain assessments, digital twin models,
    and treatment plans associated with the patient.
    """
    emr = db.get_patient_emr(patient_id)
    if not emr:
        raise HTTPException(status_code=404, detail="Patient not found")
    return emr


@app.get("/emr", response_model=List[EMRRecord], tags=["EMR"])
async def get_all_emr_records():
    """Get all EMR records (for administrative purposes)."""
    return db.get_all_emr_records()


# ==================== Utility Endpoints ====================

@app.get("/organ-types", response_model=List[str], tags=["Utilities"])
async def get_organ_types():
    """Get all available organ types for digital twin modeling."""
    return [o.value for o in OrganType]


@app.get("/medication-classes", response_model=List[str], tags=["Utilities"])
async def get_medication_classes():
    """Get all medication classes."""
    return [m.value for m in MedicationClass]


@app.get("/api-info", tags=["Utilities"])
async def get_api_info():
    """Get API information and statistics."""
    return {
        "name": "Pain Management Digital Twin API",
        "version": "1.0.0",
        "statistics": {
            "total_patients": len(db.patients),
            "total_doctors": len(db.doctors),
            "total_encounters": len(db.encounters),
            "total_assessments": len(db.pain_assessments),
            "total_digital_twins": len(db.digital_twins),
            "total_treatment_plans": len(db.treatment_plans),
            "available_medications": len(db.medications),
        },
        "disclaimer": "This is an educational prototype. Not for clinical use."
    }
