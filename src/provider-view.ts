// The prompt-preview extension asks the provider how its model will see pi's prompt,
// on the event bus. Claude Code puts its own preset in front and pi's whole prompt
// after it, so the answer is the preset's label plus pi's text, unsplit. With the
// preset off pi's text is the whole system prompt and the preview keeps "as-is".

export const PROVIDER_VIEW = "prompt-capture:provider-view";

export type ProviderView = {
	kind: "rewritten";
	preamble: { label: string };
	parts: { label: string; text: string }[];
};

type ProviderViewAsk = {
	model: { provider: string };
	systemPrompt: string;
	activeTools: string[];
	answer(view: ProviderView): void;
};

export function providerViewAsk(d: unknown): ProviderViewAsk {
	const a = d as { model?: { provider?: unknown }; systemPrompt?: unknown; activeTools?: unknown; answer?: unknown };
	if (typeof a?.model?.provider === "string" && typeof a.systemPrompt === "string" && Array.isArray(a.activeTools)
		&& a.activeTools.every((t) => typeof t === "string") && typeof a.answer === "function") return a as ProviderViewAsk;
	throw new TypeError(`claude-bridge: malformed ${PROVIDER_VIEW} payload; expected { model: { provider }, systemPrompt, activeTools: string[], answer(view) }`);
}

/** The view for a preset-carrying request, or undefined when the prompt is sent as-is. */
export function providerView(systemPrompt: string, preset: false | "claude_code" | undefined): ProviderView | undefined {
	if (!preset) return undefined;
	return {
		kind: "rewritten",
		preamble: { label: "Claude Code's own instructions (added by Claude Code at start)" },
		parts: [{ label: "pi's system prompt", text: systemPrompt }],
	};
}
