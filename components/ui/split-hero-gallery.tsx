'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { t, type Lang, type GalleryItem } from '@/lib/content';
import { tabSpring } from '@/lib/motion';

/** Modal image: blurred while loading, sharpens once the browser paints it. */
function ModalImage({ src, alt }: { src: string; alt: string }) {
  const [loaded, setLoaded] = useState(false);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      onLoad={() => setLoaded(true)}
      className={`max-h-[85vh] max-w-[90vw] object-contain transition-[filter,opacity] duration-500 ${
        loaded ? 'opacity-100 blur-0' : 'opacity-60 blur-lg'
      }`}
    />
  );
}

/**
 * Asymmetric hero + behind-the-scenes grid gallery (e.g. a final campaign
 * visual next to its BTS shots). Desktop: hero on the right at its natural
 * aspect ratio (never cropped), BTS grid on the left (may crop, object-cover).
 * Mobile: hero shown first, full width, still uncropped. Uses next/image
 * (lazy by default) since these source files are large, uncompressed
 * event photos. Shares one portal lightbox across hero + grid so arrow keys
 * navigate through all images together.
 */
export function SplitHeroGallery({
  hero,
  grid,
  lang,
  gridId,
}: {
  hero: GalleryItem;
  grid: GalleryItem[];
  lang: Lang;
  gridId: string;
}) {
  const items = [hero, ...grid];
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
            layoutId={`shg-${gridId}-${openIdx}`}
            transition={tabSpring}
            onClick={(e) => e.stopPropagation()}
            className="liquid-glass overflow-hidden rounded-[24px] p-2"
          >
            <ModalImage src={open[0]} alt={open[1] ? t(open[1], lang) : ''} />
          </motion.div>

          {openIdx > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setOpenIdx(openIdx - 1);
              }}
              aria-label="Previous image"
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
              aria-label="Next image"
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

  const heroAlt = hero[1] ? t(hero[1], lang) : '';

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        {/* Hero: DOM-first (shows first on mobile), moved to the right on desktop. */}
        <motion.button
          type="button"
          layoutId={`shg-${gridId}-0`}
          onClick={() => setOpenIdx(0)}
          whileHover={{ y: -2 }}
          transition={tabSpring}
          aria-label={heroAlt || 'Open image'}
          className="relative block w-full overflow-hidden rounded-[20px] border border-white/50 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_6px_16px_rgba(0,0,0,0.06)] sm:order-2 sm:w-1/2"
        >
          <Image
            src={hero[0]}
            alt={heroAlt}
            width={1080}
            height={1350}
            className="h-auto w-full"
            sizes="(min-width: 640px) 50vw, 100vw"
          />
        </motion.button>

        {/* BTS grid: 2 cols, last odd-one-out spans full width. */}
        <div className="grid w-full grid-cols-2 gap-3 sm:order-1 sm:w-1/2">
          {grid.map(([src, caption], i) => {
            const alt = caption ? t(caption, lang) : '';
            const idx = i + 1;
            const isLastOdd = grid.length % 2 === 1 && i === grid.length - 1;
            return (
              <motion.button
                key={i}
                type="button"
                layoutId={`shg-${gridId}-${idx}`}
                onClick={() => setOpenIdx(idx)}
                whileHover={{ y: -2 }}
                transition={tabSpring}
                aria-label={alt || 'Open image'}
                className={`relative aspect-[3/4] overflow-hidden rounded-[16px] border border-white/50 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_6px_16px_rgba(0,0,0,0.06)] ${
                  isLastOdd ? 'col-span-2' : ''
                }`}
              >
                <Image
                  src={src}
                  alt={alt}
                  fill
                  sizes="(min-width: 640px) 25vw, 50vw"
                  className="object-cover"
                />
              </motion.button>
            );
          })}
        </div>
      </div>

      {mounted && createPortal(modal, document.body)}
    </>
  );
}
