import { clamp } from "../domain/Metrics.js";
import { SeededRandom } from "../utils/Random.js";

const PRESETS = {
  dayAzure: {
    presetName: "day-azure",
    category: "day",
    skyRecipe: "dayAzure",
  },
  dayDeep: {
    presetName: "day-deep",
    category: "day",
    skyRecipe: "dayDeep",
  },
  dawnSoft: {
    presetName: "dawn-soft",
    category: "dawn",
    skyRecipe: "dawnSoft",
  },
  twilightViolet: {
    presetName: "twilight-violet",
    category: "twilight",
    skyRecipe: "twilightViolet",
  },
  stormSlate: {
    presetName: "storm-slate",
    category: "storm",
    skyRecipe: "stormSlate",
  },
  nightRoyal: {
    presetName: "night-royal",
    category: "night",
    skyRecipe: "nightRoyal",
  },
};

const CATEGORY_PRESETS = {
  day: ["dayAzure", "dayDeep"],
  dawn: ["dawnSoft"],
  twilight: ["twilightViolet"],
  storm: ["stormSlate"],
  night: ["nightRoyal"],
};

function weightedPick(rng, weighted) {
  const total = weighted.reduce((sum, item) => sum + item.weight, 0);
  if (total <= 0) {
    return weighted[0]?.value;
  }

  let cursor = rng.next() * total;
  for (let i = 0; i < weighted.length; i += 1) {
    cursor -= weighted[i].weight;
    if (cursor <= 0) {
      return weighted[i].value;
    }
  }

  return weighted[weighted.length - 1].value;
}

function pickFromArray(rng, values) {
  if (!values || values.length === 0) {
    return null;
  }
  return values[Math.floor(rng.next() * values.length)] ?? null;
}

export class SkyPresetSelector {
  select(metrics, seed, skyMode = "auto") {
    const rng = new SeededRandom(seed ^ 0x5be0cd19);
    const category = this.pickCategory(metrics, rng, skyMode);
    const presetKey = pickFromArray(rng, CATEGORY_PRESETS[category]) ?? "dayAzure";
    const preset = PRESETS[presetKey] ?? PRESETS.dayAzure;

    const nightish = category === "night" || category === "twilight";
    const dayish = category === "day" || category === "dawn" || category === "storm";

    return {
      ...preset,
      nightish,
      dayish,
      category,
    };
  }

  pickCategory(metrics, rng, skyMode) {
    if (skyMode && skyMode !== "auto" && CATEGORY_PRESETS[skyMode]) {
      return skyMode;
    }

    const entropy = clamp(metrics.entropy / 5.4, 0, 1);
    const length = clamp(metrics.length / 500, 0, 1);
    const punctuation = clamp(metrics.punctuationCount / 18, 0, 1);
    const uppercase = clamp(metrics.uppercaseRatio, 0, 1);
    const digits = clamp(metrics.digitCount / 14, 0, 1);
    const softness = clamp(metrics.vowelConsonantRatio / 1.8, 0, 1);

    const weighted = [
      { value: "day", weight: 0.26 + softness * 0.22 + (1 - entropy) * 0.12 },
      { value: "dawn", weight: 0.14 + softness * 0.2 + length * 0.08 },
      { value: "twilight", weight: 0.16 + punctuation * 0.24 + entropy * 0.18 },
      { value: "storm", weight: 0.16 + uppercase * 0.22 + digits * 0.2 + entropy * 0.12 },
      { value: "night", weight: 0.16 + entropy * 0.2 + (1 - softness) * 0.12 + punctuation * 0.08 },
    ];

    return weightedPick(rng, weighted) ?? "day";
  }
}
