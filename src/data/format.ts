export type Lang = 'en' | 'ar';

/** Language of a string, from its first strong letter (the same rule as dir="auto"). */
export function textLang(s: string): Lang {
    const first = s.match(/\p{Script=Arabic}|\p{Script=Latin}/u);
    return first && /\p{Script=Arabic}/u.test(first[0]) ? 'ar' : 'en';
}

export const dirOf = (lang: Lang) => (lang === 'ar' ? 'rtl' : 'ltr');

const arMonths = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

export function formatDate(date: Date, lang: Lang, withYear: boolean): string {
    if (lang === 'ar') {
        const day = `${date.getUTCDate()} ${arMonths[date.getUTCMonth()]}`;
        return withYear ? `${day} ${date.getUTCFullYear()}` : day;
    }
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: withYear ? 'numeric' : undefined, timeZone: 'UTC' });
}

/** "12 min read" / "قراءة في 12 دقيقة" */
export function minutesLabel(n: number, lang: Lang): string {
    if (lang === 'en') return `${n} min read`;
    if (n === 1) return 'قراءة في دقيقة';
    if (n === 2) return 'قراءة في دقيقتين';
    return `قراءة في ${n} ${n <= 10 ? 'دقائق' : 'دقيقة'}`;
}

/** Short form for the one-line rows: "12 min" / "12 دقيقة" */
export function minutesShort(n: number, lang: Lang): string {
    if (lang === 'en') return `${n} min`;
    if (n === 1) return 'دقيقة';
    if (n === 2) return 'دقيقتان';
    return `${n} ${n <= 10 ? 'دقائق' : 'دقيقة'}`;
}

/** Which languages a post can be read in, as shown and as read aloud. */
export function langMarks(postLang: Lang | 'bi', lang: Lang) {
    const langs: Lang[] = postLang === 'bi' ? ['ar', 'en'] : [postLang];
    const labels = {
        en: { ar: 'In Arabic', en: 'In English', bi: 'In Arabic and English' },
        ar: { ar: 'بالعربية', en: 'بالإنجليزية', bi: 'بالعربية والإنجليزية' },
    };
    return { langs, label: labels[lang][postLang], text: langs.map((l) => (l === 'ar' ? 'ع' : 'EN')).join(' ') };
}
