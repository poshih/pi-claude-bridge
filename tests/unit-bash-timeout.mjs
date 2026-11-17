import { it } from "node:test";
import assert from "node:assert/strict";
import { activateWithMockPi } from "./lib/mock-pi.mjs";

const onToolCall = activateWithMockPi().get("tool_call");
const run = (model, toolName, input) => {
	onToolCall({ type: "tool_call", toolCallId: "t", toolName, input }, { model });
	return input;
};
const bridge = (provider = "claude-bridge") => ({ provider, api: "claude-bridge" });

it("bash runs with a 120s default timeout only under the bridge's models", () => {
	assert.deepEqual(run(bridge(), "bash", { command: "ls" }), { command: "ls", timeout: 120 });
	assert.deepEqual(run(bridge("claude-bridge-work"), "bash", { command: "ls" }), { command: "ls", timeout: 120 });
	assert.deepEqual(run(bridge(), "bash", { command: "ls", timeout: 5 }), { command: "ls", timeout: 5 });
	assert.deepEqual(run(bridge(), "bash", { command: "ls", background: true }), { command: "ls", background: true });
	assert.deepEqual(run(bridge(), "bash", { command: "ls", background: false }), { command: "ls", background: false, timeout: 120 });
	assert.deepEqual(run(bridge(), "bash", { command: "ls", background: true, timeout: 5 }), { command: "ls", background: true, timeout: 5 });
	assert.deepEqual(run(bridge(), "read", { path: "a" }), { path: "a" });
	assert.deepEqual(run({ provider: "anthropic", api: "anthropic" }, "bash", { command: "ls" }), { command: "ls" });
});
