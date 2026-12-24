import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { site } from "../data/profile";
import { blogCardDescription, entrySlug, isPublished, weeklyCardDescription, weeklyEntryPath } from "../lib/content";

export async function GET(context) {
  const posts = (await getCollection("blog")).filter(isPublished);
  const weekly = (await getCollection("weekly")).filter(isPublished);

  const items = [
    ...posts.map((post) => ({
      title: post.data.title,
      description: blogCardDescription(post),
      pubDate: post.data.pubDate,
      link: `/blog/${entrySlug(post)}/`,
      categories: [post.data.category, ...post.data.tags].filter(Boolean),
    })),
    ...weekly.map((entry) => ({
      title: entry.data.title,
      description: weeklyCardDescription(entry),
      pubDate: entry.data.pubDate,
      link: weeklyEntryPath(entry),
      categories: ["技术周刊", ...(entry.data.kind === "summary" ? ["年度总结"] : []), ...entry.data.tags].filter(Boolean),
    })),
  ].sort((a, b) => b.pubDate.valueOf() - a.pubDate.valueOf());

  return rss({
    title: site.title,
    description: site.description,
    site: context.site,
    items,
  });
}
