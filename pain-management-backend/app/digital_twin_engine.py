import math
from typing import List, Tuple
from datetime import datetime, timedelta
from .models import (
    DigitalTwinOrganModel,
    DigitalTwinSimulationInput,
    DigitalTwinSimulationOutput,
    Vitals,
    LabResults,
    ActivityLevel,
    PainTrendPoint,
    MedicationOption,
    MedicationClass,
)


class DigitalTwinEngine:
    """
    Digital Twin Engine for Pain Simulation and Detection.
    
    This engine uses a rule-based approach to simulate pain levels based on
    various physiological and contextual factors. It can be extended to use
    ML models in the future.
    """
    
    # Weight factors for pain calculation
    WEIGHTS = {
        "inflammation": 0.25,
        "nerve_sensitivity": 0.20,
        "structural_damage": 0.20,
        "perfusion": 0.10,
        "vitals_stress": 0.10,
        "activity": 0.10,
        "medication_effect": 0.05,
    }
    
    # Activity level impact on pain
    ACTIVITY_IMPACT = {
        ActivityLevel.SEDENTARY: 0.0,
        ActivityLevel.LIGHT: 0.1,
        ActivityLevel.MODERATE: 0.25,
        ActivityLevel.HIGH: 0.4,
    }
    
    # Medication decay constants (hours for 50% effect reduction)
    MEDICATION_HALF_LIFE = {
        MedicationClass.NON_OPIOID_ANALGESIC: 4.0,
        MedicationClass.NSAID: 6.0,
        MedicationClass.WEAK_OPIOID: 4.0,
        MedicationClass.STRONG_OPIOID: 3.0,
        MedicationClass.MUSCLE_RELAXANT: 6.0,
        MedicationClass.ANTICONVULSANT: 12.0,
        MedicationClass.ANTIDEPRESSANT: 24.0,
        MedicationClass.TOPICAL_THERAPY: 8.0,
        MedicationClass.LOCAL_ANESTHETIC: 2.0,
        MedicationClass.CORTICOSTEROID: 12.0,
    }
    
    @staticmethod
    def calculate_vitals_stress_score(vitals: Vitals) -> float:
        """
        Calculate stress score based on vital signs.
        Higher values indicate physiological stress that may correlate with pain.
        """
        stress_score = 0.0
        
        # Heart rate stress (normal: 60-100)
        if vitals.heart_rate < 60:
            stress_score += 0.1
        elif vitals.heart_rate > 100:
            stress_score += min((vitals.heart_rate - 100) / 50, 0.3)
        
        # Blood pressure stress (normal systolic: 90-120)
        if vitals.systolic_bp > 140:
            stress_score += min((vitals.systolic_bp - 140) / 60, 0.3)
        elif vitals.systolic_bp < 90:
            stress_score += 0.2
        
        # Respiratory rate stress (normal: 12-20)
        if vitals.respiratory_rate > 20:
            stress_score += min((vitals.respiratory_rate - 20) / 10, 0.2)
        
        # SpO2 stress (normal: >95%)
        if vitals.spo2 < 95:
            stress_score += min((95 - vitals.spo2) / 10, 0.2)
        
        # Temperature stress (normal: 36.5-37.5)
        if vitals.temperature > 38:
            stress_score += min((vitals.temperature - 38) / 2, 0.2)
        
        return min(stress_score, 1.0)
    
    @staticmethod
    def calculate_lab_inflammation_score(labs: LabResults) -> float:
        """
        Calculate inflammation score based on lab results.
        """
        if labs is None:
            return 0.0
        
        score = 0.0
        
        # CRP (normal: <10 mg/L)
        if labs.crp is not None and labs.crp > 10:
            score += min((labs.crp - 10) / 50, 0.4)
        
        # WBC (normal: 4-11 x10^9/L)
        if labs.wbc is not None:
            if labs.wbc > 11:
                score += min((labs.wbc - 11) / 10, 0.3)
            elif labs.wbc < 4:
                score += 0.1
        
        # ESR (normal: <20 mm/hr)
        if labs.esr is not None and labs.esr > 20:
            score += min((labs.esr - 20) / 50, 0.3)
        
        return min(score, 1.0)
    
    @staticmethod
    def calculate_medication_effect(
        hours_since_medication: float,
        medication_class: MedicationClass = MedicationClass.NON_OPIOID_ANALGESIC
    ) -> float:
        """
        Calculate the remaining effect of medication based on time elapsed.
        Uses exponential decay model.
        """
        if hours_since_medication is None or hours_since_medication < 0:
            return 0.0
        
        half_life = DigitalTwinEngine.MEDICATION_HALF_LIFE.get(medication_class, 4.0)
        decay_constant = math.log(2) / half_life
        effect = math.exp(-decay_constant * hours_since_medication)
        
        return max(0.0, min(effect, 1.0))
    
    @staticmethod
    def detect_red_flags(
        organ_model: DigitalTwinOrganModel,
        vitals: Vitals,
        pain_score: int,
        labs: LabResults = None
    ) -> Tuple[bool, List[str]]:
        """
        Detect red flag conditions that require immediate attention.
        """
        red_flags = []
        
        # Severe pain with vital sign abnormalities
        if pain_score >= 8:
            if vitals.heart_rate > 120:
                red_flags.append("Severe pain with tachycardia - possible acute distress")
            if vitals.systolic_bp > 180:
                red_flags.append("Severe pain with hypertensive crisis")
            if vitals.spo2 < 92:
                red_flags.append("Severe pain with hypoxia - respiratory compromise")
        
        # Organ-specific red flags
        if organ_model.organ_type.value == "heart":
            if pain_score >= 7 and vitals.heart_rate > 100:
                red_flags.append("Cardiac pain with tachycardia - rule out acute coronary syndrome")
        
        if organ_model.organ_type.value in ["lumbar_spine", "cervical_spine"]:
            if organ_model.structural_damage_score > 0.7:
                red_flags.append("Severe spinal structural damage - neurological assessment needed")
        
        if organ_model.organ_type.value == "abdomen":
            if pain_score >= 8 and vitals.temperature > 38.5:
                red_flags.append("Severe abdominal pain with fever - possible surgical emergency")
        
        # Lab-based red flags
        if labs:
            if labs.crp is not None and labs.crp > 100:
                red_flags.append("Severely elevated CRP - significant inflammation/infection")
            if labs.wbc is not None and labs.wbc > 20:
                red_flags.append("Marked leukocytosis - possible severe infection")
        
        # High inflammation with structural damage
        if organ_model.inflammation_level > 0.8 and organ_model.structural_damage_score > 0.6:
            red_flags.append("High inflammation with significant structural damage")
        
        return len(red_flags) > 0, red_flags
    
    @classmethod
    def simulate(
        cls,
        organ_model: DigitalTwinOrganModel,
        simulation_input: DigitalTwinSimulationInput
    ) -> DigitalTwinSimulationOutput:
        """
        Run digital twin simulation to predict pain levels and detect pain presence.
        """
        # Calculate individual factor scores
        vitals_stress = cls.calculate_vitals_stress_score(simulation_input.vitals)
        lab_inflammation = cls.calculate_lab_inflammation_score(simulation_input.labs)
        activity_impact = cls.ACTIVITY_IMPACT.get(simulation_input.recent_activity, 0.1)
        
        # Calculate medication effect (reduces pain)
        medication_effect = 0.0
        if simulation_input.hours_since_last_medication is not None:
            medication_effect = cls.calculate_medication_effect(
                simulation_input.hours_since_last_medication
            )
        
        # Combine organ model factors with current state
        combined_inflammation = min(
            organ_model.inflammation_level + lab_inflammation * 0.3,
            1.0
        )
        
        # Calculate pain activation score
        activation_components = {
            "inflammation": combined_inflammation * cls.WEIGHTS["inflammation"],
            "nerve_sensitivity": organ_model.nerve_sensitivity * cls.WEIGHTS["nerve_sensitivity"],
            "structural_damage": organ_model.structural_damage_score * cls.WEIGHTS["structural_damage"],
            "perfusion_deficit": (1 - organ_model.perfusion_score) * cls.WEIGHTS["perfusion"],
            "vitals_stress": vitals_stress * cls.WEIGHTS["vitals_stress"],
            "activity_impact": activity_impact * cls.WEIGHTS["activity"],
        }
        
        raw_activation = sum(activation_components.values())
        
        # Apply medication reduction
        medication_reduction = medication_effect * 0.4  # Max 40% reduction from medication
        adjusted_activation = max(0, raw_activation - medication_reduction)
        
        # Apply pain threshold (lower threshold = more sensitive to pain)
        threshold_factor = 1 - organ_model.baseline_pain_threshold
        final_activation = adjusted_activation * (1 + threshold_factor * 0.5)
        
        # Convert activation to probability using sigmoid function
        pain_probability = 1 / (1 + math.exp(-10 * (final_activation - 0.3)))
        
        # Predict pain severity (0-10 scale)
        # Blend model prediction with patient's reported pain
        model_predicted_severity = final_activation * 10
        reported_pain = simulation_input.current_pain_report
        
        # Weight reported pain more heavily as it's the ground truth
        predicted_severity = 0.3 * model_predicted_severity + 0.7 * reported_pain
        predicted_severity = max(0, min(10, predicted_severity))
        
        # Determine pain patterns
        pain_detected = pain_probability > 0.5 or reported_pain >= 3
        acute_pain = reported_pain >= 7 or (pain_probability > 0.7 and vitals_stress > 0.3)
        chronic_pattern = organ_model.structural_damage_score > 0.3 and reported_pain >= 3
        
        # Check for red flags
        has_red_flags, red_flag_reasons = cls.detect_red_flags(
            organ_model,
            simulation_input.vitals,
            reported_pain,
            simulation_input.labs
        )
        
        # Generate recommendations
        recommendations = cls.generate_recommendations(
            predicted_severity,
            acute_pain,
            chronic_pattern,
            has_red_flags,
            organ_model,
            medication_effect
        )
        
        # Calculate confidence score based on data completeness
        confidence = 0.7  # Base confidence
        if simulation_input.labs:
            confidence += 0.1
        if simulation_input.hours_since_last_medication is not None:
            confidence += 0.1
        if len(simulation_input.current_medications) > 0:
            confidence += 0.1
        confidence = min(confidence, 1.0)
        
        return DigitalTwinSimulationOutput(
            pain_probability=round(pain_probability, 3),
            predicted_pain_severity=round(predicted_severity, 1),
            pain_detected=pain_detected,
            acute_pain_suspected=acute_pain,
            chronic_pain_pattern=chronic_pattern,
            red_flag_warning=has_red_flags,
            red_flag_reasons=red_flag_reasons,
            contributing_factors={
                "inflammation_contribution": round(activation_components["inflammation"], 3),
                "nerve_sensitivity_contribution": round(activation_components["nerve_sensitivity"], 3),
                "structural_damage_contribution": round(activation_components["structural_damage"], 3),
                "perfusion_deficit_contribution": round(activation_components["perfusion_deficit"], 3),
                "vitals_stress_contribution": round(activation_components["vitals_stress"], 3),
                "activity_contribution": round(activation_components["activity_impact"], 3),
                "medication_effect": round(medication_effect, 3),
                "total_activation": round(final_activation, 3),
            },
            recommendations=recommendations,
            confidence_score=round(confidence, 2)
        )
    
    @staticmethod
    def generate_recommendations(
        pain_severity: float,
        is_acute: bool,
        is_chronic: bool,
        has_red_flags: bool,
        organ_model: DigitalTwinOrganModel,
        current_medication_effect: float
    ) -> List[str]:
        """
        Generate treatment recommendations based on simulation results.
        """
        recommendations = []
        
        if has_red_flags:
            recommendations.append("URGENT: Red flag conditions detected - immediate physician evaluation required")
            recommendations.append("Consider emergency department referral if symptoms worsen")
        
        if pain_severity <= 3:
            recommendations.append("Mild pain - consider non-pharmacological interventions first")
            recommendations.append("Rest, ice/heat therapy, and gentle movement may help")
        elif pain_severity <= 6:
            recommendations.append("Moderate pain - step-1 analgesics recommended")
            if organ_model.inflammation_level > 0.3:
                recommendations.append("Anti-inflammatory medication may be beneficial")
            recommendations.append("Consider physical therapy referral")
        else:
            recommendations.append("Severe pain - escalated pain management needed")
            recommendations.append("Specialist consultation recommended")
            if is_acute:
                recommendations.append("Acute pain protocol - consider short-acting analgesics")
        
        if is_chronic and not is_acute:
            recommendations.append("Chronic pain pattern - multimodal approach recommended")
            recommendations.append("Consider pain management specialist referral")
        
        if current_medication_effect < 0.3 and pain_severity > 4:
            recommendations.append("Current medication effect is low - reassess medication timing or dosage")
        
        if organ_model.structural_damage_score > 0.5:
            recommendations.append("Significant structural changes - imaging review recommended")
        
        return recommendations
    
    @classmethod
    def simulate_treatment_scenario(
        cls,
        organ_model: DigitalTwinOrganModel,
        current_pain: int,
        medication: MedicationOption,
        hours_to_simulate: int = 24
    ) -> List[PainTrendPoint]:
        """
        Simulate pain trajectory over time with a specific medication.
        """
        pain_curve = []
        current_time = datetime.utcnow()
        
        # Medication effectiveness based on class and severity match
        base_effectiveness = 0.5
        if medication.typical_indication_severity == "severe" and current_pain >= 7:
            base_effectiveness = 0.7
        elif medication.typical_indication_severity == "moderate" and 4 <= current_pain <= 6:
            base_effectiveness = 0.65
        elif medication.typical_indication_severity == "mild" and current_pain <= 3:
            base_effectiveness = 0.6
        
        onset_hours = medication.onset_time_minutes / 60
        duration_hours = medication.duration_hours
        half_life = cls.MEDICATION_HALF_LIFE.get(medication.medication_class, 4.0)
        
        for hour in range(hours_to_simulate + 1):
            time_point = current_time + timedelta(hours=hour)
            
            if hour < onset_hours:
                # Before onset - pain stays same or slightly increases
                pain_level = current_pain + (hour / onset_hours) * 0.5
            elif hour < onset_hours + duration_hours:
                # During effect - pain reduces
                effect_progress = (hour - onset_hours) / duration_hours
                max_reduction = current_pain * base_effectiveness
                pain_level = current_pain - max_reduction * (1 - math.exp(-3 * effect_progress))
            else:
                # After duration - pain gradually returns
                hours_after_peak = hour - (onset_hours + duration_hours)
                decay = math.exp(-math.log(2) * hours_after_peak / half_life)
                min_pain = current_pain * (1 - base_effectiveness)
                pain_level = min_pain + (current_pain - min_pain) * (1 - decay)
            
            pain_level = max(0, min(10, pain_level))
            
            pain_curve.append(PainTrendPoint(
                timestamp=time_point,
                pain_score=round(pain_level, 1),
                medication_applied=medication.name if hour == 0 else None
            ))
        
        return pain_curve
