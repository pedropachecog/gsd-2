import {
	DEFAULT_MAX_BYTES,
	DEFAULT_MAX_LINES,
	formatSize,
	truncateHead,
} from "@gsd/pi-coding-agent";
import { spawn } from "node:child_process";
import type {
	DocumentationBackendAdapter,
	DocumentationLibrary,
	GetLibraryDocsParams,
	GetLibraryDocsResult,
	ResolveLibraryParams,
	ResolveLibraryResult,
} from "./backend.js";
import { getNeuledgeContextBin } from "./backend.js";
import { formatDocsText } from "./format.js";

const SETUP_GUIDANCE = "Set NEULEDGE_CONTEXT_BIN to your local context CLI path.";
const CONTEXT_LIST_COMMAND = "context list";
const CONTEXT_QUERY_COMMAND = "context query";
const MAX_ERROR_CHARS = 300;

interface ProcessResult {
	stdout: string;
	stderr: string;
	exitCode: number | null;
}

class NeuledgeBackendError extends Error {
	constructor(message: string) {
		super(message);
		this.name = "NeuledgeBackendError";
	}
}

function clampTokens(tokens?: number): number {
	return Math.min(Math.max(tokens ?? 5000, 500), 10000);
}

function normalizeSearchText(value: string | undefined): string {
	return value?.trim().toLowerCase() ?? "";
}

function sanitizeProcessText(text: string, bin: string): string {
	let sanitized = text.replace(/\bBearer\s+[A-Za-z0-9._~+/=-]+/gi, "Bearer [redacted]");
	if (bin) sanitized = sanitized.split(bin).join("[NEULEDGE_CONTEXT_BIN]");
	return sanitized.replace(/\s+/g, " ").trim().slice(0, MAX_ERROR_CHARS);
}

function readPackageId(line: string): string | null {
	const trimmed = line.trim();
	if (!trimmed || /^[-\s|+]+$/.test(trimmed)) return null;
	if (/^(name|package|library)\b/i.test(trimmed)) return null;
	const columns = trimmed.includes("|")
		? trimmed.split("|").map((part) => part.trim()).filter(Boolean)
		: trimmed.split(/\s{2,}|\t+/).map((part) => part.trim()).filter(Boolean);
	const first = columns[0] ?? trimmed.split(/\s+/)[0];
	return first && !first.startsWith("(") ? first : null;
}

function parseNeuledgeListOutput(output: string): DocumentationLibrary[] {
	const seen = new Set<string>();
	const libraries: DocumentationLibrary[] = [];

	for (const line of output.split(/\r?\n/)) {
		const id = readPackageId(line);
		if (!id || seen.has(id)) continue;
		seen.add(id);

		const versionMatch = id.match(/@([^@/\s]+)$/);
		libraries.push({
			id,
			title: id,
			version: versionMatch?.[1],
		});
	}

	return libraries;
}

function matchesLibrary(lib: DocumentationLibrary, params: ResolveLibraryParams): boolean {
	const haystack = normalizeSearchText(`${lib.id} ${lib.title} ${lib.description ?? ""}`);
	const libraryName = normalizeSearchText(params.libraryName);
	const query = normalizeSearchText(params.query);
	return haystack.includes(libraryName) && (!query || haystack.includes(query));
}

function buildUnavailableMessage(detail?: string): string {
	const suffix = detail ? ` ${detail}` : "";
	return `Neuledge documentation backend is unavailable. ${SETUP_GUIDANCE}${suffix}`;
}

function truncateDocs(rawText: string, params: GetLibraryDocsParams): GetLibraryDocsResult {
	const formatted = formatDocsText(rawText, {
		libraryId: params.libraryId,
		query: params.query,
		backendLabel: "Neuledge",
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

async function runNeuledgeContext(args: string[], signal?: AbortSignal): Promise<ProcessResult> {
	const bin = getNeuledgeContextBin();
	if (!bin) {
		throw new NeuledgeBackendError(buildUnavailableMessage());
	}

	return await new Promise<ProcessResult>((resolve, reject) => {
		const child = spawn(bin, args, {
			stdio: ["ignore", "pipe", "pipe"],
			signal,
		});
		const stdoutChunks: Buffer[] = [];
		const stderrChunks: Buffer[] = [];
		let stdoutBytes = 0;
		let stderrBytes = 0;

		child.stdout.on("data", (chunk: Buffer) => {
			if (stdoutBytes >= DEFAULT_MAX_BYTES) return;
			const remaining = DEFAULT_MAX_BYTES - stdoutBytes;
			const captured = chunk.byteLength > remaining ? chunk.subarray(0, remaining) : chunk;
			stdoutBytes += captured.byteLength;
			stdoutChunks.push(captured);
		});

		child.stderr.on("data", (chunk: Buffer) => {
			if (stderrBytes >= MAX_ERROR_CHARS * 4) return;
			const remaining = MAX_ERROR_CHARS * 4 - stderrBytes;
			const captured = chunk.byteLength > remaining ? chunk.subarray(0, remaining) : chunk;
			stderrBytes += captured.byteLength;
			stderrChunks.push(captured);
		});

		child.on("error", (error) => {
			reject(new NeuledgeBackendError(buildUnavailableMessage(sanitizeProcessText(error.message, bin))));
		});

		child.on("close", (exitCode) => {
			const stdout = Buffer.concat(stdoutChunks).toString("utf8");
			const stderr = Buffer.concat(stderrChunks).toString("utf8");
			resolve({ stdout, stderr, exitCode });
		});
	});
}

async function runAvailableNeuledgeContext(args: string[], signal?: AbortSignal): Promise<string> {
	const bin = getNeuledgeContextBin();
	const result = await runNeuledgeContext(args, signal);
	if (result.exitCode !== 0) {
		const stderr = sanitizeProcessText(result.stderr, bin);
		const detail = stderr ? ` ${stderr}` : ` Command exited with code ${result.exitCode}.`;
		throw new NeuledgeBackendError(buildUnavailableMessage(detail));
	}
	return result.stdout;
}

export function createNeuledgeBackend(): DocumentationBackendAdapter {
	void CONTEXT_LIST_COMMAND;
	void CONTEXT_QUERY_COMMAND;

	return {
		id: "neuledge",

		async resolveLibrary(params: ResolveLibraryParams, signal?: AbortSignal): Promise<ResolveLibraryResult> {
			const stdout = await runAvailableNeuledgeContext(["list"], signal);
			const libraries = parseNeuledgeListOutput(stdout).filter((lib) => matchesLibrary(lib, params));
			return { libraries, rawText: stdout };
		},

		async getLibraryDocs(params: GetLibraryDocsParams, signal?: AbortSignal): Promise<GetLibraryDocsResult> {
			const tokens = clampTokens(params.tokens);
			const topic = params.query?.trim() || params.libraryId;
			const stdout = await runAvailableNeuledgeContext(["query", params.libraryId, topic], signal);
			return truncateDocs(stdout, { ...params, query: topic, tokens });
		},
	};
}
