/**
 * Content quality checks used by the ATS scoring engine.
 *
 * Each function returns either a boolean or a list of offending items
 * (so the UI can highlight the exact bullet).
 *
 * All checks are pure functions, deterministic, and run in O(n) over
 * the resume content. No network, no AI.
 */

/* ----- Generic / weak phrases -----------------------------------------
   Phrases recruiters and HR red-flag because they signal vague impact.
   Match is case-insensitive, whole-word.
   ----------------------------------------------------------------------- */

export const GENERIC_PHRASES = [
  'responsible for',
  'duties included',
  'worked on',
  'helped with',
  'assisted with',
  'in charge of',
  'team player',
  'hard worker',
  'detail oriented',
  'detail-oriented',
  'go-getter',
  'go getter',
  'self starter',
  'self-starter',
  'hit the ground running',
  'think outside the box',
  'synergy',
  'results driven',
  'results-driven',
  'a quick learner',
  'familiar with',
];

const phraseRegex = new RegExp(
  '\\b(' + GENERIC_PHRASES.map((p) => p.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')).join('|') + ')\\b',
  'i',
);

export function findGenericPhrases(text) {
  if (!text) return [];
  const lower = text.toLowerCase();
  const hits = new Set();
  for (const phrase of GENERIC_PHRASES) {
    if (lower.includes(phrase)) hits.add(phrase);
  }
  return [...hits];
}

export function hasGenericPhrase(text) {
  return phraseRegex.test(text || '');
}

/* ----- Misspellings (small bundled dictionary) ------------------------
   Whole-word, case-insensitive. We deliberately stay narrow so we
   never flag tech terms or proper nouns.
   ----------------------------------------------------------------------- */

export const COMMON_MISSPELLINGS = {
  recieve: 'receive',
  recieved: 'received',
  occured: 'occurred',
  occuring: 'occurring',
  definately: 'definitely',
  seperate: 'separate',
  seperated: 'separated',
  managment: 'management',
  enviroment: 'environment',
  enviornment: 'environment',
  responsable: 'responsible',
  developement: 'development',
  developped: 'developed',
  wich: 'which',
  thier: 'their',
  untill: 'until',
  begining: 'beginning',
  publically: 'publicly',
  accomodate: 'accommodate',
  acheive: 'achieve',
  acheived: 'achieved',
  acheivement: 'achievement',
  adress: 'address',
  apparant: 'apparent',
  arguement: 'argument',
  buisness: 'business',
  calender: 'calendar',
  collegue: 'colleague',
  comming: 'coming',
  commited: 'committed',
  concious: 'conscious',
  decison: 'decision',
  goverment: 'government',
  greatful: 'grateful',
  independant: 'independent',
  knowlege: 'knowledge',
  liason: 'liaison',
  maintainance: 'maintenance',
  occassion: 'occasion',
  occassional: 'occasional',
  occassionally: 'occasionally',
  prefered: 'preferred',
  recomend: 'recommend',
  recommandation: 'recommendation',
  refered: 'referred',
  succesful: 'successful',
  succesfully: 'successfully',
  truely: 'truly',
};

const misspellingsRegex = new RegExp(
  '\\b(' + Object.keys(COMMON_MISSPELLINGS).join('|') + ')\\b',
  'gi',
);

export function findMisspellings(text) {
  if (!text) return [];
  const out = [];
  const seen = new Set();
  let m;
  misspellingsRegex.lastIndex = 0;
  while ((m = misspellingsRegex.exec(text)) !== null) {
    const word = m[1].toLowerCase();
    if (!seen.has(word)) {
      seen.add(word);
      out.push({ wrong: m[1], correct: COMMON_MISSPELLINGS[word] });
    }
  }
  return out;
}

/* ----- Quantifiable impact ------------------------------------------- */

const METRIC_REGEX = /(\d+[\d,.]*\s?(%|percent|x|\+|k|m|b|hrs?|hours?|minutes?|days?|weeks?|months?|years?|users?|customers?|clients?|requests?|reqs?|ms|sec|seconds?))|(\$\d)|(\d+\s?(?:to|→|->|\u2192)\s?\d)/i;

export function hasMetric(text) {
  if (!text) return false;
  if (/\$\d/.test(text)) return true;
  if (METRIC_REGEX.test(text)) return true;
  return /\b\d{2,}\b/.test(text);
}

export function bulletsWithoutMetrics(items, getter = (x) => x) {
  return items.filter((b) => {
    const t = getter(b)?.trim() || '';
    if (!t || t.split(/\s+/).length < 5) return false;
    return !hasMetric(t);
  });
}

/* ----- Repetition between sections ----------------------------------- */

const norm = (s) =>
  (s || '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export function findRepetitions(state) {
  const repeats = [];
  const projectNames = (state.projects || [])
    .map((p) => norm(p.name))
    .filter((s) => s.length >= 8);

  for (const exp of state.experience || []) {
    const bag = [exp.company, exp.title, ...(exp.bullets || [])]
      .map(norm)
      .filter(Boolean);
    for (const pn of projectNames) {
      if (bag.some((b) => b.includes(pn))) {
        repeats.push({
          where: 'experience-vs-projects',
          token: pn,
          message: `"${pn}" appears in both Work Experience and Projects.`,
        });
      }
    }
  }

  // Bullet duplication anywhere
  const allBullets = [
    ...(state.experience || []).flatMap((e) => (e.bullets || []).map(norm)),
    ...(state.projects || []).flatMap((p) => (p.bullets || []).map(norm)),
    ...(state.accomplishments || []).map((a) => norm(a.text)),
  ].filter((s) => s.length >= 30);

  const seen = new Map();
  for (const b of allBullets) {
    seen.set(b, (seen.get(b) || 0) + 1);
  }
  for (const [b, count] of seen) {
    if (count > 1) {
      repeats.push({
        where: 'duplicate-bullet',
        token: b.slice(0, 40) + '…',
        message: `Bullet text appears ${count} times across sections.`,
      });
    }
  }

  return repeats;
}

/* ----- Bullet consistency -------------------------------------------- */

export function bulletConsistencyScore(items) {
  const lengths = items
    .map((b) => (b || '').trim().split(/\s+/).length)
    .filter((n) => n > 1);

  if (lengths.length < 2) return 1;
  const min = Math.min(...lengths);
  const max = Math.max(...lengths);
  if (max <= min) return 1;
  const ratio = min / max;
  return Math.max(0, Math.min(1, ratio));
}

export function endsConsistent(items) {
  const endings = items.map((b) => /[.!?]\s*$/.test((b || '').trim()));
  const trues = endings.filter(Boolean).length;
  return trues === 0 || trues === endings.length;
}
