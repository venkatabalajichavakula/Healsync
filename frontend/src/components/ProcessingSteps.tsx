import React from 'react';

interface Step {
  id: number;
  label: string;
  sublabel: string;
}

const STEPS: Step[] = [
  { id: 1, label: 'Document Received', sublabel: 'Secure upload complete' },
  { id: 2, label: 'OCR Extraction', sublabel: 'Reading document content' },
  { id: 3, label: 'AI Analysis', sublabel: 'Extracting medical entities' },
  { id: 4, label: 'Translation', sublabel: 'Generating multilingual summaries' },
  { id: 5, label: 'Report Ready', sublabel: 'Finalizing results' },
];

interface ProcessingStepsProps {
  currentStep: number; // 1-5; 0 = not started; 5 = complete
  className?: string;
}

const ProcessingSteps: React.FC<ProcessingStepsProps> = ({ currentStep, className = '' }) => {
  return (
    <div className={`w-full ${className}`}>
      <div className="flex items-start justify-between relative">
        {/* Progress line behind steps */}
        <div className="absolute top-5 left-0 right-0 h-0.5 z-0" style={{ background: 'var(--outline-variant)' }}>
          <div
            className="h-full transition-all duration-700 ease-out"
            style={{
              background: 'linear-gradient(90deg, var(--primary), var(--primary-container))',
              width: currentStep > 0 ? `${((currentStep - 1) / (STEPS.length - 1)) * 100}%` : '0%',
            }}
          />
        </div>

        {STEPS.map((step) => {
          const isComplete = currentStep > step.id;
          const isActive = currentStep === step.id;
          const isPending = currentStep < step.id;

          return (
            <div key={step.id} className="flex flex-col items-center z-10 flex-1">
              {/* Icon */}
              <div 
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 ${
                  isComplete
                    ? 'bg-emerald-600'
                    : isActive
                    ? 'animate-pulse-glow bg-primary'
                    : 'bg-surfaceContainer'
                }`}
                style={{
                  border: `2px solid ${isComplete ? '#10b981' : isActive ? 'var(--primary)' : 'var(--outline-variant)'}`,
                  boxShadow: isActive ? '0 0 16px rgba(0, 67, 112, 0.4)' : undefined,
                }}
              >
                {isComplete ? (
                  <span className="material-symbols-outlined text-white text-[20px] filled">check_circle</span>
                ) : isActive ? (
                  <span className="material-symbols-outlined text-white text-[20px] animate-spin">sync</span>
                ) : (
                  <span className="text-xs font-bold font-label text-onSurfaceVariant/40">
                    {step.id}
                  </span>
                )}
              </div>

              {/* Labels */}
              <div className="mt-3 text-center px-1">
                <p className={`text-xs font-semibold font-label transition-colors duration-300 ${
                  isComplete || isActive ? 'text-onSurface font-bold' : isPending ? 'text-onSurfaceVariant/50' : 'text-onSurfaceVariant/30'
                }`}>
                  {step.label}
                </p>
                <p className={`text-[10px] mt-0.5 font-body transition-colors duration-300 hidden sm:block ${
                  isActive ? 'text-primary font-medium' : isPending ? 'text-onSurfaceVariant/30' : 'text-onSurfaceVariant/50'
                }`}>
                  {step.sublabel}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ProcessingSteps;
