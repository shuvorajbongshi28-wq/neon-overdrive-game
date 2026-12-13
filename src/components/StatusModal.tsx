import { HeartPulse, Home, Play, RotateCcw, Sparkles } from 'lucide-react';
import type { GameSnapshot } from '../game/types';

interface StatusModalProps {
  mode: 'paused' | 'gameover';
  snapshot: GameSnapshot;
  onResume?: () => void;
  onRestart: () => void;
  onReturnTitle: () => void;
  onWatchAdRevive?: () => void;
  onOpenRewardedPowerUp?: () => void;
}

export function StatusModal({
  mode,
  snapshot,
  onResume,
  onRestart,
  onReturnTitle,
  onWatchAdRevive,
  onOpenRewardedPowerUp,
}: StatusModalProps) {
  const isPaused = mode === 'paused';

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#050711]/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="status-modal-title"
    >
      <div className="w-full max-w-md bg-[#0D1326] border border-cyan-400/35 p-6 sm:p-8 rounded-sm shadow-[0_18px_60px_rgba(0,0,0,0.75)]">
        <div className="flex items-baseline justify-between gap-4">
          <h2
            id="status-modal-title"
            className="font-display font-bold text-2xl sm:text-3xl tracking-wide text-slate-50"
          >
            {isPaused ? 'Run Paused' : 'Game Over'}
          </h2>
          {!isPaused && snapshot.isNewHighScore && (
            <span className="text-xs font-semibold tracking-wider text-amber-400 uppercase">
              New Best
            </span>
          )}
        </div>

        {/* 3 Tabular Stat Tiles */}
        <div className="mt-6 grid grid-cols-3 gap-3">
          <div className="bg-[#080C1A] border border-slate-800 px-3 py-3 rounded-sm">
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
              Score
            </div>
            <div className="mt-1 font-mono-tabular font-bold text-lg sm:text-xl text-slate-100">
              {snapshot.score.toLocaleString()}
            </div>
          </div>

          <div className="bg-[#080C1A] border border-slate-800 px-3 py-3 rounded-sm">
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
              Best
            </div>
            <div className="mt-1 font-mono-tabular font-bold text-lg sm:text-xl text-cyan-300">
              {snapshot.highScore.toLocaleString()}
            </div>
          </div>

          <div className="bg-[#080C1A] border border-slate-800 px-3 py-3 rounded-sm">
            <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
              Distance
            </div>
            <div className="mt-1 font-mono-tabular font-bold text-lg sm:text-xl text-slate-100">
              {snapshot.distance}m
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 font-mono-tabular">
          <span>Cores Collected: {snapshot.coresCollected}</span>
          <span>Peak Combo: x{snapshot.bestCombo}</span>
        </div>

        {/* Active Power-ups indicator on Pause modal */}
        {isPaused && (snapshot.hasShield || snapshot.overdriveTimer > 0 || snapshot.chronoTimer > 0) && (
          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-mono-tabular text-cyan-300">
            {snapshot.hasShield && <span>Shield Ready</span>}
            {snapshot.overdriveTimer > 0 && (
              <span className="text-[#FF2A85]">Overdrive {snapshot.overdriveTimer.toFixed(1)}s</span>
            )}
            {snapshot.chronoTimer > 0 && (
              <span className="text-violet-300">Chrono {snapshot.chronoTimer.toFixed(1)}s</span>
            )}
          </div>
        )}

        {/* Primary & Secondary Actions */}
        <div className="mt-7 flex flex-col gap-3">
          {isPaused && onResume ? (
            <>
              <button
                type="button"
                onClick={onResume}
                className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 bg-[#00F0FF] hover:bg-[#5CF6FF] text-[#070913] font-display font-bold text-base tracking-wider rounded-sm transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-300 whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>Resume</span>
              </button>

              {onOpenRewardedPowerUp && (
                <button
                  type="button"
                  onClick={onOpenRewardedPowerUp}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#141B36] hover:bg-[#1C264A] border border-amber-400/50 hover:border-amber-300 text-amber-300 font-display font-bold text-sm sm:text-base tracking-wide rounded-sm transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>Rewarded Power-Up</span>
                </button>
              )}
            </>
          ) : (
            <>
              {snapshot.canRevive && onWatchAdRevive && (
                <button
                  type="button"
                  data-testid="revive-ad-btn"
                  onClick={onWatchAdRevive}
                  className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 bg-amber-400 hover:bg-amber-300 text-[#070913] font-display font-bold text-base tracking-wider rounded-sm shadow-[0_0_20px_rgba(251,191,36,0.3)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap"
                >
                  <HeartPulse className="w-4 h-4" aria-hidden="true" />
                  <span>Watch Ad for +1 Life</span>
                </button>
              )}

              <button
                type="button"
                data-start="true"
                onClick={onRestart}
                className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 bg-[#00F0FF] hover:bg-[#5CF6FF] text-[#070913] font-display font-bold text-base tracking-wider rounded-sm shadow-[0_0_20px_rgba(0,240,255,0.35)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan-300 whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Play Again</span>
              </button>
            </>
          )}

          <div className="grid grid-cols-2 gap-3">
            {isPaused && (
              <button
                type="button"
                onClick={onRestart}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#121B36] hover:bg-[#19254A] border border-slate-700 text-slate-200 text-sm font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Restart</span>
              </button>
            )}
            <button
              type="button"
              onClick={onReturnTitle}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#121B36] hover:bg-[#19254A] border border-slate-700 text-slate-200 text-sm font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                isPaused ? '' : 'col-span-2'
              }`}
            >
              <Home className="w-4 h-4" aria-hidden="true" />
              <span>Title Screen</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
