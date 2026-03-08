import { SeededRandom } from "../utils/Random.js";
import { getSkyRecipe } from "./SkyGradient.js";

function toRgba(color, alpha = 1) {
  return `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha})`;
}

export class SkyRenderer {
  renderSky(ctx, width, height, skyPreset, seed) {
    const recipe = getSkyRecipe(skyPreset.skyRecipe);

    if (recipe.mode === "fill") {
      this.renderFlatSky(ctx, width, height, recipe, skyPreset);
    } else {
      this.renderGradientSky(ctx, width, height, recipe, skyPreset);
    }

    this.renderSubtleAtmosphere(ctx, width, height, skyPreset, seed);
  }

  renderFlatSky(ctx, width, height, recipe, skyPreset) {
    ctx.save();

    ctx.fillStyle = toRgba(recipe.fill);
    ctx.fillRect(0, 0, width, height);

    const overlay = ctx.createLinearGradient(0, 0, 0, height);
    overlay.addColorStop(0, toRgba(recipe.accentTop ?? recipe.fill, 0.32));
    overlay.addColorStop(1, toRgba(recipe.accentBottom ?? recipe.fill, 0.24));
    ctx.fillStyle = overlay;
    ctx.fillRect(0, 0, width, height);

    if (skyPreset.category === "storm") {
      const stormVeil = ctx.createLinearGradient(0, 0, 0, height);
      stormVeil.addColorStop(0, "rgba(0,0,0,0.1)");
      stormVeil.addColorStop(1, "rgba(255,255,255,0.04)");
      ctx.fillStyle = stormVeil;
      ctx.fillRect(0, 0, width, height);
    }

    ctx.restore();
  }

  renderGradientSky(ctx, width, height, recipe, skyPreset) {
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    for (let i = 0; i < recipe.stops.length; i += 1) {
      const stop = recipe.stops[i];
      gradient.addColorStop(stop.at, toRgba(stop.color));
    }

    ctx.save();
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    const glow = ctx.createRadialGradient(
      width * 0.5,
      height * 0.84,
      width * 0.05,
      width * 0.5,
      height * 0.88,
      width * 0.66
    );

    const glowStrength = skyPreset.category === "dawn" ? 0.24 : skyPreset.category === "twilight" ? 0.2 : 0.12;
    glow.addColorStop(0, `rgba(255,245,220,${glowStrength})`);
    glow.addColorStop(1, "rgba(255,255,255,0)");

    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  renderSubtleAtmosphere(ctx, width, height, skyPreset, seed) {
    const rng = new SeededRandom(seed ^ 0x3af19d35);
    const streaks = skyPreset.category === "night" ? 26 : 34;

    ctx.save();
    ctx.globalCompositeOperation = "soft-light";

    for (let i = 0; i < streaks; i += 1) {
      const x = rng.range(-width * 0.1, width * 1.1);
      const y = rng.range(0, height);
      const w = rng.range(width * 0.08, width * 0.26);
      const h = rng.range(height * 0.01, height * 0.045);
      const alpha = rng.range(0.015, 0.04);

      ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      ctx.fillRect(x, y, w, h);
    }

    ctx.restore();
  }
}
