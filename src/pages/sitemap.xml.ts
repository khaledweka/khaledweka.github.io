import type { APIRoute } from 'astro';
import { getAllPosts } from '../data/posts';
import { SITE } from '../data/site';
import { escapeXml, xmlResponse } from '../data/xml';

export const GET: APIRoute = async () => {
    const posts = await getAllPosts();
    const urls = [
        ...['/', '/ar/', '/blog/', '/ar/blog/'].map((path) => `  <url><loc>${SITE}${path}</loc></url>`),
        ...posts.map((post) => `  <url><loc>${escapeXml(SITE + post.href)}</loc><lastmod>${post.date.toISOString().slice(0, 10)}</lastmod></url>`),
    ];
    return xmlResponse(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`);
};
