import type { DocumentationLibrary } from "./backend.js";

export interface FormatDocsTextOptions {
	libraryId: string;
	query?: string;
	backendLabel?: string;
}

export function formatLibraryList(
	libs: DocumentationLibrary[],
	query: string,
	backendLabel?: string,
): string {
	const backendSuffix = backendLabel ? ` from ${backendLabel} documentation backend` : "";

	if (libs.length === 0) {
		return `No libraries found for "${query}"${backendSuffix}. Try a different name or spelling.`;
	}

	const heading = libs.length === 1
		? `Found 1 library matching "${query}"${backendSuffix}:\n`
		: `Found ${libs.length} libraries matching "${query}"${backendSuffix}:\n`;
	const lines: string[] = [heading];

	for (const lib of libs) {
		let line = `- ${lib.title}  (ID: ${lib.id})`;
		if (lib.description) line += `\n  ${lib.description}`;

		const meta: string[] = [];
		if (lib.version) meta.push(`version: ${lib.version}`);
		if (lib.trustScore !== undefined) meta.push(`trust: ${lib.trustScore}/10`);
		if (lib.benchmarkScore !== undefined) meta.push(`benchmark: ${lib.benchmarkScore.toFixed(1)}`);
		if (lib.totalSnippets !== undefined) meta.push(`${lib.totalSnippets.toLocaleString()} snippets`);
		if (lib.totalTokens !== undefined) meta.push(`${(lib.totalTokens / 1000).toFixed(0)}k tokens`);
		if (lib.lastUpdateDate) meta.push(`updated: ${lib.lastUpdateDate.split("T")[0]}`);
		if (meta.length > 0) line += `\n  ${meta.join(" | ")}`;

		lines.push(line);
	}

	lines.push("\nUse the ID (library ID) with get_library_docs to fetch documentation.");

	return lines.join("\n");
}

export function formatDocsText(rawText: string, options: FormatDocsTextOptions): string {
	const text = rawText.trim();
	if (!text) {
		return options.query
			? `No documentation found for "${options.query}" in library ID ${options.libraryId}. Try a broader query or different library ID.`
			: `No documentation found for library ID ${options.libraryId}. Try resolve_library to verify the library ID.`;
	}

	if (!options.backendLabel) return text;

	return `${text}\n\n_Source: ${options.backendLabel} documentation backend_`;
}
