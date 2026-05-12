/**
 * Keyword Matcher — Extracts keywords from job descriptions and
 * compares them against resume content.
 *
 * All client-side, no API needed.
 */

/**
 * Common English stop words to filter out.
 */
const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'been', 'being', 'but', 'by',
  'can', 'could', 'did', 'do', 'does', 'doing', 'done', 'each', 'etc', 'for',
  'from', 'get', 'got', 'had', 'has', 'have', 'having', 'he', 'her', 'here',
  'him', 'his', 'how', 'i', 'if', 'in', 'into', 'is', 'it', 'its', 'just',
  'let', 'may', 'me', 'might', 'more', 'most', 'must', 'my', 'no', 'nor',
  'not', 'of', 'on', 'or', 'our', 'out', 'own', 'per', 'she', 'so', 'some',
  'such', 'than', 'that', 'the', 'their', 'them', 'then', 'there', 'these',
  'they', 'this', 'to', 'too', 'up', 'us', 'very', 'was', 'we', 'were',
  'what', 'when', 'where', 'which', 'while', 'who', 'whom', 'why', 'will',
  'with', 'would', 'you', 'your', 'about', 'above', 'after', 'again',
  'against', 'all', 'also', 'am', 'any', 'because', 'before', 'below',
  'between', 'both', 'during', 'few', 'further', 'here', 'how', 'itself',
  'many', 'much', 'now', 'off', 'once', 'only', 'other', 'over', 'same',
  'should', 'still', 'through', 'under', 'until', 'upon', 'well', 'yet',
  // Common job description filler words
  'ability', 'experience', 'work', 'working', 'team', 'using', 'including',
  'including', 'role', 'position', 'required', 'preferred', 'strong',
  'excellent', 'good', 'great', 'looking', 'seeking', 'join', 'opportunity',
  'responsibilities', 'requirements', 'qualifications', 'years', 'year',
  'company', 'minimum', 'plus', 'knowledge', 'understanding', 'new',
  'like', 'need', 'needs', 'one', 'two', 'three', 'four', 'five',
]);

/**
 * Extract meaningful keywords from text.
 * Filters stop words, short words, and normalizes.
 *
 * @param {string} text - Input text (job description or resume content)
 * @returns {Map<string, number>} Map of keyword → frequency
 */
export function extractKeywords(text) {
  if (!text) return new Map();

  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s\+\#\.\/\-]/g, ' ')  // keep +, #, ., /, -
    .split(/\s+/)
    .filter((w) => w.length >= 2)
    .filter((w) => !STOP_WORDS.has(w))
    .filter((w) => !/^\d+$/.test(w)); // filter pure numbers

  // Also extract multi-word phrases (bigrams) for compound skills
  const cleaned = text.toLowerCase().replace(/[^a-z0-9\s\+\#\.\/\-]/g, ' ');
  const wordArray = cleaned.split(/\s+/).filter((w) => w.length >= 2);
  const bigrams = [];
  for (let i = 0; i < wordArray.length - 1; i++) {
    const bigram = `${wordArray[i]} ${wordArray[i + 1]}`;
    // Only keep bigrams that look like skill names
    if (!STOP_WORDS.has(wordArray[i]) && !STOP_WORDS.has(wordArray[i + 1])) {
      bigrams.push(bigram);
    }
  }

  const freq = new Map();
  for (const word of [...words, ...bigrams]) {
    freq.set(word, (freq.get(word) || 0) + 1);
  }

  // Sort by frequency, keep top keywords
  const sorted = [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 50);

  return new Map(sorted);
}

/**
 * Get all text content from a resume state for comparison.
 *
 * @param {Object} resumeState - Complete resume state
 * @returns {string} All resume text concatenated
 */
export function getResumeText(resumeState) {
  const parts = [];

  const { personalInfo, summary, experience, education, skills, projects, certifications, accomplishments } = resumeState;

  if (personalInfo.name) parts.push(personalInfo.name);
  if (summary) parts.push(summary);

  for (const exp of experience) {
    if (exp.title) parts.push(exp.title);
    if (exp.company) parts.push(exp.company);
    if (exp.bullets) parts.push(...exp.bullets);
  }

  for (const edu of education) {
    if (edu.degree) parts.push(edu.degree);
    if (edu.field) parts.push(edu.field);
    if (edu.school) parts.push(edu.school);
  }

  for (const skill of skills) {
    if (skill.category) parts.push(skill.category);
    parts.push(...skill.items);
  }

  for (const proj of projects) {
    if (proj.name) parts.push(proj.name);
    if (proj.description) parts.push(proj.description);
    if (proj.bullets) parts.push(...proj.bullets);
  }

  for (const cert of certifications) {
    if (cert.name) parts.push(cert.name);
    if (cert.issuer) parts.push(cert.issuer);
  }

  for (const acc of accomplishments) {
    if (acc.text) parts.push(acc.text);
  }

  return parts.join(' ');
}

/**
 * Compare job description keywords against resume content.
 *
 * @param {string} jobDescription - Raw job description text
 * @param {Object} resumeState - Complete resume state
 * @returns {{ matched: string[], missing: string[], matchPercentage: number }}
 */
export function compareKeywords(jobDescription, resumeState) {
  const jdKeywords = extractKeywords(jobDescription);
  const resumeText = getResumeText(resumeState).toLowerCase();

  const matched = [];
  const missing = [];

  for (const [keyword] of jdKeywords) {
    if (resumeText.includes(keyword)) {
      matched.push(keyword);
    } else {
      missing.push(keyword);
    }
  }

  const total = matched.length + missing.length;
  const matchPercentage = total === 0 ? 0 : Math.round((matched.length / total) * 100);

  return { matched, missing, matchPercentage };
}
