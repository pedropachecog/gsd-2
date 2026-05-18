import type { ExtensionAPI } from "@gsd/pi-coding-agent";
import { Text } from "@gsd/pi-tui";
import { Type } from "@sinclair/typebox";
import type { DocumentationLibrary } from "./backend.js";
import { createContext7Backend, getApiKey } from "./context7-backend.js";
import { formatLibraryList } from "./format.js";

// ─── In-session cache ─────────────────────────────────────────────────────────

// Keyed by lowercased query string
const searchCache = new Map<string, DocumentationLibrary[]>();

// Keyed by `${libraryId}::${query ?? ""}::${tokens}`
const docCache = new Map<string, string>();

// ─── Tool details types ───────────────────────────────────────────────────────

interface ResolveDetails {
	query: string;
	resultCount: number;
	cached: boolean;
	error?: string;
}

interface DocsDetails {
	libraryId: string;
	query?: string;
	tokens: number;
	cached: boolean;
	truncated: boolean;
	charCount: number;
	error?: string;
}

// ─── Extension ───────────────────────────────────────────────────────────────

export default function (pi: ExtensionAPI) {
	const context7 = createContext7Backend();

	// ── resolve_library ──────────────────────────────────────────────────────

	pi.registerTool({
		name: "resolve_library",
		label: "Resolve Library",
		description:
			"Search the Context7 library catalogue by name and return matching libraries with metadata. " +
			"Use this to find the correct library ID before fetching documentation. " +
			"Results are ranked by trustScore (0–10) and benchmarkScore — prefer the highest. " +
			"If you already have a library ID (e.g. /vercel/next.js), skip this and call get_library_docs directly.",
		promptSnippet: "Search Context7 for a library by name to get its ID for documentation lookup",
		promptGuidelines: [
			"Call resolve_library first when the user asks about a library, package, or framework you need current docs for.",
			"Choose the result with the highest trustScore and benchmarkScore when multiple matches appear.",
			"Pass the user's question as the query parameter — it improves result ranking.",
		],
		parameters: Type.Object({
			libraryName: Type.String({
				description:
					"Library or framework name to search for, e.g. 'react', 'next.js', 'tailwindcss', 'prisma', 'langchain'",
			}),
			query: Type.Optional(
				Type.String({
					description:
						"Optional: the user's question or topic. Improves search ranking. E.g. 'how do I use server actions?'",
				}),
			),
		}),

		async execute(_toolCallId, params, signal, _onUpdate, _ctx) {
			const cacheKey = params.libraryName.toLowerCase().trim();

			if (searchCache.has(cacheKey)) {
				const cached = searchCache.get(cacheKey)!;
				return {
					content: [{ type: "text", text: formatLibraryList(cached, params.libraryName) }],
					details: {
						query: params.libraryName,
						resultCount: cached.length,
						cached: true,
					} as ResolveDetails,
				};
			}

			let libs: DocumentationLibrary[];
			try {
				libs = (await context7.resolveLibrary({
					libraryName: params.libraryName,
					query: params.query?.trim() || undefined,
				}, signal)).libraries;
			} catch (err: unknown) {
				const msg = err instanceof Error ? err.message : String(err);
				return {
					content: [{ type: "text", text: `Context7 search failed: ${msg}` }],
					isError: true,
					details: { query: params.libraryName, resultCount: 0, cached: false, error: msg } as ResolveDetails,
				};
			}

			searchCache.set(cacheKey, libs);

			return {
				content: [{ type: "text", text: formatLibraryList(libs, params.libraryName) }],
				details: { query: params.libraryName, resultCount: libs.length, cached: false } as ResolveDetails,
			};
		},

		renderCall(args, theme) {
			let text = theme.fg("toolTitle", theme.bold("resolve_library "));
			text += theme.fg("accent", `"${args.libraryName}"`);
			if (args.query) text += theme.fg("muted", ` — "${args.query}"`);
			return new Text(text, 0, 0);
		},

		renderResult(result, { isPartial }, theme) {
			const d = result.details as ResolveDetails | undefined;
			if (isPartial) return new Text(theme.fg("warning", "Searching Context7..."), 0, 0);
			if ((result as any).isError || d?.error) {
				return new Text(theme.fg("error", `Error: ${d?.error ?? "unknown"}`), 0, 0);
			}
			let text = theme.fg("success", `${d?.resultCount ?? 0} ${d?.resultCount === 1 ? "library" : "libraries"} found`);
			if (d?.cached) text += theme.fg("dim", " (cached)");
			text += theme.fg("dim", ` for "${d?.query}"`);
			return new Text(text, 0, 0);
		},
	});

	// ── get_library_docs ─────────────────────────────────────────────────────

	pi.registerTool({
		name: "get_library_docs",
		label: "Get Library Docs",
		description:
			"Fetch up-to-date documentation from Context7 for a specific library. " +
			"Pass the library ID from resolve_library (e.g. /websites/react_dev) and a focused topic query " +
			"to get the most relevant snippets. " +
			"The tokens parameter controls how much documentation to retrieve (default 5000, max 10000). " +
			"A specific query (e.g. 'server actions form submission') returns better results than a broad one.",
		promptSnippet: "Fetch up-to-date, version-specific documentation for a library from Context7",
		promptGuidelines: [
			"Use a specific topic query for best results — e.g. 'useEffect cleanup' not just 'hooks'.",
			"Start with tokens=5000. Increase to 10000 only if the first response lacks the detail you need.",
			"Results are cached per-session — repeated calls for the same library+query have no API cost.",
		],
		parameters: Type.Object({
			libraryId: Type.String({
				description:
					"Context7 library ID from resolve_library, e.g. /websites/react_dev or /vercel/next.js",
			}),
			query: Type.Optional(
				Type.String({
					description:
						"Specific topic to focus the docs on, e.g. 'server actions', 'useEffect cleanup', 'authentication middleware'. More specific = better results.",
				}),
			),
			tokens: Type.Optional(
				Type.Number({
					description: "Max tokens of documentation to return (default 5000, max 10000).",
					minimum: 500,
					maximum: 10000,
				}),
			),
		}),

		async execute(_toolCallId, params, signal, _onUpdate, _ctx) {
			const tokens = Math.min(Math.max(params.tokens ?? 5000, 500), 10000);
			// Strip accidental leading @ that some models inject
			const libraryId = params.libraryId.startsWith("@")
				? params.libraryId.slice(1)
				: params.libraryId;
			const query = params.query?.trim() || undefined;

			const cacheKey = `${libraryId}::${query ?? ""}::${tokens}`;

			if (docCache.has(cacheKey)) {
				const cached = docCache.get(cacheKey)!;
				return {
					content: [{ type: "text", text: cached }],
					details: {
						libraryId,
						query,
						tokens,
						cached: true,
						truncated: false,
						charCount: cached.length,
					} as DocsDetails,
				};
			}

			let docs;
			try {
				docs = await context7.getLibraryDocs({ libraryId, query, tokens }, signal);
			} catch (err: unknown) {
				const msg = err instanceof Error ? err.message : String(err);
				return {
					content: [{ type: "text", text: `Context7 doc fetch failed: ${msg}` }],
					isError: true,
					details: {
						libraryId,
						query,
						tokens,
						cached: false,
						truncated: false,
						charCount: 0,
						error: msg,
					} as DocsDetails,
				};
			}

			docCache.set(cacheKey, docs.text);

			return {
				content: [{ type: "text", text: docs.text }],
				details: {
					libraryId,
					query,
					tokens,
					cached: false,
					truncated: docs.truncated ?? false,
					charCount: docs.charCount ?? docs.text.length,
				} as DocsDetails,
			};
		},

		renderCall(args, theme) {
			let text = theme.fg("toolTitle", theme.bold("get_library_docs "));
			text += theme.fg("accent", args.libraryId);
			if (args.query) text += theme.fg("muted", ` — "${args.query}"`);
			if (args.tokens && args.tokens !== 5000) text += theme.fg("dim", ` (${args.tokens} tokens)`);
			return new Text(text, 0, 0);
		},

		renderResult(result, { isPartial, expanded }, theme) {
			const d = result.details as DocsDetails | undefined;

			if (isPartial) return new Text(theme.fg("warning", "Fetching documentation..."), 0, 0);
			if ((result as any).isError || d?.error) {
				return new Text(theme.fg("error", `Error: ${d?.error ?? "unknown"}`), 0, 0);
			}

			let text = theme.fg("success", `${(d?.charCount ?? 0).toLocaleString()} chars`);
			text += theme.fg("dim", ` · ${d?.tokens ?? 5000} token budget`);
			if (d?.cached) text += theme.fg("dim", " · cached");
			if (d?.truncated) text += theme.fg("warning", " · truncated");
			text += theme.fg("dim", ` · ${d?.libraryId}`);
			if (d?.query) text += theme.fg("dim", ` — "${d.query}"`);

			if (expanded) {
				const content = result.content[0];
				if (content?.type === "text") {
					const preview = content.text.split("\n").slice(0, 12).join("\n");
					text += "\n\n" + theme.fg("dim", preview);
					if (content.text.split("\n").length > 12) {
						text += "\n" + theme.fg("muted", "… (Ctrl+O to collapse)");
					}
				}
			}

			return new Text(text, 0, 0);
		},
	});

	// ── Session cleanup ─────────────────────────────────────────────────────

	pi.on("session_shutdown", async () => {
		searchCache.clear();
		docCache.clear();
	});

	// ── Startup notification ─────────────────────────────────────────────────

	pi.on("session_start", async (_event, ctx) => {
		if (!getApiKey()) {
			ctx.ui.notify(
				"Context7: No CONTEXT7_API_KEY set. Using free tier (1000 req/month limit). " +
				"Set CONTEXT7_API_KEY for higher limits.",
				"warning",
			);
		}
	});
}
