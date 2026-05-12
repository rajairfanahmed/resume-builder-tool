/**
 * useATSScore — Hook that calculates ATS score reactively.
 */

import { useMemo } from 'react';
import { useResume } from '../context/ResumeContext';
import { calculateATSScore } from '../utils/atsRules';

export function useATSScore() {
  const { state } = useResume();

  const result = useMemo(() => calculateATSScore(state), [state]);

  return result;
}
