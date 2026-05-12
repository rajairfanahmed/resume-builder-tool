/**
 * Languages — Languages section with proficiency level.
 */

import { Globe2, Plus, Trash2 } from 'lucide-react';
import { useResume } from '../../context/ResumeContext';
import { generateId } from '../../utils/formatHelpers';
import { PROFICIENCY_LEVELS } from '../../constants/resumeDefaults';
import SectionCard from '../ui/SectionCard';
import Input from '../ui/Input';
import Button from '../ui/Button';

const createEmptyLanguage = () => ({
  id: generateId(),
  language: '',
  proficiency: 'Intermediate',
});

const Languages = () => {
  const { state, dispatch } = useResume();
  const { languages } = state;

  const addEntry = () => {
    dispatch({ type: 'ADD_ITEM', section: 'languages', item: createEmptyLanguage() });
  };

  const updateEntry = (id, updates) => {
    dispatch({ type: 'UPDATE_ITEM', section: 'languages', id, updates });
  };

  const removeEntry = (id) => {
    dispatch({ type: 'REMOVE_ITEM', section: 'languages', id });
  };

  return (
    <SectionCard
      id="section-languages"
      title="Languages"
      description="Add languages relevant to the role. Use standard proficiency labels (Native, Fluent, etc.)."
      icon={Globe2}
      badge={languages.length || null}
      isCompleted={languages.some((l) => l.language)}
      defaultOpen={false}
    >
      {languages.length === 0 ? (
        <div className="empty-state-box">
          <div className="empty-state-icon" aria-hidden="true">
            <Globe2 size={20} />
          </div>
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>
              No languages added yet
            </p>
            <p className="text-xs mt-1" style={{ color: 'var(--color-text-tertiary)' }}>
              Optional — useful for roles that mention language requirements.
            </p>
          </div>
          <Button size="sm" variant="primary" icon={Plus} onClick={addEntry}>
            Add Language
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {languages.map((entry, index) => (
            <div
              key={entry.id}
              className="flex items-end gap-3 p-4 rounded-lg transition-colors"
              style={{
                background: 'var(--color-bg-primary)',
                border: '1px solid var(--color-border-default)',
              }}
            >
              <Input
                id={`lang-name-${entry.id}`}
                label="Language"
                value={entry.language}
                onChange={(v) => updateEntry(entry.id, { language: v })}
                placeholder="English"
                className="flex-1"
              />
              <div className="flex flex-col gap-1.5 flex-1">
                <label
                  htmlFor={`lang-prof-${entry.id}`}
                  className="text-sm font-medium"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  Proficiency
                </label>
                <select
                  id={`lang-prof-${entry.id}`}
                  value={entry.proficiency}
                  onChange={(e) => updateEntry(entry.id, { proficiency: e.target.value })}
                  className="input-base"
                >
                  {PROFICIENCY_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </div>
              <Button
                size="sm"
                variant="ghost"
                icon={Trash2}
                onClick={() => removeEntry(entry.id)}
                title="Remove language"
                style={{ color: 'var(--color-text-muted)' }}
              />
            </div>
          ))}
          
          <div className="pt-2">
            <Button variant="secondary" icon={Plus} onClick={addEntry} className="w-full">
              Add Another Language
            </Button>
          </div>
        </div>
      )}
    </SectionCard>
  );
};

export default Languages;
