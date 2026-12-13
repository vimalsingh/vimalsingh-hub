/**
 * Single Source of Truth for Vimal Singh's Personal AI Project Hub.
 *
 * Edit this file to update personal details, contact info, social links,
 * categories, or Honest-AI disclaimer wording across the entire site.
 */

export type DisclaimerLevel = 'none' | 'general' | 'health' | 'finance' | 'spiritual';

export type CategoryIconName =
  | 'AudioWaveform'
  | 'Cpu'
  | 'Landmark'
  | 'HeartPulse'
  | 'Activity'
  | 'Compass'
  | 'BookOpen'
  | 'Sun'
  | 'Feather'
  | 'Layers';

export interface SocialLink {
  label: string;
  url: string;
  handle?: string;
}

export interface CategoryDefinition {
  slug: string;
  label: string;
  shortDescription: string;
  intro: string;
  icon: CategoryIconName;
  /** Light-mode accent hex (WCAG AA >= 4.5:1 on paper #FAF7F2 & #FFFFFF) */
  accentLight: string;
  /** Soft tint background for light mode */
  tintLight: string;
  /** Dark-mode accent hex (WCAG AA >= 4.5:1 on charcoal #151311 & #1F1C19) */
  accentDark: string;
  /** Soft tint background for dark mode */
  tintDark: string;
  defaultDisclaimer: DisclaimerLevel;
}

export const CATEGORIES = [
  {
    slug: 'riyaaz',
    label: 'Riyaaz',
    shortDescription:
      'Hindustani classical music training: daily vocal practice, sur and taal, built for learners.',
    intro:
      'Hindustani classical music training: daily vocal practice, sur and taal, built for learners. Calm, offline-ready practice instruments designed to support—never replace—learning from a guru.',
    icon: 'AudioWaveform',
    accentLight: '#8C1D2C',
    tintLight: '#FBECEF',
    accentDark: '#F28895',
    tintDark: '#2E171B',
    defaultDisclaimer: 'health',
  },
  {
    slug: 'tech',
    label: 'Tech',
    shortDescription:
      'Developer workflows, research synthesis, and architecture companions.',
    intro:
      'Practical engineering agents and utilities built to cut boilerplate, clarify system trade-offs, and turn messy technical research into calm, structured decisions.',
    icon: 'Cpu',
    accentLight: '#214E82',
    tintLight: '#EDF3FA',
    accentDark: '#82B4F2',
    tintDark: '#1A2533',
    defaultDisclaimer: 'none',
  },
  {
    slug: 'finance',
    label: 'Finance',
    shortDescription:
      'Cash-flow clarity, portfolio literacy, and calm expense sense-making.',
    intro:
      'Tools for understanding personal cash flow, recurring commitments, and financial trade-offs in plain language—built for clarity rather than speculation.',
    icon: 'Landmark',
    accentLight: '#1A6142',
    tintLight: '#EAF5F0',
    accentDark: '#6CD19E',
    tintDark: '#172921',
    defaultDisclaimer: 'finance',
  },
  {
    slug: 'health',
    label: 'Health',
    shortDescription: 'Lab report literacy, doctor-visit prep, and biomarker reflection.',
    intro:
      'Agents that translate dense health metrics and lab terminology into better questions for your clinician—always keeping human medical judgment in the driver’s seat.',
    icon: 'HeartPulse',
    accentLight: '#145E66',
    tintLight: '#E9F5F6',
    accentDark: '#66CBD6',
    tintDark: '#16282B',
    defaultDisclaimer: 'health',
  },
  {
    slug: 'fitness',
    label: 'Fitness',
    shortDescription:
      'Adaptive training blocks, mobility routines, and sustainable recovery.',
    intro:
      'Movement, strength, and conditioning companions designed around real schedules, travel constraints, and long-term joint longevity.',
    icon: 'Activity',
    accentLight: '#9E4514',
    tintLight: '#FBF1EB',
    accentDark: '#F29A63',
    tintDark: '#2B1E17',
    defaultDisclaimer: 'health',
  },
  {
    slug: 'spirituality',
    label: 'Spirituality',
    shortDescription:
      'Contemplative journaling, wisdom-text inquiry, and quiet reflection.',
    intro:
      'Gentle companions for exploring philosophical and contemplative traditions, examining daily habits of mind, and holding space for unhurried reflection.',
    icon: 'Compass',
    accentLight: '#85500E',
    tintLight: '#FAF3E8',
    accentDark: '#E8B464',
    tintDark: '#292115',
    defaultDisclaimer: 'spiritual',
  },
  {
    slug: 'learning',
    label: 'Learning',
    shortDescription:
      'Socratic study partners, deep reading synthesis, and mental models.',
    intro:
      'Interactive tutors and reading studio tools that test understanding through dialogue, spaced recall, and first-principles questioning instead of passive summaries.',
    icon: 'BookOpen',
    accentLight: '#433F8A',
    tintLight: '#F0EFFA',
    accentDark: '#ABA7F5',
    tintDark: '#201F33',
    defaultDisclaimer: 'none',
  },
  {
    slug: 'everyday-life',
    label: 'Everyday Life',
    shortDescription:
      'Thoughtful trip planning, home logistics, and family decision helpers.',
    intro:
      'Small, dependable agents for the friction of ordinary weeks—itineraries, meal coordination, household maintenance, and calmer everyday planning.',
    icon: 'Sun',
    accentLight: '#445C20',
    tintLight: '#F1F5EA',
    accentDark: '#A8CF72',
    tintDark: '#202818',
    defaultDisclaimer: 'none',
  },
  {
    slug: 'creative',
    label: 'Creative',
    shortDescription:
      'Editorial drafting, narrative structure, and visual ideation tools.',
    intro:
      'Studio instruments for shaping rough notes into clear essays, storyboards, and product narratives while preserving the author’s own voice.',
    icon: 'Feather',
    accentLight: '#822E55',
    tintLight: '#F9EEF3',
    accentDark: '#EB8FB8',
    tintDark: '#2B1B23',
    defaultDisclaimer: 'none',
  },
] as const satisfies readonly CategoryDefinition[];

export type CategorySlug = (typeof CATEGORIES)[number]['slug'];

export const CATEGORY_SLUGS = CATEGORIES.map((c) => c.slug) as [
  CategorySlug,
  ...CategorySlug[],
];

export const PROJECT_TYPES = [
  { value: 'agent', label: 'Agent', description: 'Autonomous or tool-using AI workflow' },
  { value: 'app', label: 'App', description: 'Interactive end-to-end web application' },
  { value: 'tool', label: 'Tool', description: 'Focused single-purpose utility' },
  {
    value: 'experiment',
    label: 'Experiment',
    description: 'Exploratory prototype or evaluation',
  },
  {
    value: 'dataset',
    label: 'Dataset',
    description: 'Curated benchmark, prompts, or corpus',
  },
  {
    value: 'write-up',
    label: 'Write-up',
    description: 'Deep architectural essay or study',
  },
] as const;

export type ProjectType = (typeof PROJECT_TYPES)[number]['value'];
export const PROJECT_TYPE_VALUES = PROJECT_TYPES.map((t) => t.value) as [
  ProjectType,
  ...ProjectType[],
];

export const PROJECT_STATUSES = [
  { value: 'live', label: 'Live', order: 1, summary: 'Deployed and actively maintained' },
  {
    value: 'beta',
    label: 'Beta',
    order: 2,
    summary: 'Publicly usable; refining edge cases',
  },
  {
    value: 'building',
    label: 'Building',
    order: 3,
    summary: 'In active development right now',
  },
  {
    value: 'idea',
    label: 'Idea',
    order: 4,
    summary: 'Scoped concept queued for exploration',
  },
  {
    value: 'paused',
    label: 'Paused',
    order: 5,
    summary: 'On hold; documented for reference',
  },
  {
    value: 'archived',
    label: 'Archived',
    order: 6,
    summary: 'Retired experiment; lessons preserved',
  },
] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number]['value'];
export const PROJECT_STATUS_VALUES = PROJECT_STATUSES.map((s) => s.value) as [
  ProjectStatus,
  ...ProjectStatus[],
];

export const COST_MODELS = {
  free: { label: 'Free to use', shortLabel: 'Free' },
  'bring-your-own-key': { label: 'Bring your own API key', shortLabel: 'BYOK' },
  'login-required': { label: 'Free account required', shortLabel: 'Login required' },
  paid: { label: 'Paid tier', shortLabel: 'Paid' },
} as const;

export type CostToUse = keyof typeof COST_MODELS;

export const DISCLAIMERS: Record<
  Exclude<DisclaimerLevel, 'none'>,
  { badge: string; short: string; full: string }
> = {
  general: {
    badge: 'AI-assisted tool',
    short: 'A starting point for exploration—verify important details independently.',
    full: 'This project uses language models that can make mistakes or miss context. Treat its outputs as a thoughtful starting point rather than verified fact.',
  },
  health: {
    badge: 'Not medical advice',
    short:
      'A starting point for understanding, not a substitute for professional medical advice.',
    full: 'This tool is an educational personal project for organizing questions and health concepts. It does not diagnose, treat, or replace consultation with a qualified physician or healthcare professional.',
  },
  finance: {
    badge: 'Not financial advice',
    short:
      'A starting point for clarity, not a substitute for professional financial or tax advice.',
    full: 'This project helps explore personal budgeting and financial scenarios for educational purposes. Nothing it produces is fiduciary, investment, legal, or tax advice—consult a certified professional before acting.',
  },
  spiritual: {
    badge: 'Reflective companion',
    short:
      'A starting point for personal reflection, not a substitute for professional or pastoral care.',
    full: 'This project offers prompts and textual perspectives for quiet inquiry. It has no lived wisdom or consciousness and is never a substitute for human community, spiritual mentorship, or mental-health support.',
  },
};

export const SITE_CONFIG = {
  name: 'Vimal Singh',
  domain: 'vimalsingh.com',
  siteUrl: 'https://vimalsingh.com',
  tagline: "Product mind, builder's hands: AI projects made to be useful",
  bio: "I'm a product person who loves technology and builds AI tools to make everyday life easier. These are my projects, shared in the hope they help you too.",
  email: 'hello@vimalsingh.com',
  location: '',
  /**
   * Social links: kept blank for now per brief.
   * When ready, add entries such as:
   * { label: 'GitHub', url: 'https://github.com/vimalsingh', handle: '@vimalsingh' }
   */
  socials: [] as SocialLink[],
  categories: CATEGORIES,
  analytics: {
    /** Off by default (no cookies, no trackers). See DEPLOY.md to enable optional Cloudflare Web Analytics. */
    cloudflareBeaconToken: '',
  },
} as const;

export function getCategoryBySlug(slug: string): CategoryDefinition | undefined {
  return CATEGORIES.find((cat) => cat.slug === slug);
}

export function getStatusMeta(status: ProjectStatus) {
  return PROJECT_STATUSES.find((s) => s.value === status) ?? PROJECT_STATUSES[0];
}

export function getTypeMeta(type: ProjectType) {
  return PROJECT_TYPES.find((t) => t.value === type) ?? PROJECT_TYPES[0];
}
