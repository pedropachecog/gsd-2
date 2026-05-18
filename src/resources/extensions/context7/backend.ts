/**
 * Documentation backend selection and adapter contracts.
 *
 * Reads configuration at call time and performs no network or process work.
 */

import { AuthStorage } from "@gsd/pi-coding-agent";
import { homedir } from "node:os";
import { join } from "node:path";
import { resolveDocumentationBackendFromPreferences } from "../gsd/preferences-models.js";

const gsdHome = process.env.GSD_HOME || join(homedir(), ".gsd");
const authFilePath = join(gsdHome, "agent", "auth.json");

export type DocumentationBackend = "neuledge" | "context7";
export type DocumentationBackendPreference = DocumentationBackend | "auto";

export interface DocumentationBackendResolution {
	preference: DocumentationBackendPreference;
	backend: DocumentationBackend | null;
	notice?: string;
	setupGuidance?: string;
}

export interface DocumentationLibrary {
	id: string;
	title: string;
	description?: string;
	trustScore?: number;
	benchmarkScore?: number;
	totalSnippets?: number;
	totalTokens?: number;
	lastUpdateDate?: string;
	version?: string;
}

export interface ResolveLibraryParams {
	libraryName: string;
	query?: string;
}

export interface ResolveLibraryResult {
	libraries: DocumentationLibrary[];
	rawText?: string;
}

export interface GetLibraryDocsParams {
	libraryId: string;
	query?: string;
	tokens?: number;
}

export interface GetLibraryDocsResult {
	text: string;
	truncated?: boolean;
	charCount?: number;
}

export interface DocumentationBackendAdapter {
	readonly id: DocumentationBackend;
	resolveLibrary(params: ResolveLibraryParams, signal?: AbortSignal): Promise<ResolveLibraryResult>;
	getLibraryDocs(params: GetLibraryDocsParams, signal?: AbortSignal): Promise<GetLibraryDocsResult>;
}

const VALID_PREFERENCES = new Set<string>(["neuledge", "context7", "auto"]);
const PREFERENCE_KEY = "documentation_backend";
const NEULEDGE_SETUP_GUIDANCE =
	"Neuledge Context is not configured. Set NEULEDGE_CONTEXT_BIN to your local Neuledge context executable. " +
	"Auto documentation lookup stays local-first and does not use hosted Context7 unless you explicitly select documentation_backend=context7.";

function toDocumentationBackendPreference(value: string | undefined): DocumentationBackendPreference | null {
	const trimmed = value?.trim();
	if (trimmed && VALID_PREFERENCES.has(trimmed)) {
		return trimmed as DocumentationBackendPreference;
	}
	return null;
}

export function getNeuledgeContextBin(): string {
	return process.env.NEULEDGE_CONTEXT_BIN?.trim() || "";
}

export function getDocumentationBackendPreference(authPath?: string): DocumentationBackendPreference {
	const auth = AuthStorage.create(authPath ?? authFilePath);
	const cred = auth.get(PREFERENCE_KEY);
	if (cred?.type === "api_key") {
		return toDocumentationBackendPreference(cred.key) ?? "auto";
	}
	return "auto";
}

export function setDocumentationBackendPreference(
	pref: DocumentationBackendPreference,
	authPath?: string,
): void {
	const auth = AuthStorage.create(authPath ?? authFilePath);
	auth.remove(PREFERENCE_KEY);
	auth.set(PREFERENCE_KEY, { type: "api_key", key: pref });
}

function resolveEffectivePreference(
	overridePreference?: string,
	authPath?: string,
): DocumentationBackendPreference {
	const override = toDocumentationBackendPreference(overridePreference);
	if (override) return override;

	const envPreference = toDocumentationBackendPreference(process.env.DOCUMENTATION_BACKEND);
	if (envPreference) return envPreference;

	const mdPreference = resolveDocumentationBackendFromPreferences();
	if (mdPreference) return mdPreference;

	const storedPreference = getDocumentationBackendPreference(authPath);
	if (storedPreference !== "auto") return storedPreference;

	return "auto";
}

export function resolveDocumentationBackendDetails(
	overridePreference?: string,
	authPath?: string,
): DocumentationBackendResolution {
	const pref = resolveEffectivePreference(overridePreference, authPath);
	const hasNeuledge = getNeuledgeContextBin().length > 0;

	if (pref === "auto") {
		if (hasNeuledge) return { preference: pref, backend: "neuledge" };
		return {
			preference: pref,
			backend: null,
			setupGuidance: NEULEDGE_SETUP_GUIDANCE,
		};
	}

	if (pref === "neuledge") {
		if (hasNeuledge) return { preference: pref, backend: "neuledge" };
		return {
			preference: pref,
			backend: null,
			setupGuidance:
				"Neuledge is selected but NEULEDGE_CONTEXT_BIN is not set. Set NEULEDGE_CONTEXT_BIN to your local Neuledge context executable; hosted Context7 is not used for an explicit Neuledge selection.",
		};
	}

	return { preference: pref, backend: "context7" };
}
