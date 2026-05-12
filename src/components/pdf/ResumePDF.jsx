/**
 * ResumePDF — @react-pdf/renderer Document for the Classic template.
 *
 * Single-column, ATS-safe layout that mirrors the HTML preview:
 *   · Centered name in the accent colour
 *   · Italic target title
 *   · Contact rows with " | " separators (wraps on overflow)
 *   · Title-case section headings with a thin full-width underline
 *   · Bold company on left, italic role below, dates right-aligned
 *   · Standard bullets
 */

import { Document, Page, View, StyleSheet } from '@react-pdf/renderer';
import { SECTION_ORDER } from '../../constants/resumeDefaults';
import {
  PDF_FONTS, PDF_SIZES, PDF_MARGINS, PDF_COLORS,
} from '../../utils/pdfStyles';
import { makePdfSections } from '../../utils/pdfSections.jsx';

const buildStyles = (accent) =>
  StyleSheet.create({
    page: {
      fontFamily: PDF_FONTS.body,
      fontSize: PDF_SIZES.body,
      paddingTop: PDF_MARGINS.top,
      paddingRight: PDF_MARGINS.right,
      paddingBottom: PDF_MARGINS.bottom,
      paddingLeft: PDF_MARGINS.left,
      color: PDF_COLORS.black,
      lineHeight: 1.4,
    },

    name: {
      fontSize: PDF_SIZES.name,
      fontFamily: PDF_FONTS.bold,
      textAlign: 'center',
      color: accent,
      letterSpacing: 0.3,
      lineHeight: 1.2,
      marginBottom: 8,
    },
    targetTitle: {
      fontSize: PDF_SIZES.targetTitle,
      fontFamily: PDF_FONTS.italic,
      textAlign: 'center',
      color: PDF_COLORS.dark,
      lineHeight: 1.3,
      marginTop: 0,
      marginBottom: 5,
    },

    contactItem: {
      fontSize: PDF_SIZES.contactInfo,
      color: PDF_COLORS.dark,
    },
    contactSep: {
      fontSize: PDF_SIZES.contactInfo,
      color: PDF_COLORS.separator,
    },
    contactLink: {
      fontSize: PDF_SIZES.contactInfo,
      color: accent,
      textDecoration: 'none',
    },

    sectionHeading: {
      fontSize: PDF_SIZES.sectionHeading,
      fontFamily: PDF_FONTS.bold,
      color: accent,
      borderBottomWidth: 0.75,
      borderBottomColor: accent,
      borderBottomStyle: 'solid',
      paddingBottom: 2,
      marginTop: 8,
      marginBottom: 4,
    },

    entryBlock: { marginBottom: 5 },
    entryRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 0.5,
    },
    entryTitle: {
      fontFamily: PDF_FONTS.bold,
      fontSize: PDF_SIZES.body,
      color: PDF_COLORS.black,
      flex: 1,
      paddingRight: 8,
    },
    entrySubtitle: {
      fontFamily: PDF_FONTS.italic,
      fontSize: PDF_SIZES.body,
      color: PDF_COLORS.black,
      marginBottom: 1,
    },
    entryDate: {
      fontSize: PDF_SIZES.date,
      fontFamily: PDF_FONTS.italic,
      color: PDF_COLORS.dark,
    },
    entryLocation: {
      fontFamily: PDF_FONTS.body,
      fontSize: PDF_SIZES.body,
      color: PDF_COLORS.black,
    },

    bulletContainer: { marginTop: 2, marginBottom: 3 },
    bulletItem: { flexDirection: 'row', marginBottom: 1 },
    bulletDash: {
      width: 10,
      fontSize: PDF_SIZES.body,
      color: PDF_COLORS.black,
      paddingTop: 1,
    },
    bulletText: {
      flex: 1,
      fontSize: PDF_SIZES.body,
      textAlign: 'justify',
      color: PDF_COLORS.black,
    },

    skillsLine: {
      marginBottom: 1.5,
      fontSize: PDF_SIZES.body,
      color: PDF_COLORS.black,
    },
    skillsLabel: { fontFamily: PDF_FONTS.bold },

    summary: {
      textAlign: 'justify',
      fontSize: PDF_SIZES.body,
      color: PDF_COLORS.black,
    },

    inlineText: { fontSize: PDF_SIZES.body, color: PDF_COLORS.black },
    bold: { fontFamily: PDF_FONTS.bold, color: PDF_COLORS.black },

    projectLink: {
      color: accent,
      textDecoration: 'none',
      fontSize: PDF_SIZES.small,
    },
  });

const ResumePDF = ({ resumeState }) => {
  const { settings, personalInfo } = resumeState;
  const accent = settings.accentColor || PDF_COLORS.accentDefault;
  const styles = buildStyles(accent);

  const order = SECTION_ORDER[settings.mode] || SECTION_ORDER.experienced;

  const s = makePdfSections({ styles, state: resumeState, accentColor: accent });

  const sectionMap = {
    summary: s.renderSummary,
    experience: s.renderExperience,
    education: s.renderEducation,
    skills: s.renderSkills,
    projects: s.renderProjects,
    certifications: s.renderCertifications,
    languages: s.renderLanguages,
    accomplishments: s.renderAccomplishments,
  };

  return (
    <Document
      title={`${personalInfo.name || 'Resume'} - Resume`}
      author={personalInfo.name || ''}
      subject="Professional Resume"
      keywords="resume, CV, professional"
    >
      <Page size="A4" style={styles.page}>
        {s.renderHeader()}
        {order.map((sec) => {
          const fn = sectionMap[sec];
          if (!fn) return null;
          const rendered = fn();
          return rendered ? <View key={sec}>{rendered}</View> : null;
        })}
      </Page>
    </Document>
  );
};

export default ResumePDF;
