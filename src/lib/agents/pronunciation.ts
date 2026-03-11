import Anthropic from "@anthropic-ai/sdk";
import { parseJsonResponse } from "./parseJson";

const client = new Anthropic();

export interface PronunciationResult {
  originalName: string;
  phoneticAnalysis: string;
  koreanCandidates: string[];
  usage: { inputTokens: number; outputTokens: number };
}

export async function analyzePronunciation(
  name: string
): Promise<PronunciationResult> {
  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: `You are a phonetics expert specializing in Korean transliteration.

Analyze the pronunciation of the foreign name "${name}" and generate Korean phonetic equivalents.

Respond in JSON format:
{
  "originalName": "${name}",
  "phoneticAnalysis": "brief IPA or phonetic description",
  "koreanCandidates": ["한글1", "한글2", "한글3"]
}

Rules:
- Generate 3 Korean phonetic equivalents (성 + 이름 combined or just 이름)
- Each should sound similar to the original name when spoken in Korean
- Use natural Korean syllable structures
- Return only valid JSON, no extra text`,
      },
    ],
  });

  const text =
    message.content[0].type === "text" ? message.content[0].text : "";
  const parsed = parseJsonResponse<PronunciationResult>(text);
  return {
    ...parsed,
    usage: {
      inputTokens: message.usage.input_tokens,
      outputTokens: message.usage.output_tokens,
    },
  };
}
