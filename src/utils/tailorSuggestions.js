/**
 * Tailor Suggestions — turn missing JD keywords into actionable resume
 * suggestions. Pure functions, no AI. Used by the KeywordGap panel.
 */

/**
 * Build up to `max` bullet scaffolds the user can copy or insert into an
 * experience entry. Each scaffold is grounded in a missing keyword.
 *
 * The scaffolds are intentionally generic — they prompt the user to fill in
 * the impact, never claim work they didn't do.
 */
export function buildBulletScaffolds(missingKeywords, targetTitle = '', max = 5) {
  if (!missingKeywords || missingKeywords.length === 0) return [];
  const role = (targetTitle || 'role').trim();
  const TEMPLATES = [
    (kw) => `Built [feature] using ${cap(kw)}, reducing [pain point] by [metric].`,
    (kw) => `Implemented ${cap(kw)} to [solve problem], improving [outcome] by [metric].`,
    (kw) => `Led adoption of ${cap(kw)} across [team / project], cutting [time | cost] by [metric].`,
    (kw) => `Delivered [project] with ${cap(kw)}, increasing [KPI] by [metric].`,
    (kw) => `Partnered with [team] to integrate ${cap(kw)}, enabling [capability] for [audience].`,
  ];

  return missingKeywords
    .slice(0, max)
    .map((kw, i) => ({
      keyword: kw,
      template: TEMPLATES[i % TEMPLATES.length](kw),
      role,
    }));
}

const cap = (s) => {
  if (!s) return s;
  // Preserve common acronym casing (REST, API, CI/CD, AWS, etc.)
  if (/^[A-Z]{2,}(\/[A-Z]+)?$/.test(s)) return s;
  // If user typed lowercase, capitalize first letter only.
  return s.length > 0 ? s[0].toUpperCase() + s.slice(1) : s;
};

/**
 * Categorize missing keywords into:
 *   - tech (skill-like, short, has well-known shape)
 *   - soft (action / methodology / domain words)
 */
export function categorizeKeywords(missingKws) {
  const tech = [];
  const soft = [];
  const techPatterns = /^(python|java|javascript|typescript|react|vue|angular|node|sql|postgres|postgresql|mysql|mongodb|aws|azure|gcp|docker|kubernetes|k8s|git|html|css|tailwind|next\.?js|nuxt|express|django|flask|spring|graphql|rest|api|agile|scrum|ci\/cd|devops|machine learning|ml|ai|data|cloud|linux|nginx|webpack|vite|figma|sketch|photoshop|jira|confluence|jenkins|terraform|ansible|kafka|rabbitmq|redis|elasticsearch|tensorflow|pytorch|swift|kotlin|rust|go|c\+\+|c#|php|ruby|scala|spark|hadoop)$/i;

  for (const kw of missingKws || []) {
    if (techPatterns.test(kw) || (kw.length <= 6 && /[A-Z]/.test(kw))) {
      tech.push(kw);
    } else {
      soft.push(kw);
    }
  }
  return { tech, soft };
}

/**
 * Build a `Job-relevant skills` category payload.
 * Returns array of unique chip strings, capped at `max`.
 */
export function buildSkillsCategoryFromKeywords(missingKws, max = 12) {
  return [...new Set((missingKws || []).map((k) => k.trim()).filter(Boolean))]
    .slice(0, max);
}
