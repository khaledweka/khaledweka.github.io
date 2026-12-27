import type { APIRoute } from 'astro';
import { getAllPosts } from '../data/posts';
import { SITE } from '../data/site';
import { topics } from '../data/topics';
import { escapeXml, xmlResponse } from '../data/xml';

export const GET: APIRoute = async () => {
    const posts = await getAllPosts();
    const items = posts.map((post) => `    <item>
      <title>${escapeXml(post.cardTitle ?? post.title)}</title>
      <link>${SITE}${post.href}</link>
      <guid isPermaLink="true">${SITE}${post.href}</guid>
      <pubDate>${post.date.toUTCString()}</pubDate>
      <description>${escapeXml(post.excerpt)}</description>
${post.topics.map((id) => `      <category>${escapeXml(topics[id].en)}</category>\n`).join('')}    </item>`);

    return xmlResponse(`<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Khaled Alwakeel</title>
    <link>${SITE}/blog/</link>
    <description>Technical insights, backend development, and software engineering notes, in English and Arabic.</description>
    <atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml"/>
${items.join('\n')}
  </channel>
</rss>
`);
};
