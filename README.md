# Маргарита — B2B Content Strategist

Лендинг-портфолио: Vite + React + TypeScript + Tailwind CSS 4.

## Запуск

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # сборка в dist/
npm run typecheck
```

## Деплой

Vercel подхватывает проект без настроек: Framework — Vite, Build — `npm run build`, Output — `dist`.
Абсолютные ссылки для превью в Telegram/WhatsApp (`og:image`, `canonical`) берутся из
`VERCEL_PROJECT_PRODUCTION_URL`; для другого хостинга задайте переменную `SITE_URL`.

## Портфолио

1. Положите PDF (или фото) в `public/portfolio/` с латинским именем, например `new-case.pdf`.
2. Сгенерируйте превью и метаданные (нужны poppler и ImageMagick):
   ```bash
   npm run portfolio:previews
   ```
3. Добавьте карточку в `src/portfolio/items.ts`.

Карточка открывает файл в новой вкладке браузера.

## Документы

`/privacy.html` и `/consent.html` — шаблоны политики и согласия на обработку персональных данных.
Данные оператора (ФИО, ИНН, e-mail) заполняются в `src/legal/LegalPage.tsx`; пока они пустые,
на страницах показываются подсвеченные плейсхолдеры.

## Структура

- `src/App.tsx` — главная страница
- `src/components/` — анимации и логотип
- `src/portfolio/` — блок портфолио, список работ, метаданные превью
- `src/legal/` — страницы документов
- `public/` — PDF, превью, иконки, картинка для соцсетей
