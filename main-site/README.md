# Singaporean Chinese Dictionary

Search local Chinese terms by Hanyu Pinyin, Chinese characters, or English.

## Project Structure

```bash
sgchinese-dictionary/
├── index.html          - Main page
├── style.css
├── app.js              - Frontend JS (search, sort, theme, SW)
├── sw.js               - PWA service worker
├── manifest.json       - PWA manifest
├── vercel.json         - Vercel routing + headers config
├── package.json        - Node deps (Supabase client for API)
└── api/
    └── search.js       - Serverless search endpoint
```

## Liquid glass

The header and the theme window are liquid glass, to
`docs/liquid-glass-spec.md` at the repo root: they bend the page behind them in
Chromium, and are frosted with lit edges elsewhere. The search row and cards
are content, so they stay plain. `js/glass-page.js`, `js/glass-blobs.js` and `css/liquid-glass.css`
are copied from the spec unchanged; `js/glass.js` says what is glass here.
Graphics Low in the theme window brings back the plain frosted glass.
