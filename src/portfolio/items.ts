import meta from './meta.json';

/**
 * Portfolio cards.
 *
 * To add a work:
 *   1. Put the PDF (or image) into public/portfolio/ with a latin file name, e.g. my-case.pdf
 *   2. Run `npm run portfolio:previews` — it renders the preview and updates meta.json
 *   3. Add an entry below with the same file name
 */

export type PortfolioCategory = 'presentation' | 'article' | 'print';

export const categoryLabels: Record<PortfolioCategory, string> = {
  presentation: 'Презентации',
  article: 'Статьи',
  print: 'Печать и мерч',
};

export interface PortfolioItem {
  /** File name inside public/portfolio/ */
  file: string;
  title: string;
  description: string;
  category: PortfolioCategory;
  /** Short label shown on the card, e.g. «Презентация» */
  format: string;
  client?: string;
  lang: 'RU' | 'EN';
}

interface FileMeta { pages: number | null; bytes: number; width: number; height: number }

export const portfolioItems: PortfolioItem[] = [
  {
    file: 'quantumsoft-portfolio.pdf',
    title: 'Портфолио проектов',
    client: 'QuantumSoft',
    description: 'Сборник кейсов заказной разработки: клиент, задача, результат и стек по каждому проекту — от медицинских симуляторов до стриминговых платформ.',
    category: 'presentation',
    format: 'Кейсы',
    lang: 'EN',
  },
  {
    file: 'sellout-bi.pdf',
    title: 'sellout+ BI: хранилище данных о продажах',
    client: 'sellout+',
    description: 'Продуктовая презентация BI-решения для производителей: боли клиентов, ценность для бизнеса и реализованные проекты.',
    category: 'presentation',
    format: 'Презентация',
    lang: 'RU',
  },
  {
    file: 'quantumsoft-presentation-ru.pdf',
    title: 'Разработка программного обеспечения',
    client: 'QuantumSoft',
    description: 'Презентация услуг компании: выделенные команды разработчиков, подбор и обучение инженеров, экспертиза.',
    category: 'presentation',
    format: 'Презентация',
    lang: 'RU',
  },
  {
    file: 'quantumsoft-healthcare.pdf',
    title: 'Разработка ПО для медицины',
    client: 'QuantumSoft',
    description: 'Отраслевая презентация для healthcare-рынка: UX-ориентированная разработка и выделенные команды для медицинских проектов.',
    category: 'presentation',
    format: 'Презентация',
    lang: 'EN',
  },
  {
    file: 'quantumsoft-embedded.pdf',
    title: 'Встроенные решения',
    client: 'QuantumSoft',
    description: 'Презентация направления embedded-разработки: путь устройства от идеи до серийного производства.',
    category: 'presentation',
    format: 'Презентация',
    lang: 'EN',
  },
  {
    file: 'article-photo-recognition.pdf',
    title: 'Как создавали инструмент офлайн-распознавания фото',
    client: 'ics-it',
    description: 'Статья о создании продукта: какие проблемы мерчендайзинга решает распознавание фото и как появился собственный инструмент.',
    category: 'article',
    format: 'Статья',
    lang: 'RU',
  },
  {
    file: 'article-mdlp.pdf',
    title: 'Данные МДЛП в бизнес-анализе',
    client: 'ics-it',
    description: 'Первая статья цикла о данных системы маркировки лекарств: проблемы качества данных и пути их решения.',
    category: 'article',
    format: 'Статья',
    lang: 'RU',
  },
  {
    file: 'article-promo.pdf',
    title: 'Успешная промо-акция: три аспекта контроля',
    description: 'Статья для блога: на что смотреть при проведении промо в торговых сетях и как автоматизация помогает держать всё под контролем.',
    category: 'article',
    format: 'Статья',
    lang: 'RU',
  },
  {
    file: 'ics-it-booklet.pdf',
    title: 'Буклет для выставки',
    client: 'ics-it',
    description: 'Выставочный буклет для фарм-рынка: аналитика на данных МДЛП, реализованные проекты и отзывы клиентов.',
    category: 'print',
    format: 'Буклет',
    lang: 'RU',
  },
  {
    file: 'ics-it-notebook.jpg',
    title: 'Брендированный блокнот',
    client: 'ics-it',
    description: 'Мерч для выставок и клиентов: ценность продукта, объяснённая через узнаваемый мем.',
    category: 'print',
    format: 'Мерч',
    lang: 'RU',
  },
];

const fileMeta = meta as Record<string, FileMeta | undefined>;

export function getMeta(file: string): FileMeta | undefined {
  return fileMeta[file];
}

export function previewSrc(file: string): string {
  return `/portfolio/previews/${file.replace(/\.[^.]+$/, '')}.webp`;
}

export function fileHref(file: string): string {
  return `/portfolio/${file}`;
}

export function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} КБ`;
  return `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} МБ`;
}

export function pagesLabel(n: number): string {
  const mod10 = n % 10, mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return `${n} страница`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} страницы`;
  return `${n} страниц`;
}
