import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GameState, HighScoreRecord } from '../types';
import { Flame } from 'lucide-react';

interface ScoreboardHUDProps {
  score: number;
  timeRemaining: number;
  roundDuration: number;
  streak: number;
  gameState: GameState;
  countdownValue: number;
  highScore: HighScoreRecord | null;
  player: 'P1' | 'P2' | null;
  toBeat: number | null;
}

export const ScoreboardHUD: React.FC<ScoreboardHUDProps> = ({
  score,
  timeRemaining,
  roundDuration,
  streak,
  gameState,
  countdownValue,
  highScore,
  player,
  toBeat,
}) => {
  const isPaused = gameState === GameState.PAUSED;
  const isFinalSeconds = timeRemaining <= 10 && gameState === GameState.PLAYING;
  const isOnFire = streak >= 3;
  const isTimed = Number.isFinite(timeRemaining);
  const clock = isTimed ? `${Math.floor(timeRemaining / 60)}:${String(timeRemaining % 60).padStart(2, '0')}` : '∞';

  return (
    <header className="relative w-full z-20 flex flex-col items-center select-none pt-3 px-4 md:px-8 pointer-events-none">
      {/* 2. TIME (left) + SCORE (right) — standalone pills, no shared rectangle */}
      <div className="w-full max-w-4xl mt-3 flex items-start justify-between gap-3">
        {/* TIME — LEFT */}
        <div className="flex flex-col items-center bg-neutral-950/90 backdrop-blur-md ink-box rounded-xl px-4 py-2 md:px-8 md:py-3 -rotate-1">
          <span className="text-sm md:text-base font-street tracking-widest text-amber-300 uppercase">
            TIME
          </span>
          <div
            className={`text-4xl md:text-6xl font-score tracking-tighter transition-colors ${
              isPaused
                ? 'text-neutral-500'
                : isFinalSeconds
                  ? 'text-red-500 text-glow-red animate-pulse'
                  : 'text-emerald-400 text-glow-emerald'
            }`}
          >
            {clock}
          </div>
          {/* Round progress bar */}
          {isTimed && <div className="w-full max-w-[120px] h-1.5 bg-neutral-800 rounded-full overflow-hidden mt-1.5">
            <div
              className={`h-full origin-left transition-transform duration-300 ${
                isPaused ? 'bg-neutral-500' : isFinalSeconds ? 'bg-red-500' : 'bg-emerald-400'
              }`}
              style={{ transform: `scaleX(${timeRemaining / roundDuration})` }}
            />
          </div>}
        </div>

        {/* SCORE — RIGHT */}
        <div className="flex flex-col items-center bg-neutral-950/90 backdrop-blur-md ink-box rounded-xl px-4 py-2 md:px-8 md:py-3 rotate-1">
          <span className="text-sm md:text-base font-street tracking-widest text-amber-300 uppercase">
            {player ? `${player} SCORE` : 'SCORE'}
          </span>
          <motion.div
            key={score}
            initial={{ scale: 1.25 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.15 }}
            className="text-4xl md:text-6xl font-score text-amber-400 text-glow-amber tracking-tighter"
          >
            {String(score).padStart(2, '0')}
          </motion.div>
          {/* Streak Multiplier */}
          <div className="h-5 flex items-center justify-center">
            {isOnFire && (
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ repeat: Infinity, duration: 1 }}
                className="flex items-center gap-1 text-[11px] font-street tracking-wider text-red-400 bg-red-950/80 border border-red-500/60 px-2 py-0.5 rounded-full"
              >
                <Flame className="w-3 h-3 fill-red-400 animate-bounce" />
                <span>ON FIRE x{streak}!</span>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* HIGH SCORE — only shown before a round starts, hidden during play/countdown/gameover */}
      {gameState === GameState.IDLE && (
        <div className="mt-3 flex items-center gap-2 bg-neutral-950/85 backdrop-blur-md ink-box rounded-lg px-4 py-1.5 -rotate-1">
          <span className="text-sm font-street tracking-widest text-neutral-300 uppercase">
            RECORD TO BEAT
          </span>
          <span className="text-2xl font-score text-cyan-400 text-glow-cyan">
            {highScore ? String(highScore.score).padStart(2, '0') : '00'}
          </span>
          <span className="text-base font-street text-purple-400 tracking-wider">
            {highScore ? highScore.initials : 'SET A RECORD'}
          </span>
        </div>
      )}

      {toBeat !== null && gameState !== GameState.TURNOVER && (
        <div className="mt-3 flex items-center gap-2 bg-neutral-950/85 backdrop-blur-md ink-box rounded-lg px-4 py-1.5 -rotate-1">
          <span className="text-sm font-street tracking-widest text-neutral-300 uppercase">
            TO BEAT
          </span>
          <span className="text-2xl font-score text-cyan-400 text-glow-cyan">
            {String(toBeat).padStart(2, '0')}
          </span>
        </div>
      )}

      {/* TURNOVER OVERLAY — P1 is done, waiting for P2 to press Play */}
      <AnimatePresence>
        {gameState === GameState.TURNOVER && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="flex flex-col items-center gap-4 bg-neutral-950/90 ink-box rounded-2xl px-10 py-8 md:px-14 md:py-10 -rotate-2"
            >
              <span className="text-6xl md:text-8xl leading-none font-street text-cyan-300 tag-shadow-lg">
                P2 UP
              </span>
              <span className="font-street tracking-widest text-amber-300 text-lg md:text-2xl">
                BEAT {toBeat}
              </span>
              <span className="text-[11px] font-mono text-neutral-400">
                Press Play below
              </span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4b. PAUSED OVERLAY — clock frozen, baskets ignored until resumed */}
      <AnimatePresence>
        {isPaused && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="flex flex-col items-center gap-4 bg-neutral-950/90 ink-box rounded-2xl px-10 py-8 md:px-14 md:py-10 -rotate-2"
            >
              <span className="text-6xl md:text-8xl leading-none font-street text-cyan-300 tag-shadow-lg">
                TIME OUT
              </span>
              <span className="font-street tracking-widest text-amber-300 text-lg md:text-2xl">
                {clock} LEFT ON THE CLOCK
              </span>
              <span className="text-[11px] font-mono text-neutral-400">
                Press [P] or Resume below — baskets don't count while paused
              </span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 5. OVERLAY COUNTDOWN MODAL (3 - 2 - 1 - SHOOT!) */}
      <AnimatePresence>
        {gameState === GameState.COUNTDOWN && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.5 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/75 backdrop-blur-sm pointer-events-none"
          >
            <motion.div
              key={countdownValue}
              initial={{ scale: 2.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="text-[10rem] md:text-[14rem] leading-none font-street text-amber-400 ink-thick tag-shadow-lg -rotate-3"
            >
              {countdownValue > 0 ? countdownValue : 'BALL!'}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
