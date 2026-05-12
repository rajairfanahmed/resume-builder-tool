/**
 * Skills — Categorized skills section with polished chips and bulk paste.
 *
 * Behaviours:
 *  - Press Enter or click Add to insert a single chip.
 *  - Paste a comma/newline-separated string to split into multiple chips.
 *  - Click "Bulk paste" to open a textarea and add many chips at once.
 */

import { Wrench, Plus, Trash2, X, ClipboardPaste } from 'lucide-react';
import { useState } from 'react';
import { useResume } from '../../context/ResumeContext';
import { generateId } from '../../utils/formatHelpers';
import { splitCsvIntoSkills } from '../../utils/autoFixes';
import SectionCard from '../ui/SectionCard';
import Input from '../ui/Input';
import Button from '../ui/Button';

const createEmptySkillCategory = () => ({
  id: generateId(),
  category: '',
  items: [],
});

const Skills = () => {
  const { state, dispatch } = useResume();
  const { skills } = state;
  const [newSkills, setNewSkills] = useState({});
  const [bulkOpen, setBulkOpen] = useState({});
  const [bulkText, setBulkText] = useState({});

  const addCategory = () => {
    dispatch({ type: 'ADD_ITEM', section: 'skills', item: createEmptySkillCategory() });
  };

  const updateCategory = (id, updates) => {
    dispatch({ type: 'UPDATE_ITEM', section: 'skills', id, updates });
  };

  const removeCategory = (id) => {
    dispatch({ type: 'REMOVE_ITEM', section: 'skills', id });
  };

  const dedupedConcat = (existing, additions) => {
    const seen = new Set(existing.map((s) => s.toLowerCase()));
    const out = [...existing];
    for (const item of additions) {
      const key = item.toLowerCase();
      if (key && !seen.has(key)) {
        seen.add(key);
        out.push(item);
      }
    }
    return out;
  };

  const addSkillToCategory = (categoryId, items) => {
    const raw = (newSkills[categoryId] || '').trim();
    if (!raw) return;
    const additions = raw.includes(',') || raw.includes('\n')
      ? splitCsvIntoSkills(raw)
      : [raw];
    updateCategory(categoryId, { items: dedupedConcat(items, additions) });
    setNewSkills((prev) => ({ ...prev, [categoryId]: '' }));
  };

  const removeSkillFromCategory = (categoryId, items, skillIndex) => {
    updateCategory(categoryId, { items: items.filter((_, i) => i !== skillIndex) });
  };

  const handleSkillKeyDown = (e, categoryId, items) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSkillToCategory(categoryId, items);
    }
  };

  const handlePaste = (e, categoryId, items) => {
    const pasted = e.clipboardData?.getData('text') || '';
    if (pasted.includes(',') || pasted.includes('\n')) {
      e.preventDefault();
      const additions = splitCsvIntoSkills(pasted);
      if (additions.length) {
        updateCategory(categoryId, { items: dedupedConcat(items, additions) });
        setNewSkills((prev) => ({ ...prev, [categoryId]: '' }));
      }
    }
  };

  const commitBulk = (categoryId, items) => {
    const text = bulkText[categoryId] || '';
    const additions = splitCsvIntoSkills(text);
    if (additions.length) {
      updateCategory(categoryId, { items: dedupedConcat(items, additions) });
    }
    setBulkText((prev) => ({ ...prev, [categoryId]: '' }));
    setBulkOpen((prev) => ({ ...prev, [categoryId]: false }));
  };

  return (
    <SectionCard
      id="section-skills"
      title="Skills"
      description="Group skills by category. Be specific — write “Adobe Photoshop”, not “image-editing software”."
      icon={Wrench}
      badge={skills.length || null}
      isCompleted={skills.some((s) => s.category && s.items.length > 0)}
    >
      {skills.length === 0 ? (
        <div className="empty-state-box">
          <div className="empty-state-icon" aria-hidden="true">
            <Wrench size={20} />
          </div>
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>
              No skills added yet
            </p>
            <p className="text-xs mt-1" style={{ color: 'var(--color-text-tertiary)' }}>
              Start with categories like “Programming Languages”, “Frameworks”, or “Tools”.
            </p>
          </div>
          <Button size="sm" variant="primary" icon={Plus} onClick={addCategory}>
            Add Category
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {skills.map((cat) => (
            <div key={cat.id} className="skill-category-card">
              <div className="flex items-start gap-3 mb-4">
                <Input
                  id={`skill-cat-${cat.id}`}
                  label="Category Name"
                  value={cat.category}
                  onChange={(v) => updateCategory(cat.id, { category: v })}
                  placeholder="Programming Languages"
                  className="flex-1"
                />
                <Button
                  size="xs"
                  variant="ghost"
                  icon={Trash2}
                  onClick={() => removeCategory(cat.id)}
                  className="mt-6"
                  title="Remove category"
                  style={{ color: 'var(--color-text-muted)' }}
                />
              </div>

              {/* Chip well */}
              <div className="skill-chip-well">
                {cat.items.length === 0 && (
                  <span className="skill-chip-empty">
                    Type a skill below and press Enter to add
                  </span>
                )}
                {cat.items.map((skill, idx) => (
                  <span key={idx} className="skill-chip">
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkillFromCategory(cat.id, cat.items, idx)}
                      className="skill-chip-close"
                      title={`Remove ${skill}`}
                      aria-label={`Remove ${skill}`}
                    >
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>

              {/* Add input + bulk paste */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSkills[cat.id] || ''}
                  onChange={(e) =>
                    setNewSkills((prev) => ({ ...prev, [cat.id]: e.target.value }))
                  }
                  onKeyDown={(e) => handleSkillKeyDown(e, cat.id, cat.items)}
                  onPaste={(e) => handlePaste(e, cat.id, cat.items)}
                  placeholder="Type a skill, press Enter — or paste a comma-separated list"
                  className="input-base flex-1"
                />
                <Button
                  size="sm"
                  variant="secondary"
                  icon={Plus}
                  onClick={() => addSkillToCategory(cat.id, cat.items)}
                >
                  Add
                </Button>
              </div>

              <button
                type="button"
                className="bulk-paste-toggle"
                onClick={() => setBulkOpen((prev) => ({ ...prev, [cat.id]: !prev[cat.id] }))}
              >
                <ClipboardPaste size={12} />
                {bulkOpen[cat.id] ? 'Hide bulk paste' : 'Bulk paste (CSV / one per line)'}
              </button>

              {bulkOpen[cat.id] && (
                <div className="bulk-paste-wrap">
                  <textarea
                    className="input-base"
                    rows={3}
                    placeholder="React, TypeScript, GraphQL, AWS&#10;Or one skill per line"
                    value={bulkText[cat.id] || ''}
                    onChange={(e) => setBulkText((prev) => ({ ...prev, [cat.id]: e.target.value }))}
                  />
                  <Button size="sm" variant="primary" onClick={() => commitBulk(cat.id, cat.items)}>
                    Add all
                  </Button>
                </div>
              )}
            </div>
          ))}

          <div className="pt-2">
            <Button variant="secondary" icon={Plus} onClick={addCategory} className="w-full">
              Add Another Category
            </Button>
          </div>
        </div>
      )}
    </SectionCard>
  );
};

export default Skills;
