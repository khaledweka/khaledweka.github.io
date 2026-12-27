import { getCollection } from 'astro:content';
import type { Lang } from './format';
import { getRaw, readingMinutes } from './post-body';
import type { TopicId } from './topics';

export interface Post {
    slug: string;
    href: string;
    title: string;
    titleAr?: string;
    cardTitle?: string;
    excerpt: string;
    excerptAr?: string;
    date: Date;
    lang: Lang | 'bi';
    topics: TopicId[];
    minutes: Record<Lang, number>;
    image?: string;
    imageAlt?: string;
}

/** Title of a post as shown on pages in the given language. */
export function titleIn(post: Post, locale: Lang): string {
    return locale === 'ar' ? (post.titleAr ?? post.title) : (post.cardTitle ?? post.title);
}

// Newest first. Ties on the same date use `order` (ascending).
export async function getAllPosts(): Promise<Post[]> {
    const entries = await getCollection('blog', ({ data }) => !data.hidden);

    const ranked = entries.map(({ id, body, data }) => ({
        order: data.order ?? 0,
        post: {
            slug: id,
            href: `/blog/${id}.html`,
            title: data.title,
            titleAr: data.titleAr,
            cardTitle: data.cardTitle,
            excerpt: data.excerpt,
            excerptAr: data.excerptAr,
            date: data.date,
            lang: data.lang,
            topics: data.topics,
            minutes: readingMinutes(data.raw ? getRaw(id).html : (body ?? ''), data.lang),
            image: data.image,
            imageAlt: data.imageAlt,
        } satisfies Post,
    }));

    return ranked
        .sort((a, b) => b.post.date.getTime() - a.post.date.getTime() || a.order - b.order)
        .map((r) => r.post);
}
