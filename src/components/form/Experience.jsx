/**
 * Experience — Work experience section with add/remove entries.
 * Each entry: company, title, location, date range, bullet points.
 */

import { useRef, useState } from 'react';
import { Briefcase, Plus, Trash2, GripVertical, Sparkles, Settings2 } from 'lucide-react';
import { useResume } from '../../context/ResumeContext';
import { useAISettings } from '../../hooks/useAISettings';
import { chatStream } from '../../utils/aiClient';
import { bulletImprovePrompt } from '../../utils/aiPrompts';
import { generateId } from '../../utils/formatHelpers';
import SectionCard from '../ui/SectionCard';
import Input from '../ui/Input';
import Button from '../ui/Button';
import AIProposalCard from '../ai/AIProposalCard';

const createEmptyExperience = () => ({
  id: generateId(),
  company: '',
  title: '',
  location: '',
  startDate: '',
  endDate: '',
  current: false,
  bullets: [''],
});

const Experience = () => {
  const { state, dispatch } = useResume();
  const ai = useAISettings();
  const { experience } = state;

  /* Active AI proposal: { key: "entryId:bulletIdx", text, streaming, error } */
  const [proposal, setProposal] = useState(null);
  const abortRef = useRef(null);

  const addEntry = () => {
    dispatch({ type: 'ADD_ITEM', section: 'experience', item: createEmptyExperience() });
  };

  const updateEntry = (id, updates) => {
    dispatch({ type: 'UPDATE_ITEM', section: 'experience', id, updates });
  };

  const removeEntry = (id) => {
    dispatch({ type: 'REMOVE_ITEM', section: 'experience', id });
  };

  const addBullet = (entryId, bullets) => {
    updateEntry(entryId, { bullets: [...bullets, ''] });
  };

  const updateBullet = (entryId, bullets, bulletIndex, value) => {
    const newBullets = [...bullets];
    newBullets[bulletIndex] = value;
    updateEntry(entryId, { bullets: newBullets });
  };

  const removeBullet = (entryId, bullets, bulletIndex) => {
    if (bullets.length <= 1) return;
    updateEntry(entryId, { bullets: bullets.filter((_, i) => i !== bulletIndex) });
  };

  const openSettings = () => document.querySelector('.ai-header-btn')?.click();

  const improveBullet = async (entry, bulletIdx) => {
    if (!ai.ready) { openSettings(); return; }
    const original = entry.bullets[bulletIdx] || '';
    if (!original.trim()) return;

    const key = `${entry.id}:${bulletIdx}`;
    abortRef.current?.abort();
    abortRef.current = new AbortController();
    setProposal({ key, original, text: '', streaming: true, error: null });

    const messages = bulletImprovePrompt({
      bullet: original,
      role: entry.title,
      company: entry.company,
      targetTitle: state.personalInfo.targetTitle,
    });

    try {
      await chatStream({
        settings: ai.settings,
        messages,
        signal: abortRef.current.signal,
        temperature: 0.4,
        maxTokens: 160,
        onToken: (_, full) => setProposal((p) => (p && p.key === key ? { ...p, text: full.trim() } : p)),
      });
      setProposal((p) => (p && p.key === key ? { ...p, streaming: false } : p));
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setProposal((p) => (p && p.key === key
        ? { ...p, streaming: false, error: err?.message || 'AI request failed' }
        : p));
    }
  };

  const acceptProposal = (entry, bulletIdx, text) => {
    updateBullet(entry.id, entry.bullets, bulletIdx, text);
    setProposal(null);
  };

  const rejectProposal = () => {
    abortRef.current?.abort();
    setProposal(null);
  };

  return (
    <SectionCard
      id="section-experience"
      title="Work Experience"
      description="List roles in reverse-chronological order. Use exact job titles and 2–4 measurable bullets per role."
      icon={Briefcase}
      badge={experience.length || null}
      isCompleted={experience.some((e) => e.title && e.company && (e.bullets || []).filter((b) => b.trim()).length >= 2)}
    >
      {experience.length === 0 ? (
        <div className="empty-state-box">
          <div className="empty-state-icon" aria-hidden="true">
            <Briefcase size={20} />
          </div>
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>
              No work experience added yet
            </p>
            <p className="text-xs mt-1" style={{ color: 'var(--color-text-tertiary)' }}>
              Add your most recent role to strengthen your resume.
            </p>
          </div>
          <Button size="sm" variant="primary" icon={Plus} onClick={addEntry}>
            Add Work Experience
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {experience.map((entry, index) => (
            <div
              key={entry.id}
              className="relative p-5 rounded-lg transition-colors"
              style={{
                background: 'var(--color-bg-primary)',
                border: '1px solid var(--color-border-default)',
              }}
            >
              {/* Entry header with drag handle and delete */}
              <div className="flex items-center justify-between mb-4 pb-3 border-b" style={{ borderColor: 'var(--color-border-subtle)' }}>
                <div className="flex items-center gap-2">
                  <GripVertical
                    size={16}
                    style={{ color: 'var(--color-text-muted)', cursor: 'grab' }}
                  />
                  <span
                    className="text-sm font-semibold"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    Experience {index + 1}
                  </span>
                </div>
                <Button
                  size="xs"
                  variant="ghost"
                  icon={Trash2}
                  onClick={() => removeEntry(entry.id)}
                  title="Remove this experience"
                  style={{ color: 'var(--color-text-muted)' }}
                />
              </div>

              {/* Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  id={`exp-title-${entry.id}`}
                  label="Job Title"
                  value={entry.title}
                  onChange={(v) => updateEntry(entry.id, { title: v })}
                  placeholder="Software Engineer"
                  required
                />
                <Input
                  id={`exp-company-${entry.id}`}
                  label="Company"
                  value={entry.company}
                  onChange={(v) => updateEntry(entry.id, { company: v })}
                  placeholder="Google"
                  required
                />
                <Input
                  id={`exp-location-${entry.id}`}
                  label="Location"
                  value={entry.location}
                  onChange={(v) => updateEntry(entry.id, { location: v })}
                  placeholder="Mountain View, CA"
                />
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    id={`exp-start-${entry.id}`}
                    label="Start Date"
                    type="month"
                    value={entry.startDate}
                    onChange={(v) => updateEntry(entry.id, { startDate: v })}
                  />
                  <div>
                    <Input
                      id={`exp-end-${entry.id}`}
                      label="End Date"
                      type="month"
                      value={entry.endDate}
                      onChange={(v) => updateEntry(entry.id, { endDate: v })}
                      disabled={entry.current}
                    />
                  </div>
                </div>
              </div>

              {/* Current checkbox */}
              <label
                className="flex items-center gap-2 mt-3 cursor-pointer text-sm select-none w-fit"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                <input
                  type="checkbox"
                  checked={entry.current}
                  onChange={(e) =>
                    updateEntry(entry.id, { current: e.target.checked, endDate: '' })
                  }
                  className="rounded"
                  style={{ accentColor: 'var(--color-accent-primary)', width: '16px', height: '16px' }}
                />
                I currently work here
              </label>

              {/* Bullet points */}
              <div className="mt-6">
                <div className="flex items-center justify-between mb-3">
                  <span
                    className="text-sm font-medium"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    Key Achievements / Responsibilities
                  </span>
                  <Button
                    size="xs"
                    variant="secondary"
                    icon={Plus}
                    onClick={() => addBullet(entry.id, entry.bullets)}
                  >
                    Add Bullet
                  </Button>
                </div>
                <div className="flex flex-col gap-3">
                  {entry.bullets.map((bullet, bIdx) => {
                    const isActive = proposal?.key === `${entry.id}:${bIdx}`;
                    return (
                      <div key={bIdx} className="flex flex-col gap-1">
                        <div className="flex gap-2 items-start">
                          <span
                            className="mt-2 text-lg select-none"
                            style={{ color: 'var(--color-text-muted)' }}
                          >
                            •
                          </span>
                          <textarea
                            value={bullet}
                            onChange={(e) =>
                              updateBullet(entry.id, entry.bullets, bIdx, e.target.value)
                            }
                            placeholder="Led the development of a microservices architecture, reducing deployment time by 40%..."
                            className="input-base flex-1 resize-y min-h-[3rem]"
                            rows="2"
                          />
                          <div className="flex flex-col gap-1 mt-1 shrink-0">
                            {ai.ready ? (
                              <button
                                type="button"
                                className="ai-trigger"
                                onClick={() => improveBullet(entry, bIdx)}
                                disabled={!bullet.trim() || (isActive && proposal?.streaming)}
                                title="Rewrite this bullet with a stronger verb + metric placeholder"
                              >
                                <Sparkles size={11} />
                                {isActive && proposal?.streaming ? 'Improving…' : 'Improve'}
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="ai-off-hint"
                                onClick={openSettings}
                                title="Connect your AI key to enable bullet improvements"
                              >
                                <Settings2 size={11} />
                                AI
                              </button>
                            )}
                            {entry.bullets.length > 1 && (
                              <Button
                                size="xs"
                                variant="ghost"
                                icon={Trash2}
                                onClick={() => removeBullet(entry.id, entry.bullets, bIdx)}
                                title="Remove bullet"
                                style={{ color: 'var(--color-text-muted)' }}
                              />
                            )}
                          </div>
                        </div>
                        {isActive && (
                          <div style={{ marginLeft: '1.5rem' }}>
                            <AIProposalCard
                              title="Improved bullet"
                              original={proposal.original}
                              text={proposal.text}
                              streaming={proposal.streaming}
                              error={proposal.error}
                              onAccept={(t) => acceptProposal(entry, bIdx, t)}
                              onReject={rejectProposal}
                              onRegenerate={() => improveBullet(entry, bIdx)}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                <p
                  className="text-xs mt-3"
                  style={{ color: 'var(--color-text-tertiary)', lineHeight: 1.45 }}
                >
                  <strong style={{ color: 'var(--color-text-secondary)' }}>ATS tip:</strong>{' '}
                  Start each bullet with an action verb (Led, Built, Designed) and add measurable
                  results (numbers, percentages, time saved). Weave in keywords from the job
                  description in context — don't just list them.
                </p>
              </div>
            </div>
          ))}
          
          <div className="pt-2">
            <Button variant="secondary" icon={Plus} onClick={addEntry} className="w-full">
              Add Another Experience
            </Button>
          </div>
        </div>
      )}
    </SectionCard>
  );
};

export default Experience;
