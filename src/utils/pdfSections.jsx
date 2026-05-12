/**
 * PDF section renderers (Classic single template).
 *
 * Visual mirror of the HTML preview:
 *   · Centered name in the accent colour
 *   · Italic target title under the name
 *   · Contact row: small text, " | " separators, wraps on overflow
 *   · Section headings: title-case, bold, full-width underline in accent
 *   · Entries: bold company on left, dates right-aligned, italic role below
 *   · Bullets prefixed with • and justified
 */

import { Text, View, Link } from '@react-pdf/renderer';
import { ATS_HEADINGS } from '../constants/resumeDefaults';
import { PDF_COLORS } from './pdfStyles';
import { formatDate, formatDateRange } from './formatHelpers';

const stripProtocol = (url) =>
  (url || '').replace(/^https?:\/\//, '').replace(/\/$/, '');

export function makePdfSections({ styles, state, accentColor }) {
  const {
    personalInfo, summary, experience, education, skills,
    certifications, languages, projects, accomplishments,
  } = state;

  const accent = accentColor || PDF_COLORS.accentDefault;

  /* Section heading: full-width thin underline in accent colour */
  const heading = (text) => (
    <Text style={styles.sectionHeading}>{text}</Text>
  );

  /* ----------------------------- Header ---------------------------- */
  const renderHeader = () => {
    const { name, targetTitle, email, phone, location, linkedin, github, portfolio } = personalInfo;
    if (!name && !email && !phone) return null;

    const personal = [];
    if (phone)    personal.push({ kind: 'text', label: phone });
    if (email)    personal.push({ kind: 'link', label: email, href: `mailto:${email}` });
    if (location) personal.push({ kind: 'text', label: location });

    const links = [];
    if (linkedin)  links.push({ label: stripProtocol(linkedin), href: linkedin.startsWith('http') ? linkedin : `https://${linkedin}` });
    if (github)    links.push({ label: stripProtocol(github),   href: github.startsWith('http')   ? github   : `https://${github}` });
    if (portfolio) links.push({ label: stripProtocol(portfolio), href: portfolio.startsWith('http') ? portfolio : `https://${portfolio}` });

    /* One row, but wraps. We use plain Text + " | " separators (no icons)
       because @react-pdf icons are heavy AND most ATS parsers prefer text. */
    const renderRow = (items) => (
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          marginTop: 2,
          rowGap: 1,
        }}
      >
        {items.map((item, i) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center' }}>
            {item.href ? (
              <Link src={item.href} style={styles.contactLink}>{item.label}</Link>
            ) : (
              <Text style={styles.contactItem}>{item.label}</Text>
            )}
            {i < items.length - 1 && (
              <Text style={styles.contactSep}>  |  </Text>
            )}
          </View>
        ))}
      </View>
    );

    return (
      <View style={{ marginBottom: 10 }}>
        {name && <Text style={styles.name}>{name}</Text>}
        {targetTitle && <Text style={styles.targetTitle}>{targetTitle}</Text>}
        {personal.length > 0 && renderRow(personal)}
        {links.length > 0 && renderRow(links)}
      </View>
    );
  };

  /* ----------------------------- Summary ---------------------------- */
  const renderSummary = () => {
    if (!summary) return null;
    return (
      <View>
        {heading(ATS_HEADINGS.summary)}
        <Text style={styles.summary}>{summary}</Text>
      </View>
    );
  };

  /* --------------------------- Experience --------------------------- */
  const renderExperience = () => {
    const filled = (experience || []).filter((e) => e.title || e.company);
    if (filled.length === 0) return null;
    return (
      <View>
        {heading(ATS_HEADINGS.experience)}
        {filled.map((entry) => (
          <View key={entry.id} style={styles.entryBlock} wrap={false}>
            <View style={styles.entryRow}>
              <Text style={styles.entryTitle}>
                {entry.company}
                {entry.location ? <Text style={styles.entryLocation}>, {entry.location}</Text> : null}
              </Text>
              <Text style={styles.entryDate}>
                {formatDateRange(entry.startDate, entry.endDate, entry.current)}
              </Text>
            </View>
            {entry.title && (
              <Text style={styles.entrySubtitle}>{entry.title}</Text>
            )}
            {entry.bullets && entry.bullets.filter((b) => b.trim()).length > 0 && (
              <View style={styles.bulletContainer}>
                {entry.bullets.filter((b) => b.trim()).map((bullet, i) => (
                  <View key={i} style={styles.bulletItem}>
                    <Text style={styles.bulletDash}>{'\u2022'}</Text>
                    <Text style={styles.bulletText}>{bullet}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        ))}
      </View>
    );
  };

  /* --------------------------- Education ---------------------------- */
  const renderEducation = () => {
    const filled = (education || []).filter((e) => e.degree || e.school);
    if (filled.length === 0) return null;
    return (
      <View>
        {heading(ATS_HEADINGS.education)}
        {filled.map((entry) => (
          <View key={entry.id} style={styles.entryBlock} wrap={false}>
            <View style={styles.entryRow}>
              <Text style={styles.entryTitle}>
                {entry.school}
                {entry.location ? <Text style={styles.entryLocation}>, {entry.location}</Text> : null}
              </Text>
              {entry.graduationDate && (
                <Text style={styles.entryDate}>{formatDate(entry.graduationDate)}</Text>
              )}
            </View>
            {(entry.degree || entry.field) && (
              <Text style={styles.entrySubtitle}>
                {entry.degree}
                {entry.field ? ` in ${entry.field}` : ''}
                {entry.gpa ? '  |  ' : ''}
                {entry.gpa ? <Text style={styles.bold}>CGPA: </Text> : null}
                {entry.gpa || ''}
              </Text>
            )}
          </View>
        ))}
      </View>
    );
  };

  /* ----------------------------- Skills ----------------------------- */
  const renderSkills = () => {
    const filled = (skills || []).filter((s) => s.category && s.items.length > 0);
    if (filled.length === 0) return null;
    return (
      <View>
        {heading(ATS_HEADINGS.skills)}
        {filled.map((cat) => (
          <Text key={cat.id} style={styles.skillsLine}>
            <Text style={styles.skillsLabel}>{cat.category}: </Text>
            <Text>{cat.items.join(', ')}</Text>
          </Text>
        ))}
      </View>
    );
  };

  /* ---------------------------- Projects ----------------------------
     Rendered as proper entry blocks (NOT bullets) to avoid the deeply
     nested <Text><Text><Link>…</Text>…</Text> structure that caused
     overlapping text in @react-pdf. Each project becomes:

       ProjectName  (URL)                                  (right-aligned date if you add one later)
       Description goes here as a single line of text.
       • optional sub-bullet 1
       • optional sub-bullet 2
  */
  const renderProjects = () => {
    const filled = (projects || []).filter((p) => p.name);
    if (filled.length === 0) return null;
    return (
      <View>
        {heading(ATS_HEADINGS.projects)}
        {filled.map((entry) => {
          const url = entry.url
            ? (entry.url.startsWith('http') ? entry.url : `https://${entry.url}`)
            : null;
          return (
            <View key={entry.id} style={styles.entryBlock} wrap={false}>
              <View style={styles.entryRow}>
                <Text style={styles.entryTitle}>
                  {entry.name}
                  {url ? (
                    <>
                      {'  '}
                      <Link src={url} style={styles.projectLink}>
                        ({stripProtocol(entry.url)})
                      </Link>
                    </>
                  ) : null}
                </Text>
              </View>
              {entry.description && (
                <Text style={styles.summary}>{entry.description}</Text>
              )}
              {entry.bullets && entry.bullets.filter((b) => b.trim()).length > 0 && (
                <View style={styles.bulletContainer}>
                  {entry.bullets.filter((b) => b.trim()).map((bullet, i) => (
                    <View key={i} style={styles.bulletItem}>
                      <Text style={styles.bulletDash}>{'\u2022'}</Text>
                      <Text style={styles.bulletText}>{bullet}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          );
        })}
      </View>
    );
  };

  /* -------------------------- Certifications ------------------------ */
  const renderCertifications = () => {
    const filled = (certifications || []).filter((c) => c.name);
    if (filled.length === 0) return null;
    return (
      <View>
        {heading(ATS_HEADINGS.certifications)}
        <View style={styles.bulletContainer}>
          {filled.map((entry) => (
            <View key={entry.id} style={styles.bulletItem}>
              <Text style={styles.bulletDash}>{'\u2022'}</Text>
              <Text style={styles.bulletText}>
                <Text style={styles.bold}>{entry.name}</Text>
                {entry.issuer ? ` – ${entry.issuer}` : ''}
                {entry.date ? ` (${formatDate(entry.date)})` : ''}
              </Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  /* ---------------------------- Languages --------------------------- */
  const renderLanguages = () => {
    const filled = (languages || []).filter((l) => l.language);
    if (filled.length === 0) return null;
    return (
      <View>
        {heading(ATS_HEADINGS.languages)}
        <Text style={styles.inlineText}>
          {filled.map((l) => `${l.language} (${l.proficiency})`).join(' | ')}
        </Text>
      </View>
    );
  };

  /* ------------------------- Accomplishments ------------------------ */
  const renderAccomplishments = () => {
    const filled = (accomplishments || []).filter((a) => a.text && a.text.trim());
    if (filled.length === 0) return null;
    return (
      <View>
        {heading(ATS_HEADINGS.accomplishments)}
        <View style={styles.bulletContainer}>
          {filled.map((entry) => (
            <View key={entry.id} style={styles.bulletItem}>
              <Text style={styles.bulletDash}>{'\u2022'}</Text>
              <Text style={styles.bulletText}>
                {entry.title ? <Text style={styles.bold}>{entry.title}: </Text> : null}
                {entry.text}
              </Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  /* Reference to accent for callers that want it (rare) */
  return {
    accent,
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
}
