import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { site } from "../data/profile";
import { blogCardDescription, entrySlug, isPublished, weeklyCardDescription } from "../lib/content";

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
    ...weekly.map((issue) => ({
      title: issue.data.title,
      description: weeklyCardDescription(issue),
      pubDate: issue.data.pubDate,
      link: `/weekly/${issue.data.issue}/`,
      categories: ["技术周刊", ...issue.data.tags].filter(Boolean),
    })),
  ].sort((a, b) => b.pubDate.valueOf() - a.pubDate.valueOf());

  return rss({
    title: site.title,
    description: site.description,
    site: context.site,
    items,
  });
}
