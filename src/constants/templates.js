/**
 * Resume Template Registry
 *
 * Single ATS-safe template ("classic"). One-column, professional, subtle
 * navy accent that the user can recolour through the accent picker.
 *
 * The multi-template engine remains in place so we can add additional
 * variants later — just append to TEMPLATES.
 */

export const TEMPLATES = [
  {
    id: 'classic',
    name: 'Classic',
    description: 'Single column, ATS-safe, subtle accent. Maximum recruiter compatibility.',
    atsSafe: true,
    badge: 'ATS Safe',
    supportsAccent: true,
  },
];

export const getTemplate = (id) =>
  TEMPLATES.find((t) => t.id === id) || TEMPLATES[0];

export const isModernTemplate = () => false;
