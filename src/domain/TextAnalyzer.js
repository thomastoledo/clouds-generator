import {
  computeDigitCount,
  computePunctuationCount,
  computeRepetitionScore,
  computeShannonEntropy,
  computeUniqueCharRatio,
  computeUppercaseRatio,
  computeVowelConsonantRatio,
  computeWordStats,
} from "./Metrics.js";

export class TextAnalyzer {
  analyze(text) {
    const normalized = (text ?? "").slice(0, 500);
    const { words, wordCount, averageWordLength } = computeWordStats(normalized);

    return {
      length: normalized.length,
      uniqueCharRatio: computeUniqueCharRatio(normalized),
      entropy: computeShannonEntropy(normalized),
      vowelConsonantRatio: computeVowelConsonantRatio(normalized),
      punctuationCount: computePunctuationCount(normalized),
      uppercaseRatio: computeUppercaseRatio(normalized),
      digitCount: computeDigitCount(normalized),
      averageWordLength,
      repetitionScore: computeRepetitionScore(normalized, words),
      wordCount,
    };
  }
}
