/**
 * AI prompt templates for ResumeForge.
 *
 * Each function returns an array of chat messages ready for the
 * `chatStream` helper. We keep prompts short, role-aware, and bias the
 * model towards ATS-friendly bullets with metric placeholders ([X%], etc.)
 * rather than fabricated numbers.
 */

const SYSTEM_BASE = `You are a senior resume coach helping a job seeker write a strong, ATS-friendly resume.
Rules you MUST follow:
- Start every bullet with a strong action verb (Led, Built, Designed, Optimized, etc.).
- Include MEASURABLE outcomes — but if a number is unknown, use a placeholder like [X%], [N users], or [$M].
- Never invent specific numbers, dates, or company names that the user did not provide.
- Keep each bullet to 1–2 lines max (under 30 words).
- Use plain text only — no markdown formatting, no bullet markers in your output.
- Match the user's target role keywords when they're given.`;

/* -------------------------------------------------------------------- */

/** Write a 3–4 sentence professional summary. */
export function summaryPrompt({ targetTitle, mode, experience = [], skills = [], education = [] }) {
  const recentRoles = experience
    .filter((e) => e.title || e.company)
    .slice(0, 3)
    .map((e) => `- ${e.title || ''} at ${e.company || ''}${e.bullets?.length ? ` (${e.bullets[0]})` : ''}`)
    .join('\n');
  const topSkills = skills
    .flatMap((c) => c.items)
    .filter(Boolean)
    .slice(0, 12)
    .join(', ');
  const eduLine = education
    .filter((e) => e.degree || e.school)
    .slice(0, 1)
    .map((e) => `${e.degree || ''}${e.field ? ' in ' + e.field : ''} – ${e.school || ''}`)
    .join('');

  const role = targetTitle || 'professional';

  const userMsg = [
    `Write a 3–4 sentence professional summary for my resume.`,
    `Target role: ${role}.`,
    mode === 'fresher'
      ? `I am a recent graduate / early career.`
      : `I have professional work experience.`,
    recentRoles ? `Most recent experience:\n${recentRoles}` : '',
    topSkills ? `Key skills: ${topSkills}` : '',
    eduLine ? `Education: ${eduLine}` : '',
    '',
    `Output ONLY the summary text. No preamble, no headings, no quotes.`,
  ].filter(Boolean).join('\n');

  return [
    { role: 'system', content: SYSTEM_BASE },
    { role: 'user', content: userMsg },
  ];
}

/** Rewrite a single weak bullet into a stronger one. */
export function bulletImprovePrompt({ bullet, role, company, targetTitle }) {
  const userMsg = [
    `Rewrite this resume bullet point so it is stronger and more ATS-friendly.`,
    role && company ? `Role: ${role} at ${company}.` : role ? `Role: ${role}.` : '',
    targetTitle ? `Target role I'm applying for: ${targetTitle}.` : '',
    '',
    `Original bullet:`,
    `"${bullet}"`,
    '',
    `Requirements:`,
    `- Start with a strong action verb.`,
    `- Include a measurable outcome — if I didn't give a number, use a placeholder like [X%] or [N users] so I can fill it in.`,
    `- Do not invent specific numbers.`,
    `- Keep it under 30 words, one line if possible.`,
    `- Output ONLY the rewritten bullet, no quotes, no preamble.`,
  ].filter(Boolean).join('\n');

  return [
    { role: 'system', content: SYSTEM_BASE },
    { role: 'user', content: userMsg },
  ];
}

/** Generate 1–2 bullets that weave a missing JD keyword into a given role. */
export function tailoredBulletPrompt({ keyword, role, company, targetTitle, jobDescription }) {
  const userMsg = [
    `I'm tailoring my resume to a specific job posting.`,
    `Target role: ${targetTitle || 'this role'}.`,
    role && company ? `My current role: ${role} at ${company}.` : '',
    `Keyword I want to weave in: "${keyword}".`,
    jobDescription
      ? `\nRelevant excerpt from the job description:\n${jobDescription.slice(0, 600)}`
      : '',
    '',
    `Write 2 different bullet point options I could add to this role that NATURALLY use the keyword "${keyword}".`,
    `Rules:`,
    `- Start with a strong action verb.`,
    `- Use a placeholder like [X%] or [N users] where I should add my real metric.`,
    `- Don't invent specific numbers or claims I didn't make.`,
    `- Each bullet must be under 30 words.`,
    `- Output ONLY the two bullets, one per line. No numbering, no preamble.`,
  ].filter(Boolean).join('\n');

  return [
    { role: 'system', content: SYSTEM_BASE },
    { role: 'user', content: userMsg },
  ];
}
