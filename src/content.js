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

// the hero's other texts, in both languages (the language key switches them)
export const hero = {
  lead: {
    en: 'Student with a passion for UAVs, computer vision and robotics.',
    de: 'Student mit Leidenschaft für UAVs, Computer Vision und Robotik.',
  },
  place: { en: 'Munich, Germany', de: 'München, Deutschland' },
  school: 'KIT',
  study: { en: 'Mechatronics and Information Technology', de: 'Mechatronik und Informationstechnik' },
  work: { en: 'Explore my work', de: 'Meine Projekte' },
  contact: { en: 'Get in touch', de: 'Kontakt' },
};

// about me, in both languages too. A hyphen (U+2011) and spaces (U+00A0) where the line
// does not break
export const about = {
  en: "Mechatronics student at KIT with hands‑on experience in over 25 personal projects. I've participated in competitions and hackathons, and worked at the German Aerospace Center (DLR) and ABB Robotics.",
  de: 'Mechatronikstudent am KIT mit Praxiserfahrung aus über 25 eigenen Projekten. Ich habe an Wettbewerben und Hackathons teilgenommen und am Deutschen Zentrum für Luft- und Raumfahrt (DLR) sowie bei ABB Robotics gearbeitet.',
};

export const stats = [
  { value: '25+', label: { en: 'Technical Projects', de: 'Technische Projekte' } },
  { value: '3+', label: { en: 'Competitions', de: 'Wettbewerbe' } },
  { value: '50M+', label: { en: 'Tokens Used', de: 'Tokens verbraucht' } },
];

// its four cards (their icons are in Icon.astro); a soft hyphen (U+00AD) where a long
// word may break on a narrow card, a hyphen (U+2011) where it does not
export const highlights = [
  {
    icon: 'trophy',
    title: { en: 'Competition Ready', de: 'Wettbewerbs­erprobt' },
    text: { en: 'Hackathons & competitions', de: 'Hackathons & Wettbewerbe' },
  },
  {
    icon: 'drone',
    title: { en: 'FPV Hobbyist', de: 'FPV-Hobbyist' },
    text: { en: 'Building and flying quads', de: 'Quads bauen und fliegen' },
  },
  {
    icon: 'cap',
    title: { en: 'Engineering Student', de: 'Ingenieur­student' },
    text: { en: 'Mechatronics at KIT', de: 'Mechatronik am KIT' },
  },
  {
    icon: 'lock-on',
    title: { en: 'Defense Tech', de: 'Defense Tech' },
    text: { en: 'UAVs, sensing & autonomy', de: 'UAVs, Sensorik & Autonomie' },
  },
];

// placeholders (the lead stands in the footer and is what search engines show)
export const lead = 'Developer from Germany, into C, Python, Linux and event-based vision.';
export const contact = 'Have a project, a question or just want to say hi? My inbox is open.';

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
