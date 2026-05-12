/**
 * Certifications — Certifications section with add/remove entries.
 */

import { Award, Plus, Trash2 } from 'lucide-react';
import { useResume } from '../../context/ResumeContext';
import { generateId } from '../../utils/formatHelpers';
import SectionCard from '../ui/SectionCard';
import Input from '../ui/Input';
import Button from '../ui/Button';

const createEmptyCertification = () => ({
  id: generateId(),
  name: '',
  issuer: '',
  date: '',
  url: '',
});

const Certifications = () => {
  const { state, dispatch } = useResume();
  const { certifications } = state;

  const addEntry = () => {
    dispatch({
      type: 'ADD_ITEM',
      section: 'certifications',
      item: createEmptyCertification(),
    });
  };

  const updateEntry = (id, updates) => {
    dispatch({ type: 'UPDATE_ITEM', section: 'certifications', id, updates });
  };

  const removeEntry = (id) => {
    dispatch({ type: 'REMOVE_ITEM', section: 'certifications', id });
  };

  return (
    <SectionCard
      id="section-certifications"
      title="Certifications"
      description="Spell out the full credential, then add the abbreviation in brackets — e.g. Certified Public Accountant (CPA)."
      icon={Award}
      badge={certifications.length || null}
      isCompleted={certifications.some((c) => c.name)}
      defaultOpen={false}
    >
      {certifications.length === 0 ? (
        <div className="empty-state-box">
          <div className="empty-state-icon" aria-hidden="true">
            <Award size={20} />
          </div>
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>
              No certifications added yet
            </p>
            <p className="text-xs mt-1" style={{ color: 'var(--color-text-tertiary)' }}>
              Add industry certifications relevant to your target role.
            </p>
          </div>
          <Button size="sm" variant="primary" icon={Plus} onClick={addEntry}>
            Add Certification
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {certifications.map((entry, index) => (
            <div
              key={entry.id}
              className="relative p-5 rounded-lg transition-colors"
              style={{
                background: 'var(--color-bg-primary)',
                border: '1px solid var(--color-border-default)',
              }}
            >
              <div className="flex items-center justify-between mb-4 pb-3 border-b" style={{ borderColor: 'var(--color-border-subtle)' }}>
                <span
                  className="text-sm font-semibold"
                  style={{ color: 'var(--color-text-primary)' }}
                >
                  Certification {index + 1}
                </span>
                <Button
                  size="xs"
                  variant="ghost"
                  icon={Trash2}
                  onClick={() => removeEntry(entry.id)}
                  style={{ color: 'var(--color-text-muted)' }}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  id={`cert-name-${entry.id}`}
                  label="Certification Name"
                  value={entry.name}
                  onChange={(v) => updateEntry(entry.id, { name: v })}
                  placeholder="AWS Solutions Architect"
                />
                <Input
                  id={`cert-issuer-${entry.id}`}
                  label="Issuing Organization"
                  value={entry.issuer}
                  onChange={(v) => updateEntry(entry.id, { issuer: v })}
                  placeholder="Amazon Web Services"
                />
                <Input
                  id={`cert-date-${entry.id}`}
                  label="Date Earned"
                  type="month"
                  value={entry.date}
                  onChange={(v) => updateEntry(entry.id, { date: v })}
                />
                <Input
                  id={`cert-url-${entry.id}`}
                  label="Credential URL (Optional)"
                  value={entry.url}
                  onChange={(v) => updateEntry(entry.id, { url: v })}
                  placeholder="https://credly.com/..."
                />
              </div>
            </div>
          ))}
          
          <div className="pt-2">
            <Button variant="secondary" icon={Plus} onClick={addEntry} className="w-full">
              Add Another Certification
            </Button>
          </div>
        </div>
      )}
    </SectionCard>
  );
};

export default Certifications;
