import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';
import type { PainTrendPoint } from '../lib/api';

interface PainAnimationProps {
  painCurve: PainTrendPoint[];
  currentPain: number;
  medicationName?: string;
  isAnimating: boolean;
  onAnimationComplete?: () => void;
}

export const PainAnimation: React.FC<PainAnimationProps> = ({
  painCurve,
  currentPain,
  medicationName,
  isAnimating,
  onAnimationComplete,
}) => {
  const [animationProgress, setAnimationProgress] = useState(0);
  const [displayedData, setDisplayedData] = useState<{ hour: number; pain: number; label?: string }[]>([]);

  useEffect(() => {
    if (!isAnimating || painCurve.length === 0) {
      const fullData = painCurve.map((point, index) => ({
        hour: index,
        pain: point.pain_score,
        label: point.medication_applied || undefined,
      }));
      setDisplayedData(fullData);
      setAnimationProgress(painCurve.length);
      return;
    }

    setAnimationProgress(0);
    setDisplayedData([]);

    const interval = setInterval(() => {
      setAnimationProgress((prev) => {
        if (prev >= painCurve.length - 1) {
          clearInterval(interval);
          onAnimationComplete?.();
          return prev;
        }
        return prev + 1;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [painCurve, isAnimating, onAnimationComplete]);

  useEffect(() => {
    const newData = painCurve.slice(0, animationProgress + 1).map((point, index) => ({
      hour: index,
      pain: point.pain_score,
      label: point.medication_applied || undefined,
    }));
    setDisplayedData(newData);
  }, [animationProgress, painCurve]);

  const currentAnimatedPain = displayedData.length > 0 
    ? displayedData[displayedData.length - 1].pain 
    : currentPain;

  const getPainLevelColor = (level: number) => {
    if (level <= 2) return '#4caf50';
    if (level <= 4) return '#8bc34a';
    if (level <= 6) return '#ffeb3b';
    if (level <= 8) return '#ff9800';
    return '#f44336';
  };

  const getPainLevelText = (level: number) => {
    if (level <= 2) return 'Minimal Pain';
    if (level <= 4) return 'Mild Pain';
    if (level <= 6) return 'Moderate Pain';
    if (level <= 8) return 'Severe Pain';
    return 'Extreme Pain';
  };

  return (
    <div className="w-full space-y-4">
      {/* Pain Level Indicator */}
      <div className="bg-white rounded-lg p-4 shadow-sm border">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-600">Current Pain Level</span>
          <span 
            className="text-2xl font-bold"
            style={{ color: getPainLevelColor(currentAnimatedPain) }}
          >
            {currentAnimatedPain.toFixed(1)}/10
          </span>
        </div>
        
        {/* Pain Bar */}
        <div className="relative h-6 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="absolute h-full transition-all duration-300 ease-out rounded-full"
            style={{
              width: `${(currentAnimatedPain / 10) * 100}%`,
              background: `linear-gradient(90deg, #4caf50 0%, #ffeb3b 50%, #f44336 100%)`,
            }}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xs font-medium text-gray-700">
              {getPainLevelText(currentAnimatedPain)}
            </span>
          </div>
        </div>

        {/* Pain Scale Legend */}
        <div className="flex justify-between mt-2 text-xs text-gray-500">
          <span>0 - No Pain</span>
          <span>5 - Moderate</span>
          <span>10 - Worst</span>
        </div>
      </div>

      {/* Pain Trend Chart */}
      {displayedData.length > 0 && (
        <div className="bg-white rounded-lg p-4 shadow-sm border">
          <h3 className="text-sm font-medium text-gray-700 mb-3">
            Pain Trajectory {medicationName && `(After ${medicationName})`}
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={displayedData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
              <XAxis 
                dataKey="hour" 
                label={{ value: 'Hours', position: 'insideBottom', offset: -5 }}
                tick={{ fontSize: 12 }}
              />
              <YAxis 
                domain={[0, 10]} 
                label={{ value: 'Pain Level', angle: -90, position: 'insideLeft' }}
                tick={{ fontSize: 12 }}
              />
              <Tooltip 
                formatter={(value: number) => [value.toFixed(1), 'Pain Level']}
                labelFormatter={(label) => `Hour ${label}`}
              />
              <Legend />
              <ReferenceLine y={3} stroke="#4caf50" strokeDasharray="5 5" label="Target" />
              <Line
                type="monotone"
                dataKey="pain"
                stroke="#2196f3"
                strokeWidth={3}
                dot={{ fill: '#2196f3', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, fill: '#1976d2' }}
                name="Pain Level"
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Treatment Effect Animation */}
      {isAnimating && medicationName && (
        <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
          <div className="flex items-center space-x-3">
            <div className="relative">
              <div className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center animate-pulse">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full animate-ping" />
            </div>
            <div>
              <p className="font-medium text-blue-800">Administering {medicationName}</p>
              <p className="text-sm text-blue-600">
                Simulating pain reduction over {painCurve.length} hours...
              </p>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-3">
            <div className="h-2 bg-blue-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 transition-all duration-100"
                style={{ width: `${(animationProgress / (painCurve.length - 1)) * 100}%` }}
              />
            </div>
            <div className="flex justify-between mt-1 text-xs text-blue-600">
              <span>Start</span>
              <span>Hour {animationProgress}</span>
              <span>{painCurve.length - 1}h</span>
            </div>
          </div>
        </div>
      )}

      {/* Pain Reduction Summary */}
      {!isAnimating && displayedData.length > 1 && (
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-gray-50 rounded-lg p-3 text-center">
            <p className="text-xs text-gray-500">Initial Pain</p>
            <p className="text-xl font-bold text-red-500">{currentPain.toFixed(1)}</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-3 text-center">
            <p className="text-xs text-gray-500">Minimum Pain</p>
            <p className="text-xl font-bold text-green-500">
              {Math.min(...displayedData.map(d => d.pain)).toFixed(1)}
            </p>
          </div>
          <div className="bg-gray-50 rounded-lg p-3 text-center">
            <p className="text-xs text-gray-500">Pain Reduction</p>
            <p className="text-xl font-bold text-blue-500">
              {(currentPain - Math.min(...displayedData.map(d => d.pain))).toFixed(1)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default PainAnimation;
