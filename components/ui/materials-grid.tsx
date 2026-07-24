'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react';
import { t, type Lang, type MaterialItem } from '@/lib/content';
import { tabSpring } from '@/lib/motion';

/** ~2x slower than tabSpring's ~0.35s settle — used only for the
 *  thumbnail-to-lightbox morph (layoutId), not the hover lift. */
const morphTransition = { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const };

/** Modal image: blurred while loading, sharpens once the browser paints it. */
function ModalImage({ src, alt }: { src: string; alt: string }) {
  const [loaded, setLoaded] = useState(false);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      onLoad={() => setLoaded(true)}
      className={`max-h-[75vh] max-w-[90vw] object-contain transition-[filter,opacity] duration-500 ${
        loaded ? 'opacity-100 blur-0' : 'opacity-60 blur-lg'
      }`}
    />
  );
}

/**
 * A grid of downloadable document cards (e.g. event scripts, rules PDFs):
 * a thumbnail + title/subtitle. Clicking the thumbnail opens a lightbox
 * with a larger preview and an explicit "Open PDF" button (new tab) — the
 * PDF itself is never embedded inline. Portal-rendered into document.body
 * for the same reason as CompactImageGrid: an ancestor whileInView
 * section's filter transition would otherwise trap position:fixed inside
 * that section instead of the viewport.
 */
export function MaterialsGrid({ items, lang, gridId }: { items: MaterialItem[]; lang: Lang; gridId: string }) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (openIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenIdx(null);
      else if (e.key === 'ArrowRight') setOpenIdx((i) => (i === null ? i : Math.min(i + 1, items.length - 1)));
      else if (e.key === 'ArrowLeft') setOpenIdx((i) => (i === null ? i : Math.max(i - 1, 0)));
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [openIdx, items.length]);

  if (items.length === 0) return null;

  const open = openIdx !== null ? items[openIdx] : undefined;

  const modal = (
    <AnimatePresence>
      {open && openIdx !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => setOpenIdx(null)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-6 backdrop-blur-sm"
        >
          <motion.div
            layoutId={`mat-${gridId}-${openIdx}`}
            transition={morphTransition}
            onClick={(e) => e.stopPropagation()}
            className="liquid-glass flex flex-col items-center gap-4 overflow-hidden rounded-[24px] p-4"
          >
            <ModalImage src={open.thumbnail} alt={t(open.title, lang)} />
            <div className="text-center">
              <p className="text-[0.95rem] font-bold text-text">{t(open.title, lang)}</p>
              {open.subtitle && <p className="mt-0.5 text-[0.82rem] text-muted">{t(open.subtitle, lang)}</p>}
            </div>
            <a
              href={open.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1d1d1f] px-4 py-2 text-[0.85rem] font-semibold text-white transition-opacity hover:opacity-85"
            >
              {lang === 'vi' ? 'Mở PDF' : 'Open PDF'}
              <ExternalLink size={15} strokeWidth={2} aria-hidden />
            </a>
          </motion.div>

          {openIdx > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setOpenIdx(openIdx - 1);
              }}
              aria-label="Previous item"
              className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/40 text-white outline-none backdrop-blur-md transition-colors hover:bg-black/60 focus-visible:ring-2 focus-visible:ring-white/70"
            >
              <ChevronLeft size={20} strokeWidth={2} aria-hidden />
            </button>
          )}
          {openIdx < items.length - 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setOpenIdx(openIdx + 1);
              }}
              aria-label="Next item"
              className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/40 text-white outline-none backdrop-blur-md transition-colors hover:bg-black/60 focus-visible:ring-2 focus-visible:ring-white/70"
            >
              <ChevronRight size={20} strokeWidth={2} aria-hidden />
            </button>
          )}

          <button
            type="button"
            onClick={() => setOpenIdx(null)}
            aria-label="Close"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-black/45 text-white outline-none backdrop-blur-md transition-colors hover:bg-black/65 focus-visible:ring-2 focus-visible:ring-white/70"
          >
            <X size={20} strokeWidth={2} aria-hidden />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item, i) => (
          <div key={i} className="flex flex-col gap-2">
            <motion.button
              type="button"
              layoutId={`mat-${gridId}-${i}`}
              onClick={() => setOpenIdx(i)}
              whileHover={{ y: -2 }}
              transition={{ layout: morphTransition, default: tabSpring }}
              aria-label={t(item.title, lang)}
              className="relative aspect-[3/4] overflow-hidden rounded-[16px] border border-white/50 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_6px_16px_rgba(0,0,0,0.06)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.thumbnail} alt={t(item.title, lang)} className="h-full w-full object-cover" />
            </motion.button>
            <div>
              <p className="text-[0.85rem] font-bold leading-snug text-text">{t(item.title, lang)}</p>
              {item.subtitle && <p className="text-[0.78rem] leading-snug text-muted">{t(item.subtitle, lang)}</p>}
            </div>
          </div>
        ))}
      </div>

      {mounted && createPortal(modal, document.body)}
    </>
  );
}
