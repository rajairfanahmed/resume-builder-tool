/**
 * useKeywordMatch — Hook for keyword gap analysis.
 */

import { useMemo } from 'react';
import { useResume } from '../context/ResumeContext';
import { compareKeywords } from '../utils/keywordMatcher';

export function useKeywordMatch(jobDescription) {
  const { state } = useResume();

  const result = useMemo(() => {
    if (!jobDescription || !jobDescription.trim()) {
      return { matched: [], missing: [], matchPercentage: 0 };
    }
    return compareKeywords(jobDescription, state);
  }, [jobDescription, state]);

  return result;
}
