import { useEffect, useState } from 'react';
import { Clock, Shield, Tv, X, Zap } from 'lucide-react';
import type { PowerUpType, RewardType } from '../game/types';

export interface RewardedAdModalProps {
  initialStep: 'select-powerup' | 'watching';
  initialReward: RewardType | null;
  onSelectReward?: (reward: RewardType) => void;
  onComplete: (reward: RewardType) => void;
  onCancel: () => void;
}

const AD_DURATION_SECONDS = 3;

const POWERUP_OPTIONS: Array<{
  kind: PowerUpType;
  label: string;
  effect: string;
  accentClass: string;
  iconColor: string;
}> = [
  {
    kind: 'shield',
    label: 'Aegis Shield',
    effect: 'Absorbs one direct obstacle collision',
    accentClass: 'border-cyan-400/40 hover:border-cyan-300',
    iconColor: 'text-cyan-300',
  },
  {
    kind: 'overdrive',
    label: 'Overdrive Boost',
    effect: '5.5s speed surge that smashes barriers',
    accentClass: 'border-[#FF2A85]/45 hover:border-[#FF2A85]',
    iconColor: 'text-[#FF2A85]',
  },
  {
    kind: 'chrono',
    label: 'Chrono Slow',
    effect: '5.5s obstacle slowdown at full control',
    accentClass: 'border-violet-400/45 hover:border-violet-300',
    iconColor: 'text-violet-300',
  },
];

function getRewardLabel(reward: RewardType | null): string {
  if (reward === 'revive') return '+1 Hull Life & 2s Invulnerability';
  if (reward === 'shield') return 'Aegis Shield';
  if (reward === 'overdrive') return 'Overdrive Boost';
  if (reward === 'chrono') return 'Chrono Slow';
  return 'Reward';
}

export function RewardedAdModal({
  initialStep,
  initialReward,
  onSelectReward,
  onComplete,
  onCancel,
}: RewardedAdModalProps) {
  const [step, setStep] = useState<'select-powerup' | 'watching'>(initialStep);
  const [selectedReward, setSelectedReward] = useState<RewardType | null>(initialReward);
  const [secondsLeft, setSecondsLeft] = useState<number>(AD_DURATION_SECONDS);

  useEffect(() => {
    if (step !== 'watching' || !selectedReward) return;

    setSecondsLeft(AD_DURATION_SECONDS);
    const startedAt = performance.now();

    const intervalId = window.setInterval(() => {
      const elapsedSec = (performance.now() - startedAt) / 1000;
      const remaining = Math.max(0, Math.ceil(AD_DURATION_SECONDS - elapsedSec));
      setSecondsLeft(remaining);

      if (elapsedSec >= AD_DURATION_SECONDS) {
        window.clearInterval(intervalId);
        if (typeof window.onRewardedAdComplete === 'function') {
          window.onRewardedAdComplete(selectedReward);
        } else {
          onComplete(selectedReward);
        }
      }
    }, 100);

    return () => window.clearInterval(intervalId);
  }, [step, selectedReward, onComplete]);

  const handleChoosePowerUp = (kind: PowerUpType) => {
    setSelectedReward(kind);
    onSelectReward?.(kind);
    if (typeof window.showMobileRewardedAd === 'function') {
      window.showMobileRewardedAd(kind);
      return;
    }
    setStep('watching');
  };

  const progressRatio =
    step === 'watching' ? (AD_DURATION_SECONDS - secondsLeft) / AD_DURATION_SECONDS : 0;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#050711]/85"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rewarded-ad-title"
      data-testid="rewarded-ad-modal"
    >
      <div className="w-full max-w-md bg-[#0D1326] border border-amber-400/45 p-5 sm:p-7 rounded-sm shadow-[0_20px_64px_rgba(0,0,0,0.8)]">
        {step === 'select-powerup' ? (
          <>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="rewarded-ad-title"
                  className="font-display font-bold text-xl sm:text-2xl tracking-wide text-slate-50"
                >
                  Rewarded Power-Up
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-slate-300">
                  Choose a module and watch a 3-second preview ad to activate it.
                </p>
              </div>
              <button
                type="button"
                onClick={onCancel}
                aria-label="Close rewarded power-up dialog"
                className="inline-flex items-center justify-center w-9 h-9 bg-[#121B36] hover:bg-[#19254A] border border-slate-700 text-slate-300 rounded-sm cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-5 flex flex-col gap-3">
              {POWERUP_OPTIONS.map((opt) => (
                <button
                  key={opt.kind}
                  type="button"
                  data-testid={`reward-option-${opt.kind}`}
                  onClick={() => handleChoosePowerUp(opt.kind)}
                  className={`w-full flex items-center justify-between gap-3 p-3.5 bg-[#080C1A] hover:bg-[#101833] border ${opt.accentClass} rounded-sm text-left transition-colors cursor-pointer`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-9 h-9 flex items-center justify-center bg-[#0F172A] border border-slate-800 rounded-sm shrink-0 ${opt.iconColor}`}>
                      {opt.kind === 'shield' && <Shield className="w-4 h-4" aria-hidden="true" />}
                      {opt.kind === 'overdrive' && <Zap className="w-4 h-4" aria-hidden="true" />}
                      {opt.kind === 'chrono' && <Clock className="w-4 h-4" aria-hidden="true" />}
                    </div>
                    <div className="min-w-0">
                      <div className="font-display font-bold text-sm sm:text-base text-slate-100">
                        {opt.label}
                      </div>
                      <div className="text-xs text-slate-400 truncate">
                        {opt.effect}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono-tabular text-xs font-bold text-amber-300 whitespace-nowrap shrink-0">
                    Watch 3s
                  </span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-amber-300">
                <Tv className="w-4 h-4" aria-hidden="true" />
                <h2
                  id="rewarded-ad-title"
                  className="font-display font-bold text-lg sm:text-xl tracking-wide text-slate-50"
                >
                  Simulated Rewarded Ad
                </h2>
              </div>
              <span
                data-testid="ad-countdown"
                className="font-mono-tabular font-bold text-base text-amber-300"
              >
                {secondsLeft}s
              </span>
            </div>

            {/* Simulated Ad Frame */}
            <div className="mt-4 bg-[#070B18] border border-slate-800 p-5 rounded-sm flex flex-col items-center justify-center text-center min-h-[150px]">
              <div className="font-display font-bold text-base sm:text-lg text-cyan-300">
                Sponsor Preview
              </div>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-300 max-w-xs">
                Reward unlocking: <span className="font-semibold text-slate-100">{getRewardLabel(selectedReward)}</span>
              </p>
              <div className="mt-5 w-full h-2 bg-slate-800 rounded-xs overflow-hidden">
                <div
                  className="h-full bg-amber-400 transition-transform duration-100 origin-left"
                  style={{ transform: `scaleX(${Math.max(0.06, progressRatio)})` }}
                />
              </div>
              <p className="mt-2.5 text-[11px] font-mono-tabular text-slate-400">
                Granting reward in {secondsLeft}s…
              </p>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 bg-[#121B36] hover:bg-[#19254A] border border-slate-700 text-slate-300 text-xs sm:text-sm font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Cancel Ad
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
