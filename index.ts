import type { ExtensionAPI, ProviderModelConfig } from "@earendil-works/pi-coding-agent";

const SAKANA_BASE_URL = "https://api.sakana.ai/v1";
const FUGU_COST = { input: 5, output: 30, cacheRead: 0.5, cacheWrite: 0 };

// Sakana accepts reasoning.effort values "high", "xhigh" (and "max", an alias of
// "xhigh"); any other value is rejected. Map pi's thinking levels onto those.
const FUGU_THINKING = {
	off: null,
	minimal: "high",
	low: "high",
	medium: "high",
	high: "high",
	xhigh: "xhigh",
};

export const SAKANA_MODELS: ProviderModelConfig[] = [
	{
		id: "fugu",
		name: "Fugu",
		reasoning: true,
		thinkingLevelMap: FUGU_THINKING,
		input: ["text", "image"],
		cost: FUGU_COST,
		contextWindow: 1_000_000,
		maxTokens: 65_536,
	},
	{
		id: "fugu-ultra",
		name: "Fugu Ultra",
		reasoning: true,
		thinkingLevelMap: FUGU_THINKING,
		input: ["text", "image"],
		cost: FUGU_COST,
		contextWindow: 1_000_000,
		maxTokens: 131_072,
	},
	{
		id: "fugu-ultra-20260615",
		name: "Fugu Ultra (2026-06-15)",
		reasoning: true,
		thinkingLevelMap: FUGU_THINKING,
		input: ["text", "image"],
		cost: FUGU_COST,
		contextWindow: 1_000_000,
		maxTokens: 131_072,
	},
];

export default function (pi: ExtensionAPI) {
	pi.registerProvider("sakana", {
		name: "Sakana AI",
		baseUrl: SAKANA_BASE_URL,
		apiKey: "$SAKANA_API_KEY",
		api: "openai-responses",
		models: SAKANA_MODELS,
	});
}
