import type { Lang } from './format';

type PostLang = Lang | 'bi';

const htmlFiles = import.meta.glob<string>('/src/content/raw/*.html', { query: '?raw', import: 'default', eager: true });
const cssFiles = import.meta.glob<string>('/src/content/raw/*.css', { query: '?raw', import: 'default', eager: true });

/** Hand-written HTML and optional CSS of a post marked raw: true. */
export function getRaw(id: string): { html: string; css?: string } {
    const html = htmlFiles[`/src/content/raw/${id}.html`];
    if (!html) throw new Error(`Post "${id}" has raw: true but src/content/raw/${id}.html does not exist`);
    return { html, css: cssFiles[`/src/content/raw/${id}.css`] };
}

function splitPanels(html: string) {
    const ar = html.indexOf('<div id="section-ar"');
    const en = html.indexOf('<div id="section-en"');
    if (ar < 0 || en < ar) throw new Error('A bilingual post needs <div id="section-ar"> followed by <div id="section-en">');
    return { head: html.slice(0, ar), ar: html.slice(ar, en), en: html.slice(en) };
}

const WORDS_PER_MINUTE: Record<Lang, number> = { en: 220, ar: 180 };

function minutes(html: string, lang: Lang): number {
    const text = html
        .replace(/<(script|style|svg|header)\b[\s\S]*?<\/\1>/gi, ' ')
        .replace(/<section class="vocab"[\s\S]*?<\/section>/gi, ' ')
        .replace(/<nav class="toc"[\s\S]*?<\/nav>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&[a-z#0-9]+;/gi, ' ');
    const words = text.match(/[\p{L}\p{N}]+(?:['’.-][\p{L}\p{N}]+)*/gu)?.length ?? 0;
    return Math.max(1, Math.round(words / WORDS_PER_MINUTE[lang]));
}

/** Reading time per site language. Bilingual posts count one language, never both. */
export function readingMinutes(html: string, lang: PostLang): Record<Lang, number> {
    if (lang === 'bi') {
        const parts = splitPanels(html);
        return { ar: minutes(parts.ar, 'ar'), en: minutes(parts.en, 'en') };
    }
    const value = minutes(html, lang);
    return { en: value, ar: value };
}

export interface Toc {
    lang: Lang;
    /** Id of the language panel this list belongs to, for bilingual posts. */
    panel?: string;
    items: { id: string; text: string }[];
}

/** Give every heading an id, and list the ones that belong in the contents. */
function addHeadingIds(html: string, prefix: string) {
    let count = 0;
    const found: { level: string; id: string; text: string }[] = [];
    const out = html.replace(/<h([23])\b([^>]*)>([\s\S]*?)<\/h\1>/g, (match, level: string, attrs: string, inner: string) => {
        if (/authz-viz-title|chart-title/.test(attrs)) return match; // diagram titles, not sections
        const own = /\bid="([^"]+)"/.exec(attrs)?.[1];
        const id = own ?? `${prefix}${++count}`;
        const text = inner
            .replace(/<span class="cm-num">[\s\S]*?<\/span>/g, '')
            .replace(/<[^>]+>/g, '')
            .trim();
        found.push({ level, id, text });
        return own ? match : `<h${level}${attrs} id="${id}">${inner}</h${level}>`;
    });
    const h2 = found.filter((h) => h.level === '2');
    const items = (h2.length >= 2 ? h2 : found).map(({ id, text }) => ({ id, text }));
    return { html: out, items };
}

export function prepareBody(html: string, lang: PostLang): { html: string; tocs: Toc[] } {
    const worthListing = (toc: Toc) => toc.items.length >= 3;
    if (lang === 'bi') {
        const parts = splitPanels(html);
        const ar = addHeadingIds(parts.ar, 'sec-ar-');
        const en = addHeadingIds(parts.en, 'sec-en-');
        const tocs: Toc[] = [
            { lang: 'ar', panel: 'section-ar', items: ar.items },
            { lang: 'en', panel: 'section-en', items: en.items },
        ];
        return { html: parts.head + ar.html + en.html, tocs: tocs.filter(worthListing) };
    }
    const body = addHeadingIds(html, 'sec-');
    const toc: Toc = { lang, items: body.items };
    return { html: body.html, tocs: worthListing(toc) ? [toc] : [] };
}
