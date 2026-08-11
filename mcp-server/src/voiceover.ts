const OPENROUTER_SPEECH_URL = "https://openrouter.ai/api/v1/audio/speech";
const DEFAULT_OPENROUTER_TTS_MODEL = "openai/gpt-4o-mini-tts-2025-12-15";

export type VoiceoverRequest = {
	text: string;
	voice: string;
	instructions?: string;
	format: string;
};

type VoiceoverEnv = {
	OPENROUTER_API_KEY?: string;
	OPENROUTER_TTS_MODEL?: string;
};

export async function requestOpenRouterSpeech(
	env: VoiceoverEnv,
	request: VoiceoverRequest,
): Promise<Response> {
	if (!env.OPENROUTER_API_KEY) {
		throw new Error("OPENROUTER_API_KEY is not configured.");
	}

	const body: Record<string, string> = {
		model: env.OPENROUTER_TTS_MODEL || DEFAULT_OPENROUTER_TTS_MODEL,
		input: request.text,
		voice: request.voice,
		response_format: request.format,
	};
	if (request.instructions) body.instructions = request.instructions;

	const response = await fetch(OPENROUTER_SPEECH_URL, {
		method: "POST",
		headers: {
			Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
			"Content-Type": "application/json",
		},
		body: JSON.stringify(body),
	});

	if (!response.ok) {
		const detail = await response.text();
		throw new Error(
			`OpenRouter voiceover failed (HTTP ${response.status})${detail ? `: ${detail}` : "."}`,
		);
	}

	return response;
}

export const defaultOpenRouterTtsModel = DEFAULT_OPENROUTER_TTS_MODEL;
