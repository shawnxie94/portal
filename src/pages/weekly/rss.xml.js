import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { isPublished, sortWeeklyByDate, weeklyCardDescription, weeklyEntryPath } from "../../lib/content";

export async function GET(context) {
  const entries = sortWeeklyByDate((await getCollection("weekly")).filter(isPublished)).slice(0, 50);

  return rss({
    title: "肖恩技术周刊",
    description: "肖恩技术周刊 RSS 订阅源，持续记录 AI、工程效率与技术观察。",
    site: context.site,
    items: entries.map((entry) => ({
      title: entry.data.title,
      description: weeklyCardDescription(entry),
      pubDate: entry.data.pubDate,
      link: weeklyEntryPath(entry),
      categories: ["技术周刊", ...(entry.data.kind === "summary" ? ["年度总结"] : []), ...entry.data.tags].filter(Boolean),
    })),
  });
}
