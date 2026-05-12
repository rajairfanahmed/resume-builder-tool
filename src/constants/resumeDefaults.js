/**
 * Resume Default State & Constants
 * Defines the complete data shape for the resume and provides sample data.
 */

/**
 * Creates an empty resume state. This is the initial state
 * when a user first opens the app.
 */
export const createEmptyResume = () => ({
  personalInfo: {
    name: '',
    targetTitle: '',
    email: '',
    phone: '',
    phoneCountry: '',     // ISO-2 (e.g. "US"). Auto-detected on first load.
    location: '',
    linkedin: '',
    github: '',
    portfolio: '',
  },
  summary: '',
  experience: [],
  education: [],
  skills: [],
  certifications: [],
  languages: [],
  projects: [],
  accomplishments: [],
  jobDescription: '',
  settings: {
    mode: 'experienced',          // 'experienced' | 'fresher'
    template: 'classic',          // Only 'classic' for now (registry expandable)
    accentColor: '#1f3a5f',       // Tasteful navy; user can recolour
  },
});

/**
 * Normalize a state loaded from older versions of localStorage / sample data
 * so missing fields default to safe values. Keeps backward compatibility.
 */
export const normalizeResumeState = (raw) => {
  if (!raw || typeof raw !== 'object') return createEmptyResume();
  const empty = createEmptyResume();
  return {
    ...empty,
    ...raw,
    personalInfo: { ...empty.personalInfo, ...(raw.personalInfo || {}) },
    accomplishments: (raw.accomplishments || []).map((a) => ({
      title: '',
      text: '',
      ...a,
    })),
    settings: { ...empty.settings, ...(raw.settings || {}) },
  };
};

/**
 * Section order based on mode.
 */
export const SECTION_ORDER = {
  experienced: [
    'summary',
    'experience',
    'skills',
    'projects',
    'education',
    'certifications',
    'languages',
    'accomplishments',
  ],
  fresher: [
    'summary',
    'education',
    'skills',
    'projects',
    'experience',
    'certifications',
    'languages',
    'accomplishments',
  ],
};

export const SECTION_LABELS = {
  personalInfo: 'Personal Information',
  summary: 'Professional Summary',
  experience: 'Work Experience',
  education: 'Education',
  skills: 'Skills',
  certifications: 'Certifications',
  languages: 'Languages',
  projects: 'Projects',
  accomplishments: 'Accomplishments',
};

/* Section headings used in both preview and PDF. Title case (not uppercase)
   so they match the clean look of the reference resume. */
export const ATS_HEADINGS = {
  summary: 'Professional Summary',
  experience: 'Work Experience',
  education: 'Education',
  skills: 'Skills',
  certifications: 'Certifications',
  languages: 'Languages',
  projects: 'Projects',
  accomplishments: 'Awards and Honors',
  keyAchievements: 'Key Achievements',
};

export const ACTION_VERBS = [
  'Achieved', 'Administered', 'Analyzed', 'Architected', 'Automated',
  'Built', 'Collaborated', 'Configured', 'Coordinated', 'Created',
  'Debugged', 'Delivered', 'Deployed', 'Designed', 'Developed',
  'Documented', 'Enhanced', 'Engineered', 'Established', 'Executed',
  'Facilitated', 'Generated', 'Identified', 'Implemented', 'Improved',
  'Increased', 'Integrated', 'Launched', 'Led', 'Maintained', 'Managed',
  'Mentored', 'Migrated', 'Monitored', 'Negotiated', 'Optimized',
  'Orchestrated', 'Owned', 'Partnered', 'Performed', 'Pioneered', 'Planned',
  'Reduced', 'Refactored', 'Researched', 'Resolved', 'Revamped',
  'Scaled', 'Shipped', 'Simplified', 'Spearheaded', 'Streamlined', 'Supervised',
  'Tested', 'Trained', 'Transformed', 'Troubleshot', 'Upgraded',
];

export const PROFICIENCY_LEVELS = [
  'Native',
  'Fluent',
  'Advanced',
  'Intermediate',
  'Beginner',
];

/* Accent presets — tasteful, ATS-friendly shades only.
   These tint the name, section heading text, and underlines. */
export const ACCENT_PRESETS = [
  { id: 'navy',     value: '#1f3a5f', label: 'Navy' },
  { id: 'charcoal', value: '#222222', label: 'Charcoal' },
  { id: 'blue',     value: '#1d4ed8', label: 'Blue' },
  { id: 'teal',     value: '#0f766e', label: 'Teal' },
  { id: 'maroon',   value: '#7f1d1d', label: 'Maroon' },
  { id: 'slate',    value: '#334155', label: 'Slate' },
];
