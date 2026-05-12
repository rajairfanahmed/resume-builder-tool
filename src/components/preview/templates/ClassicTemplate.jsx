/**
 * ClassicTemplate — the only resume layout shipped today.
 *
 * Single column, ATS-safe, with a user-controllable accent colour applied
 * to the name and section heading underlines.
 */

import { SECTION_ORDER } from '../../../constants/resumeDefaults';
import { buildRenderers } from './sharedSections';

const ClassicTemplate = ({ state }) => {
  const accentColor = state.settings.accentColor || '#1f3a5f';
  const r = buildRenderers({ state, accentColor });
  const order = SECTION_ORDER[state.settings.mode] || SECTION_ORDER.experienced;

  const map = {
    summary: r.renderSummary,
    experience: r.renderExperience,
    education: r.renderEducation,
    skills: r.renderSkills,
    projects: r.renderProjects,
    certifications: r.renderCertifications,
    languages: r.renderLanguages,
    accomplishments: r.renderAccomplishments,
  };

  return (
    <>
      {r.renderHeader()}
      {order.map((s) => {
        const fn = map[s];
        if (!fn) return null;
        return <div key={s}>{fn()}</div>;
      })}
    </>
  );
};

export default ClassicTemplate;
