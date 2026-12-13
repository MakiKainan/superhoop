import React, { useEffect, useRef } from 'react';
import { Infinity as InfinityIcon, X } from 'lucide-react';
import { GameMode } from '../types';

interface ModePickerProps {
  open: boolean;
  onClose: () => void;
  onPick: (mode: GameMode) => void;
}

const MODES: { mode: GameMode; name: string; blurb: string; img?: string }[] = [
  { mode: 'solo', name: 'Solo', blurb: '60 s, beat the record', img: '/art/modes/solo.webp' },
  { mode: 'duel', name: 'Duel', blurb: 'P1 then P2, 60 s each', img: '/art/modes/duo.webp' },
  { mode: 'free', name: 'Free play', blurb: 'No clock, reset any time' },
];

export const ModePicker: React.FC<ModePickerProps> = ({ open, onClose, onPick }) => {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label="Pick a mode"
      className="m-auto w-[min(92vw,44rem)] max-h-[90vh] overflow-y-auto rounded-[30px] border border-white/30 bg-neutral-900/60 p-6 text-white font-court backdrop-blur-[22px] backdrop-saturate-[1.8] shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_14px_34px_rgba(0,0,0,0.45)] backdrop:bg-black/60"
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold">Pick a mode</h2>
        <button type="button" aria-label="Close mode picker" onClick={onClose}
          className="w-9 h-9 rounded-xl flex items-center justify-center bg-white/15 border border-white/25 cursor-pointer">
          <X size={20} />
        </button>
      </div>
      <div className="flex flex-wrap gap-3">
        {MODES.map(({ mode, name, blurb, img }) => (
          <button key={mode} type="button" onClick={() => onPick(mode)}
            className="flex-1 min-w-[10rem] flex flex-col items-center gap-2 rounded-2xl bg-white/10 border border-white/25 p-4 hover:bg-white/20 transition cursor-pointer">
            <div className="h-24 flex items-center justify-center">
              {img ? <img src={img} alt="" className="h-24 w-auto" /> : <InfinityIcon size={96} />}
            </div>
            <span className="text-xl font-bold">{name}</span>
            <span className="text-xs text-white/70">{blurb}</span>
          </button>
        ))}
      </div>
    </dialog>
  );
};
