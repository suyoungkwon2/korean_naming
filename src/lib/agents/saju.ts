import Anthropic from "@anthropic-ai/sdk";
import { parseJsonResponse } from "./parseJson";

const client = new Anthropic();

export interface SajuResult {
  birthDate: string;
  gender: string;
  fourPillars: string;
  dominantElement: string;
  neededElement: string;
  luckyMeanings: string[];
  recommendedHanja: string[];
  usage: { inputTokens: number; outputTokens: number };
}

export async function analyzeSaju(
  birthDate: string,
  gender: string
): Promise<SajuResult> {
  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: `You are a Korean 사주(四柱) and naming expert.

Analyze the four pillars of destiny (사주) for:
- Birth date: ${birthDate}
- Gender: ${gender}

Based on the 오행(五行 - five elements: 木水火土金), determine what elements are needed for balance and provide auspicious meanings for a Korean name.

Respond in JSON format:
{
  "birthDate": "${birthDate}",
  "gender": "${gender}",
  "fourPillars": "brief 사주 summary",
  "dominantElement": "dominant element (목/화/토/금/수)",
  "neededElement": "needed element for balance",
  "luckyMeanings": ["auspicious meaning 1", "auspicious meaning 2", "auspicious meaning 3"],
  "recommendedHanja": ["한자1(meaning)", "한자2(meaning)", "한자3(meaning)"]
}

Return only valid JSON, no extra text`,
      },
    ],
  });

  const text =
    message.content[0].type === "text" ? message.content[0].text : "";
  const parsed = parseJsonResponse<SajuResult>(text);
  return {
    ...parsed,
    usage: {
      inputTokens: message.usage.input_tokens,
      outputTokens: message.usage.output_tokens,
    },
  };
}
