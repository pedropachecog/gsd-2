import test from "node:test";
import assert from "node:assert/strict";
import type { ExtensionAPI } from "@gsd/pi-coding-agent";

const TEST_BIN = "/tmp/gsd-test-context";
const DOCS_ENV_KEYS = [
	"DOCUMENTATION_BACKEND",
	"NEULEDGE_CONTEXT_BIN",
	"CONTEXT7_API_KEY",
] as const;

type RegisteredTool = {
	name: string;
	parameters?: unknown;
	execute: (...args: any[]) => Promise<any>;
};

function createMockPi() {
	const tools = new Map<string, RegisteredTool>();
	return {
		registerTool(tool: RegisteredTool) {
			tools.set(tool.name, tool);
		},
		registerCommand() {},
		on() {},
		getTool(name: string) {
			return tools.get(name);
		},
	} as Partial<ExtensionAPI> & { getTool(name: string): RegisteredTool | undefined };
}

function withDocsEnv<T>(
	vars: Partial<Record<(typeof DOCS_ENV_KEYS)[number], string | undefined>>,
	fn: () => T | Promise<T>,
): Promise<T> | T {
	const originals: Partial<Record<(typeof DOCS_ENV_KEYS)[number], string | undefined>> = {};
	for (const key of DOCS_ENV_KEYS) {
		originals[key] = process.env[key];
		delete process.env[key];
	}
	for (const key of DOCS_ENV_KEYS) {
		const value = vars[key];
		if (value !== undefined) process.env[key] = value;
	}

	const restore = () => {
		for (const key of DOCS_ENV_KEYS) {
			const original = originals[key];
			if (original === undefined) delete process.env[key];
			else process.env[key] = original;
		}
	};

	try {
		const result = fn();
		if (result && typeof (result as Promise<T>).then === "function") {
			return (result as Promise<T>).finally(restore);
		}
		restore();
		return result;
	} catch (error) {
		restore();
		throw error;
	}
}

test("resolve_library and get_library_docs keep Context7 compatibility parameter names", async () => {
	const registerContext7 = (await import("../resources/extensions/context7/index.ts")).default;
	const pi = createMockPi();
	registerContext7(pi as ExtensionAPI);

	const resolveLibrary = pi.getTool("resolve_library");
	const getLibraryDocs = pi.getTool("get_library_docs");

	assert.ok(resolveLibrary, "resolve_library should remain registered");
	assert.ok(getLibraryDocs, "get_library_docs should remain registered");

	const resolveSchema = JSON.stringify(resolveLibrary.parameters);
	assert.match(resolveSchema, /libraryName/);
	assert.match(resolveSchema, /query/);

	const docsSchema = JSON.stringify(getLibraryDocs.parameters);
	assert.match(docsSchema, /libraryId/);
	assert.match(docsSchema, /query/);
	assert.match(docsSchema, /tokens/);
});

test("explicit Context7 hosted failure falls back to Neuledge with additive details notice", async () => {
	const cleanup = await import("node:fs").then(({ chmodSync, rmSync, writeFileSync }) => {
		writeFileSync(
			TEST_BIN,
			`#!/usr/bin/env node
const args = process.argv.slice(2);
if (args[0] === "list") {
  process.stdout.write("package\\n@scope/context-query-lib@1.2.3\\n");
  process.exit(0);
}
if (args[0] === "query") {
  process.stdout.write("context query fallback docs");
  process.exit(0);
}
process.exit(7);
`,
		);
		chmodSync(TEST_BIN, 0o700);
		return () => rmSync(TEST_BIN, { force: true });
	});
	const originalFetch = globalThis.fetch;
	globalThis.fetch = async () => new Response("hosted unavailable", { status: 503 });

	try {
		const registerContext7 = (await import("../resources/extensions/context7/index.ts")).default;
		const pi = createMockPi();
		registerContext7(pi as ExtensionAPI);
		const resolveLibrary = pi.getTool("resolve_library");
		const getLibraryDocs = pi.getTool("get_library_docs");
		assert.ok(resolveLibrary);
		assert.ok(getLibraryDocs);

		await withDocsEnv(
			{
				DOCUMENTATION_BACKEND: "context7",
				NEULEDGE_CONTEXT_BIN: TEST_BIN,
				CONTEXT7_API_KEY: "context7-test-key",
			},
			async () => {
				const resolved = await resolveLibrary.execute(
					"call-resolve",
					{ libraryName: "context-query-lib", query: "context query" },
					new AbortController().signal,
					() => {},
					{},
				);
				assert.match(resolved.content[0].text, /context-query-lib/);
				assert.equal(resolved.details.backend, "neuledge");
				assert.equal(resolved.details.preference, "context7");
				assert.equal(
					resolved.details.notice,
					"Selected Context7 is unavailable; using local Neuledge from NEULEDGE_CONTEXT_BIN.",
				);

				const docs = await getLibraryDocs.execute(
					"call-docs",
					{ libraryId: "@scope/context-query-lib@1.2.3", query: "context query", tokens: 500 },
					new AbortController().signal,
					() => {},
					{},
				);
				assert.match(docs.content[0].text, /context query fallback docs/);
				assert.equal(docs.details.backend, "neuledge");
				assert.equal(docs.details.preference, "context7");
				assert.equal(
					docs.details.notice,
					"Selected Context7 is unavailable; using local Neuledge from NEULEDGE_CONTEXT_BIN.",
				);
			},
		);
	} finally {
		globalThis.fetch = originalFetch;
		cleanup();
	}
});
