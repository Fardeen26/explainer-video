import assert from "node:assert/strict";
import test from "node:test";
import { requestOpenRouterSpeech } from "./voiceover";

test("requests speech from OpenRouter using the configured OpenAI-compatible TTS model", async () => {
	const calls: Array<{ url: string; init: RequestInit }> = [];
	const originalFetch = globalThis.fetch;
	globalThis.fetch = async (input, init) => {
		calls.push({ url: String(input), init: init ?? {} });
		return new Response(new Uint8Array([1, 2, 3]), {
			status: 200,
			headers: { "content-type": "audio/mpeg" },
		});
	};

	try {
		const response = await requestOpenRouterSpeech(
			{
				OPENROUTER_API_KEY: "or-test-key",
				OPENROUTER_TTS_MODEL: "openai/gpt-4o-mini-tts-2025-12-15",
			},
			{ text: "Hello from the explainer.", voice: "marin", format: "mp3" },
		);

		assert.equal(response.status, 200);
		assert.equal(calls.length, 1);
		assert.equal(calls[0].url, "https://openrouter.ai/api/v1/audio/speech");
		const headers = new Headers(calls[0].init.headers);
		assert.equal(headers.get("authorization"), "Bearer or-test-key");
		assert.deepEqual(JSON.parse(String(calls[0].init.body)), {
			model: "openai/gpt-4o-mini-tts-2025-12-15",
			input: "Hello from the explainer.",
			voice: "marin",
			response_format: "mp3",
		});
	} finally {
		globalThis.fetch = originalFetch;
	}
});
