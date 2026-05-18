import type { ExtensionAPI } from "@gsd/pi-coding-agent";
import { Text } from "@gsd/pi-tui";
import { Type } from "@sinclair/typebox";
import type {
	DocumentationBackendAdapter,
	DocumentationBackendPreference,
	DocumentationLibrary,
} from "./backend.js";
import {
	getNeuledgeContextBin,
	resolveDocumentationBackendDetails,
} from "./backend.js";
import { createContext7Backend, getApiKey } from "./context7-backend.js";
import { registerDocsBackendCommand } from "./command-docs-backend.js";
import { formatLibraryList } from "./format.js";
import { createNeuledgeBackend } from "./neuledge-backend.js";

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
	backend?: string;
	preference?: DocumentationBackendPreference;
	notice?: string;
	error?: string;
}

interface DocsDetails {
	libraryId: string;
	query?: string;
	tokens: number;
	cached: boolean;
	truncated: boolean;
	charCount: number;
	backend?: string;
	preference?: DocumentationBackendPreference;
	notice?: string;
	error?: string;
}

const CONTEXT7_FALLBACK_NOTICE = "Selected Context7 is unavailable; using local Neuledge from NEULEDGE_CONTEXT_BIN.";

function clampTokens(tokens?: number): number {
	return Math.min(Math.max(tokens ?? 5000, 500), 10000);
}

function getAdapter(
	backend: "context7" | "neuledge",
	context7: DocumentationBackendAdapter,
	neuledge: DocumentationBackendAdapter,
): DocumentationBackendAdapter {
	return backend === "neuledge" ? neuledge : context7;
}

// ─── Extension ───────────────────────────────────────────────────────────────

export default function (pi: ExtensionAPI) {
	registerDocsBackendCommand(pi);

	const context7 = createContext7Backend();
	const neuledge = createNeuledgeBackend();

	// ── resolve_library ──────────────────────────────────────────────────────

	pi.registerTool({
		name: "resolve_library",
		label: "Resolve Library",
		description:
			"Search the configured documentation backend by library name. " +
			"Auto mode uses local Neuledge Context when NEULEDGE_CONTEXT_BIN is configured; hosted Context7 is only used when explicitly selected. " +
			"Use this to find the correct library ID before fetching documentation. " +
			"Hosted Context7 results may include trustScore (0-10) and benchmarkScore; prefer the highest when present. " +
			"If you already have a library ID (e.g. /vercel/next.js), skip this and call get_library_docs directly.",
		promptSnippet: "Search the configured documentation backend for a library by name to get its ID",
		promptGuidelines: [
			"Call resolve_library first when the user asks about a library, package, or framework you need current docs for.",
			"Use Neuledge Context in auto mode when NEULEDGE_CONTEXT_BIN is configured; select Context7 only when hosted docs are explicitly requested.",
			"Choose the result with the highest trustScore and benchmarkScore when those hosted metadata fields are present.",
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
			backend: Type.Optional(
				Type.Union([
					Type.Literal("neuledge"),
					Type.Literal("context7"),
					Type.Literal("auto"),
				], {
					description: "Optional diagnostics override for documentation backend selection.",
				}),
			),
		}),

		async execute(_toolCallId, params, signal, _onUpdate, _ctx) {
			const resolution = resolveDocumentationBackendDetails(params.backend);
			if (!resolution.backend) {
				const msg = resolution.setupGuidance ?? "No documentation backend is configured.";
				return {
					content: [{ type: "text", text: msg }],
					isError: true,
					details: {
						query: params.libraryName,
						resultCount: 0,
						cached: false,
						preference: resolution.preference,
						notice: resolution.notice,
						error: msg,
					} as ResolveDetails,
				};
			}

			let activeBackend = resolution.backend;
			const cacheKey = `${activeBackend}::${params.libraryName.toLowerCase().trim()}::${params.query?.trim() ?? ""}`;

			if (searchCache.has(cacheKey)) {
				const cached = searchCache.get(cacheKey)!;
				return {
					content: [{ type: "text", text: formatLibraryList(cached, params.libraryName) }],
					details: {
						query: params.libraryName,
						resultCount: cached.length,
						cached: true,
						backend: activeBackend,
						preference: resolution.preference,
						notice: resolution.notice,
					} as ResolveDetails,
				};
			}

			let libs: DocumentationLibrary[];
			let notice = resolution.notice;
			try {
				libs = (await getAdapter(activeBackend, context7, neuledge).resolveLibrary({
					libraryName: params.libraryName,
					query: params.query?.trim() || undefined,
				}, signal)).libraries;
			} catch (err: unknown) {
				if (resolution.preference === "context7" && getNeuledgeContextBin()) {
					activeBackend = "neuledge";
					notice = CONTEXT7_FALLBACK_NOTICE;
					try {
						libs = (await neuledge.resolveLibrary({
							libraryName: params.libraryName,
							query: params.query?.trim() || undefined,
						}, signal)).libraries;
					} catch (fallbackErr: unknown) {
						const msg = fallbackErr instanceof Error ? fallbackErr.message : String(fallbackErr);
						return {
							content: [{ type: "text", text: `Documentation search failed: ${msg}` }],
							isError: true,
							details: {
								query: params.libraryName,
								resultCount: 0,
								cached: false,
								backend: activeBackend,
								preference: resolution.preference,
								notice,
								error: msg,
							} as ResolveDetails,
						};
					}
				} else {
					const msg = err instanceof Error ? err.message : String(err);
					return {
						content: [{ type: "text", text: `Documentation search failed: ${msg}` }],
						isError: true,
						details: {
							query: params.libraryName,
							resultCount: 0,
							cached: false,
							backend: activeBackend,
							preference: resolution.preference,
							notice,
							error: msg,
						} as ResolveDetails,
					};
				}
			}

			const finalCacheKey = `${activeBackend}::${params.libraryName.toLowerCase().trim()}::${params.query?.trim() ?? ""}`;
			searchCache.set(finalCacheKey, libs);

			return {
				content: [{ type: "text", text: formatLibraryList(libs, params.libraryName) }],
				details: {
					query: params.libraryName,
					resultCount: libs.length,
					cached: false,
					backend: activeBackend,
					preference: resolution.preference,
					notice,
				} as ResolveDetails,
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
			if (isPartial) return new Text(theme.fg("warning", "Searching documentation..."), 0, 0);
			if ((result as any).isError || d?.error) {
				return new Text(theme.fg("error", `Error: ${d?.error ?? "unknown"}`), 0, 0);
			}
			let text = theme.fg("success", `${d?.resultCount ?? 0} ${d?.resultCount === 1 ? "library" : "libraries"} found`);
			if (d?.cached) text += theme.fg("dim", " (cached)");
			text += theme.fg("dim", ` for "${d?.query}"`);
			if (d?.backend) text += theme.fg("dim", ` · ${d.backend}`);
			if (d?.notice) text += theme.fg("warning", ` · ${d.notice}`);
			return new Text(text, 0, 0);
		},
	});

	// ── get_library_docs ─────────────────────────────────────────────────────

	pi.registerTool({
		name: "get_library_docs",
		label: "Get Library Docs",
		description:
			"Fetch documentation from the configured documentation backend for a specific library. " +
			"Auto mode uses local Neuledge Context when NEULEDGE_CONTEXT_BIN is configured; hosted Context7 is only used when explicitly selected. " +
			"Pass the library ID from resolve_library (e.g. /websites/react_dev) and a focused topic query " +
			"to get the most relevant snippets. " +
			"The tokens parameter controls how much documentation to retrieve (default 5000, max 10000). " +
			"A specific query (e.g. 'server actions form submission') returns better results than a broad one.",
		promptSnippet: "Fetch focused documentation for a library from the configured docs backend",
		promptGuidelines: [
			"Use a specific topic query for best results — e.g. 'useEffect cleanup' not just 'hooks'.",
			"Start with tokens=5000. Increase to 10000 only if the first response lacks the detail you need.",
			"Results are cached per-session — repeated calls for the same library+query have no API cost.",
		],
		parameters: Type.Object({
			libraryId: Type.String({
				description:
					"Library ID from resolve_library, e.g. a Neuledge package ID or hosted ID like /websites/react_dev",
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
			backend: Type.Optional(
				Type.Union([
					Type.Literal("neuledge"),
					Type.Literal("context7"),
					Type.Literal("auto"),
				], {
					description: "Optional diagnostics override for documentation backend selection.",
				}),
			),
		}),

		async execute(_toolCallId, params, signal, _onUpdate, _ctx) {
			const tokens = clampTokens(params.tokens);
			// Strip accidental leading @ that some models inject
			const libraryId = params.libraryId.startsWith("@")
				? params.libraryId.slice(1)
				: params.libraryId;
			const query = params.query?.trim() || undefined;
			const resolution = resolveDocumentationBackendDetails(params.backend);
			if (!resolution.backend) {
				const msg = resolution.setupGuidance ?? "No documentation backend is configured.";
				return {
					content: [{ type: "text", text: msg }],
					isError: true,
					details: {
						libraryId,
						query,
						tokens,
						cached: false,
						truncated: false,
						charCount: 0,
						preference: resolution.preference,
						notice: resolution.notice,
						error: msg,
					} as DocsDetails,
				};
			}

			let activeBackend = resolution.backend;
			const cacheKey = `${activeBackend}::${libraryId}::${query ?? ""}::${tokens}`;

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
						backend: activeBackend,
						preference: resolution.preference,
						notice: resolution.notice,
					} as DocsDetails,
				};
			}

			let docs;
			let notice = resolution.notice;
			try {
				docs = await getAdapter(activeBackend, context7, neuledge).getLibraryDocs({ libraryId, query, tokens }, signal);
			} catch (err: unknown) {
				if (resolution.preference === "context7" && getNeuledgeContextBin()) {
					activeBackend = "neuledge";
					notice = CONTEXT7_FALLBACK_NOTICE;
					try {
						docs = await neuledge.getLibraryDocs({ libraryId, query, tokens }, signal);
					} catch (fallbackErr: unknown) {
						const msg = fallbackErr instanceof Error ? fallbackErr.message : String(fallbackErr);
						return {
							content: [{ type: "text", text: `Documentation fetch failed: ${msg}` }],
							isError: true,
							details: {
								libraryId,
								query,
								tokens,
								cached: false,
								truncated: false,
								charCount: 0,
								backend: activeBackend,
								preference: resolution.preference,
								notice,
								error: msg,
							} as DocsDetails,
						};
					}
				} else {
					const msg = err instanceof Error ? err.message : String(err);
					return {
						content: [{ type: "text", text: `Documentation fetch failed: ${msg}` }],
						isError: true,
						details: {
							libraryId,
							query,
							tokens,
							cached: false,
							truncated: false,
							charCount: 0,
							backend: activeBackend,
							preference: resolution.preference,
							notice,
							error: msg,
						} as DocsDetails,
					};
				}
			}

			const finalCacheKey = `${activeBackend}::${libraryId}::${query ?? ""}::${tokens}`;
			docCache.set(finalCacheKey, docs.text);

			return {
				content: [{ type: "text", text: docs.text }],
				details: {
					libraryId,
					query,
					tokens,
					cached: false,
					truncated: docs.truncated ?? false,
					charCount: docs.charCount ?? docs.text.length,
					backend: activeBackend,
					preference: resolution.preference,
					notice,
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
			if (d?.backend) text += theme.fg("dim", ` · ${d.backend}`);
			text += theme.fg("dim", ` · ${d?.libraryId}`);
			if (d?.query) text += theme.fg("dim", ` — "${d.query}"`);
			if (d?.notice) text += theme.fg("warning", ` · ${d.notice}`);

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
		if (!getApiKey() && !getNeuledgeContextBin()) {
			ctx.ui.notify(
				"Documentation backend: NEULEDGE_CONTEXT_BIN is not set. Auto docs lookup stays local-first; select context7 explicitly to use hosted Context7.",
				"warning",
			);
		}
	});
}
