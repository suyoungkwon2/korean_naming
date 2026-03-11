import { analyzePronunciation, PronunciationResult } from "./pronunciation";
import { analyzeSaju, SajuResult } from "./saju";
import { composeName, ComposerResult } from "./nameComposer";

export interface UserInput {
  name: string;
  gender: "male" | "female";
  birthDate: string; // YYYY-MM-DD
}

export interface OrchestratorResult {
  input: UserInput;
  pronunciationResult: PronunciationResult;
  sajuResult: SajuResult;
  finalRecommendations: ComposerResult;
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

  return {
    input,
    pronunciationResult,
    sajuResult,
    finalRecommendations,
  };
}
