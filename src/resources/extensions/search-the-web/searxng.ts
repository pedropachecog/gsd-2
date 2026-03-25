import type { SearchResultFormatted } from "./format.js";
import { publishedDateToAge } from "./tavily.js";

export interface SearxngResult {
  url: string;
  title?: string;
  content?: string;
  score?: number;
  publishedDate?: string | null;
  published_date?: string | null;
  pubdate?: string | null;
  engine?: string;
  category?: string;
  [key: string]: unknown;
}

export interface SearxngSearchResponse {
  query?: string;
  number_of_results?: number;
  answers?: string[];
  corrections?: string[];
  infoboxes?: Array<Record<string, unknown>>;
  results: SearxngResult[];
  unresponsive_engines?: string[];
}

const BRAVE_TO_SEARXNG_FRESHNESS: Record<string, string> = {
  pd: "day",
  pw: "week",
  pm: "month",
  py: "year",
};

export function normalizeSearxngBaseUrl(baseUrl: string): string {
  return baseUrl.trim().replace(/\/+$/, "");
}

export function buildSearxngSearchUrl(
  baseUrl: string,
  params: { query: string; timeRange?: string | null },
): URL {
  const root = normalizeSearxngBaseUrl(baseUrl);
  const url = new URL("/search", `${root}/`);
  url.searchParams.set("q", params.query);
  url.searchParams.set("format", "json");
  if (params.timeRange) {
    url.searchParams.set("time_range", params.timeRange);
  }
  return url;
}

export function mapFreshnessToSearxng(braveFreshness: string | null): string | null {
  if (braveFreshness === null) return null;
  return BRAVE_TO_SEARXNG_FRESHNESS[braveFreshness] ?? null;
}

export function getSearxngPublishedDate(result: SearxngResult): string | undefined {
  const candidates = [result.publishedDate, result.published_date, result.pubdate];
  return candidates.find((value): value is string => typeof value === "string" && value.trim().length > 0);
}

export function normalizeSearxngResult(result: SearxngResult): SearchResultFormatted {
  const publishedDate = getSearxngPublishedDate(result);

  return {
    title: result.title || "(untitled)",
    url: result.url,
    description: result.content || "",
    age: publishedDate ? publishedDateToAge(publishedDate) : undefined,
  };
}

export function getSearxngSummary(response: SearxngSearchResponse): string | undefined {
  const answers = Array.isArray(response.answers)
    ? response.answers
        .filter((value): value is string => typeof value === "string")
        .map((value) => value.trim())
        .filter(Boolean)
    : [];

  if (answers.length > 0) {
    return answers.join("\n\n");
  }

  if (Array.isArray(response.infoboxes)) {
    for (const infobox of response.infoboxes) {
      for (const key of ["content", "snippet", "description"]) {
        const value = infobox?.[key];
        if (typeof value === "string" && value.trim().length > 0) {
          return value.trim();
        }
      }
    }
  }

  return undefined;
}
