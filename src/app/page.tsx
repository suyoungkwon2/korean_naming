"use client";

import { useState } from "react";
import { OrchestratorResult } from "@/lib/agents/orchestrator";

export default function Home() {
  const [name, setName] = useState("");
  const [gender, setGender] = useState<"male" | "female">("male");
  const [birthDate, setBirthDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<OrchestratorResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/generate-name", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, gender, birthDate }),
      });

      if (!res.ok) throw new Error("Failed to generate name");
      const data = await res.json();
      setResult(data);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            한국 이름 만들기
          </h1>
          <p className="text-gray-600">
            Get your Korean name based on your pronunciation, gender, and 사주
            (four pillars of destiny)
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl shadow-lg p-8 mb-8"
        >
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Michael, Sarah, David"
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-400"
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Gender
            </label>
            <div className="flex gap-4">
              {(["male", "female"] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGender(g)}
                  className={`flex-1 py-3 rounded-lg border-2 font-medium capitalize transition-colors ${
                    gender === g
                      ? "border-red-500 bg-red-50 text-red-700"
                      : "border-gray-200 text-gray-500 hover:border-gray-300"
                  }`}
                >
                  {g === "male" ? "Male (남성)" : "Female (여성)"}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-8">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Birth Date
            </label>
            <input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-400"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-red-500 hover:bg-red-600 disabled:bg-red-300 text-white font-semibold rounded-lg transition-colors text-lg"
          >
            {loading ? "Generating your Korean name..." : "Get My Korean Name"}
          </button>
        </form>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 mb-6">
            {error}
          </div>
        )}

        {result && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-gray-800 text-center mb-6">
              Your Korean Names
            </h2>
            {result.finalRecommendations.recommendations.map((rec, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-red-500"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-3xl font-bold text-gray-900">
                    {rec.koreanName}
                  </span>
                  <span className="text-xl text-gray-500">{rec.hanja}</span>
                </div>
                <p className="text-red-600 font-medium mb-3">
                  {rec.pronunciation}
                </p>
                <p className="text-gray-700 mb-2">
                  <span className="font-semibold">Meaning:</span> {rec.meaning}
                </p>
                <p className="text-gray-600 text-sm mb-2">
                  <span className="font-semibold">사주 compatibility:</span>{" "}
                  {rec.sajuCompatibility}
                </p>
                <p className="text-gray-600 text-sm">
                  <span className="font-semibold">Sound similarity:</span>{" "}
                  {rec.soundSimilarity}
                </p>
              </div>
            ))}

            <div className="bg-white rounded-2xl shadow p-4 mt-4 text-sm text-gray-500">
              <p className="mb-2">
                <span className="font-semibold">사주 insight:</span>{" "}
                {result.sajuResult.fourPillars} — Needed element:{" "}
                {result.sajuResult.neededElement}
              </p>
              <div className="border-t pt-2 mt-2 font-mono text-xs text-gray-400 space-y-1">
                <p className="font-semibold text-gray-500">API Usage</p>
                <p>Input tokens: {result.tokenUsage.totalInputTokens.toLocaleString()}</p>
                <p>Output tokens: {result.tokenUsage.totalOutputTokens.toLocaleString()}</p>
                <p className="text-green-600 font-semibold">
                  Est. cost: ${result.tokenUsage.estimatedCostUSD.toFixed(5)} USD
                </p>
                <details className="mt-1">
                  <summary className="cursor-pointer hover:text-gray-600">Breakdown</summary>
                  <div className="mt-1 space-y-1 pl-2">
                    <p>Pronunciation: {result.tokenUsage.breakdown.pronunciation.inputTokens}↑ / {result.tokenUsage.breakdown.pronunciation.outputTokens}↓</p>
                    <p>Saju: {result.tokenUsage.breakdown.saju.inputTokens}↑ / {result.tokenUsage.breakdown.saju.outputTokens}↓</p>
                    <p>Name Composer: {result.tokenUsage.breakdown.nameComposer.inputTokens}↑ / {result.tokenUsage.breakdown.nameComposer.outputTokens}↓</p>
                  </div>
                </details>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
