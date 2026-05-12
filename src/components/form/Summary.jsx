/**
 * Summary — Professional summary textarea with:
 *   - ATS-aware guidance
 *   - Live word / character / reading-time meter
 *   - "Write with AI" — streams a 3-4 sentence proposal the user can Accept
 */

import { useMemo, useRef, useState } from 'react';
import { FileText, Sparkles, Settings2 } from 'lucide-react';
import { useResume } from '../../context/ResumeContext';
import { useAISettings } from '../../hooks/useAISettings';
import { chatStream } from '../../utils/aiClient';
import { summaryPrompt } from '../../utils/aiPrompts';
import SectionCard from '../ui/SectionCard';
import TextArea from '../ui/TextArea';
import AIProposalCard from '../ai/AIProposalCard';

const wordCount = (s) => (s ? s.trim().split(/\s+/).filter(Boolean).length : 0);
const readingSeconds = (words) => Math.max(1, Math.round((words / 220) * 60)); // 220 wpm

const Summary = () => {
  const { state, dispatch } = useResume();
  const ai = useAISettings();

  const [proposal, setProposal] = useState(null); // { text, streaming, error }
  const abortRef = useRef(null);

  const words = useMemo(() => wordCount(state.summary), [state.summary]);
  const chars = state.summary.length;
  const secs = readingSeconds(words);

  const handleWrite = async () => {
    if (!ai.ready) return;
    abortRef.current?.abort();
    abortRef.current = new AbortController();

    setProposal({ text: '', streaming: true, error: null });

    const messages = summaryPrompt({
      targetTitle: state.personalInfo.targetTitle,
      mode: state.settings.mode,
      experience: state.experience,
      skills: state.skills,
      education: state.education,
    });

    try {
      await chatStream({
        settings: ai.settings,
        messages,
        signal: abortRef.current.signal,
        temperature: 0.5,
        maxTokens: 280,
        onToken: (_, full) => setProposal({ text: full.trim(), streaming: true, error: null }),
      });
      setProposal((p) => p && { ...p, streaming: false });
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setProposal({ text: '', streaming: false, error: err?.message || 'AI request failed' });
    }
  };

  const handleAccept = (text) => {
    dispatch({ type: 'SET_SUMMARY', value: text });
    setProposal(null);
  };

  const handleReject = () => {
    abortRef.current?.abort();
    setProposal(null);
  };

  return (
    <SectionCard
      id="section-summary"
      title="Professional Summary"
      description="2–3 sentences that mirror the language of your target role. Highlight value and measurable wins."
      icon={FileText}
      isCompleted={state.summary.trim().length >= 50}
    >
      <div className="summary-toolbar">
        <div className="summary-meta" aria-live="polite">
          <span><strong>{words}</strong> words</span>
          <span className="summary-meta-dot" aria-hidden="true" />
          <span><strong>{chars}</strong> chars</span>
          <span className="summary-meta-dot" aria-hidden="true" />
          <span><strong>{secs}s</strong> read</span>
          {words > 0 && words < 30 && (
            <span style={{ color: 'var(--color-warning)', fontWeight: 600 }}>· too short</span>
          )}
          {words > 90 && (
            <span style={{ color: 'var(--color-warning)', fontWeight: 600 }}>· trim to ≤90 words</span>
          )}
        </div>
        {ai.ready ? (
          <button
            type="button"
            className="ai-trigger"
            onClick={handleWrite}
            disabled={proposal?.streaming}
            title="Generate a draft from your target role + experience"
          >
            <Sparkles size={11} />
            {proposal?.streaming ? 'Writing…' : state.summary ? 'Rewrite with AI' : 'Write with AI'}
          </button>
        ) : (
          <button
            type="button"
            className="ai-off-hint"
            onClick={() => document.querySelector('.ai-header-btn')?.click()}
            title="Connect your AI key to enable Write with AI"
          >
            <Settings2 size={11} />
            Connect AI to auto-draft
          </button>
        )}
      </div>

      <TextArea
        id="summary-text"
        value={state.summary}
        onChange={(value) => dispatch({ type: 'SET_SUMMARY', value })}
        placeholder="Results-driven software engineer with 5+ years of experience building scalable web applications. Proficient in React, Node.js, and cloud technologies. Led teams of 3-5 engineers to deliver products used by 100K+ users."
        rows={4}
        maxLength={500}
        hint="Tip: weave in 2–3 keywords from the job description and one measurable achievement."
      />

      {proposal && (
        <AIProposalCard
          title="AI-drafted summary"
          original={state.summary || null}
          text={proposal.text}
          streaming={proposal.streaming}
          error={proposal.error}
          onAccept={handleAccept}
          onReject={handleReject}
          onRegenerate={handleWrite}
        />
      )}
    </SectionCard>
  );
};

export default Summary;
