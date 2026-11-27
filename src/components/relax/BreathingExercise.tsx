import React, { useEffect, useState } from 'react';
import { Pause, Play, Square } from 'lucide-react';

interface BreathingExerciseProps {
  reducedMotion?: boolean;
}

type BreathPhase = 'inhale' | 'hold' | 'exhale';

const PHASE_TIMINGS: { phase: BreathPhase; seconds: number; label: string; scale: string }[] = [
  { phase: 'inhale', seconds: 4, label: 'Breathe in', scale: 'scale-110' },
  { phase: 'hold', seconds: 2, label: 'Hold gently if comfortable', scale: 'scale-110' },
  { phase: 'exhale', seconds: 6, label: 'Breathe out', scale: 'scale-90' },
];

export const BreathingExercise: React.FC<BreathingExerciseProps> = ({
  reducedMotion = false,
}) => {
  const [durationMinutes, setDurationMinutes] = useState<1 | 3 | 5>(1);
  const [status, setStatus] = useState<'idle' | 'running' | 'paused' | 'done'>('idle');
  const [remainingSeconds, setRemainingSeconds] = useState(60);
  const [cycleSeconds, setCycleSeconds] = useState(0);

  useEffect(() => {
    if (status !== 'running') return;
    const id = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          setStatus('done');
          return 0;
        }
        return prev - 1;
      });
      setCycleSeconds((prev) => (prev + 1) % 12);
    }, 1000);
    return () => window.clearInterval(id);
  }, [status]);

  const startSession = (mins: 1 | 3 | 5) => {
    setDurationMinutes(mins);
    setRemainingSeconds(mins * 60);
    setCycleSeconds(0);
    setStatus('running');
  };

  let currentPhase = PHASE_TIMINGS[0];
  if (cycleSeconds < 4) currentPhase = PHASE_TIMINGS[0];
  else if (cycleSeconds < 6) currentPhase = PHASE_TIMINGS[1];
  else currentPhase = PHASE_TIMINGS[2];

  const minsDisplay = Math.floor(remainingSeconds / 60);
  const secsDisplay = remainingSeconds % 60;

  return (
    <div className="rounded-3xl bg-[#E8F2EB]/65 border border-[#493747]/10 p-6 sm:p-8 flex flex-col items-center text-center space-y-6">
      <div className="space-y-1.5 max-w-md">
        <h3 className="font-display text-2xl font-medium text-[#493747]">Guided Breathing</h3>
        <p className="text-sm text-[#6E5B6B]">
          A slow, optional breathing pace. Skip or shorten the gentle pause whenever you like.
        </p>
      </div>

      {/* Session Length Selector */}
      <div className="flex items-center gap-2">
        {([1, 3, 5] as const).map((m) => {
          const active = durationMinutes === m;
          return (
            <button
              key={m}
              type="button"
              onClick={() => {
                setDurationMinutes(m);
                if (status === 'idle' || status === 'done') {
                  setRemainingSeconds(m * 60);
                  setStatus('idle');
                } else {
                  startSession(m);
                }
              }}
              aria-pressed={active}
              className={`min-h-[40px] px-4 rounded-xl border text-xs font-medium transition-colors tabular-nums ${
                active
                  ? 'bg-[#493747] border-[#493747] text-white'
                  : 'bg-white border-[#493747]/15 text-[#493747] hover:bg-[#FFF9F1]'
              }`}
            >
              {m} minute{m > 1 ? 's' : ''}
            </button>
          );
        })}
      </div>

      {/* Breathing Circle */}
      <div className="py-4 flex items-center justify-center">
        <div
          className={`w-48 h-48 sm:w-56 sm:h-56 rounded-full bg-white/90 border border-[#493747]/12 shadow-sm flex flex-col items-center justify-center p-5 ${
            reducedMotion ? '' : 'transition-transform duration-[2000ms] ease-in-out'
          } ${status === 'running' && !reducedMotion ? currentPhase.scale : 'scale-100'}`}
        >
          <span className="font-display text-xl font-medium text-[#493747] leading-snug">
            {status === 'idle'
              ? 'Ready when you are'
              : status === 'done'
              ? 'Session complete'
              : status === 'paused'
              ? 'Paused'
              : currentPhase.label}
          </span>
          <span className="mt-2 text-sm text-[#6E5B6B] tabular-nums">
            {minsDisplay}:{String(secsDisplay).padStart(2, '0')}
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3">
        {status === 'idle' || status === 'done' ? (
          <button
            type="button"
            onClick={() => startSession(durationMinutes)}
            className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#7A4B6A] text-white text-sm font-medium hover:bg-[#643B56] transition-colors flex items-center gap-2"
          >
            <Play className="w-4 h-4" />
            <span>{status === 'done' ? 'Breathe again' : `Start ${durationMinutes}-min session`}</span>
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setStatus(status === 'running' ? 'paused' : 'running')}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#7A4B6A] text-white text-sm font-medium hover:bg-[#643B56] transition-colors flex items-center gap-2"
            >
              {status === 'running' ? (
                <>
                  <Pause className="w-4 h-4" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span>Resume</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setStatus('idle');
                setRemainingSeconds(durationMinutes * 60);
                setCycleSeconds(0);
              }}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#493747]/15 bg-white text-sm font-medium text-[#493747] hover:bg-[#F9EAF0] flex items-center gap-2"
            >
              <Square className="w-3.5 h-3.5" />
              <span>Stop</span>
            </button>
          </>
        )}
      </div>

      <p className="text-xs text-[#6E5B6B] max-w-md">
        Guided breathing is offered purely for quiet relaxation and comfort, not as medical
        treatment.
      </p>
    </div>
  );
};
