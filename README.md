# Pain Management Digital Twin System

An AI-powered pain management application using Digital Twin technology to detect pain, recommend medications, and track treatment outcomes. This educational prototype demonstrates how digital twin simulation can assist healthcare professionals in pain assessment and treatment planning.

## Overview

This application creates a virtual representation (digital twin) of a patient's organ that simulates how it responds to pain stimuli and treatments. It helps predict pain levels and optimize medication choices based on patient-specific factors.

### Key Features

- **Digital Twin Simulation**: Rule-based computational model of organs with parameters affecting pain generation
- **Pain Assessment**: Numeric Rating Scale (NRS) 0-10 with subjective and objective metrics
- **Medication Recommendation Engine**: Decision-support system analyzing patient conditions, contraindications, and drug interactions
- **EMR Integration**: Comprehensive patient health record storage (in-memory for POC)
- **Interactive Visualizations**: Human body SVG with pain indicators and treatment effect animations
- **Red Flag Detection**: Identification of critical conditions requiring immediate attention

## Architecture

```
pain-management-digital-twin/
├── pain-management-backend/     # FastAPI Python backend
│   ├── app/
│   │   ├── main.py             # API endpoints
│   │   ├── models.py           # Pydantic data models
│   │   ├── database.py         # In-memory database
│   │   └── digital_twin_engine.py  # Simulation engine
│   └── pyproject.toml
├── pain-management-frontend/    # React + Vite frontend
│   ├── src/
│   │   ├── App.tsx             # Main application
│   │   ├── components/
│   │   │   ├── HumanBody.tsx   # Interactive body visualization
│   │   │   ├── PainAnimation.tsx   # Treatment effect animation
│   │   │   └── DoctorDashboard.tsx # Medication decisions UI
│   │   └── lib/
│   │       └── api.ts          # API client
│   └── package.json
└── README.md
```

## End-to-End Use Case: Knee Osteoarthritis Pain Management

This example demonstrates the complete workflow for a patient with chronic knee pain.

### Scenario

**Patient**: John Smith, 45-year-old male with hypertension
**Chief Complaint**: Chronic knee pain (NRS 6/10) affecting daily activities
**Goal**: Reduce pain to manageable levels (target NRS 3/10)

### Step 1: Patient Registration

The healthcare provider registers the patient with:
- Demographics (name, age, sex, weight, height)
- Medical history (comorbidities: hypertension)
- Allergies (if any)
- Current medications

### Step 2: Digital Twin Creation

A digital twin is created for the affected organ (knee joint) with initial parameters:
- **Inflammation Level**: 40% (elevated due to osteoarthritis)
- **Nerve Sensitivity**: 50% (moderate sensitization)
- **Structural Damage Score**: 30% (cartilage degradation)
- **Perfusion Score**: 90% (adequate blood flow)

### Step 3: Pain Assessment

The patient reports:
- Pain score: 6/10
- Pain quality: Aching, throbbing
- Pattern: Chronic
- Aggravating factors: Movement, pressure
- Relieving factors: Rest, ice

Vital signs are recorded:
- Heart rate: 75 bpm
- Blood pressure: 120/80 mmHg
- Respiratory rate: 16/min
- SpO2: 98%
- Temperature: 37.0°C

### Step 4: Digital Twin Simulation

The simulation engine analyzes all factors and produces:

**Pain Analysis Results**:
- Predicted Pain Severity: 4.2/10
- Pain Probability: 32%
- Severity Classification: Moderate

**Contributing Factors**:
- Inflammation contribution: 10.0%
- Nerve sensitivity contribution: 10.0%
- Structural damage contribution: 6.0%
- Perfusion deficit contribution: 1.0%
- Vitals stress contribution: 0.0%
- Activity contribution: 1.0%

**AI Recommendations**:
1. Moderate pain - step-1 analgesics recommended
2. Anti-inflammatory medication may be beneficial
3. Consider physical therapy referral

### Step 5: Medication Recommendations

The system recommends medications based on:
- Pain severity (moderate)
- Patient comorbidities (hypertension)
- Contraindications and cautions

**Top Recommendations**:

| Medication | Class | Suitability | Notes |
|------------|-------|-------------|-------|
| Naproxen | NSAID | 80% | Anti-inflammatory effect beneficial |
| Cyclobenzaprine | Muscle Relaxant | 80% | 60 min onset, 12h duration |
| Gabapentin | Anticonvulsant | 80% | For neuropathic component |
| Prednisone | Corticosteroid | 70% | **Caution: hypertension** |

### Step 6: Treatment Plan Creation

The doctor selects Naproxen (NSAID) for its anti-inflammatory properties:
- Treatment goals: Reduce pain to manageable levels
- Target pain score: 3/10
- Expected onset: 60 minutes
- Duration of effect: 12 hours

### Step 7: Treatment Effect Animation

The system simulates the treatment scenario showing:
- Pain reduction curve over time
- Time to relief: ~60 minutes
- Maximum pain reduction: 3.5 points
- Minimum pain achieved: 2.5/10

### Step 8: EMR Recording

All data is recorded in the Electronic Medical Record:
- Patient demographics and history
- Encounter details
- Pain assessments
- Digital twin parameters
- Simulation results
- Treatment plans
- Medication prescriptions

## API Documentation

### Patient Management
- `POST /patients` - Create new patient
- `GET /patients` - List all patients
- `GET /patients/{patient_id}` - Get patient details
- `PUT /patients/{patient_id}` - Update patient
- `DELETE /patients/{patient_id}` - Delete patient

### Digital Twin
- `POST /digital-twins` - Create digital twin for organ
- `GET /digital-twins/{twin_id}` - Get digital twin
- `POST /digital-twins/simulate` - Run pain simulation
- `POST /digital-twins/simulate-scenario` - Simulate treatment scenario

### Pain Assessment
- `POST /pain-assessments` - Record pain assessment
- `GET /pain-assessments/{assessment_id}` - Get assessment
- `GET /patients/{patient_id}/pain-assessments` - Patient's assessments

### Medications
- `GET /medications` - List all medications
- `GET /medications/{medication_id}` - Get medication details
- `GET /medications/by-class/{med_class}` - Filter by class
- `GET /medications/by-severity/{severity}` - Filter by pain severity

### Treatment
- `POST /treatment/recommendations` - Get medication recommendations
- `POST /treatment/plans` - Create treatment plan
- `GET /treatment/plans/{plan_id}` - Get treatment plan
- `PUT /treatment/plans/{plan_id}/status` - Update plan status

### EMR
- `GET /emr/{patient_id}` - Get complete EMR record

## Supported Organs

The system supports digital twin creation for 17 body locations:
- Knee Joint, Hip, Shoulder, Elbow, Wrist, Ankle
- Lumbar Spine, Cervical Spine
- Heart, Liver, Kidney, Stomach
- Head, Chest, Abdomen
- Hand, Foot

## Medication Knowledge Base

14 medications across 10 classes:
- **Non-opioid Analgesics**: Acetaminophen
- **NSAIDs**: Ibuprofen, Naproxen
- **Weak Opioids**: Tramadol, Codeine with Acetaminophen
- **Strong Opioids**: Morphine, Oxycodone
- **Muscle Relaxants**: Cyclobenzaprine
- **Anticonvulsants**: Gabapentin, Pregabalin
- **Antidepressants**: Duloxetine
- **Topical Therapy**: Diclofenac Gel
- **Local Anesthetics**: Lidocaine Patch
- **Corticosteroids**: Prednisone

Each medication includes:
- Contraindications
- Cautions
- Onset time
- Duration of effect
- Appropriate pain severity levels

## Local Development

### Prerequisites
- Python 3.11+
- Node.js 18+
- Poetry (Python package manager)

### Backend Setup

```bash
cd pain-management-backend

# Install dependencies
poetry install

# Start development server
poetry run fastapi dev app/main.py --host 0.0.0.0 --port 8000
```

Backend will be available at http://localhost:8000
API documentation at http://localhost:8000/docs

### Frontend Setup

```bash
cd pain-management-frontend

# Install dependencies
npm install

# Create .env file
echo "VITE_API_URL=http://localhost:8000" > .env

# Start development server
npm run dev
```

Frontend will be available at http://localhost:5173

## Deployment

### Backend (Fly.io)
The backend is deployed to Fly.io and accessible at the deployed URL.

### Frontend (Static Hosting)
The frontend is built and deployed as a static site.

**Note**: This POC uses an in-memory database. Data is not persisted between server restarts. For production use, integrate with a persistent database (PostgreSQL, MongoDB, etc.).

## Digital Twin Simulation Algorithm

The simulation engine uses a weighted scoring approach:

```
Pain Score = Σ(factor_weight × factor_value) × severity_multiplier

Factors:
- Inflammation (25%)
- Nerve Sensitivity (20%)
- Structural Damage (20%)
- Perfusion Deficit (10%)
- Vitals Stress (10%)
- Activity Level (10%)
- Medication Effect (5%)
```

Pain probability is calculated using a sigmoid function:
```
probability = 1 / (1 + e^(-k × (activation - threshold)))
```

Medication effects follow an exponential decay model:
```
effect = initial_effect × e^(-λt)
```

Where λ is the decay constant based on medication half-life.

## Red Flag Detection

The system automatically detects critical conditions:

| Organ | Red Flags |
|-------|-----------|
| Heart | Chest pain with shortness of breath, radiating arm pain |
| Head | Sudden severe headache, vision changes, confusion |
| Abdomen | Rigid abdomen, severe localized pain, bloody stool |
| Chest | Difficulty breathing, coughing blood |
| Kidney | Blood in urine, severe flank pain |

## Disclaimer

**EDUCATIONAL PROTOTYPE ONLY**

This application is designed for educational and demonstration purposes only. It must NOT be used for actual clinical decisions without proper medical oversight. All medical decisions must be made by qualified healthcare professionals.

The medication recommendations and pain assessments provided by this system are based on simplified rule-based algorithms and do not account for the full complexity of clinical decision-making.

## Technologies Used

- **Backend**: FastAPI (Python), Pydantic
- **Frontend**: React, TypeScript, Vite, Tailwind CSS, shadcn/ui
- **Visualization**: Recharts, Custom SVG
- **Deployment**: Fly.io (backend), Static hosting (frontend)

## License

This project is for educational purposes only.
