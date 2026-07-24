import { t, type Lang, type KpiCard } from '@/lib/content';

/** A responsive grid of KPI cards (4 desktop / 2 tablet / 1 mobile): a small
 *  label caption, a big value, and an optional smaller note below (e.g. a
 *  delta-vs-plan comparison). Shared by FeaturedCasePanel and the chip
 *  switcher's `kpiCards` field. */
export function KpiCardGrid({ items, lang }: { items: KpiCard[]; lang: Lang }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((kpi, i) => (
        <div key={i} className="liquid-glass flex min-h-[136px] flex-col justify-center rounded-[18px] p-5">
          <small className="block text-[0.72rem] font-semibold uppercase tracking-wide text-[#1d1d1f]/45">
            {t(kpi.label, lang)}
          </small>
          <b className="mt-1.5 block text-[1.6rem] font-extrabold leading-tight tracking-[-0.01em] text-[var(--pc,theme(colors.accent))]">
            {t(kpi.value, lang)}
          </b>
          {kpi.note && (
            <small className="mt-2 block text-[0.76rem] leading-snug text-[#1d1d1f]/55">{t(kpi.note, lang)}</small>
          )}
        </div>
      ))}
    </div>
  );
}
