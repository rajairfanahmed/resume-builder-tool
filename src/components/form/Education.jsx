/**
 * Education — Education section with add/remove entries.
 * Each entry: school, degree, field, location, graduation date, GPA.
 */

import { GraduationCap, Plus, Trash2, GripVertical } from 'lucide-react';
import { useResume } from '../../context/ResumeContext';
import { generateId } from '../../utils/formatHelpers';
import SectionCard from '../ui/SectionCard';
import Input from '../ui/Input';
import Button from '../ui/Button';

const createEmptyEducation = () => ({
  id: generateId(),
  school: '',
  degree: '',
  field: '',
  location: '',
  graduationDate: '',
  gpa: '',
});

const Education = () => {
  const { state, dispatch } = useResume();
  const { education } = state;

  const addEntry = () => {
    dispatch({ type: 'ADD_ITEM', section: 'education', item: createEmptyEducation() });
  };

  const updateEntry = (id, updates) => {
    dispatch({ type: 'UPDATE_ITEM', section: 'education', id, updates });
  };

  const removeEntry = (id) => {
    dispatch({ type: 'REMOVE_ITEM', section: 'education', id });
  };

  return (
    <SectionCard
      id="section-education"
      title="Education"
      description="Use spelled-out degree names and MM/YYYY graduation dates so ATS can match degree requirements."
      icon={GraduationCap}
      badge={education.length || null}
      isCompleted={education.some((e) => e.degree && e.school)}
    >
      {education.length === 0 ? (
        <div className="empty-state-box">
          <div className="empty-state-icon" aria-hidden="true">
            <GraduationCap size={20} />
          </div>
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>
              No education added yet
            </p>
            <p className="text-xs mt-1" style={{ color: 'var(--color-text-tertiary)' }}>
              Add your degree, bootcamp, or relevant coursework.
            </p>
          </div>
          <Button size="sm" variant="primary" icon={Plus} onClick={addEntry}>
            Add Education
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {education.map((entry, index) => (
            <div
              key={entry.id}
              className="relative p-5 rounded-lg transition-colors"
              style={{
                background: 'var(--color-bg-primary)',
                border: '1px solid var(--color-border-default)',
              }}
            >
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
                    Education {index + 1}
                  </span>
                </div>
                <Button
                  size="xs"
                  variant="ghost"
                  icon={Trash2}
                  onClick={() => removeEntry(entry.id)}
                  title="Remove this education"
                  style={{ color: 'var(--color-text-muted)' }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  id={`edu-degree-${entry.id}`}
                  label="Degree"
                  value={entry.degree}
                  onChange={(v) => updateEntry(entry.id, { degree: v })}
                  placeholder="Bachelor of Science"
                  required
                />
                <Input
                  id={`edu-field-${entry.id}`}
                  label="Field of Study"
                  value={entry.field}
                  onChange={(v) => updateEntry(entry.id, { field: v })}
                  placeholder="Computer Science"
                  required
                />
                <Input
                  id={`edu-school-${entry.id}`}
                  label="School / University"
                  value={entry.school}
                  onChange={(v) => updateEntry(entry.id, { school: v })}
                  placeholder="Stanford University"
                  required
                />
                <Input
                  id={`edu-location-${entry.id}`}
                  label="Location"
                  value={entry.location}
                  onChange={(v) => updateEntry(entry.id, { location: v })}
                  placeholder="Stanford, CA"
                />
                <Input
                  id={`edu-graduation-${entry.id}`}
                  label="Graduation Date"
                  type="month"
                  value={entry.graduationDate}
                  onChange={(v) => updateEntry(entry.id, { graduationDate: v })}
                />
                <Input
                  id={`edu-gpa-${entry.id}`}
                  label="GPA (Optional)"
                  value={entry.gpa}
                  onChange={(v) => updateEntry(entry.id, { gpa: v })}
                  placeholder="3.8 / 4.0"
                />
              </div>
            </div>
          ))}
          
          <div className="pt-2">
            <Button variant="secondary" icon={Plus} onClick={addEntry} className="w-full">
              Add Another Education
            </Button>
          </div>
        </div>
      )}
    </SectionCard>
  );
};

export default Education;
