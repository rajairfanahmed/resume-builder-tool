/**
 * Projects — Personal projects section with add/remove entries.
 * Each entry: name, URL, description, bullet points.
 */

import { FolderGit2, Plus, Trash2, GripVertical } from 'lucide-react';
import { useResume } from '../../context/ResumeContext';
import { generateId } from '../../utils/formatHelpers';
import SectionCard from '../ui/SectionCard';
import Input from '../ui/Input';
import Button from '../ui/Button';

const createEmptyProject = () => ({
  id: generateId(),
  name: '',
  url: '',
  description: '',
  bullets: [''],
});

const Projects = () => {
  const { state, dispatch } = useResume();
  const { projects } = state;

  const addEntry = () => {
    dispatch({ type: 'ADD_ITEM', section: 'projects', item: createEmptyProject() });
  };

  const updateEntry = (id, updates) => {
    dispatch({ type: 'UPDATE_ITEM', section: 'projects', id, updates });
  };

  const removeEntry = (id) => {
    dispatch({ type: 'REMOVE_ITEM', section: 'projects', id });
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

  return (
    <SectionCard
      id="section-projects"
      title="Projects"
      description="Showcase work that demonstrates the skills in the job description. Add outcomes, not just tech."
      icon={FolderGit2}
      badge={projects.length || null}
      isCompleted={projects.some((p) => p.name)}
    >
      {projects.length === 0 ? (
        <div className="empty-state-box">
          <div className="empty-state-icon" aria-hidden="true">
            <FolderGit2 size={20} />
          </div>
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>
              No projects added yet
            </p>
            <p className="text-xs mt-1" style={{ color: 'var(--color-text-tertiary)' }}>
              Add a personal, freelance, or open-source project with a measurable outcome.
            </p>
          </div>
          <Button size="sm" variant="primary" icon={Plus} onClick={addEntry}>
            Add Project
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {projects.map((entry, index) => (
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
                    Project {index + 1}
                  </span>
                </div>
                <Button
                  size="xs"
                  variant="ghost"
                  icon={Trash2}
                  onClick={() => removeEntry(entry.id)}
                  title="Remove this project"
                  style={{ color: 'var(--color-text-muted)' }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  id={`proj-name-${entry.id}`}
                  label="Project Name"
                  value={entry.name}
                  onChange={(v) => updateEntry(entry.id, { name: v })}
                  placeholder="E-Commerce Platform"
                  required
                />
                <Input
                  id={`proj-url-${entry.id}`}
                  label="URL (Optional)"
                  value={entry.url}
                  onChange={(v) => updateEntry(entry.id, { url: v })}
                  placeholder="github.com/johndoe/project"
                />
              </div>

              <div className="mt-4">
                <Input
                  id={`proj-desc-${entry.id}`}
                  label="Brief Description"
                  value={entry.description}
                  onChange={(v) => updateEntry(entry.id, { description: v })}
                  placeholder="Built a full-stack e-commerce platform using React, Node.js, and PostgreSQL"
                />
              </div>

              {/* Bullet points */}
              <div className="mt-6">
                <div className="flex items-center justify-between mb-3">
                  <span
                    className="text-sm font-medium"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    Key Details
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
                  {entry.bullets.map((bullet, bIdx) => (
                    <div key={bIdx} className="flex gap-2 items-start">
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
                        placeholder="Implemented user authentication with JWT, supporting 10K+ concurrent users..."
                        className="input-base flex-1 resize-y min-h-[3rem]"
                        rows="2"
                      />
                      {entry.bullets.length > 1 && (
                        <Button
                          size="xs"
                          variant="ghost"
                          icon={Trash2}
                          onClick={() => removeBullet(entry.id, entry.bullets, bIdx)}
                          className="mt-1 shrink-0"
                          title="Remove bullet"
                          style={{ color: 'var(--color-text-muted)' }}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
          
          <div className="pt-2">
            <Button variant="secondary" icon={Plus} onClick={addEntry} className="w-full">
              Add Another Project
            </Button>
          </div>
        </div>
      )}
    </SectionCard>
  );
};

export default Projects;
