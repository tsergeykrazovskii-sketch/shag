import { useMemo, useState } from 'react';
import { Reveal, Parallax, FloatingShapes } from '../components/motion';
import {
  portfolioItems, categoryLabels, getMeta, previewSrc, fileHref, formatSize, pagesLabel,
  type PortfolioCategory, type PortfolioItem,
} from './items';

type Filter = 'all' | PortfolioCategory;

const filters: { id: Filter; label: string }[] = [
  { id: 'all', label: 'Все работы' },
  ...(Object.keys(categoryLabels) as PortfolioCategory[]).map((id) => ({ id, label: categoryLabels[id] })),
];

function ArrowUpRight({ className = '' }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 17L17 7M17 7H8M17 7v9" />
    </svg>
  );
}

function DocumentIcon({ className = '' }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
    </svg>
  );
}

function Preview({ item }: { item: PortfolioItem }) {
  const meta = getMeta(item.file);
  const isPdf = item.file.toLowerCase().endsWith('.pdf');

  if (!meta) {
    return (
      <div className="absolute inset-0 flex items-center justify-center text-white/20">
        <DocumentIcon className="w-16 h-16" />
      </div>
    );
  }

  const common = {
    src: previewSrc(item.file),
    alt: '',
    width: meta.width,
    height: meta.height,
    loading: 'lazy' as const,
    decoding: 'async' as const,
  };

  // Photo (merch etc.) — fills the whole preview
  if (!isPdf) {
    return (
      <img {...common} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
    );
  }

  // Portrait document — a page peeking out from the bottom
  if (meta.height > meta.width) {
    return (
      <img {...common}
        className="absolute left-1/2 top-12 w-[62%] -translate-x-1/2 rounded-t-md shadow-2xl shadow-black/60 ring-1 ring-white/10 transition-transform duration-500 ease-out group-hover:-translate-y-2" />
    );
  }

  // Landscape — slides, booklets
  return (
    <div className="absolute inset-0 flex items-center justify-center px-5 pt-12 pb-5 sm:px-6">
      <img {...common}
        className="max-w-full max-h-full rounded-md shadow-2xl shadow-black/60 ring-1 ring-white/10 transition-transform duration-500 ease-out group-hover:-translate-y-1 group-hover:scale-[1.03]" />
    </div>
  );
}

function PortfolioCard({ item }: { item: PortfolioItem }) {
  const meta = getMeta(item.file);
  const isPdf = item.file.toLowerCase().endsWith('.pdf');
  const details = [
    isPdf ? 'PDF' : 'Фото',
    meta?.pages ? pagesLabel(meta.pages) : null,
    meta ? formatSize(meta.bytes) : null,
  ].filter(Boolean).join(' · ');

  return (
    <a
      href={fileHref(item.file)}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col h-full rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-emerald-400/30 overflow-hidden transition-all duration-500 hover:-translate-y-1 hover:shadow-2xl hover:shadow-emerald-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-white/[0.07] via-white/[0.03] to-emerald-400/[0.06]">
        <Preview item={item} />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0b1210] to-transparent pointer-events-none" />
        <div className="absolute top-3 left-3 flex gap-1.5">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#060b09]/80 backdrop-blur border border-white/10 text-gray-200">
            {item.format}
          </span>
          <span className="px-2 py-1 rounded-full text-[11px] font-semibold bg-[#060b09]/80 backdrop-blur border border-white/10 text-emerald-300">
            {item.lang}
          </span>
        </div>
        <div className="absolute top-3 right-3 w-9 h-9 rounded-full bg-emerald-400 text-[#060b09] flex items-center justify-center opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300">
          <ArrowUpRight className="w-4 h-4" />
        </div>
      </div>

      <div className="flex flex-col flex-1 p-5 sm:p-6">
        {item.client && (
          <p className="text-emerald-400 text-[11px] sm:text-xs font-semibold tracking-widest uppercase mb-2">{item.client}</p>
        )}
        <h3 className="text-base sm:text-lg font-bold leading-snug mb-2">{item.title}</h3>
        <p className="text-gray-400 text-sm leading-relaxed mb-5">{item.description}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-4 border-t border-white/[0.06] text-xs sm:text-sm">
          <span className="text-gray-500">{details}</span>
          <span className="inline-flex items-center gap-1 font-semibold text-gray-300 group-hover:text-emerald-300 transition-colors shrink-0">
            Открыть
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span className="sr-only">(откроется в новой вкладке)</span>
          </span>
        </div>
      </div>
    </a>
  );
}

export default function PortfolioSection() {
  const [filter, setFilter] = useState<Filter>('all');
  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: portfolioItems.length, presentation: 0, article: 0, print: 0 };
    for (const item of portfolioItems) c[item.category]++;
    return c;
  }, []);
  const visible = filter === 'all' ? portfolioItems : portfolioItems.filter((i) => i.category === filter);

  return (
    <section id="portfolio" className="relative py-20 sm:py-28 px-4 sm:px-6">
      <FloatingShapes />
      <div className="relative z-10 max-w-7xl mx-auto">
        <Parallax speed={0.1} className="text-center mb-10 sm:mb-12">
          <Reveal direction="up">
            <p className="text-emerald-400 text-xs sm:text-sm font-semibold tracking-widest uppercase mb-3">Портфолио</p>
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight mb-4">
              Примеры{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-amber-400">моих работ</span>
            </h2>
            <p className="text-gray-400 text-sm sm:text-base md:text-lg max-w-2xl mx-auto">
              Презентации, статьи и печатные материалы для технологических компаний. Нажмите на&nbsp;карточку&nbsp;— документ откроется в&nbsp;новой вкладке.
            </p>
          </Reveal>
        </Parallax>

        <Reveal direction="up" delay={100}>
          <div className="flex flex-wrap justify-center gap-2 mb-8 sm:mb-10" role="group" aria-label="Фильтр по типу работ">
            {filters.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                aria-pressed={filter === f.id}
                className={`px-4 py-2 rounded-full text-sm font-medium border transition-all duration-300 ${
                  filter === f.id
                    ? 'bg-emerald-400 text-[#060b09] border-emerald-400'
                    : 'bg-white/[0.03] text-gray-300 border-white/10 hover:border-white/25 hover:text-white'
                }`}
              >
                {f.label}
                <span className={`ml-1.5 ${filter === f.id ? 'text-[#060b09]/60' : 'text-gray-500'}`}>{counts[f.id]}</span>
              </button>
            ))}
          </div>
        </Reveal>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 md:gap-6">
          {visible.map((item, i) => (
            <Reveal key={item.file} delay={(i % 3) * 100} direction="up" className="h-full">
              <PortfolioCard item={item} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
