import React from 'react';

interface HumanBodyProps {
  selectedOrgan: string | null;
  painLevel: number;
  onOrganClick: (organ: string) => void;
}

const organPositions: Record<string, { cx: number; cy: number; rx: number; ry: number; label: string }> = {
  head: { cx: 150, cy: 45, rx: 30, ry: 35, label: 'Head' },
  cervical_spine: { cx: 150, cy: 95, rx: 12, ry: 15, label: 'Neck' },
  shoulder: { cx: 100, cy: 130, rx: 20, ry: 15, label: 'Shoulder' },
  chest: { cx: 150, cy: 150, rx: 40, ry: 30, label: 'Chest' },
  heart: { cx: 165, cy: 145, rx: 15, ry: 15, label: 'Heart' },
  lumbar_spine: { cx: 150, cy: 210, rx: 15, ry: 25, label: 'Lower Back' },
  abdomen: { cx: 150, cy: 200, rx: 35, ry: 25, label: 'Abdomen' },
  stomach: { cx: 160, cy: 185, rx: 18, ry: 15, label: 'Stomach' },
  liver: { cx: 130, cy: 175, rx: 20, ry: 15, label: 'Liver' },
  kidney: { cx: 150, cy: 215, rx: 12, ry: 10, label: 'Kidney' },
  hip: { cx: 130, cy: 260, rx: 20, ry: 15, label: 'Hip' },
  elbow: { cx: 70, cy: 200, rx: 12, ry: 10, label: 'Elbow' },
  wrist: { cx: 55, cy: 260, rx: 10, ry: 8, label: 'Wrist' },
  hand: { cx: 50, cy: 290, rx: 12, ry: 15, label: 'Hand' },
  knee_joint: { cx: 130, cy: 350, rx: 15, ry: 12, label: 'Knee' },
  ankle: { cx: 130, cy: 430, rx: 10, ry: 8, label: 'Ankle' },
  foot: { cx: 130, cy: 460, rx: 15, ry: 10, label: 'Foot' },
};

const getPainColor = (level: number, isSelected: boolean): string => {
  if (!isSelected) return 'rgba(100, 149, 237, 0.3)';
  if (level <= 2) return 'rgba(76, 175, 80, 0.7)';
  if (level <= 4) return 'rgba(255, 235, 59, 0.7)';
  if (level <= 6) return 'rgba(255, 152, 0, 0.7)';
  if (level <= 8) return 'rgba(255, 87, 34, 0.7)';
  return 'rgba(244, 67, 54, 0.9)';
};

const getPainGlow = (level: number): string => {
  if (level <= 2) return '0 0 10px rgba(76, 175, 80, 0.5)';
  if (level <= 4) return '0 0 15px rgba(255, 235, 59, 0.6)';
  if (level <= 6) return '0 0 20px rgba(255, 152, 0, 0.7)';
  if (level <= 8) return '0 0 25px rgba(255, 87, 34, 0.8)';
  return '0 0 30px rgba(244, 67, 54, 0.9)';
};

export const HumanBody: React.FC<HumanBodyProps> = ({ selectedOrgan, painLevel, onOrganClick }) => {
  return (
    <div className="relative w-full max-w-md mx-auto">
      <svg viewBox="0 0 300 500" className="w-full h-auto">
        <defs>
          <linearGradient id="bodyGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f5f5f5" />
            <stop offset="100%" stopColor="#e0e0e0" />
          </linearGradient>
          <filter id="painGlow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
          <filter id="shadow">
            <feDropShadow dx="2" dy="2" stdDeviation="2" floodOpacity="0.3"/>
          </filter>
        </defs>
        
        {/* Body outline */}
        <g filter="url(#shadow)">
          {/* Head */}
          <ellipse cx="150" cy="45" rx="32" ry="38" fill="url(#bodyGradient)" stroke="#999" strokeWidth="1.5"/>
          
          {/* Neck */}
          <rect x="140" y="80" width="20" height="25" fill="url(#bodyGradient)" stroke="#999" strokeWidth="1"/>
          
          {/* Torso */}
          <path d="M100 105 Q80 130 85 180 L85 250 Q85 270 100 280 L110 280 L110 260 Q115 250 120 260 L120 280 L180 280 L180 260 Q185 250 190 260 L190 280 L200 280 Q215 270 215 250 L215 180 Q220 130 200 105 Z" 
                fill="url(#bodyGradient)" stroke="#999" strokeWidth="1.5"/>
          
          {/* Left Arm */}
          <path d="M85 115 Q60 120 55 160 L50 200 Q45 220 40 250 L35 280 Q30 295 45 305 L55 295 Q60 280 55 260 L60 220 Q65 200 70 180 L75 150 Q80 130 85 115" 
                fill="url(#bodyGradient)" stroke="#999" strokeWidth="1.5"/>
          
          {/* Right Arm */}
          <path d="M215 115 Q240 120 245 160 L250 200 Q255 220 260 250 L265 280 Q270 295 255 305 L245 295 Q240 280 245 260 L240 220 Q235 200 230 180 L225 150 Q220 130 215 115" 
                fill="url(#bodyGradient)" stroke="#999" strokeWidth="1.5"/>
          
          {/* Left Leg */}
          <path d="M110 280 L105 320 Q100 350 105 380 L110 420 Q115 450 110 470 L130 475 L135 450 Q130 420 125 380 L120 340 Q125 310 130 280" 
                fill="url(#bodyGradient)" stroke="#999" strokeWidth="1.5"/>
          
          {/* Right Leg */}
          <path d="M170 280 L175 320 Q180 350 175 380 L170 420 Q165 450 170 470 L190 475 L195 450 Q190 420 185 380 L180 340 Q175 310 170 280" 
                fill="url(#bodyGradient)" stroke="#999" strokeWidth="1.5"/>
        </g>
        
        {/* Clickable organ regions */}
        {Object.entries(organPositions).map(([organ, pos]) => {
          const isSelected = selectedOrgan === organ;
          const color = getPainColor(painLevel, isSelected);
          
          return (
            <g key={organ} onClick={() => onOrganClick(organ)} className="cursor-pointer">
              <ellipse
                cx={pos.cx}
                cy={pos.cy}
                rx={pos.rx}
                ry={pos.ry}
                fill={color}
                stroke={isSelected ? '#1976d2' : 'transparent'}
                strokeWidth={isSelected ? 2 : 0}
                filter={isSelected && painLevel > 0 ? 'url(#painGlow)' : undefined}
                className="transition-all duration-300 hover:opacity-80"
                style={{
                  animation: isSelected && painLevel > 5 ? 'pulse 1.5s ease-in-out infinite' : undefined,
                  boxShadow: isSelected ? getPainGlow(painLevel) : undefined,
                }}
              />
              <text
                x={pos.cx}
                y={pos.cy + pos.ry + 12}
                textAnchor="middle"
                fontSize="8"
                fill="#666"
                className="pointer-events-none select-none"
              >
                {pos.label}
              </text>
            </g>
          );
        })}
        
        {/* Pain indicator animation for selected organ */}
        {selectedOrgan && painLevel > 0 && (
          <g>
            <circle
              cx={organPositions[selectedOrgan]?.cx || 150}
              cy={organPositions[selectedOrgan]?.cy || 200}
              r={Math.max(organPositions[selectedOrgan]?.rx || 20, organPositions[selectedOrgan]?.ry || 20) + 5}
              fill="none"
              stroke={painLevel > 5 ? '#f44336' : '#ff9800'}
              strokeWidth="2"
              opacity="0.6"
              className="animate-ping"
            />
          </g>
        )}
      </svg>
      
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.7; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.05); }
        }
      `}</style>
    </div>
  );
};

export default HumanBody;
