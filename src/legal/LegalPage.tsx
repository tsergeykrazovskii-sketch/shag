import type { ReactNode } from 'react';
import LogoSVG from '../components/LogoSVG';

/**
 * Operator details used in the legal documents.
 * Empty fields are shown on the pages as highlighted placeholders — fill them in before going live.
 */
export const operator = {
  /** ФИО полностью, например «Иванова Маргарита Сергеевна» */
  fullName: '',
  /** ИНН (для самозанятого или ИП) */
  inn: '',
  /** E-mail для обращений по вопросам персональных данных */
  email: '',
  phone: '+7 (953) 972-78-74',
  telegram: '@MargaritaShagotskaya',
  /** Дата публикации текущей редакции документов */
  updated: '04.12.2026',
};

/** Value from `operator`, or a highlighted placeholder if it's empty */
export function Fill({ value, placeholder }: { value: string; placeholder: string }) {
  if (value) return <>{value}</>;
  return <mark className="bg-amber-400/15 text-amber-300 rounded px-1">[{placeholder}]</mark>;
}

export const siteHost = typeof window !== 'undefined' ? window.location.host : '';

export function H2({ children }: { children: ReactNode }) {
  return <h2 className="text-xl sm:text-2xl font-bold mt-10 mb-4 text-white">{children}</h2>;
}

export function P({ children }: { children: ReactNode }) {
  return <p className="text-gray-300 leading-relaxed mb-4">{children}</p>;
}

export function UL({ children }: { children: ReactNode }) {
  return <ul className="list-disc pl-6 space-y-2 text-gray-300 leading-relaxed mb-4 marker:text-emerald-400">{children}</ul>;
}

export default function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  const hasBlanks = !operator.fullName || !operator.inn || !operator.email;

  return (
    <div className="min-h-screen bg-[#060b09] text-white">
      <header className="sticky top-0 z-50 bg-[#060b09]/80 backdrop-blur-xl border-b border-white/[0.06]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <a href="/" className="flex items-center gap-2.5">
            <LogoSVG size={32} />
            <span className="font-bold tracking-tight">Маргарита</span>
          </a>
          <a href="/" className="text-sm text-gray-400 hover:text-white transition-colors">← На главную</a>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        {hasBlanks && (
          <div className="mb-8 p-4 rounded-xl border border-amber-400/30 bg-amber-400/[0.07] text-amber-200 text-sm leading-relaxed">
            Шаблон документа. Перед запуском сайта заполните поля, выделенные цветом,
            и&nbsp;проверьте текст у&nbsp;юриста.
          </div>
        )}
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3">{title}</h1>
        <p className="text-gray-500 text-sm mb-8">Редакция от {operator.updated}</p>
        {children}
      </main>

      <footer className="border-t border-white/[0.06] py-8 px-4 text-center text-gray-500 text-sm">
        <a href="/privacy.html" className="hover:text-white transition-colors">Политика конфиденциальности</a>
        <span className="mx-3">·</span>
        <a href="/consent.html" className="hover:text-white transition-colors">Согласие на обработку данных</a>
      </footer>
    </div>
  );
}
