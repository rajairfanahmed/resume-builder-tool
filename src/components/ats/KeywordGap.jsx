/**
 * KeywordGap — Job-description tailoring panel.
 *
 * Features
 *   - Match % vs JD, kept in sync with the Tailoring ATS category
 *   - Matched chips and missing chips
 *   - One-click "Add missing keywords to Skills" → creates / updates a
 *     "Job-relevant skills" category
 *   - Bullet scaffolds — copy-ready scaffolds users can paste into a bullet
 *   - Per-experience match summary so users can see which role is weak
 */

import { useRef, useState } from 'react';
import {
  Search, CheckCircle2, XCircle, Target, Lightbulb,
  Plus, Copy, Check, BarChart3, Sparkles, Settings2,
} from 'lucide-react';
import { useResume } from '../../context/ResumeContext';
import { useAISettings } from '../../hooks/useAISettings';
import { chatStream } from '../../utils/aiClient';
import { tailoredBulletPrompt } from '../../utils/aiPrompts';
import { compareKeywords, extractKeywords } from '../../utils/keywordMatcher';
import { buildBulletScaffolds, buildSkillsCategoryFromKeywords } from '../../utils/tailorSuggestions';
import { generateId } from '../../utils/formatHelpers';
import AIProposalCard from '../ai/AIProposalCard';

const KeywordGap = () => {
  const { state, dispatch } = useResume();
  const ai = useAISettings();
  const jobDescription = state.jobDescription || '';
  const [copiedScaffold, setCopiedScaffold] = useState(null);
  /* AI tailoring state: { keyword, text, streaming, error } */
  const [aiTailor, setAiTailor] = useState(null);
  const aiAbortRef = useRef(null);

  const result = jobDescription.trim()
    ? compareKeywords(jobDescription, state)
    : { matched: [], missing: [], matchPercentage: 0 };

  const { matched, missing, matchPercentage } = result;
  const hasInput = jobDescription.trim().length > 0;

  const setJD = (value) => dispatch({ type: 'SET_JOB_DESCRIPTION', value });

  const addMissingToSkills = () => {
    const toAdd = buildSkillsCategoryFromKeywords(missing, 14);
    if (toAdd.length === 0) return;

    const existing = state.skills.find((s) => s.category === 'Job-relevant skills');
    if (existing) {
      const merged = Array.from(new Set([...existing.items, ...toAdd]));
      dispatch({ type: 'UPDATE_ITEM', section: 'skills', id: existing.id, updates: { items: merged } });
    } else {
      dispatch({
        type: 'ADD_ITEM',
        section: 'skills',
        item: { id: generateId(), category: 'Job-relevant skills', items: toAdd },
      });
    }
  };

  /* Per-experience match — small heuristic: ratio of JD keywords that
     appear in the title+bullets of each role. */
  const perExperience = (() => {
    if (!hasInput) return [];
    const jdKws = [...extractKeywords(jobDescription).keys()];
    return state.experience.map((exp) => {
      const text = [exp.title, exp.company, ...(exp.bullets || [])].join(' ').toLowerCase();
      const hits = jdKws.filter((k) => text.includes(k));
      return {
        id: exp.id,
        title: exp.title || 'Untitled role',
        company: exp.company || '',
        used: hits.length,
        total: jdKws.length,
        pct: jdKws.length === 0 ? 0 : Math.round((hits.length / jdKws.length) * 100),
      };
    });
  })();

  const scaffolds = hasInput ? buildBulletScaffolds(missing, state.personalInfo.targetTitle) : [];

  const copyScaffold = (text, key) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text);
      setCopiedScaffold(key);
      setTimeout(() => setCopiedScaffold(null), 1400);
    }
  };

  const openSettings = () => document.querySelector('.ai-header-btn')?.click();

  const tailorWithAI = async (keyword) => {
    if (!ai.ready) { openSettings(); return; }
    aiAbortRef.current?.abort();
    aiAbortRef.current = new AbortController();
    setAiTailor({ keyword, text: '', streaming: true, error: null });

    const mostRecent = state.experience[0] || {};
    const messages = tailoredBulletPrompt({
      keyword,
      role: mostRecent.title,
      company: mostRecent.company,
      targetTitle: state.personalInfo.targetTitle,
      jobDescription,
    });

    try {
      await chatStream({
        settings: ai.settings,
        messages,
        signal: aiAbortRef.current.signal,
        temperature: 0.5,
        maxTokens: 200,
        onToken: (_, full) =>
          setAiTailor((t) => (t && t.keyword === keyword ? { ...t, text: full.trim() } : t)),
      });
      setAiTailor((t) => (t && t.keyword === keyword ? { ...t, streaming: false } : t));
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setAiTailor((t) =>
        t && t.keyword === keyword
          ? { ...t, streaming: false, error: err?.message || 'AI request failed' }
          : t,
      );
    }
  };

  const acceptTailor = (text) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text);
      setCopiedScaffold('ai');
      setTimeout(() => setCopiedScaffold(null), 1400);
    }
    setAiTailor(null);
  };

  return (
    <div className="clean-card overflow-hidden mb-6" id="section-keyword-gap">
      {/* Header */}
      <div className="px-5 py-4 flex items-center gap-3">
        <div
          className="flex items-center justify-center w-8 h-8 rounded-lg"
          style={{ background: 'var(--color-info-soft)', color: 'var(--color-info)' }}
        >
          <Target size={16} />
        </div>
        <div>
          <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
            Job Description Tailoring
          </h3>
          <p className="text-xs" style={{ color: 'var(--color-text-tertiary)' }}>
            Paste the job posting to tune your resume for this role.
          </p>
        </div>
      </div>

      <div className="px-5 pb-5" style={{ borderTop: '1px solid var(--color-border-subtle)' }}>
        <div className="pt-4">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-3" style={{ color: 'var(--color-text-muted)' }} />
            <textarea
              value={jobDescription}
              onChange={(e) => setJD(e.target.value)}
              placeholder="Paste the full job description here…"
              rows={4}
              className="input-base resize-y"
              style={{ paddingLeft: '2.25rem', minHeight: '5rem' }}
            />
          </div>
          {!hasInput && (
            <div className="mt-3 p-3 rounded-lg flex items-start gap-2" style={{ background: 'var(--color-warning-soft)' }}>
              <Lightbulb size={14} className="mt-0.5 shrink-0" style={{ color: 'var(--color-warning)' }} />
              <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                <strong>Tip:</strong> Customize each resume for the specific role. Most ATS systems use the JD as their dictionary.
              </p>
            </div>
          )}
        </div>

        {hasInput && (
          <div className="mt-4 animate-fade-in">
            {/* Match block */}
            <div
              className="flex items-center gap-3 p-3 rounded-lg mb-4"
              style={{
                background:
                  matchPercentage >= 75 ? 'var(--color-success-soft)' :
                  matchPercentage >= 50 ? 'var(--color-warning-soft)' :
                  'var(--color-error-soft)',
              }}
            >
              <span
                className="text-2xl font-bold"
                style={{
                  color:
                    matchPercentage >= 75 ? 'var(--color-success)' :
                    matchPercentage >= 50 ? 'var(--color-warning)' :
                    'var(--color-error)',
                }}
              >
                {matchPercentage}%
              </span>
              <div className="flex-1">
                <p className="text-xs font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                  Keyword Match {matchPercentage >= 75 ? '· Great' : matchPercentage >= 50 ? '· Improve' : '· Low'}
                </p>
                <p className="text-xs" style={{ color: 'var(--color-text-tertiary)' }}>
                  {matched.length} matched · {missing.length} missing · Target: 75%+
                </p>
              </div>
              {missing.length > 0 && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={addMissingToSkills}
                  title="Adds (or updates) a 'Job-relevant skills' category"
                >
                  <Plus size={14} />
                  Add to Skills
                </button>
              )}
            </div>

            {/* Per-experience match */}
            {perExperience.length > 0 && (
              <div className="kg-per-exp">
                <div className="kg-per-exp-head">
                  <BarChart3 size={12} />
                  <span>Match by experience</span>
                </div>
                <div className="kg-per-exp-list">
                  {perExperience.map((row) => (
                    <div key={row.id} className="kg-per-exp-row">
                      <span className="kg-per-exp-title">
                        {row.title}{row.company ? ` · ${row.company}` : ''}
                      </span>
                      <span className="kg-per-exp-stat">
                        {row.used} / {row.total} keywords <strong>({row.pct}%)</strong>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Matched */}
            {matched.length > 0 && (
              <div className="mb-4 mt-4">
                <div className="flex items-center gap-1.5 mb-2">
                  <CheckCircle2 size={12} style={{ color: 'var(--color-success)' }} />
                  <span className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                    Found in your resume ({matched.length})
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {matched.map((kw, i) => (
                    <span key={i} className="kg-chip kg-chip-matched">{kw}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Missing */}
            {missing.length > 0 && (
              <div>
                <div className="flex items-center gap-1.5 mb-2">
                  <XCircle size={12} style={{ color: 'var(--color-error)' }} />
                  <span className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                    Missing from your resume ({missing.length})
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {missing.map((kw, i) => (
                    ai.ready ? (
                      <button
                        key={i}
                        type="button"
                        className="kg-chip kg-chip-missing"
                        onClick={() => tailorWithAI(kw)}
                        title={`Generate a tailored bullet for "${kw}"`}
                        style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 3 }}
                      >
                        <Sparkles size={9} />
                        {kw}
                      </button>
                    ) : (
                      <span key={i} className="kg-chip kg-chip-missing">{kw}</span>
                    )
                  ))}
                </div>

                {ai.ready && !aiTailor && (
                  <p className="text-xs" style={{ color: 'var(--color-text-muted)', marginTop: -6, marginBottom: 12 }}>
                    Click any missing keyword to draft a tailored bullet with AI.
                  </p>
                )}

                {!ai.ready && (
                  <button
                    type="button"
                    className="ai-off-hint"
                    onClick={openSettings}
                    style={{ marginBottom: 12 }}
                  >
                    <Settings2 size={11} />
                    Connect AI to auto-draft tailored bullets
                  </button>
                )}

                {aiTailor && (
                  <AIProposalCard
                    title={`AI bullets for "${aiTailor.keyword}"`}
                    text={aiTailor.text}
                    streaming={aiTailor.streaming}
                    error={aiTailor.error}
                    onAccept={acceptTailor}
                    onReject={() => { aiAbortRef.current?.abort(); setAiTailor(null); }}
                    onRegenerate={() => tailorWithAI(aiTailor.keyword)}
                  />
                )}

                {/* Bullet scaffolds */}
                {scaffolds.length > 0 && (
                  <div className="kg-scaffolds">
                    <p className="kg-scaffolds-head">
                      <Lightbulb size={12} />
                      Bullet scaffolds — copy, then customize with your real impact
                    </p>
                    <ul className="kg-scaffolds-list">
                      {scaffolds.map((s, i) => (
                        <li key={i}>
                          <span className="kg-scaffolds-text">{s.template}</span>
                          <button
                            type="button"
                            className="kg-scaffolds-copy"
                            onClick={() => copyScaffold(s.template, `s-${i}`)}
                            title="Copy to clipboard"
                          >
                            {copiedScaffold === `s-${i}` ? <Check size={12} /> : <Copy size={12} />}
                            {copiedScaffold === `s-${i}` ? 'Copied' : 'Copy'}
                          </button>
                        </li>
                      ))}
                    </ul>
                    <p className="kg-scaffolds-note">
                      Tip: never claim work you didn't do. These templates remind you to add a real metric.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default KeywordGap;
