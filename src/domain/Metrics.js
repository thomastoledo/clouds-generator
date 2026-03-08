export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function computeWordStats(text) {
  const words = text.match(/[A-Za-z0-9']+/g) ?? [];
  const wordCount = words.length;

  if (wordCount === 0) {
    return { words, wordCount: 0, averageWordLength: 0 };
  }

  const totalLength = words.reduce((sum, word) => sum + word.length, 0);
  return {
    words,
    wordCount,
    averageWordLength: totalLength / wordCount,
  };
}

export function computeShannonEntropy(text) {
  const length = text.length;
  if (length === 0) {
    return 0;
  }

  const frequencies = new Map();
  for (const char of text) {
    frequencies.set(char, (frequencies.get(char) ?? 0) + 1);
  }

  let entropy = 0;
  for (const count of frequencies.values()) {
    const probability = count / length;
    entropy -= probability * Math.log2(probability);
  }

  return entropy;
}

export function computeUniqueCharRatio(text) {
  if (text.length === 0) {
    return 0;
  }
  return new Set(text).size / text.length;
}

export function computeVowelConsonantRatio(text) {
  const letters = text.toLowerCase().match(/[a-z]/g) ?? [];
  if (letters.length === 0) {
    return 1;
  }

  let vowels = 0;
  let consonants = 0;

  for (const letter of letters) {
    if (/[aeiouy]/.test(letter)) {
      vowels += 1;
    } else {
      consonants += 1;
    }
  }

  return vowels / Math.max(consonants, 1);
}

export function computePunctuationCount(text) {
  const matches = text.match(/[.,!?;:'"()\[\]{}\-]/g) ?? [];
  return matches.length;
}

export function computeUppercaseRatio(text) {
  const letters = text.match(/[A-Za-z]/g) ?? [];
  if (letters.length === 0) {
    return 0;
  }

  let uppercase = 0;
  for (const char of letters) {
    if (char >= "A" && char <= "Z") {
      uppercase += 1;
    }
  }

  return uppercase / letters.length;
}

export function computeDigitCount(text) {
  const digits = text.match(/\d/g) ?? [];
  return digits.length;
}

export function computeRepetitionScore(text, words) {
  if (text.length === 0) {
    return 0;
  }

  let repeatedRuns = 0;
  for (let i = 1; i < text.length; i += 1) {
    if (text[i] === text[i - 1]) {
      repeatedRuns += 1;
    }
  }
  const charRunScore = repeatedRuns / text.length;

  let wordScore = 0;
  if (words.length > 0) {
    const frequencies = new Map();
    for (const word of words) {
      const key = word.toLowerCase();
      frequencies.set(key, (frequencies.get(key) ?? 0) + 1);
    }

    let repeatedWordCount = 0;
    for (const count of frequencies.values()) {
      if (count > 1) {
        repeatedWordCount += count - 1;
      }
    }

    wordScore = repeatedWordCount / words.length;
  }

  return clamp(wordScore * 0.7 + charRunScore * 0.3, 0, 1);
}
