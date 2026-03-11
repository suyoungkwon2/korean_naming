import { analyzePronunciation, PronunciationResult } from "./pronunciation";
import { analyzeSaju, SajuResult } from "./saju";
import { composeName, ComposerResult } from "./nameComposer";

export interface UserInput {
  name: string;
  gender: "male" | "female";
  birthDate: string; // YYYY-MM-DD
}

// claude-sonnet-4-6 pricing (USD per 1M tokens)
const PRICE_INPUT_PER_M = 3.0;
const PRICE_OUTPUT_PER_M = 15.0;

export interface TokenUsage {
  totalInputTokens: number;
  totalOutputTokens: number;
  estimatedCostUSD: number;
  breakdown: {
    pronunciation: { inputTokens: number; outputTokens: number };
    saju: { inputTokens: number; outputTokens: number };
    nameComposer: { inputTokens: number; outputTokens: number };
  };
}

export interface OrchestratorResult {
  input: UserInput;
  pronunciationResult: PronunciationResult;
  sajuResult: SajuResult;
  finalRecommendations: ComposerResult;
  tokenUsage: TokenUsage;
}

export async function generateKoreanName(
  input: UserInput
): Promise<OrchestratorResult> {
  // Run pronunciation and saju analysis in parallel
  const [pronunciationResult, sajuResult] = await Promise.all([
    analyzePronunciation(input.name),
    analyzeSaju(input.birthDate, input.gender),
  ]);

  // Compose final names using both results
  const finalRecommendations = await composeName(
    pronunciationResult,
    sajuResult,
    input.gender
  );

  const totalInputTokens =
    pronunciationResult.usage.inputTokens +
    sajuResult.usage.inputTokens +
    finalRecommendations.usage.inputTokens;
  const totalOutputTokens =
    pronunciationResult.usage.outputTokens +
    sajuResult.usage.outputTokens +
    finalRecommendations.usage.outputTokens;
  const estimatedCostUSD =
    (totalInputTokens / 1_000_000) * PRICE_INPUT_PER_M +
    (totalOutputTokens / 1_000_000) * PRICE_OUTPUT_PER_M;

  const tokenUsage: TokenUsage = {
    totalInputTokens,
    totalOutputTokens,
    estimatedCostUSD,
    breakdown: {
      pronunciation: pronunciationResult.usage,
      saju: sajuResult.usage,
      nameComposer: finalRecommendations.usage,
    },
  };

  console.log(
    `[Cost] Input: ${totalInputTokens} tokens | Output: ${totalOutputTokens} tokens | Est. cost: $${estimatedCostUSD.toFixed(5)}`
  );

  return {
    input,
    pronunciationResult,
    sajuResult,
    finalRecommendations,
    tokenUsage,
  };
}
