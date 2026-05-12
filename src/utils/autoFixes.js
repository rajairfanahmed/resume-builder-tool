/**
 * Auto-fix engine — deterministic, safe transformations the user can
 * apply with a single click. No AI, no network.
 *
 * Each "fix" returns either:
 *   - { ok: true, patches: [...] }   // patches to dispatch into the reducer
 *   - { ok: false, message: '...' }  // when the input is fine or untouchable
 */

import { COMMON_MISSPELLINGS } from './contentChecks';

/* ----- Name: strip trailing credentials, capitalize ----- */

const CREDENTIAL_REGEX = /\s*,?\s*\b(MBA|CPA|CFA|PMP|PhD|Ph\.D|M\.S\.|MSc|B\.S\.|BSc|Jr\.?|Sr\.?|II|III|IV|Esq\.?)\b\.?$/i;

export function stripCredentialsFromName(name) {
  if (!name) return name;
  let out = name.trim();
  while (CREDENTIAL_REGEX.test(out)) {
    out = out.replace(CREDENTIAL_REGEX, '').trim().replace(/,$/, '').trim();
  }
  return out;
}

export function capitalizeName(name) {
  if (!name) return name;
  return name
    .toLowerCase()
    .split(/\s+/)
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w))
    .join(' ')
    .trim();
}

export function fixName(name) {
  const stripped = stripCredentialsFromName(name);
  const titled = capitalizeName(stripped);
  if (titled === (name || '').trim()) {
    return { ok: false, message: 'Name is already clean.' };
  }
  return {
    ok: true,
    patches: [{ type: 'SET_PERSONAL_INFO', field: 'name', value: titled }],
  };
}

/* ----- LinkedIn URL formatting ----- */

export function fixLinkedInUrl(value) {
  if (!value) return { ok: false, message: 'LinkedIn URL is empty.' };
  let v = value.trim();

  v = v.replace(/^https?:\/\//i, '').replace(/^www\./i, '');

  if (v.includes('linkedin.com/in/')) {
    if (v !== value.trim()) {
      return {
        ok: true,
        patches: [{ type: 'SET_PERSONAL_INFO', field: 'linkedin', value: v }],
      };
    }
    return { ok: false, message: 'LinkedIn URL already formatted.' };
  }
  if (v.includes('linkedin.com')) {
    return {
      ok: true,
      patches: [{ type: 'SET_PERSONAL_INFO', field: 'linkedin', value: `linkedin.com/in/${v.split('linkedin.com/').pop().replace(/^in\//, '')}` }],
    };
  }
  const slug = v.replace(/^\/+/, '').replace(/^in\//, '');
  return {
    ok: true,
    patches: [{ type: 'SET_PERSONAL_INFO', field: 'linkedin', value: `linkedin.com/in/${slug}` }],
  };
}

/* ----- ASCII fold (accented characters, smart quotes, dashes) ----- */

const ACCENT_MAP = {
  á: 'a', à: 'a', â: 'a', ä: 'a', ã: 'a', å: 'a', Á: 'A', À: 'A', Â: 'A', Ä: 'A', Ã: 'A', Å: 'A',
  é: 'e', è: 'e', ê: 'e', ë: 'e', É: 'E', È: 'E', Ê: 'E', Ë: 'E',
  í: 'i', ì: 'i', î: 'i', ï: 'i', Í: 'I', Ì: 'I', Î: 'I', Ï: 'I',
  ó: 'o', ò: 'o', ô: 'o', ö: 'o', õ: 'o', Ó: 'O', Ò: 'O', Ô: 'O', Ö: 'O', Õ: 'O',
  ú: 'u', ù: 'u', û: 'u', ü: 'u', Ú: 'U', Ù: 'U', Û: 'U', Ü: 'U',
  ñ: 'n', Ñ: 'N',
  ç: 'c', Ç: 'C',
  ß: 'ss',
  '\u2018': "'", '\u2019': "'", '\u201A': "'", '\u201B': "'",
  '\u201C': '"', '\u201D': '"', '\u201E': '"', '\u201F': '"',
  '\u2013': '-', '\u2014': '-', '\u2212': '-',
  '\u2026': '...',
  '\u00A0': ' ',
};

export function asciiFold(text) {
  if (!text) return text;
  // eslint-disable-next-line no-control-regex -- intentional ASCII range check
  return text.replace(/[^\x00-\x7F]/g, (ch) => ACCENT_MAP[ch] ?? ch);
}

export function fixAsciiFold(state) {
  const patches = [];

  if (asciiFold(state.personalInfo.name) !== state.personalInfo.name) {
    patches.push({
      type: 'SET_PERSONAL_INFO',
      field: 'name',
      value: asciiFold(state.personalInfo.name),
    });
  }

  if (asciiFold(state.summary) !== state.summary) {
    patches.push({ type: 'SET_SUMMARY', value: asciiFold(state.summary) });
  }

  for (const exp of state.experience || []) {
    let dirty = false;
    const updates = {};
    for (const key of ['title', 'company', 'location']) {
      if (asciiFold(exp[key]) !== exp[key]) {
        updates[key] = asciiFold(exp[key]);
        dirty = true;
      }
    }
    if (exp.bullets) {
      const folded = exp.bullets.map(asciiFold);
      if (folded.some((b, i) => b !== exp.bullets[i])) {
        updates.bullets = folded;
        dirty = true;
      }
    }
    if (dirty) patches.push({ type: 'UPDATE_ITEM', section: 'experience', id: exp.id, updates });
  }

  for (const proj of state.projects || []) {
    let dirty = false;
    const updates = {};
    for (const key of ['name', 'description']) {
      if (asciiFold(proj[key]) !== proj[key]) {
        updates[key] = asciiFold(proj[key]);
        dirty = true;
      }
    }
    if (proj.bullets) {
      const folded = proj.bullets.map(asciiFold);
      if (folded.some((b, i) => b !== proj.bullets[i])) {
        updates.bullets = folded;
        dirty = true;
      }
    }
    if (dirty) patches.push({ type: 'UPDATE_ITEM', section: 'projects', id: proj.id, updates });
  }

  for (const acc of state.accomplishments || []) {
    const text = asciiFold(acc.text);
    const title = asciiFold(acc.title || '');
    if (text !== acc.text || title !== (acc.title || '')) {
      patches.push({
        type: 'UPDATE_ITEM',
        section: 'accomplishments',
        id: acc.id,
        updates: { text, title },
      });
    }
  }

  if (patches.length === 0) {
    return { ok: false, message: 'No special characters detected.' };
  }
  return { ok: true, patches };
}

/* ----- Spelling auto-fix (whole word replace) ----- */

const buildMisspellingsRegex = () =>
  new RegExp('\\b(' + Object.keys(COMMON_MISSPELLINGS).join('|') + ')\\b', 'gi');

function correctMisspellings(text) {
  if (!text) return text;
  return text.replace(buildMisspellingsRegex(), (match) => {
    const lower = match.toLowerCase();
    const fix = COMMON_MISSPELLINGS[lower] || match;
    // Preserve capitalization of first letter.
    if (match[0] === match[0].toUpperCase()) return fix[0].toUpperCase() + fix.slice(1);
    return fix;
  });
}

export function fixSpelling(state) {
  const patches = [];

  if (correctMisspellings(state.summary) !== state.summary) {
    patches.push({ type: 'SET_SUMMARY', value: correctMisspellings(state.summary) });
  }
  for (const exp of state.experience || []) {
    const folded = (exp.bullets || []).map(correctMisspellings);
    if (folded.some((b, i) => b !== exp.bullets[i])) {
      patches.push({ type: 'UPDATE_ITEM', section: 'experience', id: exp.id, updates: { bullets: folded } });
    }
  }
  for (const proj of state.projects || []) {
    const folded = (proj.bullets || []).map(correctMisspellings);
    if (folded.some((b, i) => b !== proj.bullets[i])) {
      patches.push({ type: 'UPDATE_ITEM', section: 'projects', id: proj.id, updates: { bullets: folded } });
    }
  }
  for (const acc of state.accomplishments || []) {
    const text = correctMisspellings(acc.text);
    if (text !== acc.text) {
      patches.push({ type: 'UPDATE_ITEM', section: 'accomplishments', id: acc.id, updates: { text } });
    }
  }

  if (patches.length === 0) return { ok: false, message: 'No common misspellings detected.' };
  return { ok: true, patches };
}

/* ----- Bulk paste: comma/newline separated string -> array ----- */

export function splitCsvIntoSkills(text) {
  if (!text) return [];
  return text
    .split(/[,\n;\t]/g)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && s.length < 60);
}

/* ----- Apply a list of patches via a dispatch function ----- */

export function applyPatches(dispatch, patches) {
  for (const p of patches) {
    dispatch(p);
  }
}
