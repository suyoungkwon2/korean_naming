import Anthropic from "@anthropic-ai/sdk";
import { parseJsonResponse } from "./parseJson";
import { PronunciationResult } from "./pronunciation";
import { SajuResult } from "./saju";

const client = new Anthropic();

export interface NameRecommendation {
  koreanName: string;
  pronunciation: string;
  hanja: string;
  meaning: string;
  sajuCompatibility: string;
  soundSimilarity: string;
}

export interface ComposerResult {
  recommendations: NameRecommendation[];
  usage: { inputTokens: number; outputTokens: number };
}

export async function composeName(
  pronunciationResult: PronunciationResult,
  sajuResult: SajuResult,
  gender: string
): Promise<ComposerResult> {
  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 2048,
    messages: [
      {
        role: "user",
        content: `You are a Korean naming expert who creates meaningful Korean names for foreigners.

Using the following analysis results, create 3 Korean name recommendations:

PRONUNCIATION ANALYSIS:
- Original name: ${pronunciationResult.originalName}
- Phonetic analysis: ${pronunciationResult.phoneticAnalysis}
- Korean phonetic candidates: ${pronunciationResult.koreanCandidates.join(", ")}

SAJU ANALYSIS:
- Needed element: ${sajuResult.neededElement}
- Lucky meanings: ${sajuResult.luckyMeanings.join(", ")}
- Recommended hanja: ${sajuResult.recommendedHanja.join(", ")}

Gender: ${gender}

Create 3 Korean names that:
1. Sound similar to the original name
2. Are appropriate for the gender
3. Incorporate auspicious meanings based on saju
4. Use meaningful hanja characters

Respond in JSON format:
{
  "recommendations": [
    {
      "koreanName": "한글 이름",
      "pronunciation": "romanized pronunciation",
      "hanja": "漢字",
      "meaning": "detailed meaning explanation in English",
      "sajuCompatibility": "why this name suits the saju",
      "soundSimilarity": "how it sounds similar to the original name"
    }
  ]
}

Return only valid JSON, no extra text`,
      },
    ],
  });

  const text =
    message.content[0].type === "text" ? message.content[0].text : "";
  const parsed = parseJsonResponse<ComposerResult>(text);
  return {
    ...parsed,
    usage: {
      inputTokens: message.usage.input_tokens,
      outputTokens: message.usage.output_tokens,
    },
  };
}
