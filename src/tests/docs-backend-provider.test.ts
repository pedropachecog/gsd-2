import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const DOCS_ENV_KEYS = [
	"DOCUMENTATION_BACKEND",
	"NEULEDGE_CONTEXT_BIN",
	"CONTEXT7_API_KEY",
] as const;

function withDocsEnv<T>(
	vars: Partial<Record<(typeof DOCS_ENV_KEYS)[number], string | undefined>>,
	fn: () => T,
): T {
	const originals: Partial<Record<(typeof DOCS_ENV_KEYS)[number], string | undefined>> = {};
	for (const key of DOCS_ENV_KEYS) {
		originals[key] = process.env[key];
		delete process.env[key];
	}
	for (const key of DOCS_ENV_KEYS) {
		const value = vars[key];
		if (value !== undefined) process.env[key] = value;
	}
	try {
		return fn();
	} finally {
		for (const key of DOCS_ENV_KEYS) {
			const original = originals[key];
			if (original === undefined) delete process.env[key];
			else process.env[key] = original;
		}
	}
}

function makeTmpAuth(data: Record<string, unknown> = {}): { authPath: string; cleanup: () => void } {
	const tmp = mkdtempSync(join(tmpdir(), "gsd-docs-backend-test-"));
	const authPath = join(tmp, "auth.json");
	writeFileSync(authPath, JSON.stringify(data));
	return { authPath, cleanup: () => rmSync(tmp, { recursive: true, force: true }) };
}

test("auto prefers Neuledge when NEULEDGE_CONTEXT_BIN is configured", async () => {
	const { resolveDocumentationBackendDetails } = await import(
		"../resources/extensions/context7/backend.ts"
	);

	withDocsEnv({
		NEULEDGE_CONTEXT_BIN: "/tmp/gsd-test-context",
		CONTEXT7_API_KEY: "context7-test-key",
	}, () => {
		assert.deepEqual(resolveDocumentationBackendDetails("auto"), {
			preference: "auto",
			backend: "neuledge",
		});
	});
});

test("explicit Neuledge without NEULEDGE_CONTEXT_BIN returns setup guidance and no hosted fallback", async () => {
	const { resolveDocumentationBackendDetails } = await import(
		"../resources/extensions/context7/backend.ts"
	);

	withDocsEnv({ CONTEXT7_API_KEY: "context7-test-key" }, () => {
		const resolution = resolveDocumentationBackendDetails("neuledge");
		assert.equal(resolution.preference, "neuledge");
		assert.equal(resolution.backend, null);
		assert.match(resolution.setupGuidance ?? "", /NEULEDGE_CONTEXT_BIN/);
	});
});

test("auto without NEULEDGE_CONTEXT_BIN returns setup guidance and no hosted fallback", async () => {
	const { resolveDocumentationBackendDetails } = await import(
		"../resources/extensions/context7/backend.ts"
	);

	withDocsEnv({ CONTEXT7_API_KEY: "context7-test-key" }, () => {
		const resolution = resolveDocumentationBackendDetails("auto");
		assert.equal(resolution.preference, "auto");
		assert.equal(resolution.backend, null);
		assert.match(resolution.setupGuidance ?? "", /NEULEDGE_CONTEXT_BIN/);
		assert.match(resolution.setupGuidance ?? "", /does not use hosted Context7/);
	});
});

test("explicit Context7 selects hosted documentation backend compatibility", async () => {
	const { resolveDocumentationBackendDetails } = await import(
		"../resources/extensions/context7/backend.ts"
	);

	withDocsEnv({}, () => {
		assert.deepEqual(resolveDocumentationBackendDetails("context7"), {
			preference: "context7",
			backend: "context7",
		});
	});
});

test("invalid documentation backend preference resolves as auto", async () => {
	const { resolveDocumentationBackendDetails } = await import(
		"../resources/extensions/context7/backend.ts"
	);

	withDocsEnv({ NEULEDGE_CONTEXT_BIN: "context-test-bin" }, () => {
		assert.deepEqual(resolveDocumentationBackendDetails("invalid"), {
			preference: "auto",
			backend: "neuledge",
		});
	});
});

test("documentation_backend validates only neuledge, context7, and auto", async () => {
	const { validatePreferences } = await import(
		"../resources/extensions/gsd/preferences-validation.ts"
	);

	for (const pref of ["neuledge", "context7", "auto"] as const) {
		const valid = validatePreferences({ documentation_backend: pref });
		assert.deepEqual(valid.errors, []);
		assert.equal(valid.preferences.documentation_backend, pref);
	}

	const invalid = validatePreferences({ documentation_backend: "hosted" as never });
	assert.ok(invalid.errors.some((error) => error.includes("documentation_backend")));
});

test("documentation backend preference persists through AuthStorage", async () => {
	const {
		getDocumentationBackendPreference,
		setDocumentationBackendPreference,
	} = await import("../resources/extensions/context7/backend.ts");
	const { authPath, cleanup } = makeTmpAuth();
	try {
		assert.equal(getDocumentationBackendPreference(authPath), "auto");
		setDocumentationBackendPreference("context7", authPath);
		assert.equal(getDocumentationBackendPreference(authPath), "context7");
	} finally {
		cleanup();
	}
});

test("tool backend override wins over DOCUMENTATION_BACKEND for diagnostics", async () => {
	const { resolveDocumentationBackendDetails } = await import(
		"../resources/extensions/context7/backend.ts"
	);

	withDocsEnv({
		DOCUMENTATION_BACKEND: "neuledge",
		CONTEXT7_API_KEY: "context7-test-key",
	}, () => {
		const resolution = resolveDocumentationBackendDetails("context7");
		assert.equal(resolution.preference, "context7");
		assert.equal(resolution.backend, "context7");
	});
});
