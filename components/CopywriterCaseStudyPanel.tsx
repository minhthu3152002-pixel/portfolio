'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import {
  t,
  type Group,
  type Lang,
  type TextBlock,
  type FrameworkBlock,
  type SideImageBlock,
} from '@/lib/content';
import { RichList } from '@/components/RichList';
import { reveal, viewportOnce } from '@/lib/motion';

function FrameworkSection({ block, lang }: { block: FrameworkBlock; lang: Lang }) {
  return (
    <div className="flex flex-col gap-4">
      {block.items.map((step, i) => (
        <div key={i}>
          <p className="mb-1 text-[1.05rem] font-bold text-[var(--pc,theme(colors.accent))]">
            {t(step.label, lang)}
          </p>
          <p className="text-base leading-relaxed text-muted">{t(step.text, lang)}</p>
        </div>
      ))}
    </div>
  );
}

/**
 * Copywriter project case-study tabs (imoo, FROMCAUDAT): plain unboxed text
 * (intro, "My Responsibilities" list, a 3-step messaging framework), then
 * the campaign image full-width at the bottom — no card chrome around it,
 * just the image as uploaded. Bypasses the generic GroupPanel because that
 * layout always boxes bulleted text blocks for non-K-Tech projects.
 */
export function CopywriterCaseStudyPanel({ group, lang }: { group: Group; lang: Lang }) {
  const textBlocks = group.blocks.filter((b): b is TextBlock => b.type === 'text');
  const intro = textBlocks.find((b) => !b.title);
  const responsibilities = textBlocks.find((b) => !!b.title);
  const framework = group.blocks.find((b): b is FrameworkBlock => b.type === 'framework');
  const sideImage = group.blocks.find((b): b is SideImageBlock => b.type === 'sideImage');

  return (
    <motion.section
      variants={reveal}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
      className="mb-20 last:mb-0"
    >
      {group.title && (
        <h3 className="mb-8 text-4xl font-bold leading-[1.15] tracking-[-0.02em]">{t(group.title, lang)}</h3>
      )}
      <div className="flex flex-col gap-8">
        {intro && (
          <p
            className="rich text-base leading-relaxed text-[#3a3a3c]"
            dangerouslySetInnerHTML={{ __html: t(intro.items[0], lang) }}
          />
        )}
        {responsibilities && (
          <div>
            {responsibilities.title && (
              <h4 className="mb-4 text-[1.05rem] font-bold tracking-[-0.01em] text-text">
                {t(responsibilities.title, lang)}
              </h4>
            )}
            <RichList items={responsibilities.items} lang={lang} />
          </div>
        )}
        {framework && <FrameworkSection block={framework} lang={lang} />}

        {sideImage && (
          <Image
            src={sideImage.src}
            alt={sideImage.alt ? t(sideImage.alt, lang) : ''}
            width={1920}
            height={1080}
            sizes="100vw"
            className="h-auto w-full rounded-[20px]"
          />
        )}
      </div>
    </motion.section>
  );
}
