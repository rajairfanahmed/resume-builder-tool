/**
 * PDF Style Constants — Shared between preview and PDF generation.
 * Ensures visual consistency between HTML preview and PDF output.
 *
 * ATS Rules Applied:
 *   - Font: Standard fonts (Georgia, Calibri, Verdana) — using Times-Roman (built-in PDF font)
 *   - Size: 11pt minimum for all body text
 *   - Bullet: Standard bullet points (not fancy symbols)
 *   - Margins: 0.75in
 */

export const PDF_FONTS = {
  body: 'Times-Roman',
  bold: 'Times-Bold',
  italic: 'Times-Italic',
  boldItalic: 'Times-BoldItalic',
};

export const PDF_SIZES = {
  name: 22,
  targetTitle: 11,
  contactInfo: 10,
  sectionHeading: 12,
  body: 10.5,
  small: 10,
  date: 10,
};

/* 0.55in top/bottom · 0.65in left/right — matches one-page reference layout */
export const PDF_MARGINS = {
  top: 40,
  right: 47,
  bottom: 40,
  left: 47,
};

export const PDF_COLORS = {
  black: '#1a1a1a',
  dark: '#444444',
  muted: '#666666',
  separator: '#94a3b8',
  accentDefault: '#1f3a5f',
};
