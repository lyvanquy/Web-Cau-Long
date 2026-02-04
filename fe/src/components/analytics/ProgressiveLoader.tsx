import React, { useState, useEffect } from 'react';
import { Progress } from 'antd';

interface LoadingStage {
  id: string;
  label: string;
  duration: number; // milliseconds
  icon?: string;
}

interface ProgressiveLoaderProps {
  stages: LoadingStage[];
  isLoading: boolean;
  onComplete?: () => void;
  showProgress?: boolean;
  showLabels?: boolean;
}

const ProgressiveLoader: React.FC<ProgressiveLoaderProps> = ({
  stages,
  isLoading,
  onComplete,
  showProgress = true,
  showLabels = true
}) => {
  const [currentStage, setCurrentStage] = useState(0);
  const [progress, setProgress] = useState(0);
  const [stageProgress, setStageProgress] = useState(0);

  useEffect(() => {
    if (!isLoading) {
      setCurrentStage(0);
      setProgress(0);
      setStageProgress(0);
      return;
    }

    let totalDuration = stages.reduce((acc, stage) => acc + stage.duration, 0);
    let elapsed = 0;
    let stageStartTime = Date.now();
    let currentStageIndex = 0;

    const interval = setInterval(() => {
      const now = Date.now();
      const stageElapsed = now - stageStartTime;
      const currentStageDuration = stages[currentStageIndex]?.duration || 1000;

      // Update stage progress
      const stageProgressPercent = Math.min((stageElapsed / currentStageDuration) * 100, 100);
      setStageProgress(stageProgressPercent);

      // Update overall progress
      elapsed = stages.slice(0, currentStageIndex).reduce((acc, stage) => acc + stage.duration, 0) + stageElapsed;
      const overallProgress = Math.min((elapsed / totalDuration) * 100, 100);
      setProgress(overallProgress);

      // Move to next stage
      if (stageElapsed >= currentStageDuration && currentStageIndex < stages.length - 1) {
        currentStageIndex++;
        setCurrentStage(currentStageIndex);
        stageStartTime = now;
      }

      // Complete loading
      if (overallProgress >= 100) {
        setProgress(100);
        setStageProgress(100);
        clearInterval(interval);
        setTimeout(() => {
          onComplete?.();
        }, 200);
      }
    }, 50);

    return () => clearInterval(interval);
  }, [isLoading, stages, onComplete]);

  if (!isLoading) {
    return null;
  }

  const currentStageData = stages[currentStage];

  return (
    <div className="bg-white dark:bg-neutral-800 rounded-2xl shadow-lg p-8 border border-neutral-200 dark:border-neutral-700">
      <div className="text-center">
        {/* Main loading icon */}
        <div className="mb-6">
          <div className="w-20 h-20 mx-auto bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center mb-4 relative">
            <div className="text-3xl text-white">
              {currentStageData?.icon || '⚡'}
            </div>
            <div className="absolute inset-0 border-4 border-blue-200 dark:border-blue-800 rounded-full animate-ping"></div>
          </div>
        </div>

        {/* Current stage info */}
        {showLabels && currentStageData && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-neutral-800 dark:text-neutral-100 mb-2">
              {currentStageData.label}
            </h3>
            <p className="text-neutral-600 dark:text-neutral-400 text-sm">
              Bước {currentStage + 1} / {stages.length}
            </p>
          </div>
        )}

        {/* Progress bars */}
        {showProgress && (
          <div className="space-y-4 mb-6">
            {/* Overall progress */}
            <div>
              <div className="flex justify-between text-sm text-neutral-600 dark:text-neutral-400 mb-2">
                <span>Tổng tiến độ</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <Progress
                percent={progress}
                status="active"
                strokeColor={{
                  '0%': '#3b82f6',
                  '100%': '#10b981',
                }}
                trailColor="transparent"
                className="mb-2"
              />
            </div>

            {/* Current stage progress */}
            <div>
              <div className="flex justify-between text-sm text-neutral-600 dark:text-neutral-400 mb-2">
                <span>Bước hiện tại</span>
                <span>{Math.round(stageProgress)}%</span>
              </div>
              <Progress
                percent={stageProgress}
                status="active"
                strokeColor="#6366f1"
                size="small"
                trailColor="transparent"
              />
            </div>
          </div>
        )}

        {/* Stages timeline */}
        <div className="flex justify-center space-x-2">
          {stages.map((stage, index) => (
            <div
              key={stage.id}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index < currentStage
                  ? 'bg-green-500'
                  : index === currentStage
                  ? 'bg-blue-500 animate-pulse'
                  : 'bg-neutral-300 dark:bg-neutral-600'
              }`}
            />
          ))}
        </div>

        {/* Loading animation */}
        <div className="mt-6 flex justify-center space-x-1">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
              style={{
                animationDelay: `${i * 0.1}s`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProgressiveLoader;