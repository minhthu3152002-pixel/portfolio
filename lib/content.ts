import data from '@/content/content.json';

export type Lang = 'en' | 'vi';

/** A localizable field: either a plain string (same in both langs, e.g. a
 *  proper noun) or an { en, vi } pair. `t()` resolves it to a string. */
export type Localized = string | { en: string; vi?: string };

/** Resolve a localizable field to a string for the given language, with
 *  graceful fallback (missing vi -> en; plain string -> itself). */
export function t(field: Localized | null | undefined, lang: Lang): string {
  if (field == null) return '';
  if (typeof field === 'string') return field;
  return field[lang] ?? field.en ?? '';
}

export type NavLink = { label: Localized; href: string };
export type Social = { label: Localized; href: string };

/** A top-level navbar-menu item. `id` selects its dropdown content in Nav. */
export type NavMenuItem = { id: string; label: Localized; enabled?: boolean };

/** A large section headline: localizable text with an optional `enabled` flag
 *  (set false to hide the headline without touching code). */
export type SectionHeading = { enabled?: boolean; en: string; vi?: string };
export type Cta = { label: Localized; href: string };

export type ProjectColors = { bg: string; fg: string; accent: string };

/** Gallery entry: [src, caption] or [src, caption, 1] where 1 = full width. */
export type GalleryItem =
  | [string, Localized]
  | [string, Localized, number];

/** Stat entry: [value, label] — value is usually a plain string (a number)
 *  but may be localized too (e.g. a short text metric like "Multi-source"). */
export type Stat = [Localized, Localized];

/** Text block: a bullet list by default, or `prose: true` for paragraph(s).
 *  Optional `title` renders a small sub-heading above the block. Items may
 *  carry trusted inline <b>/<a> markup from content.json. `boxed` forces the
 *  card chrome back on even inside a `flatText` group (an explicit per-block
 *  override, e.g. a strategy-shift pair that should stay boxed). */
export type TextBlock = {
  type: 'text';
  title?: Localized;
  prose?: boolean;
  boxed?: boolean;
  items: Localized[];
};
/** Optional `title` renders a small sub-heading above the number cards. */
export type StatsBlock = { type: 'stats'; title?: Localized; items: Stat[] };
export type GalleryBlock = { type: 'gallery'; title?: Localized; items: GalleryItem[] };

/** One slice of a donut chart: a plain 0-100 percentage + localized label. */
export type ChartDatum = { label: Localized; value: number };

/** A small donut chart (recharts) with an optional title/subtitle above,
 *  an insight `note` below, and an even smaller `sourceNote` caption under
 *  that (e.g. a channel list) — e.g. "CV contribution by channel type". */
export type ChartBlock = {
  type: 'chart';
  chartType: 'donut';
  title?: Localized;
  subtitle?: Localized;
  data: ChartDatum[];
  note?: Localized;
  sourceNote?: Localized;
};

/** One step of a horizontal (mobile: vertical) process funnel. `icon` keys a
 *  lucide glyph (see FUNNEL_ICONS in Funnel.tsx); `highlight` gives the step
 *  extra visual weight (e.g. the step that matters most in the flow). */
export type FunnelStep = {
  label: Localized;
  desc?: Localized;
  icon?: string;
  highlight?: boolean;
};
export type FunnelBlock = { type: 'funnel'; title?: Localized; steps: FunnelStep[] };

/** One short card: a bold title + a description line. */
export type CardItem = { title: Localized; desc: Localized };

/** A row of N short cards (e.g. platform blurbs) — always boxed, one row on
 *  desktop/tablet, stacked on mobile. */
export type CardsBlock = { type: 'cards'; items: CardItem[] };

/** A horizontal row of tool chips (reuses the About Tools chip style). */
export type ToolsBlock = { type: 'tools'; items: Localized[] };

/** One client: a circular logo + name + short description, no lightbox. */
export type ClientItem = { logo: string; name: Localized; desc: Localized };

/** A row of client logos (circular avatars, wraps on mobile) — for a
 *  "featured clients" list rather than a clickable image gallery. */
export type ClientsBlock = { type: 'clients'; items: ClientItem[] };

/** One row of a messaging framework (e.g. Get who / To do what / By how). */
export type FrameworkStep = { label: Localized; text: Localized };

/** A short stacked messaging framework — Copywriter project case studies. */
export type FrameworkBlock = { type: 'framework'; items: FrameworkStep[] };

/** A single image for the side column of a text/image split layout
 *  (Copywriter project case-study tabs). */
export type SideImageBlock = { type: 'sideImage'; src: string; alt?: Localized };

/** A short bold sub-heading rendered plain (no card chrome) below the
 *  group title — e.g. "Key activities: Interview & Ideathon". */
export type SubheadingBlock = { type: 'subheading'; text: Localized };

/** One KPI card: a big value, a small label above it, and an optional even
 *  smaller note below (e.g. a delta-vs-plan comparison). */
export type KpiCard = { value: Localized; label: Localized; note?: Localized };

/** One named column of KPI cards (e.g. "Interview Results" vs "Ideathon
 *  Results"), with an optional small channel-list caption under the cards. */
export type ResultsColumn = {
  title: Localized;
  kpis: KpiCard[];
  channelNote?: Localized;
};

/** Side-by-side KPI result columns — K-Tech College's Featured Case
 *  section (Interview Results | Ideathon Results). */
export type ResultsBlock = { type: 'results'; columns: ResultsColumn[] };

/** Objective and Challenge as two equal side-by-side cards — K-Tech
 *  College's Featured Case section. */
export type ObjectiveChallengeBlock = {
  type: 'objectiveChallenge';
  objectiveTitle: Localized;
  objectiveText: Localized;
  challengeTitle: Localized;
  challengeText: Localized;
};

/** One "my role" card: a title + its own bullet list. */
export type RoleCard = { title: Localized; bullets: Localized[] };

/** A Strategy bullet-list card paired with a chip-switchable "My Role"
 *  card (one role's bullets visible at a time) — K-Tech College's
 *  Featured Case section. */
export type StrategyRoleBlock = {
  type: 'strategyRole';
  strategyTitle: Localized;
  strategyBullets: Localized[];
  roleTitle: Localized;
  roles: RoleCard[];
};

/** A live preview embedded in a browser or phone frame. When `embeddable` is
 *  false (or the iframe fails) it shows `poster` + an "open live" button. The
 *  iframe lazy-mounts near the viewport so many previews don't boot at once. */
export type EmbedBlock = {
  type: 'embed';
  title?: Localized;
  frame?: 'browser' | 'mobile'; // default 'browser'
  url: string; // live link: iframe src + open button
  embeddable?: boolean; // default true; false => poster + open button only
  poster?: string; // fallback image (embeddable=false or iframe error)
  aspect?: string; // default: browser '4/3', mobile '9/16'
  note?: Localized; // small note under the frame (e.g. "sample data")
  caption?: Localized;
  /** Optional scan-to-open QR code shown beside a `frame: 'mobile'` preview
   *  (desktop: side-by-side; mobile: stacked below). */
  qr?: { url: string; title?: Localized; subtitle?: Localized };
};

/** A before/after image compare slider (draggable divider). */
export type CompareBlock = {
  type: 'compare';
  title?: Localized;
  before: string; // image path
  after: string; // image path
  beforeLabel?: Localized; // default { en: 'Old', vi: 'Cũ' }
  afterLabel?: Localized; // default { en: 'New', vi: 'Mới' }
  liveUrl?: string; // if set => "View live ↗" button (new tab)
  caption?: Localized;
};

/** A two-column pair of bullet lists within a switcher panel (e.g.
 *  Strategy | Results). */
export type PanelColumns = {
  leftTitle: Localized;
  leftItems: Localized[];
  rightTitle: Localized;
  rightItems: Localized[];
};

/** One item in a switcher panel's "materials" grid: a downloadable document
 *  (e.g. an event script or rules PDF) represented by a thumbnail image —
 *  click opens a lightbox with a larger thumbnail + a button to open the
 *  actual file (`pdfUrl`) in a new tab. */
export type MaterialItem = {
  title: Localized;
  subtitle?: Localized;
  thumbnail: string;
  pdfUrl: string;
};

/** One chip-switchable content panel (see MetaAdsSwitcherBlock). Only
 *  `title`/`description` are required — everything else renders only if
 *  present, in a fixed order: kpis/kpiCards -> note -> insight -> funnel ->
 *  columns -> embed(+embedCaption) -> bullets -> materials -> gallery.
 *  `kpiCards` is an alternative to `kpis` with a small note line per card
 *  (e.g. a delta vs. plan) — use whichever the content calls for, not both.
 *  `bulletsTitle`/`galleryTitle` add a heading above `bullets`/`gallery`
 *  when they need one (e.g. "My Role", "Packaging"). */
export type SwitcherPanel = {
  id: string;
  chipLabel: Localized;
  title: Localized;
  description: Localized;
  kpis?: Stat[];
  kpiCards?: KpiCard[];
  note?: Localized;
  insight?: Localized;
  funnel?: FunnelStep[];
  columns?: PanelColumns;
  embedUrl?: string;
  embedCaption?: Localized;
  bulletsTitle?: Localized;
  bullets?: Localized[];
  materialsTitle?: Localized;
  materials?: MaterialItem[];
  galleryTitle?: Localized;
  gallery?: GalleryItem[];
  /** Per-panel override of the switcher block's `galleryLayout` — for a
   *  switcher whose panels need different gallery layouts (e.g. one panel's
   *  gallery reads best as a big single-column strip, another's as a dense
   *  6-wide photo wall). Falls back to the block-level `galleryLayout` when
   *  unset. */
  galleryLayout?: 'row' | 'grid' | 'split' | 'grid3' | 'grid6';
  /** Asymmetric hero+grid gallery (e.g. a final visual next to a compact
   *  behind-the-scenes grid). When set, renders instead of `gallery`. The
   *  hero shows at its natural aspect ratio (never cropped); `splitGrid`
   *  items may be cropped (object-cover). */
  splitHero?: GalleryItem;
  splitGrid?: GalleryItem[];
};

/** A chip-based content switcher: one heading, N chips, one panel visible
 *  at a time (K-Tech College Paid tab's "Meta Ads" section; Social Media's
 *  Facebook Growth page switcher). `galleryLayout` controls every panel's
 *  gallery: 'row' (default) is a single-line creative-proof strip that
 *  scrolls on mobile; 'grid' wraps into a full grid (e.g. a page's full
 *  results gallery, not just a few proof shots); 'split' is one full-width
 *  image per row; 'grid3' wraps into a 3-column desktop grid. */
export type MetaAdsSwitcherBlock = {
  type: 'metaAdsSwitcher';
  heading: Localized;
  galleryLayout?: 'row' | 'grid' | 'split' | 'grid3';
  panels: SwitcherPanel[];
};

export type Block =
  | TextBlock
  | StatsBlock
  | GalleryBlock
  | ToolsBlock
  | EmbedBlock
  | CompareBlock
  | ChartBlock
  | FunnelBlock
  | CardsBlock
  | MetaAdsSwitcherBlock
  | SubheadingBlock
  | ResultsBlock
  | ObjectiveChallengeBlock
  | StrategyRoleBlock
  | ClientsBlock
  | FrameworkBlock
  | SideImageBlock;

export type Group = {
  enabled?: boolean;
  title: Localized | null;
  blocks: Block[];
};

export type Section = {
  enabled?: boolean;
  id: string;
  /** Small kicker shown above the tab panel's first heading. */
  eyebrow?: Localized;
  label: Localized;
  groups: Group[];
};

export type Project = {
  enabled?: boolean;
  id: string;
  title: Localized;
  /** Small secondary line shown alongside `title` (nav dropdown, homepage
   *  folder card, detail page header) when a project's real-world name
   *  differs from its primary display title — e.g. K-Tech College is
   *  displayed as "Integrated Campaigns" with "K-Tech College" as this
   *  subtitle. Falls back to `tags[0]` where that was the prior behavior,
   *  so projects without a `subtitle` are unaffected. */
  subtitle?: Localized;
  short: Localized;
  tags: Localized[];
  colors: ProjectColors;
  cover: string;
  /** Optional dedicated nav-dropdown thumbnail; falls back to `cover`. */
  thumb?: string;
  /** Decorative lucide-react icon name for the homepage card's corner badge. */
  icon?: string;
  sections: Section[];
};

/** One role in the About timeline. `period`/`title` localizable; `org` plain. */
export type Experience = { period: Localized; title: Localized; org: string };

/** One language row: name + level localizable, `value` = 0-100 proficiency. */
export type Language = { name: Localized; level: Localized; value: number };

/** One education row. `school`/`year`/`gpa` are plain; `degree` is localizable. */
export type Education = {
  school: string;
  degree: Localized;
  year: string;
  gpa?: string;
};

/** A looping "flip words" line: static prefix/suffix + a rotating word list.
 *  Adding/removing a word is pure content — no code change. */
export type FlipLine = {
  enabled?: boolean;
  prefix: Localized;
  words: Localized[];
  suffix: Localized;
};

/** An avatar trait chip: a localizable label, plus an optional `icon` string
 *  that keys a lucide glyph (see TRAIT_ICONS in AboutMe). Plain strings and
 *  `{ en, vi }` (no icon) render text-only. */
export type Trait = string | { en: string; vi?: string; icon?: string };

/** "About me" block — single source under content.about (see HOW-TO-EDIT.md). */
export type About = {
  heading?: SectionHeading;
  name: string;
  role: Localized;
  avatar: string;
  traits: Trait[];
  summary: Localized;
  flipLine?: FlipLine;
  experience: Experience[];
  education: Education[];
  skills: Localized[];
  tools: Localized[];
  languages: Language[];
};

export type SiteContent = {
  site: {
    title: Localized;
    logoText: string;
    description: Localized;
  };
  nav: NavMenuItem[];
  projectsHeading?: SectionHeading;
  /** Interface microcopy (aria-labels, button text) — see content.ui. */
  ui: {
    backToProjects: Localized;
  };
  hero: {
    headline: Localized;
    headlineItalic: Localized;
    subtitle: Localized;
    cta: Cta;
    shelfTitle: Localized;
    shelfFilterAll: Localized;
  };
  about: About;
  contact: {
    heading: Localized;
    subtitle: Localized;
    email: string;
    phone: string;
    location: Localized;
    socials: Social[];
    copyright: Localized;
  };
  projects: Project[];
};

export const content = data as SiteContent;

/** True unless `enabled` is explicitly false (absence = enabled). */
export const isEnabled = (x: { enabled?: boolean }): boolean =>
  x.enabled !== false;

/** Only enabled projects, in author order — the source for home blocks,
 *  routes and numbering. */
export const projects: Project[] = content.projects.filter(isEnabled);

export function getProject(id: string): Project | undefined {
  return projects.find((p) => p.id === id);
}

/** 1-based number of a project among the enabled list (0 if not found). */
export function projectNumber(id: string): number {
  return projects.findIndex((p) => p.id === id) + 1;
}

/** Zero-pad a project number for display, e.g. 1 -> "01". */
export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/** Enabled sections of a project. */
export function enabledSections(project: Project): Section[] {
  return project.sections.filter(isEnabled);
}

/** Kebab-case a string for use as a URL path segment. */
export function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // strip diacritics (after NFD decomposition)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** URL tab slug for a section, derived from its English label so it stays
 *  stable regardless of the viewer's UI language — e.g. "Paid channel" ->
 *  "paid-channel". Used as the `[[...tab]]` path segment. */
export function sectionSlug(section: Section): string {
  return slugify(t(section.label, 'en'));
}

/** Resolve a `[[...tab]]` path segment to its section. Undefined/empty slug
 *  (root `/project/x`) resolves to the default (first) section; a slug that
 *  happens to match the first section's own slug (`/project/x/overview`)
 *  resolves the same way, so both render identically without a redirect.
 *  Returns undefined only when no enabled section matches — the route
 *  should 404 in that case. */
export function sectionBySlug(project: Project, slug: string | undefined): Section | undefined {
  const sections = enabledSections(project);
  if (!slug) return sections[0];
  return sections.find((s) => sectionSlug(s) === slug);
}

/** Enabled groups of a section. */
export function enabledGroups(section: Section): Group[] {
  return section.groups.filter(isEnabled);
}
