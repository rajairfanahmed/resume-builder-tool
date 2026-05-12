/**
 * useLocalStoragePersistence
 *
 * Reads initial state from localStorage on mount (if present),
 * and saves the latest state on a debounced timer.
 *
 * Returns the lastSavedAt timestamp for the "Saved · 2s ago" indicator.
 */

import { useEffect, useRef, useState } from 'react';
import { normalizeResumeState } from '../constants/resumeDefaults';

const STORAGE_KEY = 'resumeforge.v1';
const SAVE_DEBOUNCE_MS = 300;

export function loadPersistedState() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return normalizeResumeState(parsed);
  } catch (e) {
    console.warn('[ResumeForge] Failed to load persisted state, ignoring.', e);
    return null;
  }
}

export function clearPersistedState() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem('resumeforge.onboarded');
  } catch {
    /* ignore */
  }
}

export function setOnboarded(value = true) {
  if (typeof window === 'undefined') return;
  try {
    if (value) window.localStorage.setItem('resumeforge.onboarded', '1');
    else window.localStorage.removeItem('resumeforge.onboarded');
  } catch {
    /* ignore */
  }
}

export function getOnboarded() {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem('resumeforge.onboarded') === '1';
  } catch {
    return false;
  }
}

export function useLocalStoragePersistence(state) {
  const [lastSavedAt, setLastSavedAt] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        setLastSavedAt(Date.now());
      } catch (e) {
        console.warn('[ResumeForge] Failed to save state.', e);
      }
    }, SAVE_DEBOUNCE_MS);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [state]);

  return lastSavedAt;
}

/* Small helper used by the "Saved · 2s ago" pill */
export function formatRelativeTime(ts) {
  if (!ts) return 'Not saved yet';
  const seconds = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (seconds < 5) return 'Saved · just now';
  if (seconds < 60) return `Saved · ${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `Saved · ${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  return `Saved · ${hours}h ago`;
}
