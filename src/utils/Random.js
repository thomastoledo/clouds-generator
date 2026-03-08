export class SeededRandom {
  constructor(seed) {
    this.state = (seed >>> 0) || 0x6d2b79f5;
  }

  next() {
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  range(min, max) {
    return min + (max - min) * this.next();
  }

  nextInt(max) {
    if (!Number.isFinite(max) || max <= 0) {
      return 0;
    }
    return Math.floor(this.next() * max);
  }

  pick(values) {
    if (!Array.isArray(values) || values.length === 0) {
      return undefined;
    }
    return values[this.nextInt(values.length)];
  }
}
