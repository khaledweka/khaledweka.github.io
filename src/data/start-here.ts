import type { Post } from './posts';

/** "Start here" on both home pages, in this order: file names from src/content/blog without ".md". */
const startHere = [
    'beyond-solid-clean-architecture-components',
    'fintech-logistics-architecture',
    'singleton-database-connection',
];

/** Stops the build when a pick is misspelled, deleted or hidden. */
export function startHerePosts(posts: Post[]): Post[] {
    return startHere.map((slug) => {
        const post = posts.find((p) => p.slug === slug);
        if (!post) throw new Error(`Start here: no published post "${slug}". Fix the list in src/data/start-here.ts.`);
        return post;
    });
}
