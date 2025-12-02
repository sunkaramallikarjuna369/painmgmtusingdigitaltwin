import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import { 
  Activity, 
  User, 
  Stethoscope, 
  FileText, 
  Play,
  RefreshCw,
  Heart,
  Thermometer,
  Wind,
  Droplets,
  AlertTriangle,
  Info
} from 'lucide-react';
import { HumanBody } from './components/HumanBody';
import { PainAnimation } from './components/PainAnimation';
import { DoctorDashboard } from './components/DoctorDashboard';
import { 
  api, 
  type Patient, 
  type Doctor, 
  type DigitalTwin, 
  type Encounter,
  type PainAssessment,
  type SimulationOutput,
  type MedicationRecommendation,
  type TreatmentPlan,
  type Vitals,
  type SimulationScenario,
  type Medication
} from './lib/api';

function App() {
  const [activeTab, setActiveTab] = useState('setup');
  const [loading, setLoading] = useState(false);
  
  const [patient, setPatient] = useState<Patient | null>(null);
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [encounter, setEncounter] = useState<Encounter | null>(null);
  
  const [digitalTwin, setDigitalTwin] = useState<DigitalTwin | null>(null);
  const [selectedOrgan, setSelectedOrgan] = useState<string>('knee_joint');
  const [organTypes, setOrganTypes] = useState<string[]>([]);
  
  const [painScore, setPainScore] = useState(5);
  const [, setPainAssessment] = useState<PainAssessment | null>(null);
  const [painAssessments, setPainAssessments] = useState<PainAssessment[]>([]);
  
  const [vitals, setVitals] = useState<Vitals>({
    heart_rate: 75,
    systolic_bp: 120,
    diastolic_bp: 80,
    respiratory_rate: 16,
    spo2: 98,
    temperature: 37.0,
  });
  
  const [simulationResult, setSimulationResult] = useState<SimulationOutput | null>(null);
  const [recommendations, setRecommendations] = useState<MedicationRecommendation[]>([]);
  const [selectedMedications, setSelectedMedications] = useState<string[]>([]);
  const [treatmentPlans, setTreatmentPlans] = useState<TreatmentPlan[]>([]);
  
  const [painCurve, setPainCurve] = useState<SimulationScenario | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [medications, setMedications] = useState<Medication[]>([]);
  
  const [patientForm, setPatientForm] = useState({
    name: 'John Smith',
    age: 45,
    sex: 'male',
    weight_kg: 75,
    height_cm: 175,
    comorbidities: 'hypertension',
    allergies: '',
  });

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [types, meds] = await Promise.all([
          api.getOrganTypes(),
          api.getMedications(),
        ]);
        setOrganTypes(types);
        setMedications(meds);
      } catch (error) {
        console.error('Failed to load initial data:', error);
        toast.error('Failed to connect to server');
      }
    };
    loadInitialData();
  }, []);

  const handleSetup = async () => {
    setLoading(true);
    try {
      const newDoctor = await api.createDoctor({
        name: 'Dr. Sarah Johnson',
        specialty: 'Pain Management',
        license_number: 'MD-12345',
        email: 'dr.johnson@hospital.com',
      });
      setDoctor(newDoctor);

      const newPatient = await api.createPatient({
        name: patientForm.name,
        age: patientForm.age,
        sex: patientForm.sex,
        weight_kg: patientForm.weight_kg,
        height_cm: patientForm.height_cm,
        comorbidities: patientForm.comorbidities.split(',').map(s => s.trim()).filter(Boolean),
        allergies: patientForm.allergies.split(',').map(s => s.trim()).filter(Boolean),
        current_medications: [],
      });
      setPatient(newPatient);

      const newEncounter = await api.createEncounter({
        patient_id: newPatient.id,
        doctor_id: newDoctor.id,
        reason_for_visit: 'Pain assessment and management',
        location: 'Pain Management Clinic',
      });
      setEncounter(newEncounter);

      toast.success('Patient registered successfully!');
      setActiveTab('digital-twin');
    } catch (error) {
      console.error('Setup failed:', error);
      toast.error('Failed to create patient record');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDigitalTwin = async () => {
    if (!patient) return;
    
    setLoading(true);
    try {
      const twin = await api.createDigitalTwin({
        patient_id: patient.id,
        organ_type: selectedOrgan,
        inflammation_level: 0.4,
        nerve_sensitivity: 0.5,
        structural_damage_score: 0.3,
        perfusion_score: 0.9,
      });
      setDigitalTwin(twin);
      toast.success(`Digital twin created for ${selectedOrgan.replace(/_/g, ' ')}`);
      setActiveTab('assessment');
    } catch (error) {
      console.error('Failed to create digital twin:', error);
      toast.error('Failed to create digital twin');
    } finally {
      setLoading(false);
    }
  };

  const handleSimulation = async () => {
    if (!patient || !digitalTwin || !encounter) return;
    
    setLoading(true);
    try {
      const assessment = await api.createPainAssessment({
        patient_id: patient.id,
        organ_id: digitalTwin.id,
        encounter_id: encounter.id,
        pain_score: painScore,
        pain_quality: ['aching', 'throbbing'],
        pain_pattern: painScore >= 7 ? 'acute' : 'chronic',
        aggravating_factors: ['movement', 'pressure'],
        relieving_factors: ['rest', 'ice'],
        sleep_interference: Math.min(painScore, 10),
        activity_interference: Math.min(painScore + 1, 10),
        mood_impact: Math.max(painScore - 1, 0),
        vitals: vitals,
      });
      setPainAssessment(assessment);
      setPainAssessments(prev => [...prev, assessment]);

      const result = await api.simulateDigitalTwin({
        patient_id: patient.id,
        organ_id: digitalTwin.id,
        current_pain_report: painScore,
        vitals: vitals,
        recent_activity: 'light',
        current_medications: [],
        hours_since_last_medication: 8,
      });
      setSimulationResult(result);

      const recs = await api.getRecommendations(patient.id, digitalTwin.id, assessment.id);
      setRecommendations(recs);

      toast.success('Pain analysis complete!');
      setActiveTab('treatment');
    } catch (error) {
      console.error('Simulation failed:', error);
      toast.error('Failed to run pain analysis');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectMedication = (medicationId: string) => {
    setSelectedMedications(prev => 
      prev.includes(medicationId)
        ? prev.filter(id => id !== medicationId)
        : [...prev, medicationId]
    );
  };

  const handleCreateTreatmentPlan = async (meds: string[], goals: string, targetPain: number) => {
    if (!patient || !encounter || !doctor) return;
    
    setLoading(true);
    try {
      const plan = await api.createTreatmentPlan({
        patient_id: patient.id,
        encounter_id: encounter.id,
        doctor_id: doctor.id,
        selected_medications: meds,
        non_pharmacological_interventions: ['Rest', 'Ice therapy', 'Physical therapy'],
        goals: goals,
        target_pain_score: targetPain,
        instructions: 'Follow medication schedule. Report any adverse effects immediately.',
      });
      setTreatmentPlans(prev => [...prev, plan]);
      toast.success('Treatment plan created!');

      if (meds.length > 0 && digitalTwin) {
        const scenario = await api.simulateScenario(
          digitalTwin.id,
          meds[0],
          painScore,
          24
        );
        setPainCurve(scenario);
        setIsAnimating(true);
        setActiveTab('animation');
      }
    } catch (error) {
      console.error('Failed to create treatment plan:', error);
      toast.error('Failed to create treatment plan');
    } finally {
      setLoading(false);
    }
  };

  const getOrganDisplayName = (organ: string) => {
    return organ.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Toaster position="top-right" />
      
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <Activity className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Pain Management Digital Twin</h1>
                <p className="text-sm text-gray-500">AI-Powered Pain Assessment & Treatment</p>
              </div>
            </div>
            {patient && (
              <div className="flex items-center space-x-2">
                <User className="h-4 w-4 text-gray-400" />
                <span className="text-sm text-gray-600">{patient.name}</span>
                <Badge variant="outline">{doctor?.name}</Badge>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 mt-4">
        <Alert>
          <Info className="h-4 w-4" />
          <AlertTitle>Educational Prototype</AlertTitle>
          <AlertDescription>
            This is a demonstration system for educational purposes only. 
            It must NOT be used for actual clinical decisions without proper medical oversight.
          </AlertDescription>
        </Alert>
      </div>

      <main className="max-w-7xl mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid">
            <TabsTrigger value="setup" className="flex items-center space-x-2">
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">Patient Setup</span>
            </TabsTrigger>
            <TabsTrigger value="digital-twin" disabled={!patient} className="flex items-center space-x-2">
              <Activity className="h-4 w-4" />
              <span className="hidden sm:inline">Digital Twin</span>
            </TabsTrigger>
            <TabsTrigger value="assessment" disabled={!digitalTwin} className="flex items-center space-x-2">
              <Stethoscope className="h-4 w-4" />
              <span className="hidden sm:inline">Assessment</span>
            </TabsTrigger>
            <TabsTrigger value="treatment" disabled={!simulationResult} className="flex items-center space-x-2">
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">Treatment</span>
            </TabsTrigger>
            <TabsTrigger value="animation" disabled={!painCurve} className="flex items-center space-x-2">
              <Play className="h-4 w-4" />
              <span className="hidden sm:inline">Animation</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="setup">
            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Patient Registration</CardTitle>
                  <CardDescription>
                    Enter patient information to begin the pain management assessment
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        value={patientForm.name}
                        onChange={(e) => setPatientForm(prev => ({ ...prev, name: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="age">Age</Label>
                      <Input
                        id="age"
                        type="number"
                        value={patientForm.age}
                        onChange={(e) => setPatientForm(prev => ({ ...prev, age: parseInt(e.target.value) }))}
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="sex">Sex</Label>
                      <Select
                        value={patientForm.sex}
                        onValueChange={(value) => setPatientForm(prev => ({ ...prev, sex: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="weight">Weight (kg)</Label>
                      <Input
                        id="weight"
                        type="number"
                        value={patientForm.weight_kg}
                        onChange={(e) => setPatientForm(prev => ({ ...prev, weight_kg: parseFloat(e.target.value) }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="height">Height (cm)</Label>
                      <Input
                        id="height"
                        type="number"
                        value={patientForm.height_cm}
                        onChange={(e) => setPatientForm(prev => ({ ...prev, height_cm: parseFloat(e.target.value) }))}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="comorbidities">Comorbidities (comma-separated)</Label>
                    <Input
                      id="comorbidities"
                      placeholder="e.g., hypertension, diabetes"
                      value={patientForm.comorbidities}
                      onChange={(e) => setPatientForm(prev => ({ ...prev, comorbidities: e.target.value }))}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="allergies">Allergies (comma-separated)</Label>
                    <Input
                      id="allergies"
                      placeholder="e.g., penicillin, aspirin"
                      value={patientForm.allergies}
                      onChange={(e) => setPatientForm(prev => ({ ...prev, allergies: e.target.value }))}
                    />
                  </div>

                  <Button 
                    className="w-full" 
                    onClick={handleSetup}
                    disabled={loading || !patientForm.name}
                  >
                    {loading ? (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        Creating Record...
                      </>
                    ) : (
                      <>
                        <User className="h-4 w-4 mr-2" />
                        Register Patient
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>How It Works</CardTitle>
                  <CardDescription>
                    Understanding the Digital Twin Pain Management System
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-4">
                    {[
                      { step: 1, title: 'Patient Registration', desc: 'Enter patient details and medical history' },
                      { step: 2, title: 'Create Digital Twin', desc: 'Select the affected organ and create a virtual model' },
                      { step: 3, title: 'Pain Assessment', desc: 'Record pain levels and vital signs' },
                      { step: 4, title: 'AI Analysis', desc: 'Digital twin simulates pain and recommends treatments' },
                      { step: 5, title: 'Treatment Plan', desc: 'Doctor reviews and approves medication plan' },
                    ].map(({ step, title, desc }) => (
                      <div key={step} className="flex items-start space-x-3">
                        <div className="bg-blue-100 p-2 rounded-full">
                          <span className="text-blue-600 font-bold">{step}</span>
                        </div>
                        <div>
                          <h4 className="font-medium">{title}</h4>
                          <p className="text-sm text-gray-500">{desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="digital-twin">
            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Select Pain Location</CardTitle>
                  <CardDescription>
                    Click on the body part where you experience pain
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <HumanBody
                    selectedOrgan={selectedOrgan}
                    painLevel={painScore}
                    onOrganClick={setSelectedOrgan}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Create Digital Twin</CardTitle>
                  <CardDescription>
                    Configure the digital twin model for the selected organ
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label>Selected Organ</Label>
                    <Select value={selectedOrgan} onValueChange={setSelectedOrgan}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {organTypes.map((organ) => (
                          <SelectItem key={organ} value={organ}>
                            {getOrganDisplayName(organ)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-medium text-blue-800 mb-2">What is a Digital Twin?</h4>
                    <p className="text-sm text-blue-600">
                      A digital twin is a virtual representation of the patient's organ that 
                      simulates how it responds to pain stimuli and treatments. It helps predict 
                      pain levels and optimize medication choices.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-medium">Initial Parameters</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      {[
                        { label: 'Inflammation', value: '40%' },
                        { label: 'Nerve Sensitivity', value: '50%' },
                        { label: 'Structural Damage', value: '30%' },
                        { label: 'Perfusion Score', value: '90%' },
                      ].map(({ label, value }) => (
                        <div key={label} className="p-3 bg-gray-50 rounded-lg">
                          <span className="text-gray-500">{label}</span>
                          <p className="font-medium">{value}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Button 
                    className="w-full" 
                    onClick={handleCreateDigitalTwin}
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        Creating Digital Twin...
                      </>
                    ) : (
                      <>
                        <Activity className="h-4 w-4 mr-2" />
                        Create Digital Twin for {getOrganDisplayName(selectedOrgan)}
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="assessment">
            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Pain Assessment</CardTitle>
                  <CardDescription>
                    Rate your current pain level and record vital signs
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <Label>Pain Level (0-10)</Label>
                    <div className="space-y-2">
                      <Slider
                        value={[painScore]}
                        onValueChange={([value]) => setPainScore(value)}
                        max={10}
                        step={1}
                        className="w-full"
                      />
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>No Pain</span>
                        <span className="font-bold text-lg" style={{
                          color: painScore <= 3 ? '#4caf50' : painScore <= 6 ? '#ff9800' : '#f44336'
                        }}>
                          {painScore}
                        </span>
                        <span>Worst Pain</span>
                      </div>
                    </div>
                    
                    <div className="flex justify-between px-2">
                      {[0, 2, 4, 6, 8, 10].map((level) => (
                        <button
                          key={level}
                          onClick={() => setPainScore(level)}
                          className={`text-2xl transition-transform ${painScore === level ? 'scale-125' : 'opacity-50'}`}
                        >
                          {level <= 2 ? '😊' : level <= 4 ? '🙂' : level <= 6 ? '😐' : level <= 8 ? '😣' : '😫'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <Label>Vital Signs</Label>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <Heart className="h-4 w-4 text-red-500" />
                          <span className="text-sm">Heart Rate (bpm)</span>
                        </div>
                        <Input
                          type="number"
                          value={vitals.heart_rate}
                          onChange={(e) => setVitals(prev => ({ ...prev, heart_rate: parseInt(e.target.value) }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <Activity className="h-4 w-4 text-blue-500" />
                          <span className="text-sm">Blood Pressure</span>
                        </div>
                        <div className="flex space-x-2">
                          <Input
                            type="number"
                            placeholder="Sys"
                            value={vitals.systolic_bp}
                            onChange={(e) => setVitals(prev => ({ ...prev, systolic_bp: parseInt(e.target.value) }))}
                          />
                          <Input
                            type="number"
                            placeholder="Dia"
                            value={vitals.diastolic_bp}
                            onChange={(e) => setVitals(prev => ({ ...prev, diastolic_bp: parseInt(e.target.value) }))}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <Wind className="h-4 w-4 text-green-500" />
                          <span className="text-sm">Resp. Rate (/min)</span>
                        </div>
                        <Input
                          type="number"
                          value={vitals.respiratory_rate}
                          onChange={(e) => setVitals(prev => ({ ...prev, respiratory_rate: parseInt(e.target.value) }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <Droplets className="h-4 w-4 text-blue-400" />
                          <span className="text-sm">SpO2 (%)</span>
                        </div>
                        <Input
                          type="number"
                          value={vitals.spo2}
                          onChange={(e) => setVitals(prev => ({ ...prev, spo2: parseFloat(e.target.value) }))}
                        />
                      </div>
                      <div className="space-y-2 col-span-2">
                        <div className="flex items-center space-x-2">
                          <Thermometer className="h-4 w-4 text-orange-500" />
                          <span className="text-sm">Temperature (C)</span>
                        </div>
                        <Input
                          type="number"
                          step="0.1"
                          value={vitals.temperature}
                          onChange={(e) => setVitals(prev => ({ ...prev, temperature: parseFloat(e.target.value) }))}
                        />
                      </div>
                    </div>
                  </div>

                  <Button 
                    className="w-full" 
                    onClick={handleSimulation}
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        Analyzing Pain...
                      </>
                    ) : (
                      <>
                        <Stethoscope className="h-4 w-4 mr-2" />
                        Run Pain Analysis
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Pain Visualization</CardTitle>
                  <CardDescription>
                    Visual representation of pain location and intensity
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <HumanBody
                    selectedOrgan={selectedOrgan}
                    painLevel={painScore}
                    onOrganClick={setSelectedOrgan}
                  />
                  
                  {painScore >= 7 && (
                    <Alert variant="destructive" className="mt-4">
                      <AlertTriangle className="h-4 w-4" />
                      <AlertTitle>High Pain Level Detected</AlertTitle>
                      <AlertDescription>
                        Pain level of {painScore}/10 indicates severe pain. 
                        Immediate medical attention may be required.
                      </AlertDescription>
                    </Alert>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="treatment">
            <div className="grid lg:grid-cols-2 gap-6">
              <DoctorDashboard
                patient={patient}
                digitalTwin={digitalTwin}
                simulationResult={simulationResult}
                recommendations={recommendations}
                painAssessments={painAssessments}
                treatmentPlans={treatmentPlans}
                onSelectMedication={handleSelectMedication}
                onCreateTreatmentPlan={handleCreateTreatmentPlan}
                selectedMedications={selectedMedications}
              />
              
              <Card>
                <CardHeader>
                  <CardTitle>Pain Visualization</CardTitle>
                  <CardDescription>
                    Current pain state based on digital twin analysis
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <HumanBody
                    selectedOrgan={selectedOrgan}
                    painLevel={simulationResult?.predicted_pain_severity || painScore}
                    onOrganClick={() => {}}
                  />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="animation">
            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Treatment Effect Animation</CardTitle>
                  <CardDescription>
                    Watch how the selected medication reduces pain over time
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {painCurve && (
                    <PainAnimation
                      painCurve={painCurve.predicted_pain_curve}
                      currentPain={painScore}
                      medicationName={
                        medications.find(m => m.id === painCurve.medication_id)?.name || 'Medication'
                      }
                      isAnimating={isAnimating}
                      onAnimationComplete={() => setIsAnimating(false)}
                    />
                  )}
                  
                  {painCurve && !isAnimating && (
                    <div className="mt-4 space-y-4">
                      <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                        <h4 className="font-medium text-green-800 mb-2">Treatment Summary</h4>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-green-600">Time to Relief:</span>
                            <p className="font-bold">{painCurve.time_to_relief_minutes} minutes</p>
                          </div>
                          <div>
                            <span className="text-green-600">Max Pain Reduction:</span>
                            <p className="font-bold">{painCurve.max_pain_reduction.toFixed(1)} points</p>
                          </div>
                          <div>
                            <span className="text-green-600">Effect Duration:</span>
                            <p className="font-bold">{painCurve.duration_of_effect_hours} hours</p>
                          </div>
                          <div>
                            <span className="text-green-600">Minimum Pain:</span>
                            <p className="font-bold">
                              {Math.min(...painCurve.predicted_pain_curve.map(p => p.pain_score)).toFixed(1)}/10
                            </p>
                          </div>
                        </div>
                      </div>
                      
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => setIsAnimating(true)}
                      >
                        <Play className="h-4 w-4 mr-2" />
                        Replay Animation
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Pain Reduction Visualization</CardTitle>
                  <CardDescription>
                    See how pain decreases in the affected organ
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <HumanBody
                    selectedOrgan={selectedOrgan}
                    painLevel={
                      painCurve
                        ? Math.min(...painCurve.predicted_pain_curve.map(p => p.pain_score))
                        : painScore
                    }
                    onOrganClick={() => {}}
                  />
                  
                  <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-medium text-blue-800 mb-2">Understanding the Animation</h4>
                    <ul className="text-sm text-blue-600 space-y-1">
                      <li>Red glow indicates high pain intensity</li>
                      <li>Yellow indicates moderate pain</li>
                      <li>Green indicates minimal or no pain</li>
                      <li>Pulsing animation shows active pain</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      <footer className="bg-white border-t mt-8">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <p className="text-center text-sm text-gray-500">
            Pain Management Digital Twin System - Educational Prototype | 
            All medical decisions must be made by qualified healthcare professionals
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App
