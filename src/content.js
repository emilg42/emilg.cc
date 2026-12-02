/**
 * Texts and lists of the start page. The projects (and articles) are Markdown
 * files in src/content/projects/; the short texts marked "placeholder" are
 * drafts — edit freely.
 */
export const links = {
  github: 'https://github.com/emilg42',
  x: 'https://x.com/emilg42',
  linkedin: 'https://www.linkedin.com/in/emilgoldbach',
  mail: 'contact@emilg.cc',
  // the CV the photo opens: put the file in public/ (public/cv.pdf). Until it is there
  // the built site shows the photo without the link, so nothing leads nowhere
  cv: '/cv.pdf',
};

// sections the header links to, in page order
export const sections = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
];

// who the site belongs to, and where I live (both in the footer)
export const owner = 'Emil Goldbach';
export const place = 'Munich, Germany';

// typed once under the headline
export const tagline = 'I like to build things.';

// placeholders
export const lead = 'Developer from Germany, into C, Python, Linux and event-based vision.';
export const about = 'I like small, fast tools and software that meets the real world — from window managers to event cameras.';
export const contact = 'Have a project, a question or just want to say hi? My inbox is open.';

export const highlights = [
  { icon: 'terminal', title: 'Systems', text: 'C · dwm · dmenu' },
  { icon: 'aperture', title: 'Vision', text: 'Event-based cameras' },
  { icon: 'code', title: 'Web', text: 'Astro · this site' },
  { icon: 'pin', title: 'Germany', text: 'Where I live' },
];

export const skills = [
  { name: 'C', note: 'systems & tools' },
  { name: 'Python', note: 'tools & data' },
  { name: 'C++', note: 'vision SDKs' },
  { name: 'JavaScript', note: 'the web' },
  { name: 'Linux', note: 'daily driver' },
  { name: 'Vim', note: 'editor' },
  { name: 'Git', note: 'version control' },
  { name: 'Astro', note: 'this site' },
];
