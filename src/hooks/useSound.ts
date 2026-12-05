import { useCallback, useState } from 'react';
import { SoundEffectType } from '../types/investigation';
import { soundEngine } from '../utils/soundEngine';

export function useSound() {
  const [isMuted, setIsMuted] = useState<boolean>(() => soundEngine.isMuted());

  const playSound = useCallback((effect: SoundEffectType) => {
    soundEngine.play(effect);
  }, []);

  const toggleMute = useCallback(() => {
    const nextMuted = soundEngine.toggleMute();
    setIsMuted(nextMuted);
  }, []);

  return { isMuted, playSound, toggleMute };
}
