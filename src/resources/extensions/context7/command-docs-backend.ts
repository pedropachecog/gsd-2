/**
 * /docs-backend slash command.
 *
 * Lets users switch documentation lookup between local Neuledge,
 * hosted Context7 compatibility, and local-first auto mode.
 */

import type { ExtensionAPI } from "@gsd/pi-coding-agent";
import type { AutocompleteItem } from "@gsd/pi-tui";
import {
	getDocumentationBackendPreference,
	getNeuledgeContextBin,
	resolveDocumentationBackendDetails,
	setDocumentationBackendPreference,
	type DocumentationBackendPreference,
} from "./backend.js";
import { getApiKey } from "./context7-backend.js";

const VALID_PREFERENCES: DocumentationBackendPreference[] = ["auto", "neuledge", "context7"];

function backendStatus(backend: "neuledge" | "context7"): string {
	if (backend === "neuledge") return getNeuledgeContextBin() ? "configured" : "not set";
	return getApiKey() ? "configured" : "free tier";
}

function describePreference(pref: DocumentationBackendPreference): string {
	if (pref === "auto") {
		return "local-first auto: Neuledge is preferred when NEULEDGE_CONTEXT_BIN is configured, then Context7 hosted compatibility is used";
	}
	if (pref === "neuledge") {
		return `local Neuledge Context via NEULEDGE_CONTEXT_BIN (${backendStatus("neuledge")})`;
	}
	return `hosted Context7 compatibility via CONTEXT7_API_KEY/free tier (${backendStatus("context7")})`;
}

function buildSelectOptions(): string[] {
	return VALID_PREFERENCES.map((pref) => `${pref} - ${describePreference(pref)}`);
}

function parseSelectChoice(choice: string): DocumentationBackendPreference {
	if (choice.startsWith("neuledge")) return "neuledge";
	if (choice.startsWith("context7")) return "context7";
	return "auto";
}

export function registerDocsBackendCommand(pi: ExtensionAPI): void {
	pi.registerCommand("docs-backend", {
		description:
			"Switch documentation_backend (auto is local-first: Neuledge via NEULEDGE_CONTEXT_BIN, then hosted Context7 compatibility)",

		getArgumentCompletions(prefix: string): AutocompleteItem[] | null {
			const trimmed = prefix.trim().toLowerCase();
			return VALID_PREFERENCES
				.filter((pref) => pref.startsWith(trimmed))
				.map((pref) => ({
					value: pref,
					label: pref,
					description: describePreference(pref),
				}));
		},

		async handler(args, ctx) {
			const trimmed = args.trim().toLowerCase();
			let chosen: DocumentationBackendPreference;

			if (trimmed && (VALID_PREFERENCES as string[]).includes(trimmed)) {
				chosen = trimmed as DocumentationBackendPreference;
			} else {
				const current = getDocumentationBackendPreference();
				const options = buildSelectOptions();
				const result = await ctx.ui.select(
					`Documentation backend (current documentation_backend: ${current})`,
					options,
				);
				if (result === undefined) return;
				chosen = parseSelectChoice(Array.isArray(result) ? result[0] : result);
			}

			setDocumentationBackendPreference(chosen);
			const resolution = resolveDocumentationBackendDetails();
			const resolutionNote = resolution.notice
				? ` ${resolution.notice}`
				: resolution.setupGuidance
					? ` ${resolution.setupGuidance}`
					: "";
			ctx.ui.notify(
				`documentation_backend set to ${chosen}. Effective backend: ${resolution.backend ?? "none"}.${resolutionNote}`,
				"info",
			);
		},
	});
}
