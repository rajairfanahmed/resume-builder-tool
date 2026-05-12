/**
 * Accomplishments — Notable accomplishments section.
 *
 * Each entry has an optional Title (renders as a Key Achievement card in
 * Modern Showcase) and a description.
 */

import { Trophy, Plus, Trash2 } from 'lucide-react';
import { useResume } from '../../context/ResumeContext';
import { generateId } from '../../utils/formatHelpers';
import SectionCard from '../ui/SectionCard';
import Button from '../ui/Button';
import Input from '../ui/Input';

const createEmptyAccomplishment = () => ({
  id: generateId(),
  title: '',
  text: '',
});

const Accomplishments = () => {
  const { state, dispatch } = useResume();
  const { accomplishments } = state;

  const addEntry = () => {
    dispatch({
      type: 'ADD_ITEM',
      section: 'accomplishments',
      item: createEmptyAccomplishment(),
    });
  };

  const updateEntry = (id, updates) => {
    dispatch({ type: 'UPDATE_ITEM', section: 'accomplishments', id, updates });
  };

  const removeEntry = (id) => {
    dispatch({ type: 'REMOVE_ITEM', section: 'accomplishments', id });
  };

  return (
    <SectionCard
      id="section-accomplishments"
      title="Awards & Accomplishments"
      description="Highlight awards, talks, hackathon wins, or recognitions that reinforce your value."
      icon={Trophy}
      badge={accomplishments.length || null}
      isCompleted={accomplishments.some((a) => (a.text || '').trim())}
      defaultOpen={false}
    >
      {accomplishments.length === 0 ? (
        <div className="empty-state-box">
          <div className="empty-state-icon" aria-hidden="true">
            <Trophy size={20} />
          </div>
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>
              No awards added yet
            </p>
            <p className="text-xs mt-1" style={{ color: 'var(--color-text-tertiary)' }}>
              Optional — add wins that reinforce your story (awards, talks, hackathons).
              Add a <strong>title</strong> too if you want Modern templates to render this as a Key Achievement card.
            </p>
          </div>
          <Button size="sm" variant="primary" icon={Plus} onClick={addEntry}>
            Add Accomplishment
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {accomplishments.map((entry, idx) => (
            <div key={entry.id} className="accomplishment-row">
              <div className="accomplishment-grid">
                <Input
                  id={`acc-title-${entry.id}`}
                  label="Title (optional)"
                  value={entry.title || ''}
                  onChange={(value) => updateEntry(entry.id, { title: value })}
                  placeholder="Optimized Website Speed"
                  hint={idx === 0 ? 'Used by Modern templates as a Key Achievement card title.' : undefined}
                />
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor={`acc-text-${entry.id}`}
                    className="text-sm font-medium"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    Description
                  </label>
                  <textarea
                    id={`acc-text-${entry.id}`}
                    value={entry.text}
                    onChange={(e) => updateEntry(entry.id, { text: e.target.value })}
                    placeholder="Cut average page load from 3.4s to 1.1s for 200K+ monthly users."
                    className="input-base resize-y min-h-[3rem]"
                    rows="2"
                  />
                </div>
              </div>
              <Button
                size="sm"
                variant="ghost"
                icon={Trash2}
                onClick={() => removeEntry(entry.id)}
                className="accomplishment-remove"
                title="Remove accomplishment"
                style={{ color: 'var(--color-text-muted)' }}
              />
            </div>
          ))}

          <div className="pt-2">
            <Button variant="secondary" icon={Plus} onClick={addEntry} className="w-full">
              Add Another Accomplishment
            </Button>
          </div>
        </div>
      )}
    </SectionCard>
  );
};

export default Accomplishments;
