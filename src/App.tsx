import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { GameMode, GameState, HoopCalibration, SerialStatus } from './types';
import { CourtBackground } from './components/CourtBackground';
import { StreakBorder } from './components/StreakBorder';
import { BasketFeedback } from './components/BasketFeedback';
import { HoopPlaceholder } from './components/HoopPlaceholder';
import { ScoreboardHUD } from './components/ScoreboardHUD';
import { CalibrationControls } from './components/CalibrationControls';
import { Dock } from './components/Dock';
import { SettingsModal } from './components/SettingsModal';
import { ModePicker } from './components/ModePicker';
import { GameOverModal } from './components/GameOverModal';
import { audioEngine } from './services/audioEngine';
import { MockSensorDriver, WebSerialDriver, isInteractiveTarget } from './services/hardwareAbstraction';
import { ScoreStorageService, DEFAULT_CALIBRATION } from './services/scoreStorage';
import { ROUND_DURATION_MS } from './game/sessionEngine';
import { SessionStore } from './game/sessionStore';
import { useSession } from './hooks/useSession';

export default function App() {
  // One session and one mock input for this stage of the project.
  const [store] = useState(() => new SessionStore());
  const [mock] = useState(() => new MockSensorDriver());
  const [serial] = useState(() => new WebSerialDriver());
  const [serialStatus, setSerialStatus] = useState<SerialStatus>(() => serial.getStatus());
  const session = useSession(store);
  // Reuse the existing streak; these thresholds change scenery only.
  const courtEnergy = session.phase === GameState.IDLE || session.phase === GameState.GAMEOVER || session.phase === GameState.TURNOVER
    ? 0 : session.streak >= 6 ? 2 : session.streak >= 3 ? 1 : 0;
  const [calibration, setCalibration] = useState<HoopCalibration>(() => ScoreStorageService.loadCalibration());
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [volume, setVolume] = useState(1);
  const [saveRevision, setSaveRevision] = useState(0);
  const savedSession = useRef<number | null>(null);
  const highScores = useMemo(() => ScoreStorageService.loadHighScores(), [saveRevision]);
  const isNewHighScore = session.mode === 'solo' && session.score > 0 && savedSession.current !== session.sessionId &&
    (highScores.length < 5 || session.score > highScores[highScores.length - 1].score);

  useEffect(() => {
    mock.init();
    const unsubscribe = mock.onEvent(store.receive);
    return () => { unsubscribe(); mock.cleanup(); };
  }, [mock, store]);
  useEffect(() => {
    serial.init();
    const unsubscribe = serial.onEvent(store.receive);
    const unwatch = serial.onStatusChange(setSerialStatus);
    return () => { unsubscribe(); unwatch(); serial.cleanup(); };
  }, [serial, store]);
  // Opens the browser's port picker, so it must run from a key press or click.
  const connectArduino = useCallback(() => { void serial.connect(); }, [serial]);
  const disconnectArduino = useCallback(() => { void serial.disconnect(); }, [serial]);
  const onVolumeChange = useCallback((v: number) => { audioEngine.setVolume(v); setVolume(v); }, []);

  const onPlay = useCallback(() => {
    if (store.getSnapshot().phase === GameState.TURNOVER) store.start();
    else setIsPickerOpen(true);
  }, [store]);
  const onPick = useCallback((mode: GameMode) => { setIsPickerOpen(false); store.start(mode); }, [store]);
  const simulateScore = useCallback(() => mock.simulateScore(), [mock]);
  const toggleCalibration = useCallback(() => setIsCalibrating(previous => !previous), []);
  const toggleMute = useCallback(() => setIsMuted(audioEngine.toggleMute()), []);
  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    else void document.documentElement.requestFullscreen().catch(() => {});
  }, []);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isSettingsOpen || isPickerOpen) return;
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || isInteractiveTarget(event.target, false)) return;
      switch (event.code) {
        case 'KeyA': connectArduino(); break;
        case 'KeyC': toggleCalibration(); break;
        case 'KeyM': toggleMute(); break;
        case 'KeyF': toggleFullscreen(); break;
        case 'KeyP': event.preventDefault(); store.togglePause(); break;
        case 'Escape': setIsCalibrating(false); break;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [store, isSettingsOpen, isPickerOpen, connectArduino, toggleCalibration, toggleMute, toggleFullscreen]);

  const handleCalibrationChange = useCallback((updated: HoopCalibration) => {
    setCalibration(updated);
    ScoreStorageService.saveCalibration(updated);
  }, []);
  const handleSaveScore = (initials: string) => {
    const current = store.getSnapshot();
    if (current.phase !== GameState.GAMEOVER || savedSession.current === current.sessionId) return;
    ScoreStorageService.addHighScore(initials, current.score, ROUND_DURATION_MS / 1000,
      current.maxStreak);
    savedSession.current = current.sessionId;
    setSaveRevision(revision => revision + 1);
  };

  return <main className="relative w-screen h-screen overflow-hidden bg-black select-none flex flex-col justify-between font-court">
    <CourtBackground energy={courtEnergy} paused={session.phase !== GameState.PLAYING} />
    <StreakBorder energy={courtEnergy} paused={session.phase !== GameState.PLAYING} />
    <BasketFeedback key={session.sessionId} calibration={calibration} feedback={session.feedback} phase={session.phase} />
    <ScoreboardHUD
      score={session.score} timeRemaining={session.timeRemaining} roundDuration={ROUND_DURATION_MS / 1000}
      streak={session.streak} gameState={session.phase} countdownValue={session.countdownValue}
      highScore={highScores[0] || null}
      player={session.mode === 'duel' && session.phase !== GameState.IDLE ? (session.turn === 1 ? 'P1' : 'P2') : null}
      toBeat={session.mode === 'duel' && session.phase !== GameState.GAMEOVER ? session.p1Score : null}
    />
    <HoopPlaceholder key={session.sessionId} calibration={calibration} gameState={session.phase}
      scoreFeedback={session.feedback} onCalibrationChange={handleCalibrationChange}
      isCalibrating={isCalibrating} onManualScoreClick={simulateScore} />
    <Dock phase={session.phase} mode={session.mode} onPlay={onPlay} onStop={store.reset}
      onTogglePause={store.togglePause} onOpenSettings={() => setIsSettingsOpen(true)}
      onResetScore={store.resetScore} />
    <ModePicker open={isPickerOpen} onClose={() => setIsPickerOpen(false)} onPick={onPick} />
    <SettingsModal open={isSettingsOpen} onClose={() => setIsSettingsOpen(false)}
      volume={volume} onVolumeChange={onVolumeChange} isMuted={isMuted} onToggleMute={toggleMute}
      serialStatus={serialStatus} onConnect={connectArduino} onDisconnect={disconnectArduino}
      onOpenCalibration={() => { setIsSettingsOpen(false); setIsCalibrating(true); }} />
    {isCalibrating && <CalibrationControls calibration={calibration} onChange={handleCalibrationChange}
      onClose={() => setIsCalibrating(false)} onReset={() => handleCalibrationChange(DEFAULT_CALIBRATION)} />}
    {session.phase === GameState.GAMEOVER && <GameOverModal
      score={session.score} streak={session.maxStreak} basketsMade={session.basketsMade}
      roundDuration={ROUND_DURATION_MS / 1000} highScores={highScores}
      isNewHighScore={isNewHighScore}
      onSaveScore={handleSaveScore} onPlayAgain={() => store.start()}
      duel={session.mode === 'duel' ? { p1: session.p1Score ?? 0, p2: session.score } : null}
      onExportScores={ScoreStorageService.exportScoresAsJSON} />}
  </main>;
}
