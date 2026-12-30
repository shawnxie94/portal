import { getCollection, type CollectionEntry } from "astro:content";

export type BlogEntry = CollectionEntry<"blog">;
export type WeeklyEntry = CollectionEntry<"weekly">;

const excerptMaxLength = 120;

export function sortByDate<T extends { data: { pubDate: Date } }>(items: T[]) {
  return items.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function sortWeeklyByDate(items: WeeklyEntry[]) {
  return items.sort(
    (a, b) =>
      b.data.pubDate.valueOf() - a.data.pubDate.valueOf() ||
      (b.data.issue ?? 0) - (a.data.issue ?? 0) ||
      a.id.localeCompare(b.id),
  );
}

export function isWeeklySummary(entry: WeeklyEntry) {
  return entry.data.kind === "summary";
}

export function weeklyEntryPath(entry: WeeklyEntry) {
  return `/weekly/${isWeeklySummary(entry) ? entrySlug(entry) : entry.data.issue}/`;
}

export function weeklyCategoryLabel(entry: WeeklyEntry) {
  return isWeeklySummary(entry) ? "年度总结" : `第 ${entry.data.issue} 期`;
}

export function formatDate(date: Date | string) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(date));
}

export function groupBy<T>(items: T[], getKey: (item: T) => string) {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = getKey(item);
    const group = groups.get(key) ?? [];
    group.push(item);
    groups.set(key, group);
  }
  return groups;
}

export const weeklyPageSize = 12;

export async function getWeeklyArchive() {
  const entries = sortWeeklyByDate(await getCollection("weekly", isPublished));
  const groups = groupBy(entries, (entry) =>
    isWeeklySummary(entry) ? "summary" : String(entry.data.pubDate.getUTCFullYear()),
  );
  const summaries = groups.get("summary") ?? [];
  groups.delete("summary");
  const years = [...groups].map(([year, issues]) => ({ year, issues }));
  const counts = {
    total: entries.length,
    summaries: summaries.length,
    years: years.map(({ year, issues }) => ({ year, count: issues.length })),
  };
  return { entries, summaries, years, counts };
}

export function firstWeeklyPage(entries: WeeklyEntry[]) {
  return {
    items: entries.slice(0, weeklyPageSize),
    currentPage: 1,
    lastPage: Math.max(1, Math.ceil(entries.length / weeklyPageSize)),
  };
}

export function isPublished<T extends { data: { draft?: boolean } }>(entry: T) {
  return entry.data.draft !== true;
}

export function entrySlug(entry: { id: string }) {
  return entry.id.replace(/\.mdx?$/, "");
}

function truncateText(text: string, maxLength = excerptMaxLength) {
  const characters = Array.from(text);
  if (characters.length <= maxLength) return text;
  const trimmed = characters.slice(0, maxLength).join("").trimEnd().replace(/[，,。.!！？；：、\s]+$/u, "");
  return `${trimmed}...`;
}

function stripMarkdownInline(text: string) {
  return text
    .replace(/!\[([^\]]*)\]\((?:[^)\n]+)\)/g, "$1")
    .replace(/\[([^\]]+)\]\((?:[^)\n]+)\)/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/\\([\\`*_{}\[\]()#+\-.!>])/g, "$1")
    .replace(/[*_~`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeParagraph(paragraph: string) {
  const lines = paragraph
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .filter((line) => !/^```/.test(line) && !/^~~~/.test(line) && !/^#{1,6}\s+/.test(line) && !/^>\s*/.test(line))
    .map((line) => line.replace(/^(?:[-*+]\s+|\d+\.\s+)/, ""));

  if (lines.length === 0) return "";
  const paragraphText = lines.join(" ");
  if (!paragraphText.replace(/!\[[^\]]*\]\((?:[^)\n]+)\)/g, "").trim()) return "";

  const text = stripMarkdownInline(paragraphText);
  if (!text) return "";
  if (!/[A-Za-z0-9\u4e00-\u9fff]/u.test(text)) return "";
  return text;
}

function isLeadLabel(text: string) {
  return Array.from(text).length <= 12 && /[:：]$/u.test(text);
}

export function excerptFromMarkdown(markdown: string, maxLength = excerptMaxLength) {
  const normalized = markdown.replace(/\r\n/g, "\n").trim();
  if (!normalized) return "";

  let fallback = "";
  for (const paragraph of normalized.split(/\n{2,}/)) {
    const text = normalizeParagraph(paragraph);
    if (!text) continue;
    if (!fallback) fallback = text;
    if (!isLeadLabel(text)) return truncateText(text, maxLength);
  }

  return fallback ? truncateText(fallback, maxLength) : "";
}

export function blogCardDescription(entry: BlogEntry, maxLength = excerptMaxLength) {
  const manualDescription = entry.data.description?.trim();
  return manualDescription || (entry.body ? excerptFromMarkdown(entry.body, maxLength) : "") || "";
}

export function weeklyCardDescription(entry: WeeklyEntry, maxLength = excerptMaxLength) {
  const manualDescription = entry.data.description?.trim();
  return manualDescription || (entry.body ? excerptFromMarkdown(entry.body, maxLength) : "") || "";
}
