import assert from "node:assert/strict";
import { test } from "node:test";
import { renderMarkdown } from "../src/markdown.ts";

test("renders article Markdown without active HTML or javascript links", () => {
	const rendered = renderMarkdown(
		`# Título\n\n[Projeto](https://example.com/)\n\n<script>alert(1)</script>\n\n[Executar](javascript:alert(1))`,
	);
	assert.match(rendered, /<h1>Título<\/h1>/);
	assert.match(rendered, /href="https:\/\/example\.com\/"/);
	assert.doesNotMatch(rendered, /<script|href="javascript:/i);
});
