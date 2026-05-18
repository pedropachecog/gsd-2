import {
	DEFAULT_MAX_BYTES,
	DEFAULT_MAX_LINES,
	formatSize,
	truncateHead,
} from "@gsd/pi-coding-agent";
import type {
	DocumentationBackendAdapter,
	DocumentationLibrary,
	GetLibraryDocsParams,
	GetLibraryDocsResult,
	ResolveLibraryParams,
	ResolveLibraryResult,
} from "./backend.js";
import { formatDocsText } from "./format.js";

const BASE_URL = "https://context7.com/api/v2";

interface C7SearchResponse {
	results?: C7Library[];
}

interface C7Library {
	id?: string;
	title?: string;
	description?: string;
	lastUpdateDate?: string;
	totalTokens?: number;
	totalSnippets?: number;
	trustScore?: number;
	benchmarkScore?: number;
}

export function getApiKey(): string | undefined {
	return process.env.CONTEXT7_API_KEY;
}

function buildHeaders(): Record<string, string> {
	const headers: Record<string, string> = {
		"User-Agent": "pi-coding-agent/context7-extension",
	};
	const key = getApiKey();
	if (key) headers["Authorization"] = `Bearer ${key}`;
	return headers;
}

function sanitizeErrorText(text: string): string {
	let sanitized = text.replace(/\bBearer\s+[A-Za-z0-9._~+/=-]+/gi, "Bearer [redacted]");
	const key = getApiKey();
	if (key) sanitized = sanitized.split(key).join("[redacted]");
	return sanitized.slice(0, 300);
}

async function apiFetchJson(url: string, signal?: AbortSignal): Promise<unknown> {
	const res = await fetch(url, {
		headers: { ...buildHeaders(), Accept: "application/json" },
		signal,
	});
	if (!res.ok) {
		const body = await res.text().catch(() => "");
		throw new Error(`Context7 API ${res.status}: ${sanitizeErrorText(body)}`);
	}
	return res.json();
}

async function apiFetchText(url: string, signal?: AbortSignal): Promise<string> {
	const res = await fetch(url, {
		headers: { ...buildHeaders(), Accept: "text/plain" },
		signal,
	});
	if (!res.ok) {
		const body = await res.text().catch(() => "");
		throw new Error(`Context7 API ${res.status}: ${sanitizeErrorText(body)}`);
	}
	return res.text();
}

function normalizeLibrary(lib: C7Library): DocumentationLibrary | null {
	if (!lib.id || !lib.title) return null;
	return {
		id: lib.id,
		title: lib.title,
		description: lib.description,
		lastUpdateDate: lib.lastUpdateDate,
		totalTokens: lib.totalTokens,
		totalSnippets: lib.totalSnippets,
		trustScore: lib.trustScore,
		benchmarkScore: lib.benchmarkScore,
	};
}

function clampTokens(tokens?: number): number {
	return Math.min(Math.max(tokens ?? 5000, 500), 10000);
}

function truncateDocs(rawText: string, params: GetLibraryDocsParams): GetLibraryDocsResult {
	const formatted = formatDocsText(rawText, {
		libraryId: params.libraryId,
		query: params.query,
	});
	const truncation = truncateHead(formatted, {
		maxLines: DEFAULT_MAX_LINES,
		maxBytes: DEFAULT_MAX_BYTES,
	});

	let text = truncation.content;
	if (truncation.truncated) {
		text +=
			`\n\n[Truncated: showing ${truncation.outputLines}/${truncation.totalLines} lines` +
			` (${formatSize(truncation.outputBytes)} of ${formatSize(truncation.totalBytes)}).` +
			` Use a more specific query to reduce output size.]`;
	}

	return {
		text,
		truncated: truncation.truncated,
		charCount: text.length,
	};
}

export function createContext7Backend(): DocumentationBackendAdapter {
	return {
		id: "context7",

		async resolveLibrary(params: ResolveLibraryParams, signal?: AbortSignal): Promise<ResolveLibraryResult> {
			const url = new URL(`${BASE_URL}/libs/search`);
			url.searchParams.set("libraryName", params.libraryName);
			if (params.query) url.searchParams.set("query", params.query);

			const data = (await apiFetchJson(url.toString(), signal)) as C7SearchResponse;
			const libraries = Array.isArray(data.results)
				? data.results.map(normalizeLibrary).filter((lib): lib is DocumentationLibrary => lib !== null)
				: [];

			return { libraries };
		},

		async getLibraryDocs(params: GetLibraryDocsParams, signal?: AbortSignal): Promise<GetLibraryDocsResult> {
			const tokens = clampTokens(params.tokens);
			const url = new URL(`${BASE_URL}/context`);
			url.searchParams.set("libraryId", params.libraryId);
			if (params.query) url.searchParams.set("query", params.query);
			url.searchParams.set("tokens", String(tokens));

			const rawText = await apiFetchText(url.toString(), signal);
			return truncateDocs(rawText, { ...params, tokens });
		},
	};
}
