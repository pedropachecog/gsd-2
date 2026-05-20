import test from "node:test";
import assert from "node:assert/strict";
import { chmodSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const TEST_BIN = `/tmp/gsd-test-context-neuledge-${process.pid}`;
const CALL_LOG = `/tmp/gsd-test-context-neuledge-${process.pid}-calls.jsonl`;

const DOCS_ENV_KEYS = [
	"DOCUMENTATION_BACKEND",
	"NEULEDGE_CONTEXT_BIN",
	"CONTEXT7_API_KEY",
] as const;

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

function installMockContextBin(): () => void {
	mkdirSync(dirname(TEST_BIN), { recursive: true });
	rmSync(CALL_LOG, { force: true });
	writeFileSync(
		TEST_BIN,
		`#!/usr/bin/env node
const { appendFileSync } = require("node:fs");
const args = process.argv.slice(2);
appendFileSync(${JSON.stringify(CALL_LOG)}, JSON.stringify(args) + "\\n");
if (args[0] === "list") {
  process.stdout.write("package\\n@scope/context-query-lib@1.2.3\\n");
  process.exit(0);
}
if (args[0] === "query") {
  process.stdout.write("context query docs for " + args.slice(1).join(" | "));
  process.exit(0);
}
process.stderr.write("unexpected args: " + args.join(" "));
process.exit(9);
`,
	);
	chmodSync(TEST_BIN, 0o700);
	return () => {
		rmSync(TEST_BIN, { force: true });
		rmSync(CALL_LOG, { force: true });
	};
}

function readCalls(): string[][] {
	return readFileSync(CALL_LOG, "utf8")
		.trim()
		.split(/\n/)
		.filter(Boolean)
		.map((line) => JSON.parse(line) as string[]);
}

test("Neuledge adapter uses argument arrays for context list and context query", async () => {
	const cleanup = installMockContextBin();
	try {
		const { createNeuledgeBackend } = await import("../resources/extensions/context7/neuledge-backend.ts");
		const backend = createNeuledgeBackend();

		await withDocsEnv({ NEULEDGE_CONTEXT_BIN: TEST_BIN }, async () => {
			const resolved = await backend.resolveLibrary({
				libraryName: "context-query-lib",
				query: "context query",
			});
			assert.equal(resolved.libraries[0]?.id, "@scope/context-query-lib@1.2.3");

			const docs = await backend.getLibraryDocs({
				libraryId: "@scope/context-query-lib@1.2.3",
				query: "context query",
				tokens: 900,
			});
			assert.match(docs.text, /context query docs/);
		});

		assert.deepEqual(readCalls(), [
			["list"],
			["query", "@scope/context-query-lib@1.2.3", "context query"],
		]);
	} finally {
		cleanup();
	}
});

test("Neuledge adapter source preserves lazy local command boundary", () => {
	const source = readFileSync("src/resources/extensions/context7/neuledge-backend.ts", "utf8");
	assert.match(source, /context list/);
	assert.match(source, /context query/);
	assert.equal(source.includes(["context", "browse"].join(" ")), false);
	assert.equal(source.includes(["context", "install"].join(" ")), false);
	assert.equal(source.includes(["npx", "--yes"].join(" ")), false);
	assert.equal(source.includes(["shell:", "true"].join(" ")), false);
});
