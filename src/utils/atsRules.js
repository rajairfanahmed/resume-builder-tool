/**
 * ATS Scoring Rules Engine — Category-based
 *
 * Returns a structured score broken down into six categories totalling 100:
 *
 *   CONTENT          35   — quantifying impact, action verbs, bullet consistency,
 *                            spelling, repetition, generic phrases
 *   SECTIONS         15   — standard headings + required sections present
 *   ATS ESSENTIALS   20   — clean formatting, date format, links, contact, name
 *   HR RED FLAGS     12   — vague claims, missing metrics, credentials in name
 *   SENIORITY         8   — mode (Experienced / Fresher) matches actual content
 *   TAILORING        10   — keyword match against the pasted job description
 *
 * Each check returns:
 *   {
 *     id:         stable id
 *     name:       human label
 *     weight:     contribution to its category (sums to category weight)
 *     score:      0..1
 *     suggestions:string[]
 *     fixAction?: 'fixName' | 'fixLinkedInUrl' | 'fixAsciiFold' | 'fixSpelling' | 'scrollTo'
 *     fixTarget?: DOM id to scroll to / highlight
 *   }
 */

import { ACTION_VERBS } from '../constants/resumeDefaults';
import {
  startsWithActionVerb,
  hasSpecialChars,
  nameHasCredentials,
} from './formatHelpers';
import {
  findGenericPhrases,
  findMisspellings,
  findRepetitions,
  hasMetric,
  bulletsWithoutMetrics,
  bulletConsistencyScore,
} from './contentChecks';
import { compareKeywords } from './keywordMatcher';

const CATEGORY_DEFS = [
  { id: 'content',       label: 'Content',          weight: 35 },
  { id: 'sections',      label: 'Sections',         weight: 15 },
  { id: 'atsEssentials', label: 'ATS Essentials',   weight: 20 },
  { id: 'hrRedFlags',    label: 'HR Red Flags',     weight: 12 },
  { id: 'seniority',     label: 'Seniority',        weight: 8 },
  { id: 'tailoring',     label: 'Tailoring',        weight: 10 },
];

export function calculateATSScore(state) {
  const {
    personalInfo,
    summary,
    experience,
    education,
    skills,
    certifications,
    projects,
    settings,
    jobDescription,
  } = state;

  const checks = {
    content: [],
    sections: [],
    atsEssentials: [],
    hrRedFlags: [],
    seniority: [],
    tailoring: [],
  };

  /* =========================================================
     CONTENT (35)
     ========================================================= */

  /* Quantify Impact (12) */
  {
    const allBullets = [
      ...experience.flatMap((e) => (e.bullets || []).map((b) => ({ text: b, fixTarget: `section-experience` }))),
      ...projects.flatMap((p) => (p.bullets || []).map((b) => ({ text: b, fixTarget: `section-projects` }))),
    ].filter((b) => b.text && b.text.trim());

    let score;
    const suggestions = [];
    let fixTarget = 'section-experience';

    if (allBullets.length === 0) {
      score = 0;
      suggestions.push('Add bullets with measurable outcomes (numbers, percentages, dollar amounts).');
    } else {
      const withMetrics = allBullets.filter((b) => hasMetric(b.text));
      score = Math.min(1, withMetrics.length / Math.max(3, allBullets.length * 0.5));
      const missing = allBullets.length - withMetrics.length;
      if (missing > 0) {
        suggestions.push(`${missing} of ${allBullets.length} bullets have no metric. Add numbers like “40%”, “12K users”, or “$2M”.`);
        const firstWeak = bulletsWithoutMetrics(allBullets, (b) => b.text)[0];
        if (firstWeak) fixTarget = firstWeak.fixTarget;
      }
    }
    checks.content.push({
      id: 'quantifyImpact',
      name: 'Quantifying Impact',
      weight: 12,
      score,
      suggestions,
      fixAction: suggestions.length ? 'scrollTo' : null,
      fixTarget,
      severity: score < 0.4 ? 'error' : score < 0.8 ? 'warning' : 'ok',
    });
  }

  /* Action Verbs (7) */
  {
    const allBullets = [
      ...experience.flatMap((e) => e.bullets || []),
      ...projects.flatMap((p) => p.bullets || []),
    ].filter((b) => b.trim());

    let score;
    const suggestions = [];
    const fixTarget = 'section-experience';

    if (allBullets.length === 0) {
      score = 0;
      suggestions.push('Add bullets that start with action verbs (Led, Built, Designed, Optimized).');
    } else {
      const withVerb = allBullets.filter((b) => startsWithActionVerb(b, ACTION_VERBS));
      const ratio = withVerb.length / allBullets.length;
      score = ratio;
      if (ratio < 0.8) {
        suggestions.push(`${allBullets.length - withVerb.length} bullets don't start with an action verb. Try: Led, Built, Designed, Implemented, Optimized.`);
      }
    }
    checks.content.push({
      id: 'actionVerbs',
      name: 'Action Verbs',
      weight: 7,
      score,
      suggestions,
      fixAction: suggestions.length ? 'scrollTo' : null,
      fixTarget,
      severity: score < 0.4 ? 'error' : score < 0.8 ? 'warning' : 'ok',
    });
  }

  /* Bullet Consistency (4) */
  {
    const allBullets = [
      ...experience.flatMap((e) => e.bullets || []),
      ...projects.flatMap((p) => p.bullets || []),
    ].filter((b) => b.trim());
    const score = allBullets.length < 2 ? 1 : bulletConsistencyScore(allBullets);
    const suggestions = score < 0.6
      ? ['Bullet lengths vary widely. Aim for 1–2 lines each so recruiters can scan consistently.']
      : [];
    checks.content.push({
      id: 'bulletConsistency',
      name: 'Bullet Consistency',
      weight: 4,
      score,
      suggestions,
      fixAction: suggestions.length ? 'scrollTo' : null,
      fixTarget: 'section-experience',
      severity: score < 0.4 ? 'warning' : 'ok',
    });
  }

  /* Spelling (5) */
  {
    const allText = collectAllText(state);
    const errs = findMisspellings(allText);
    const score = errs.length === 0 ? 1 : errs.length <= 2 ? 0.5 : 0.1;
    const suggestions = errs.length
      ? [`Likely misspellings detected: ${errs.slice(0, 5).map((e) => `"${e.wrong}" → "${e.correct}"`).join(', ')}.`]
      : [];
    checks.content.push({
      id: 'spelling',
      name: 'Spelling & Grammar',
      weight: 5,
      score,
      suggestions,
      fixAction: errs.length ? 'fixSpelling' : null,
      fixTarget: 'section-summary',
      severity: errs.length === 0 ? 'ok' : errs.length <= 2 ? 'warning' : 'error',
    });
  }

  /* Repetition (4) */
  {
    const repeats = findRepetitions(state);
    const score = repeats.length === 0 ? 1 : repeats.length === 1 ? 0.5 : 0.1;
    const suggestions = repeats.length
      ? [`Repeated content detected: ${repeats[0].message}`]
      : [];
    checks.content.push({
      id: 'repetition',
      name: 'Repetition',
      weight: 4,
      score,
      suggestions,
      fixAction: suggestions.length ? 'scrollTo' : null,
      fixTarget: 'section-experience',
      severity: repeats.length ? 'warning' : 'ok',
    });
  }

  /* Generic phrases (3) */
  {
    const allText = collectAllText(state);
    const phrases = findGenericPhrases(allText);
    const score = phrases.length === 0 ? 1 : phrases.length <= 2 ? 0.5 : 0.2;
    const suggestions = phrases.length
      ? [`Replace generic phrases (e.g. "${phrases[0]}") with specific outcomes. They weaken bullets and don't help ATS.`]
      : [];
    checks.content.push({
      id: 'genericPhrases',
      name: 'Generic Phrases',
      weight: 3,
      score,
      suggestions,
      fixAction: suggestions.length ? 'scrollTo' : null,
      fixTarget: 'section-experience',
      severity: phrases.length ? 'warning' : 'ok',
    });
  }

  /* =========================================================
     SECTIONS (15)
     ========================================================= */

  /* Standard headings (5) — we always emit ATS headings; full marks unless name is empty */
  checks.sections.push({
    id: 'standardHeadings',
    name: 'Standard Headings',
    weight: 5,
    score: 1,
    suggestions: [],
    severity: 'ok',
  });

  /* Required sections present (10) */
  {
    const need = [
      { ok: !!summary?.trim(), label: 'Professional Summary', target: 'section-summary' },
      { ok: experience.some((e) => e.title && e.company), label: 'Work Experience', target: 'section-experience' },
      { ok: education.some((e) => e.degree && e.school), label: 'Education', target: 'section-education' },
      { ok: skills.some((s) => s.category && s.items.length > 0), label: 'Skills', target: 'section-skills' },
    ];
    const filled = need.filter((n) => n.ok).length;
    const score = filled / need.length;
    const suggestions = need.filter((n) => !n.ok).map((n) => `Add a ${n.label} section.`);
    const firstMissing = need.find((n) => !n.ok);
    checks.sections.push({
      id: 'requiredSections',
      name: 'Required Sections',
      weight: 10,
      score,
      suggestions,
      fixAction: firstMissing ? 'scrollTo' : null,
      fixTarget: firstMissing?.target,
      severity: score < 0.5 ? 'error' : score < 1 ? 'warning' : 'ok',
    });
  }

  /* =========================================================
     ATS ESSENTIALS (20)
     ========================================================= */

  /* Clean formatting (5) */
  {
    const allText = collectAllText(state);
    const dirty = hasSpecialChars(allText);
    checks.atsEssentials.push({
      id: 'cleanFormatting',
      name: 'Clean Formatting',
      weight: 5,
      score: dirty ? 0.3 : 1,
      suggestions: dirty
        ? ['Remove accented characters and special symbols (e.g. é → e). Some ATS systems mis-parse them.']
        : [],
      fixAction: dirty ? 'fixAsciiFold' : null,
      fixTarget: 'section-summary',
      severity: dirty ? 'warning' : 'ok',
    });
  }

  /* Date format (3) */
  {
    const dates = [
      ...experience.flatMap((e) => [e.startDate, e.endDate]),
      ...education.map((e) => e.graduationDate),
      ...certifications.map((c) => c.date),
    ].filter(Boolean);
    const score = dates.length === 0 ? 0.5 : 1;
    checks.atsEssentials.push({
      id: 'dateFormat',
      name: 'Date Format',
      weight: 3,
      score,
      suggestions: dates.length === 0 ? ['Add MM/YYYY dates to your work history and education.'] : [],
      fixAction: dates.length === 0 ? 'scrollTo' : null,
      fixTarget: 'section-experience',
      severity: dates.length === 0 ? 'warning' : 'ok',
    });
  }

  /* Links present (4) */
  {
    const hasLinkedIn = !!personalInfo.linkedin?.trim();
    const linkedInFormatted = hasLinkedIn && personalInfo.linkedin.includes('linkedin.com/in/');
    const hasGitHubOrPortfolio = !!personalInfo.github?.trim() || !!personalInfo.portfolio?.trim();
    let score = 0;
    const suggestions = [];
    let fixAction = null;
    if (hasLinkedIn) {
      score += linkedInFormatted ? 0.6 : 0.3;
      if (!linkedInFormatted) {
        suggestions.push('Use the full LinkedIn URL format: linkedin.com/in/yourname.');
        fixAction = 'fixLinkedInUrl';
      }
    } else {
      suggestions.push('Add your full LinkedIn URL (linkedin.com/in/yourname).');
    }
    if (hasGitHubOrPortfolio) score += 0.4;
    else suggestions.push('Add your GitHub or portfolio URL so recruiters can see your work.');
    checks.atsEssentials.push({
      id: 'linksPresent',
      name: 'Professional Links',
      weight: 4,
      score,
      suggestions,
      fixAction,
      fixTarget: 'personal-linkedin',
      severity: score < 0.5 ? 'warning' : 'ok',
    });
  }

  /* Contact completeness (4) */
  {
    const has = {
      name: !!personalInfo.name?.trim(),
      email: !!personalInfo.email?.trim(),
      phone: !!personalInfo.phone?.trim(),
      location: !!personalInfo.location?.trim(),
    };
    const filled = Object.values(has).filter(Boolean).length;
    const score = filled / 4;
    const suggestions = [];
    if (!has.name) suggestions.push('Add your full name.');
    if (!has.email) suggestions.push('Add your email.');
    if (!has.phone) suggestions.push('Add your phone number.');
    if (!has.location) suggestions.push('Add your city and country / state.');
    const firstMissing = !has.name ? 'personal-name' : !has.email ? 'personal-email' : !has.phone ? 'personal-phone' : 'personal-location';
    checks.atsEssentials.push({
      id: 'contactCompleteness',
      name: 'Contact Completeness',
      weight: 4,
      score,
      suggestions,
      fixAction: suggestions.length ? 'scrollTo' : null,
      fixTarget: firstMissing,
      severity: score < 0.6 ? 'error' : score < 1 ? 'warning' : 'ok',
    });
  }

  /* Name format (4) */
  {
    const name = personalInfo.name?.trim();
    const hasCreds = name ? nameHasCredentials(name) : false;
    const hasPunctuation = name ? /[(),/-]/.test(name) : false;
    const isAllLower = name ? name === name.toLowerCase() && name.length > 0 : false;
    const score = !name ? 0 : (hasCreds || isAllLower) ? 0.3 : hasPunctuation ? 0.6 : 1;
    const suggestions = [];
    if (hasCreds) suggestions.push('Remove credentials (MBA, CPA, etc.) from your name. Add them in Certifications instead.');
    if (isAllLower) suggestions.push('Capitalize your name properly (e.g. "Raja Irfan").');
    if (hasPunctuation) suggestions.push('Remove punctuation from your name (no parentheses, slashes, or hyphens).');
    checks.atsEssentials.push({
      id: 'nameFormat',
      name: 'Name Format',
      weight: 4,
      score,
      suggestions,
      fixAction: suggestions.length ? 'fixName' : null,
      fixTarget: 'personal-name',
      severity: score < 0.5 ? 'warning' : 'ok',
    });
  }

  /* =========================================================
     HR RED FLAGS (12)
     ========================================================= */

  /* Vague claims = generic phrase density */
  {
    const allText = collectAllText(state);
    const phrases = findGenericPhrases(allText);
    const score = phrases.length === 0 ? 1 : phrases.length <= 2 ? 0.6 : 0.2;
    const suggestions = phrases.length
      ? [`HR red flag: ${phrases.length} vague phrase(s) detected (e.g. "${phrases[0]}"). Replace with specifics.`]
      : [];
    checks.hrRedFlags.push({
      id: 'vagueClaims',
      name: 'Vague Claims',
      weight: 5,
      score,
      suggestions,
      fixAction: suggestions.length ? 'scrollTo' : null,
      fixTarget: 'section-summary',
      severity: phrases.length === 0 ? 'ok' : phrases.length <= 2 ? 'warning' : 'error',
    });
  }

  /* Missing metrics ratio (4) */
  {
    const allBullets = [
      ...experience.flatMap((e) => e.bullets || []),
      ...projects.flatMap((p) => p.bullets || []),
    ].filter((b) => b.trim());
    const withMetrics = allBullets.filter(hasMetric).length;
    const ratio = allBullets.length === 0 ? 0 : withMetrics / allBullets.length;
    const score = Math.min(1, ratio * 1.5);
    checks.hrRedFlags.push({
      id: 'missingMetrics',
      name: 'Missing Metrics',
      weight: 4,
      score,
      suggestions: score < 0.6 ? ['Less than half of your bullets have a measurable result. Recruiters skip vague impact statements.'] : [],
      fixAction: score < 0.6 ? 'scrollTo' : null,
      fixTarget: 'section-experience',
      severity: score < 0.4 ? 'warning' : 'ok',
    });
  }

  /* Credentials in name (3) */
  {
    const hasCreds = personalInfo.name ? nameHasCredentials(personalInfo.name) : false;
    checks.hrRedFlags.push({
      id: 'credentialsInName',
      name: 'Credentials Next to Name',
      weight: 3,
      score: hasCreds ? 0 : 1,
      suggestions: hasCreds
        ? ['Credentials (MBA, PhD, etc.) belong in their own section, not next to your name.']
        : [],
      fixAction: hasCreds ? 'fixName' : null,
      fixTarget: 'personal-name',
      severity: hasCreds ? 'warning' : 'ok',
    });
  }

  /* =========================================================
     SENIORITY (8)
     ========================================================= */
  {
    const mode = settings.mode;
    const hasJobs = experience.some((e) => e.title && e.company);
    const hasEdu = education.some((e) => e.degree);
    let score = 1;
    const suggestions = [];
    if (mode === 'experienced' && !hasJobs) {
      score = 0.3;
      suggestions.push('You picked "Experienced" mode but have no work experience yet. Switch to "Fresher" or add a role.');
    }
    if (mode === 'fresher' && !hasEdu) {
      score = 0.5;
      suggestions.push('You picked "Fresher" mode but have no education yet. Add your degree or certification.');
    }
    checks.seniority.push({
      id: 'modeMatchesContent',
      name: 'Mode Matches Content',
      weight: 8,
      score,
      suggestions,
      fixAction: suggestions.length ? 'scrollTo' : null,
      fixTarget: mode === 'experienced' ? 'section-experience' : 'section-education',
      severity: score < 0.6 ? 'warning' : 'ok',
    });
  }

  /* =========================================================
     TAILORING (10)
     ========================================================= */
  {
    const jd = (jobDescription || '').trim();
    if (!jd) {
      checks.tailoring.push({
        id: 'keywordMatch',
        name: 'Keyword Match vs Job Description',
        weight: 10,
        score: 0,
        notEvaluated: true,
        suggestions: ['Paste a job description in the Keyword panel to evaluate tailoring.'],
        fixAction: 'scrollTo',
        fixTarget: 'section-keyword-gap',
        severity: 'info',
      });
    } else {
      const { matchPercentage } = compareKeywords(jd, state);
      const score = Math.min(1, matchPercentage / 75); // 75%+ match = full marks
      const suggestions = score < 1
        ? [`Match is ${matchPercentage}%. Aim for 75%+ to pass most ATS filters.`]
        : [];
      checks.tailoring.push({
        id: 'keywordMatch',
        name: 'Keyword Match vs Job Description',
        weight: 10,
        score,
        suggestions,
        fixAction: suggestions.length ? 'scrollTo' : null,
        fixTarget: 'section-keyword-gap',
        severity: score < 0.5 ? 'warning' : 'ok',
      });
    }
  }

  /* =========================================================
     Aggregate
     ========================================================= */
  const categories = CATEGORY_DEFS.map((cat) => {
    const list = checks[cat.id];
    const evalChecks = list.filter((c) => !c.notEvaluated);
    const totalWeight = evalChecks.reduce((s, c) => s + c.weight, 0);
    const earned = evalChecks.reduce((s, c) => s + c.score * c.weight, 0);
    const pct = totalWeight === 0 ? null : Math.round((earned / totalWeight) * 100);
    return {
      id: cat.id,
      label: cat.label,
      weight: cat.weight,
      pct,
      checks: list,
      passed: list.filter((c) => c.score >= 0.85 && !c.notEvaluated).length,
      total: list.length,
      hasJD: cat.id !== 'tailoring' || !!jobDescription?.trim(),
    };
  });

  // Total weighted score over all evaluated checks
  let weightedSum = 0;
  let weightTotal = 0;
  for (const cat of categories) {
    if (cat.pct == null) continue;
    weightedSum += (cat.pct / 100) * cat.weight;
    weightTotal += cat.weight;
  }
  const totalScore = weightTotal === 0 ? 0 : Math.round((weightedSum / weightTotal) * 100);

  // Flat list of checks (for legacy callers)
  const flatChecks = categories.flatMap((c) => c.checks);

  // Top fixes — pick the 3 most impactful failing checks (weight * (1 - score))
  const topFixes = [...flatChecks]
    .filter((c) => !c.notEvaluated && c.suggestions.length > 0 && c.score < 1)
    .sort((a, b) => (b.weight * (1 - b.score)) - (a.weight * (1 - a.score)))
    .slice(0, 3);

  // Issues count
  const issues = flatChecks.filter((c) => !c.notEvaluated && c.score < 0.85).length;

  return {
    score: totalScore,
    categories,
    checks: flatChecks,
    topFixes,
    issues,
  };
}

/* ----- Helpers ----- */

function collectAllText(state) {
  const parts = [];
  parts.push(state.personalInfo?.name || '');
  parts.push(state.summary || '');
  for (const e of state.experience || []) parts.push(e.title, e.company, ...(e.bullets || []));
  for (const ed of state.education || []) parts.push(ed.degree, ed.school, ed.field);
  for (const s of state.skills || []) parts.push(s.category, ...(s.items || []));
  for (const p of state.projects || []) parts.push(p.name, p.description, ...(p.bullets || []));
  for (const a of state.accomplishments || []) parts.push(a.title, a.text);
  return parts.filter(Boolean).join(' ');
}
