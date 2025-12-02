import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Activity,
  Pill,
  FileText,
  User,
  Stethoscope
} from 'lucide-react';
import type { 
  Patient, 
  DigitalTwin, 
  SimulationOutput, 
  MedicationRecommendation,
  PainAssessment,
  TreatmentPlan
} from '../lib/api';

interface DoctorDashboardProps {
  patient: Patient | null;
  digitalTwin: DigitalTwin | null;
  simulationResult: SimulationOutput | null;
  recommendations: MedicationRecommendation[];
  painAssessments: PainAssessment[];
  treatmentPlans: TreatmentPlan[];
  onSelectMedication: (medicationId: string) => void;
  onCreateTreatmentPlan: (medications: string[], goals: string, targetPain: number) => void;
  selectedMedications: string[];
}

export const DoctorDashboard: React.FC<DoctorDashboardProps> = ({
  patient,
  digitalTwin,
  simulationResult,
  recommendations,
  painAssessments: _painAssessments,
  treatmentPlans,
  onSelectMedication,
  onCreateTreatmentPlan,
  selectedMedications,
}) => {
  void _painAssessments;
  const [treatmentGoals, setTreatmentGoals] = useState('Reduce pain to manageable levels');
  const [targetPainScore, setTargetPainScore] = useState(3);

  const getOrganDisplayName = (organType: string) => {
    const names: Record<string, string> = {
      knee_joint: 'Knee Joint',
      lumbar_spine: 'Lumbar Spine',
      cervical_spine: 'Cervical Spine',
      shoulder: 'Shoulder',
      hip: 'Hip',
      heart: 'Heart',
      liver: 'Liver',
      kidney: 'Kidney',
      stomach: 'Stomach',
      head: 'Head',
      chest: 'Chest',
      abdomen: 'Abdomen',
      hand: 'Hand',
      foot: 'Foot',
      elbow: 'Elbow',
      wrist: 'Wrist',
      ankle: 'Ankle',
    };
    return names[organType] || organType;
  };

  const getSeverityBadge = (score: number) => {
    if (score <= 3) return <Badge className="bg-green-500">Mild</Badge>;
    if (score <= 6) return <Badge className="bg-yellow-500">Moderate</Badge>;
    return <Badge className="bg-red-500">Severe</Badge>;
  };

  return (
    <div className="space-y-4">
      {/* Patient Summary */}
      {patient && (
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <User className="h-5 w-5 text-blue-500" />
                <CardTitle className="text-lg">{patient.name}</CardTitle>
              </div>
              <Badge variant="outline">{patient.sex}, {patient.age} years</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Weight:</span> {patient.weight_kg} kg
              </div>
              <div>
                <span className="text-gray-500">Height:</span> {patient.height_cm} cm
              </div>
              {patient.comorbidities.length > 0 && (
                <div className="col-span-2">
                  <span className="text-gray-500">Comorbidities:</span>{' '}
                  {patient.comorbidities.map((c, i) => (
                    <Badge key={i} variant="secondary" className="mr-1 text-xs">{c}</Badge>
                  ))}
                </div>
              )}
              {patient.allergies.length > 0 && (
                <div className="col-span-2">
                  <span className="text-gray-500">Allergies:</span>{' '}
                  {patient.allergies.map((a, i) => (
                    <Badge key={i} variant="destructive" className="mr-1 text-xs">{a}</Badge>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Digital Twin Status */}
      {digitalTwin && (
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center space-x-2">
              <Activity className="h-5 w-5 text-purple-500" />
              <CardTitle className="text-lg">Digital Twin: {getOrganDisplayName(digitalTwin.organ_type)}</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Inflammation Level</span>
                  <span>{(digitalTwin.inflammation_level * 100).toFixed(0)}%</span>
                </div>
                <Progress value={digitalTwin.inflammation_level * 100} className="h-2" />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Nerve Sensitivity</span>
                  <span>{(digitalTwin.nerve_sensitivity * 100).toFixed(0)}%</span>
                </div>
                <Progress value={digitalTwin.nerve_sensitivity * 100} className="h-2" />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Structural Damage</span>
                  <span>{(digitalTwin.structural_damage_score * 100).toFixed(0)}%</span>
                </div>
                <Progress value={digitalTwin.structural_damage_score * 100} className="h-2" />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Simulation Results */}
      {simulationResult && (
        <Card className={simulationResult.red_flag_warning ? 'border-red-500 border-2' : ''}>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Stethoscope className="h-5 w-5 text-blue-500" />
                <CardTitle className="text-lg">Pain Analysis</CardTitle>
              </div>
              {getSeverityBadge(simulationResult.predicted_pain_severity)}
            </div>
          </CardHeader>
          <CardContent>
            {simulationResult.red_flag_warning && (
              <Alert variant="destructive" className="mb-4">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Red Flag Warning</AlertTitle>
                <AlertDescription>
                  <ul className="list-disc list-inside">
                    {simulationResult.red_flag_reasons.map((reason, i) => (
                      <li key={i}>{reason}</li>
                    ))}
                  </ul>
                </AlertDescription>
              </Alert>
            )}

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-2xl font-bold text-blue-600">
                  {simulationResult.predicted_pain_severity.toFixed(1)}
                </p>
                <p className="text-xs text-gray-500">Predicted Pain</p>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-2xl font-bold text-purple-600">
                  {(simulationResult.pain_probability * 100).toFixed(0)}%
                </p>
                <p className="text-xs text-gray-500">Pain Probability</p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">Contributing Factors:</p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {Object.entries(simulationResult.contributing_factors).map(([key, value]) => (
                  <div key={key} className="flex justify-between bg-gray-50 p-2 rounded">
                    <span className="text-gray-600">{key.replace(/_/g, ' ')}</span>
                    <span className="font-medium">{(value * 100).toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </div>

            {simulationResult.recommendations.length > 0 && (
              <div className="mt-4">
                <p className="text-sm font-medium mb-2">AI Recommendations:</p>
                <ul className="space-y-1">
                  {simulationResult.recommendations.map((rec, i) => (
                    <li key={i} className="text-xs text-gray-600 flex items-start">
                      <CheckCircle className="h-3 w-3 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Medication Recommendations */}
      {recommendations.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center space-x-2">
              <Pill className="h-5 w-5 text-green-500" />
              <CardTitle className="text-lg">Medication Recommendations</CardTitle>
            </div>
            <CardDescription>
              Select medications for the treatment plan
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {recommendations.map((rec) => (
                <div
                  key={rec.medication.id}
                  className={`p-3 border rounded-lg cursor-pointer transition-all ${
                    selectedMedications.includes(rec.medication.id)
                      ? 'border-blue-500 bg-blue-50'
                      : 'hover:border-gray-400'
                  }`}
                  onClick={() => onSelectMedication(rec.medication.id)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">{rec.medication.name}</span>
                        <Badge variant="outline" className="text-xs">
                          {rec.medication.medication_class.replace(/_/g, ' ')}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">{rec.rationale}</p>
                      
                      <div className="flex items-center space-x-4 mt-2 text-xs">
                        <span className="flex items-center">
                          <Clock className="h-3 w-3 mr-1" />
                          {rec.time_to_relief_minutes} min onset
                        </span>
                        <span>Duration: {rec.medication.duration_hours}h</span>
                      </div>

                      {rec.risk_warnings.length > 0 && (
                        <div className="mt-2">
                          {rec.risk_warnings.map((warning, i) => (
                            <Badge key={i} variant="destructive" className="text-xs mr-1 mb-1">
                              {warning}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="text-right ml-4">
                      <div className="text-lg font-bold text-green-600">
                        {(rec.suitability_score * 100).toFixed(0)}%
                      </div>
                      <div className="text-xs text-gray-500">Suitability</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {selectedMedications.length > 0 && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium mb-3">Create Treatment Plan</h4>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm text-gray-600">Treatment Goals</label>
                    <textarea
                      className="w-full mt-1 p-2 border rounded-md text-sm"
                      rows={2}
                      value={treatmentGoals}
                      onChange={(e) => setTreatmentGoals(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">Target Pain Score (0-10)</label>
                    <input
                      type="range"
                      min="0"
                      max="10"
                      value={targetPainScore}
                      onChange={(e) => setTargetPainScore(parseInt(e.target.value))}
                      className="w-full mt-1"
                    />
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>0 (No Pain)</span>
                      <span className="font-medium">Target: {targetPainScore}</span>
                      <span>10 (Severe)</span>
                    </div>
                  </div>
                  <Button
                    className="w-full"
                    onClick={() => onCreateTreatmentPlan(selectedMedications, treatmentGoals, targetPainScore)}
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    Create Treatment Plan ({selectedMedications.length} medications)
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Treatment History */}
      {treatmentPlans.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center space-x-2">
              <FileText className="h-5 w-5 text-orange-500" />
              <CardTitle className="text-lg">Treatment History</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {treatmentPlans.map((plan) => (
                <div key={plan.id} className="p-3 border rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{plan.goals}</span>
                    <Badge variant={plan.status === 'completed' ? 'default' : 'secondary'}>
                      {plan.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Target: {plan.target_pain_score}/10 | 
                    Medications: {plan.selected_medications.length}
                  </p>
                  <p className="text-xs text-gray-400">
                    Created: {new Date(plan.created_at).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default DoctorDashboard;
