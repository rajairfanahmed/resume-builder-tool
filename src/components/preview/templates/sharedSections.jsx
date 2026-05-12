/**
 * Shared HTML section renderers used by the Classic resume template.
 *
 * Modeled on a clean, recruiter-friendly single-column layout:
 *   - Centered name with subtle accent colour
 *   - Italic target title under the name
 *   - Contact row with small inline icons, separated by " | "
 *   - Section headings: bold, sentence-case, with a thin full-width
 *     underline in the accent colour
 *   - Entries: bold company + role on left, dates right-aligned
 *   - Bullets prefixed with •, justified text
 */

import { Mail, Phone, MapPin, Link2, Globe } from 'lucide-react';
import { ATS_HEADINGS } from '../../../constants/resumeDefaults';
import { formatDate, formatDateRange } from '../../../utils/formatHelpers';

/* ------------------------------------------------------------------ */
/* Helpers                                                            */
/* ------------------------------------------------------------------ */

const stripProtocol = (url) =>
  (url || '').replace(/^https?:\/\//, '').replace(/\/$/, '');

const buildLinks = ({ linkedin, github, portfolio }) => {
  const links = [];
  if (linkedin) {
    links.push({
      icon: Link2,
      label: stripProtocol(linkedin),
      url: linkedin.startsWith('http') ? linkedin : `https://${linkedin}`,
    });
  }
  if (github) {
    links.push({
      icon: Link2,
      label: stripProtocol(github),
      url: github.startsWith('http') ? github : `https://${github}`,
    });
  }
  if (portfolio) {
    links.push({
      icon: Globe,
      label: stripProtocol(portfolio),
      url: portfolio.startsWith('http') ? portfolio : `https://${portfolio}`,
    });
  }
  return links;
};

/* ------------------------------------------------------------------ */
/* Renderer factory                                                   */
/* ------------------------------------------------------------------ */

export const buildRenderers = ({ state, accentColor }) => {
  const {
    personalInfo, summary, experience, education, skills,
    certifications, languages, projects, accomplishments,
  } = state;

  const headingStyle = accentColor
    ? { color: accentColor, borderBottomColor: accentColor }
    : undefined;

  const heading = (text) => (
    <div className="section-heading" style={headingStyle}>{text}</div>
  );

  /* ----- Header (name, target title, contact + links) ----- */
  const renderHeader = () => {
    const { name, targetTitle, email, phone, location } = personalInfo;
    if (!name && !email && !phone) return null;

    /* Contact items appear with small icons + are separated by " | ".
       We split into "personal" (phone/email/location) and "links" rows
       so URLs always wrap below contact info instead of overflowing. */
    const personal = [];
    if (phone)    personal.push({ icon: Phone, label: phone });
    if (email)    personal.push({ icon: Mail,  label: email, url: `mailto:${email}` });
    if (location) personal.push({ icon: MapPin, label: location });

    const links = buildLinks(personalInfo);

    const renderRow = (items) => (
      <div className="contact-row">
        {items.map((item, i) => {
          const Icon = item.icon;
          return (
            <span key={i} className="contact-row-item">
              {Icon && <Icon size={11} className="contact-row-icon" aria-hidden="true" />}
              {item.url
                ? <a href={item.url}>{item.label}</a>
                : <span>{item.label}</span>}
              {i < items.length - 1 && (
                <span className="contact-row-sep" aria-hidden="true">|</span>
              )}
            </span>
          );
        })}
      </div>
    );

    return (
      <div className="resume-header">
        {name && <h1 style={accentColor ? { color: accentColor } : undefined}>{name}</h1>}
        {targetTitle && (
          <div className="resume-target-title">{targetTitle}</div>
        )}
        {personal.length > 0 && renderRow(personal)}
        {links.length > 0 && renderRow(links)}
      </div>
    );
  };

  /* ----- Summary ----- */
  const renderSummary = () => {
    if (!summary) return null;
    return (
      <div>
        {heading(ATS_HEADINGS.summary)}
        <p style={{ textAlign: 'justify' }}>{summary}</p>
      </div>
    );
  };

  /* ----- Experience ----- */
  const renderExperience = () => {
    const filled = experience.filter((e) => e.title || e.company);
    if (filled.length === 0) return null;
    return (
      <div>
        {heading(ATS_HEADINGS.experience)}
        {filled.map((entry) => (
          <div key={entry.id} className="resume-entry">
            <div className="entry-header">
              <span className="entry-title">
                {entry.company}
                {entry.location && <span className="entry-location">, {entry.location}</span>}
              </span>
              <span className="entry-date">
                {formatDateRange(entry.startDate, entry.endDate, entry.current)}
              </span>
            </div>
            {entry.title && (
              <div className="entry-subtitle">{entry.title}</div>
            )}
            {entry.bullets && entry.bullets.filter((b) => b.trim()).length > 0 && (
              <ul>
                {entry.bullets.filter((b) => b.trim()).map((bullet, i) => (
                  <li key={i}>{bullet}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    );
  };

  /* ----- Education ----- */
  const renderEducation = () => {
    const filled = education.filter((e) => e.degree || e.school);
    if (filled.length === 0) return null;
    return (
      <div>
        {heading(ATS_HEADINGS.education)}
        {filled.map((entry) => (
          <div key={entry.id} className="resume-entry">
            <div className="entry-header">
              <span className="entry-title">
                {entry.school}
                {entry.location && <span className="entry-location">, {entry.location}</span>}
              </span>
              {entry.graduationDate && (
                <span className="entry-date">{formatDate(entry.graduationDate)}</span>
              )}
            </div>
            {(entry.degree || entry.field) && (
              <div className="entry-subtitle">
                {entry.degree}
                {entry.field && ` in ${entry.field}`}
                {entry.gpa && (
                  <span className="entry-gpa"> &nbsp;|&nbsp; <strong>CGPA:</strong> {entry.gpa}</span>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  /* ----- Skills ----- */
  const renderSkills = () => {
    const filled = skills.filter((s) => s.category && s.items.length > 0);
    if (filled.length === 0) return null;
    return (
      <div>
        {heading(ATS_HEADINGS.skills)}
        {filled.map((cat) => (
          <div key={cat.id} className="skills-line">
            <strong>{cat.category}:</strong> {cat.items.join(', ')}
          </div>
        ))}
      </div>
    );
  };

  /* ----- Projects ----- */
  const renderProjects = () => {
    const filled = projects.filter((p) => p.name);
    if (filled.length === 0) return null;
    return (
      <div>
        {heading(ATS_HEADINGS.projects)}
        <ul>
          {filled.map((entry) => (
            <li key={entry.id} className="project-line">
              <strong>
                {entry.name}
                {entry.url && (
                  <>
                    {' '}
                    <a
                      href={entry.url.startsWith('http') ? entry.url : `https://${entry.url}`}
                      style={{ fontWeight: 'normal', fontSize: '10.5pt' }}
                    >
                      ({stripProtocol(entry.url)})
                    </a>
                  </>
                )}
                {entry.description ? ':' : ''}
              </strong>
              {entry.description && ` ${entry.description}`}
              {entry.bullets && entry.bullets.filter((b) => b.trim()).length > 0 && (
                <ul className="nested-bullets">
                  {entry.bullets.filter((b) => b.trim()).map((bullet, i) => (
                    <li key={i}>{bullet}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </div>
    );
  };

  /* ----- Certifications ----- */
  const renderCertifications = () => {
    const filled = certifications.filter((c) => c.name);
    if (filled.length === 0) return null;
    return (
      <div>
        {heading(ATS_HEADINGS.certifications)}
        <ul>
          {filled.map((entry) => (
            <li key={entry.id}>
              <strong>{entry.name}</strong>
              {entry.issuer && ` – ${entry.issuer}`}
              {entry.date && ` (${formatDate(entry.date)})`}
              {entry.url && (
                <>
                  {' '}
                  <a href={entry.url}>[Credential]</a>
                </>
              )}
            </li>
          ))}
        </ul>
      </div>
    );
  };

  /* ----- Languages ----- */
  const renderLanguages = () => {
    const filled = languages.filter((l) => l.language);
    if (filled.length === 0) return null;
    return (
      <div>
        {heading(ATS_HEADINGS.languages)}
        <p>{filled.map((l) => `${l.language} (${l.proficiency})`).join(' | ')}</p>
      </div>
    );
  };

  /* ----- Awards / Accomplishments ----- */
  const renderAccomplishments = () => {
    const filled = accomplishments.filter((a) => (a.text || '').trim());
    if (filled.length === 0) return null;
    return (
      <div>
        {heading(ATS_HEADINGS.accomplishments)}
        <ul>
          {filled.map((entry) => (
            <li key={entry.id}>
              {entry.title && <strong>{entry.title}: </strong>}
              {entry.text}
            </li>
          ))}
        </ul>
      </div>
    );
  };

  return {
    renderHeader,
    renderSummary,
    renderExperience,
    renderEducation,
    renderSkills,
    renderProjects,
    renderCertifications,
    renderLanguages,
    renderAccomplishments,
  };
};
