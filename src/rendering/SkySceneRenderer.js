import { clamp } from "../domain/Metrics.js";
import { SeededRandom } from "../utils/Random.js";
import { SkyPresetSelector } from "./SkyPresetSelector.js";
import { SkyRenderer } from "./SkyRenderer.js";

export class SkySceneRenderer {
  constructor() {
    this.skyPresetSelector = new SkyPresetSelector();
    this.skyRenderer = new SkyRenderer();
  }

  render(canvas, metrics, seed, options = {}) {
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const width = canvas.width;
    const height = canvas.height;

    const skyPreset = this.skyPresetSelector.select(metrics, seed, options.skyMode ?? "auto");
    const rng = new SeededRandom(seed ^ 0x16f28a77);

    this.skyRenderer.renderSky(ctx, width, height, skyPreset, seed);

    const celestial = this.buildCelestialPlan(metrics, skyPreset, rng, width, height);

    if (skyPreset.nightish) {
      this.renderStars(ctx, celestial.stars, skyPreset.category);
      this.renderMoons(ctx, celestial.moons);
    }

    if (skyPreset.dayish) {
      this.renderSuns(ctx, celestial.suns, skyPreset.category);
    }

    return {
      presetName: skyPreset.presetName,
      skyCategory: skyPreset.category,
      stars: celestial.stars.length,
      moons: celestial.moons.length,
      suns: celestial.suns.length,
    };
  }

  buildCelestialPlan(metrics, skyPreset, rng, width, height) {
    return {
      stars: this.planStars(metrics, skyPreset, rng, width, height),
      moons: this.planMoons(metrics, skyPreset, rng, width, height),
      suns: this.planSuns(metrics, skyPreset, rng, width, height),
    };
  }

  planStars(metrics, skyPreset, rng, width, height) {
    if (!skyPreset.nightish) {
      return [];
    }

    const entropy = clamp(metrics.entropy / 5.2, 0, 1);
    const density =
      skyPreset.category === "night"
        ? 0.35 + entropy * 0.36 + clamp(metrics.punctuationCount / 24, 0, 0.22)
        : 0.1 + entropy * 0.2;

    const count = Math.floor(clamp(width * height * density * 0.00005, 50, 650));
    const stars = [];

    for (let i = 0; i < count; i += 1) {
      stars.push({
        x: rng.range(0, width),
        y: rng.range(0, height * (skyPreset.category === "night" ? 0.78 : 0.62)),
        size: rng.next() < 0.16 ? 2 : 1,
        alpha: rng.range(0.25, 0.86),
      });
    }

    return stars;
  }

  planMoons(metrics, skyPreset, rng, width, height) {
    if (!skyPreset.nightish) {
      return [];
    }

    const baseCount = skyPreset.category === "night" ? 1 : 0;
    const extra =
      (metrics.repetitionScore > 0.52 ? 1 : 0) +
      (metrics.digitCount > 4 ? 1 : 0) +
      (metrics.length > 260 ? 1 : 0);

    const count = clamp(baseCount + (extra > 1 ? 1 : 0), 0, 2);
    const moons = [];

    const baseDiameter =
      Math.min(width, height) *
      clamp(0.05 + metrics.averageWordLength / 80 + metrics.uppercaseRatio * 0.03, 0.04, 0.16);

    for (let i = 0; i < count; i += 1) {
      moons.push({
        x: rng.range(width * 0.12, width * 0.88),
        y: rng.range(height * 0.12, height * 0.46),
        diameter: baseDiameter * (1 + i * 0.36) * rng.range(0.88, 1.16),
        alpha: rng.range(0.72, 0.94),
        phase: rng.range(0.15, 0.82),
      });
    }

    return moons;
  }

  planSuns(metrics, skyPreset, rng, width, height) {
    if (!skyPreset.dayish) {
      return [];
    }

    const score =
      clamp(metrics.length / 500, 0, 1) * 0.8 +
      clamp(metrics.uppercaseRatio, 0, 1) * 0.7 +
      clamp(metrics.entropy / 5.4, 0, 1) * 0.35 +
      clamp(metrics.digitCount / 14, 0, 1) * 0.35;

    let count = 1;
    if (score > 0.9) {
      count = 2;
    }
    if (score > 1.3) {
      count = 3;
    }

    const suns = [];
    const minDiameter = Math.min(width, height) * clamp(0.045 + metrics.averageWordLength / 110, 0.04, 0.14);

    for (let i = 0; i < count; i += 1) {
      suns.push({
        x: rng.range(width * 0.08, width * 0.92),
        y: rng.range(height * 0.08, height * 0.48),
        diameter: minDiameter * (1 + i * 0.28) * rng.range(0.84, 1.2),
        alpha: rng.range(0.58, 0.9),
      });
    }

    return suns;
  }

  renderStars(ctx, stars, category) {
    ctx.save();

    for (let i = 0; i < stars.length; i += 1) {
      const star = stars[i];
      const tint = category === "night" ? [226, 236, 255] : [248, 236, 230];
      ctx.fillStyle = `rgba(${tint[0]},${tint[1]},${tint[2]},${star.alpha})`;
      ctx.fillRect(Math.floor(star.x), Math.floor(star.y), star.size, star.size);

      if (star.size > 1) {
        ctx.fillStyle = `rgba(${tint[0]},${tint[1]},${tint[2]},${star.alpha * 0.5})`;
        ctx.fillRect(Math.floor(star.x) - 1, Math.floor(star.y), 3, 1);
        ctx.fillRect(Math.floor(star.x), Math.floor(star.y) - 1, 1, 3);
      }
    }

    ctx.restore();
  }

  renderMoons(ctx, moons) {
    for (let i = 0; i < moons.length; i += 1) {
      const moon = moons[i];
      const radius = moon.diameter * 0.5;

      const glow = ctx.createRadialGradient(moon.x, moon.y, radius * 0.2, moon.x, moon.y, radius * 1.6);
      glow.addColorStop(0, `rgba(245,248,255,${moon.alpha * 0.35})`);
      glow.addColorStop(1, "rgba(245,248,255,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(moon.x, moon.y, radius * 1.6, 0, Math.PI * 2);
      ctx.fill();

      const moonGradient = ctx.createRadialGradient(
        moon.x - radius * 0.2,
        moon.y - radius * 0.3,
        radius * 0.05,
        moon.x,
        moon.y,
        radius
      );
      moonGradient.addColorStop(0, `rgba(252,252,255,${moon.alpha})`);
      moonGradient.addColorStop(1, `rgba(198,211,238,${moon.alpha})`);

      ctx.fillStyle = moonGradient;
      ctx.beginPath();
      ctx.arc(moon.x, moon.y, radius, 0, Math.PI * 2);
      ctx.fill();

      // Phase shadow.
      ctx.fillStyle = `rgba(20,30,50,${0.34 + moon.phase * 0.36})`;
      ctx.beginPath();
      ctx.arc(moon.x + radius * (0.25 + moon.phase * 0.6), moon.y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  renderSuns(ctx, suns, category) {
    for (let i = 0; i < suns.length; i += 1) {
      const sun = suns[i];
      const radius = sun.diameter * 0.5;

      const glow = ctx.createRadialGradient(sun.x, sun.y, radius * 0.12, sun.x, sun.y, radius * 2.2);
      glow.addColorStop(0, `rgba(255,250,230,${sun.alpha * 0.52})`);
      glow.addColorStop(0.5, `rgba(255,226,170,${sun.alpha * 0.26})`);
      glow.addColorStop(1, "rgba(255,230,170,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sun.x, sun.y, radius * 2.2, 0, Math.PI * 2);
      ctx.fill();

      const coreGradient = ctx.createRadialGradient(
        sun.x - radius * 0.25,
        sun.y - radius * 0.25,
        radius * 0.1,
        sun.x,
        sun.y,
        radius
      );
      coreGradient.addColorStop(0, `rgba(255,255,246,${sun.alpha})`);
      coreGradient.addColorStop(1, `rgba(255,214,142,${sun.alpha})`);
      ctx.fillStyle = coreGradient;
      ctx.beginPath();
      ctx.arc(sun.x, sun.y, radius, 0, Math.PI * 2);
      ctx.fill();

      if (category === "storm") {
        ctx.fillStyle = `rgba(255,255,245,${sun.alpha * 0.15})`;
        ctx.beginPath();
        ctx.ellipse(sun.x, sun.y + radius * 0.4, radius * 1.4, radius * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}
