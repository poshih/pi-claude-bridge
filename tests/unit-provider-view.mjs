import { describe, it } from "node:test";
import assert from "node:assert/strict";

const { PROVIDER_VIEW, providerView, providerViewAsk } = await import("../src/provider-view.js");

const ask = (overrides = {}) => ({
	model: { provider: "claude-bridge" }, systemPrompt: "pi's prompt", activeTools: ["read"], answer() {},
	...overrides,
});

describe("providerView", () => {
	it("names Claude Code's preset and passes pi's prompt through whole", () => {
		assert.deepEqual(providerView("pi's prompt", "claude_code"), {
			kind: "rewritten",
			preamble: { label: "Claude Code's own instructions (added by Claude Code at start)" },
			parts: [{ label: "pi's system prompt", text: "pi's prompt" }],
		});
	});

	it("leaves the preview as-is when the prompt is sent without the preset", () => {
		assert.equal(providerView("pi's prompt", undefined), undefined);
	});
});

describe("providerViewAsk", () => {
	it("accepts a well-formed ask", () => {
		const payload = ask();
		assert.equal(providerViewAsk(payload).systemPrompt, "pi's prompt");
	});

	it("refuses a malformed ask, naming the event", () => {
		assert.throws(() => providerViewAsk({ model: {}, systemPrompt: 1 }), new RegExp(PROVIDER_VIEW));
	});
});
