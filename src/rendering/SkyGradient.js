export const SKY_RECIPES = {
  dayAzure: {
    mode: "fill",
    fill: [102, 194, 245],
    accentTop: [81, 175, 233],
    accentBottom: [143, 215, 249],
  },
  dayDeep: {
    mode: "fill",
    fill: [70, 162, 231],
    accentTop: [48, 137, 209],
    accentBottom: [112, 193, 239],
  },
  dawnSoft: {
    mode: "gradient",
    stops: [
      { at: 0, color: [132, 171, 225] },
      { at: 0.38, color: [192, 198, 233] },
      { at: 0.7, color: [251, 216, 191] },
      { at: 1, color: [255, 238, 206] },
    ],
  },
  twilightViolet: {
    mode: "gradient",
    stops: [
      { at: 0, color: [55, 88, 163] },
      { at: 0.35, color: [115, 120, 189] },
      { at: 0.66, color: [223, 157, 150] },
      { at: 1, color: [252, 201, 164] },
    ],
  },
  stormSlate: {
    mode: "fill",
    fill: [127, 147, 165],
    accentTop: [98, 116, 135],
    accentBottom: [149, 167, 180],
  },
  nightRoyal: {
    mode: "gradient",
    stops: [
      { at: 0, color: [15, 36, 79] },
      { at: 0.52, color: [32, 56, 102] },
      { at: 1, color: [48, 74, 121] },
    ],
  },
};

export function getSkyRecipe(name) {
  return SKY_RECIPES[name] ?? SKY_RECIPES.dayAzure;
}
