import { fnv1a32 } from "../utils/Hash.js";

export class SeedGenerator {
  static fromText(text) {
    return fnv1a32(text ?? "");
  }
}
