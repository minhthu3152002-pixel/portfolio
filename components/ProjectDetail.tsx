'use client';

import { useLayoutEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ChevronLeft } from 'lucide-react';
import type { Project, Section } from '@/lib/content';
import { content, enabledSections, enabledGroups, sectionSlug, t } from '@/lib/content';
import { headerGradient } from '@/lib/colors';
import { useLanguage } from '@/components/LanguageProvider';
import { GroupPanel } from '@/components/GroupPanel';
import { FreeChannelGroupPanel } from '@/components/FreeChannelGroupPanel';
import { FeaturedCasePanel } from '@/components/FeaturedCasePanel';
import { CopywriterCaseStudyPanel } from '@/components/CopywriterCaseStudyPanel';
import { MetaAdsSwitcher } from '@/components/ui/meta-ads-switcher';
import {
  tabSpring,
  tabPanel,
  stackContainerTight,
  stackItemTight,
} from '@/lib/motion';

/** Pending scroll position to restore after a same-project tab switch (see
 *  `selectTab`/the restore effect below). Module-scoped, not component
 *  state: a tab switch actually unmounts and remounts `<ProjectDetail>`'s
 *  `<main>` (confirmed — Next's App Router treats each resolved
 *  `[[...tab]]` value as a distinct page instance), so a value held in a
 *  `useRef` would be destroyed with the old instance before the new one
 *  could read it. A plain module variable survives that remount. */
let pendingScrollRestore: { projectId: string; y: number } | null = null;

/** Pick black/white text for readability on a hex background. */
function readableOn(hex: string): string {
  const m = hex.replace('#', '');
  const r = parseInt(m.slice(0, 2), 16);
  const g = parseInt(m.slice(2, 4), 16);
  const b = parseInt(m.slice(4, 6), 16);
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 150 ? '#1d1d1f' : '#ffffff';
}

/**
 * Project detail: pastel hero band + sticky glass pill tab bar (sliding active
 * pill via layoutId, arrow-key navigable) + animated tab panels whose enabled
 * groups render as sub-headings with text/stats/gallery blocks. Each tab is a
 * real route (`/project/[id]/[[...tab]]`) so switching tabs is a client-side
 * navigation, not local state — this gives every tab its own URL/pageview
 * (tracked automatically by Vercel Web Analytics) while still feeling instant.
 */
export function ProjectDetail({
  project: p,
  activeSectionId,
}: {
  project: Project;
  /** The section resolved server-side from the URL's `[[...tab]]` segment
   *  (see app/project/[id]/[[...tab]]/page.tsx) — the single source of truth
   *  for which tab is active, so browser back/forward and deep links work
   *  without any client-side state to keep in sync. */
  activeSectionId: string;
}) {
  const { lang } = useLanguage();
  const router = useRouter();
  const reduce = useReducedMotion();
  const { colors } = p;
  const sections = enabledSections(p);
  const tabText = readableOn(colors.accent);

  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const hrefFor = (s: Section) => {
    const slug = sectionSlug(s);
    const defaultSlug = sections[0] ? sectionSlug(sections[0]) : undefined;
    return slug === defaultSlug ? `/project/${p.id}` : `/project/${p.id}/${slug}`;
  };

  const selectTab = (s: Section, focus = false) => {
    pendingScrollRestore = { projectId: p.id, y: window.scrollY };
    router.push(hrefFor(s), { scroll: false });
    if (focus) {
      const idx = sections.findIndex((x) => x.id === s.id);
      btnRefs.current[idx]?.focus();
    }
  };

  // `router.push(href, { scroll: false })` is unreliable on its own here —
  // the tab switch actually unmounts/remounts this component (see
  // `pendingScrollRestore`'s comment), and something in that transition
  // fires an async smooth-scroll to top that wins the race against our own
  // render, independent of the `scroll` option — on no fixed schedule (seen
  // anywhere from ~150ms up to beyond 1s after navigation, sometimes as more
  // than one partial scroll rather than a single jump). A time-boxed reassert
  // loop couldn't reliably outlast it, so instead we watch for the scroll
  // event(s) it produces and cancel them as they happen: any new `scrollTo`
  // call — even instant — supersedes a smooth scroll already in flight, so
  // snapping back on every offending 'scroll' event kills it outright rather
  // than fighting it frame by frame. Capped to a short window so we never
  // fight scrolling the user does themselves right after switching tabs.
  useLayoutEffect(() => {
    const saved = pendingScrollRestore;
    if (!saved || saved.projectId !== p.id) return;
    // Consume it now — this mount is the only one this saved position is
    // for. A later remount from browser back/forward should fall through to
    // the browser's own scroll restoration, not reuse this value.
    pendingScrollRestore = null;

    const snapBack = () => window.scrollTo({ top: saved.y, behavior: 'instant' as ScrollBehavior });
    snapBack();

    const onScroll = () => {
      if (Math.abs(window.scrollY - saved.y) > 1) snapBack();
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    // Belt and suspenders: also re-check on every frame. Covers whatever
    // rare case doesn't route through a plain 'scroll' event in time for the
    // listener above to win the race.
    const start = performance.now();
    let raf = requestAnimationFrame(function reassert(now) {
      if (Math.abs(window.scrollY - saved.y) > 1) snapBack();
      if (now - start < 800) raf = requestAnimationFrame(reassert);
    });

    const timeout = window.setTimeout(cleanup, 800);
    function cleanup() {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
      window.clearTimeout(timeout);
    }
    return cleanup;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSectionId]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const idx = sections.findIndex((s) => s.id === activeSectionId);
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      selectTab(sections[(idx + 1) % sections.length], true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      selectTab(sections[(idx - 1 + sections.length) % sections.length], true);
    }
  };

  const active = sections.find((s) => s.id === activeSectionId) ?? sections[0];
  const groups = active ? enabledGroups(active) : [];

  return (
    <main style={{ ['--pc' as string]: colors.accent }}>
      {/* lit-glass hero band — gradient bg→deeper + soft radial light spot */}
      <header
        className="rounded-b-[36px] px-6 pb-20 pt-10 sm:pt-12"
        style={{ background: headerGradient(colors.bg), color: colors.fg }}
      >
        <div className="mx-auto max-w-wrap">
          {/* iOS-26 liquid-glass round back button (icon inherits header fg) */}
          <Link
            href="/"
            aria-label={t(content.ui.backToProjects, lang)}
            className="group mb-10 inline-flex rounded-full outline-none"
          >
            <motion.span
              whileHover={reduce ? undefined : { scale: 1.03 }}
              whileTap={reduce ? undefined : { scale: 0.96 }}
              transition={tabSpring}
              className="liquid-glass flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-white/70 group-focus-visible:ring-2 group-focus-visible:ring-white/60"
            >
              <ChevronLeft size={20} strokeWidth={2} aria-hidden />
            </motion.span>
          </Link>
          <h1 className={`max-w-[840px] text-[clamp(2rem,5vw,3.4rem)] font-extrabold leading-[1.1] tracking-[-0.02em] [text-shadow:0_1px_2px_rgba(0,0,0,0.05)] ${p.subtitle ? 'mb-2' : 'mb-5'}`}>
            {t(p.title, lang)}
          </h1>
          {p.subtitle && (
            <p className="mb-5 max-w-[640px] text-[1.05rem] font-medium opacity-60">
              {t(p.subtitle, lang)}
            </p>
          )}
          <p className="mb-8 max-w-[640px] text-[1.1875rem] leading-[1.6] opacity-80">
            {t(p.short, lang)}
          </p>
          <div className="flex flex-wrap gap-2.5">
            {p.tags.map((tag) => (
              <span
                key={t(tag, lang)}
                className="rounded-full border border-white/50 bg-white/40 px-[14px] py-[6px] text-[0.8rem] font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] backdrop-blur-md"
              >
                {t(tag, lang)}
              </span>
            ))}
          </div>
        </div>
      </header>

      {/* sticky liquid-glass pill tab bar — only this bar sticks on scroll */}
      <div className="sticky top-3 z-40 py-5">
        <div className="mx-auto max-w-wrap px-6">
          <motion.div
            role="tablist"
            aria-label="Project sections"
            onKeyDown={onKeyDown}
            variants={stackContainerTight}
            initial="hidden"
            animate="visible"
            className="liquid-glass no-scrollbar mx-auto flex w-fit max-w-full gap-1.5 overflow-x-auto rounded-full p-2"
          >
            {sections.map((s, i) => {
              const isActive = s.id === active?.id;
              return (
                <motion.button
                  key={s.id}
                  ref={(el) => {
                    btnRefs.current[i] = el;
                  }}
                  variants={stackItemTight}
                  whileHover={isActive ? undefined : { y: -2 }}
                  transition={tabSpring}
                  role="tab"
                  aria-selected={isActive}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => selectTab(s)}
                  className="relative shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-[0.85rem] font-medium transition-colors"
                  style={{ color: isActive ? tabText : 'rgba(29,29,31,0.55)' }}
                >
                  {isActive && (
                    <motion.span
                      layoutId="tab-pill"
                      transition={tabSpring}
                      className="absolute inset-0 -z-10 rounded-full shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_2px_8px_rgba(0,0,0,0.12)]"
                      style={{ background: colors.accent }}
                    />
                  )}
                  {t(s.label, lang)}
                </motion.button>
              );
            })}
          </motion.div>
        </div>
      </div>

      {/* animated tab panel */}
      <div className="mx-auto max-w-wrap px-6 pb-28 pt-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={active?.id}
            variants={tabPanel}
            initial="hidden"
            animate="visible"
            exit="exit"
            role="tabpanel"
          >
            {active?.eyebrow && (
              <p className="mb-4 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[var(--pc,theme(colors.accent))]">
                {t(active.eyebrow, lang)}
              </p>
            )}
            {groups.map((g, i) => {
              const isKtechFree = p.id === 'k-tech' && active?.id === 'free';
              const isToolsOnlyGroup = g.blocks.length === 1 && g.blocks[0].type === 'tools';
              if (isKtechFree && !isToolsOnlyGroup) {
                return <FreeChannelGroupPanel key={i} group={g} lang={lang} />;
              }
              const switcherBlock = g.blocks.find(
                (b): b is Extract<(typeof g.blocks)[number], { type: 'metaAdsSwitcher' }> =>
                  b.type === 'metaAdsSwitcher',
              );
              if (switcherBlock) {
                return <MetaAdsSwitcher key={i} block={switcherBlock} lang={lang} />;
              }
              const isFeaturedCase = g.blocks.some(
                (b) => b.type === 'results' || b.type === 'objectiveChallenge' || b.type === 'strategyRole',
              );
              if (isFeaturedCase) {
                return <FeaturedCasePanel key={i} group={g} lang={lang} />;
              }
              const isCaseStudySplit = g.blocks.some((b) => b.type === 'sideImage');
              if (isCaseStudySplit) {
                return <CopywriterCaseStudyPanel key={i} group={g} lang={lang} />;
              }
              return (
                <GroupPanel
                  key={i}
                  group={g}
                  lang={lang}
                  spacious={active?.id === 'landing-page'}
                  masonry={active?.id === 'gallery'}
                  flatText={p.id === 'k-tech'}
                  wideIntro={p.id === 'k-tech' || p.id === 'copywriter'}
                  bulletItems={p.id === 'k-tech' || p.id === 'other'}
                />
              );
            })}
          </motion.div>
        </AnimatePresence>

        <Link
          href="/"
          className="mt-10 inline-flex items-center gap-2 text-[0.9rem] font-medium text-[var(--pc)]"
        >
          {lang === 'vi' ? '← Quay lại tất cả dự án' : '← Back to all projects'}
        </Link>
      </div>
    </main>
  );
}
