/**
 * Format Helpers
 * Utility functions for ID generation, date formatting, and text processing.
 *
 * ATS Rules Applied:
 *   - Date format: MM/YYYY (per resume rules requirement)
 *   - No special characters
 *   - Proper capitalization
 */

import { nanoid } from 'nanoid';

/**
 * Generate a unique ID for list items.
 * Uses nanoid for compact, URL-friendly IDs.
 */
export const generateId = () => nanoid(10);

/**
 * Format a date string (YYYY-MM) to ATS-compliant MM/YYYY format.
 * Per ATS rules: "Use a MM/YYYY date format (e.g. 01/2025)"
 * @param {string} dateStr - Date in YYYY-MM format
 * @returns {string} Formatted date like "01/2025"
 */
export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const [year, month] = dateStr.split('-');
  if (!year || !month) return dateStr;
  return `${month}/${year}`;
};

/**
 * Format a date range for display.
 * Dates appear on the right side of each entry (per ATS rules).
 * @param {string} startDate - Start date in YYYY-MM format
 * @param {string} endDate - End date in YYYY-MM format
 * @param {boolean} current - Whether this is a current position
 * @returns {string} Formatted range like "01/2022 – Present"
 */
export const formatDateRange = (startDate, endDate, current = false) => {
  const start = formatDate(startDate);
  const end = current ? 'Present' : formatDate(endDate);
  if (!start && !end) return '';
  if (!start) return end;
  if (!end) return start;
  return `${start} – ${end}`;
};

/**
 * Strip HTML tags from a string for plain text extraction.
 * Used for ATS analysis and keyword matching.
 * @param {string} html - String potentially containing HTML
 * @returns {string} Plain text
 */
export const stripHtml = (html) => {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, '').trim();
};

/**
 * Count words in a string (after stripping HTML).
 * @param {string} text - Input text
 * @returns {number} Word count
 */
export const countWords = (text) => {
  const cleaned = stripHtml(text).trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
};

/**
 * Truncate text to a maximum length with ellipsis.
 * @param {string} text - Input text
 * @param {number} maxLength - Maximum character length
 * @returns {string} Truncated text
 */
export const truncate = (text, maxLength = 100) => {
  if (!text || text.length <= maxLength) return text || '';
  return text.substring(0, maxLength).trim() + '...';
};

/**
 * Check if a string contains a number/metric.
 * Used for ATS scoring — bullet points with metrics score higher.
 * ATS Rule: Use achievement-oriented bullet points with measurable results.
 * @param {string} text - Input text
 * @returns {boolean}
 */
export const containsMetric = (text) => {
  if (!text) return false;
  return /\d+[\d%$+,.]*/g.test(text);
};

/**
 * Check if a bullet point starts with an action verb.
 * @param {string} text - Bullet point text
 * @param {string[]} actionVerbs - List of valid action verbs
 * @returns {boolean}
 */
export const startsWithActionVerb = (text, actionVerbs) => {
  if (!text) return false;
  const firstWord = stripHtml(text).trim().split(/\s+/)[0];
  return actionVerbs.some(
    (verb) => verb.toLowerCase() === firstWord.toLowerCase()
  );
};

/**
 * Check for special characters / accented letters that ATS cannot parse.
 * ATS Rule: "Does not include any special characters or accented words"
 * @param {string} text
 * @returns {boolean} true if text contains problematic characters
 */
export const hasSpecialChars = (text) => {
  if (!text) return false;
  // Accented letters, fancy unicode bullets, emojis
  const problematic = /[^\x00-\x7F]|[\u2022\u2023\u25E6\u2043\u2219\u25AA\u25AB\u25CF\u25CB\u2605\u2606]/g;
  // Allow the en-dash (–) we use in date ranges
  const cleaned = text.replace(/\u2013/g, '');
  return problematic.test(cleaned);
};

/**
 * Check if name contains credentials (MBA, CPA, etc.) which ATS rules say to avoid.
 * ATS Rule: "Don't list credentials next to your name"
 * @param {string} name
 * @returns {boolean}
 */
export const nameHasCredentials = (name) => {
  if (!name) return false;
  const credentialPatterns = /,?\s*(MBA|CPA|CFA|PMP|PhD|Ph\.D|M\.S\.|B\.S\.|Jr\.|Sr\.|III|II|IV)\s*$/i;
  return credentialPatterns.test(name.trim());
};
