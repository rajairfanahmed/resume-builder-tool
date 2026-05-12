import { useCallback, useEffect, useState } from 'react';
import { isAIReady, loadAISettings, saveAISettings } from '../utils/aiSettings';

/**
 * Hook for reading/updating AI settings (BYOK key + base URL + model).
 *
 * Settings are stored under a separate localStorage key so resume Reset
 * does not wipe them.
 */
export function useAISettings() {
  const [settings, setSettings] = useState(() => loadAISettings());

  /* Persist on every change */
  useEffect(() => {
    saveAISettings(settings);
  }, [settings]);

  /* If another tab updates settings, mirror them here */
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'resumeforge.ai.v1') {
        setSettings(loadAISettings());
      }
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);

  const update = useCallback((patch) => {
    setSettings((s) => ({ ...s, ...patch }));
  }, []);

  return {
    settings,
    update,
    ready: isAIReady(settings),
  };
}
