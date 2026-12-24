import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { isPublished, sortByIssue, weeklyCardDescription } from "../../lib/content";

export async function GET(context) {
  const issues = sortByIssue((await getCollection("weekly")).filter(isPublished)).slice(0, 50);

  return rss({
    title: "肖恩技术周刊",
    description: "肖恩技术周刊 RSS 订阅源，持续记录 AI、工程效率与技术观察。",
    site: context.site,
    items: issues.map((issue) => ({
      title: issue.data.title,
      description: weeklyCardDescription(issue),
      pubDate: issue.data.pubDate,
      link: `/weekly/${issue.data.issue}/`,
      categories: ["技术周刊", ...issue.data.tags].filter(Boolean),
    })),
  });
}
