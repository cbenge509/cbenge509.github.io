/** Facts about Cris that more than one component needs. */

export const SITE_URL = 'https://cbenge509.github.io';
export const NAME = 'Cris Benge';
export const EMPLOYER = 'Google';

export const SOCIAL_LINKS: readonly {label: string; href: string}[] = [
  {label: 'LinkedIn', href: 'https://www.linkedin.com/in/crisbenge/'},
  {label: 'GitHub', href: 'https://github.com/cbenge509'},
];

/** Oldest first. The first step has no school. */
export const DEGREES: readonly {degree: string; school?: string}[] = [
  {degree: 'High school diploma'},
  {
    degree: 'B.S. in Information Systems',
    school: 'Indiana Wesleyan University',
  },
  {degree: 'Master of Information and Data Science', school: 'UC Berkeley'},
  {degree: 'M.S. in Computer Science', school: 'Columbia University'},
];
