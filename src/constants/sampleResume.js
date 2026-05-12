/**
 * Sample resume used by the "Load sample" button.
 * Realistic, populated content that demonstrates every section.
 */

import { nanoid } from 'nanoid';

const id = () => nanoid(10);

export const createSampleResume = () => ({
  personalInfo: {
    name: 'Jordan Carter',
    targetTitle: 'Senior Frontend Engineer',
    email: 'jordan.carter@example.com',
    phone: '+1 415 555 0177',
    phoneCountry: 'US',
    location: 'San Francisco, CA',
    linkedin: 'linkedin.com/in/jordancarter',
    github: 'github.com/jordancarter',
    portfolio: 'jordancarter.dev',
  },
  summary:
    'Senior frontend engineer with 6+ years of experience building accessible, performant React and TypeScript applications. Led teams of 3–6 engineers delivering products used by 200K+ users. Comfortable across the stack, with a focus on design systems, performance, and developer experience.',
  experience: [
    {
      id: id(),
      title: 'Senior Frontend Engineer',
      company: 'Loomly',
      location: 'San Francisco, CA',
      startDate: '2023-02',
      endDate: '',
      current: true,
      bullets: [
        'Led migration of a legacy Angular dashboard to React + TypeScript, reducing average page load time from 3.4s to 1.1s (68% faster).',
        'Designed and shipped a shared design system used by 4 product teams, cutting feature delivery time by 35%.',
        'Mentored 3 junior engineers and ran weekly code reviews, lifting team velocity by 20% over two quarters.',
      ],
    },
    {
      id: id(),
      title: 'Frontend Engineer',
      company: 'Brightline',
      location: 'Remote',
      startDate: '2020-06',
      endDate: '2023-01',
      current: false,
      bullets: [
        'Built a React + Node.js admin tool used by 12K internal users, replacing 3 legacy applications.',
        'Optimized a 30K-row data table with virtualization, cutting render time from 4s to 250ms.',
        'Partnered with design to launch a new onboarding flow, increasing activation by 18% in 6 weeks.',
      ],
    },
  ],
  education: [
    {
      id: id(),
      school: 'University of California, Berkeley',
      degree: 'Bachelor of Science',
      field: 'Computer Science',
      location: 'Berkeley, CA',
      graduationDate: '2019-05',
      gpa: '3.7 / 4.0',
    },
  ],
  skills: [
    {
      id: id(),
      category: 'Languages & Frameworks',
      items: ['TypeScript', 'JavaScript', 'React', 'Node.js', 'Next.js', 'GraphQL'],
    },
    {
      id: id(),
      category: 'Tools & Platforms',
      items: ['Git', 'AWS', 'Docker', 'PostgreSQL', 'Redis', 'Vite', 'Webpack'],
    },
    {
      id: id(),
      category: 'Practices',
      items: ['Accessibility (WCAG)', 'Design Systems', 'Performance Optimization', 'CI/CD', 'Code Review'],
    },
  ],
  certifications: [
    {
      id: id(),
      name: 'AWS Certified Cloud Practitioner',
      issuer: 'Amazon Web Services',
      date: '2024-03',
      url: '',
    },
  ],
  languages: [
    { id: id(), language: 'English', proficiency: 'Native' },
    { id: id(), language: 'Spanish', proficiency: 'Intermediate' },
  ],
  projects: [
    {
      id: id(),
      name: 'OpenChart',
      url: 'github.com/jordancarter/openchart',
      description:
        'Open-source charting library built on D3 and React, optimized for accessibility and SSR.',
      bullets: [
        'Implemented 9 chart types with full keyboard navigation and screen-reader support.',
        'Reached 2.4K GitHub stars and was featured in two industry newsletters.',
      ],
    },
  ],
  accomplishments: [
    {
      id: id(),
      title: 'Speaker at React Summit',
      text: 'Presented "Performance Without Pain" to 800+ attendees in Amsterdam, 2024.',
    },
    {
      id: id(),
      title: 'Hackathon Winner',
      text: 'First place at the 2023 Bay Area Civic Tech Hackathon (team of 4).',
    },
    {
      id: id(),
      title: 'Mentorship',
      text: 'Mentored 12 bootcamp graduates through the Out in Tech program.',
    },
  ],
  jobDescription: '',
  settings: {
    mode: 'experienced',
    template: 'classic',
    accentColor: '#2563eb',
  },
});
