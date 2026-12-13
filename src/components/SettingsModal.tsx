import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { SerialStatus } from '../types';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  volume: number;
  onVolumeChange: (v: number) => void;
  isMuted: boolean;
  onToggleMute: () => void;
  serialStatus: SerialStatus;
  onConnect: () => void;
  onDisconnect: () => void;
  onOpenCalibration: () => void;
}

const KEYBINDS: [string, string][] = [
  ['Space / S', 'Basket'],
  ['P', 'Pause / resume'],
  ['A', 'Connect Arduino'],
  ['C', 'Calibrate hoop'],
  ['M', 'Mute'],
  ['F', 'Fullscreen'],
  ['Esc', 'Close'],
];

const BTN = 'px-4 py-2 rounded-xl text-sm font-bold border border-white/25 transition cursor-pointer disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/40';

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open, onClose, volume, onVolumeChange, isMuted, onToggleMute,
  serialStatus, onConnect, onDisconnect, onOpenCalibration,
}) => {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  const { connected, supported, error } = serialStatus;
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label="Settings"
      className="m-auto w-[min(92vw,30rem)] max-h-[90vh] overflow-y-auto rounded-[30px] border border-white/30 bg-neutral-900/60 p-6 text-white font-court backdrop-blur-[22px] backdrop-saturate-[1.8] shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_14px_34px_rgba(0,0,0,0.45)] backdrop:bg-black/60"
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold">Settings</h2>
        <button type="button" aria-label="Close settings" onClick={onClose}
          className="w-9 h-9 rounded-xl flex items-center justify-center bg-white/15 border border-white/25 cursor-pointer">
          <X size={20} />
        </button>
      </div>

      <section className="mb-5">
        <h3 className="text-xs font-mono uppercase tracking-widest text-white/60 mb-2">Audio</h3>
        <div className="flex items-center gap-3">
          <label htmlFor="settings-volume" className="text-sm">Volume</label>
          <input id="settings-volume" type="range" min={0} max={100} value={Math.round(volume * 100)}
            onChange={event => onVolumeChange(Number(event.target.value) / 100)} className="flex-1" />
          <span className="w-12 text-right font-mono text-sm">{Math.round(volume * 100)}%</span>
          <button type="button" aria-pressed={isMuted} onClick={onToggleMute}
            className={`${BTN} ${isMuted ? 'bg-amber-400/90 text-neutral-900' : 'bg-white/15'}`}>
            {isMuted ? 'Unmute' : 'Mute'}
          </button>
        </div>
      </section>

      <section className="mb-5">
        <h3 className="text-xs font-mono uppercase tracking-widest text-white/60 mb-2">Hoop calibration</h3>
        <button type="button" onClick={onOpenCalibration} className={`${BTN} bg-white/15`}>Align hoop</button>
      </section>

      <section className="mb-5">
        <h3 className="text-xs font-mono uppercase tracking-widest text-white/60 mb-2">Arduino</h3>
        <div className="flex gap-2">
          <button type="button" onClick={onConnect} disabled={connected || !supported}
            className={`${BTN} bg-emerald-500/90`}>Connect</button>
          <button type="button" onClick={onDisconnect} disabled={!connected}
            className={`${BTN} bg-red-500/90`}>Disconnect</button>
        </div>
        {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
        {!supported && <p className="mt-2 text-sm text-white/70">
          This browser can't talk to the Arduino (needs Firefox 151+, Chrome or Edge)</p>}
      </section>

      <section>
        <h3 className="text-xs font-mono uppercase tracking-widest text-white/60 mb-2">Keybinds</h3>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
          {KEYBINDS.map(([key, action]) => (
            <React.Fragment key={key}>
              <dt><kbd className="rounded-md border border-white/30 bg-white/10 px-2 py-0.5 font-mono text-xs">{key}</kbd></dt>
              <dd>{action}</dd>
            </React.Fragment>
          ))}
        </dl>
      </section>
    </dialog>
  );
};
