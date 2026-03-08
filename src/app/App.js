import { SeedGenerator } from "../domain/SeedGenerator.js";
import { TextAnalyzer } from "../domain/TextAnalyzer.js";
import { SkySceneRenderer } from "../rendering/SkySceneRenderer.js";
import { LSBDecoder } from "../steganography/LSBDecoder.js";
import { LSBEncoder } from "../steganography/LSBEncoder.js";
import { CanvasView } from "../ui/CanvasView.js";
import { Controls } from "../ui/Controls.js";

export class App {
  constructor(doc = document) {
    const canvasElement = doc.getElementById("cloud-canvas");

    this.controls = new Controls(doc);
    this.canvasView = new CanvasView(canvasElement);
    this.textAnalyzer = new TextAnalyzer();
    this.renderer = new SkySceneRenderer();

    this.initialize();
  }

  initialize() {
    this.controls.bind({
      onGenerate: (text, renderOptions) => this.handleGenerate(text, renderOptions),
      onDownload: () => this.handleDownload(),
      onDecodeFile: (file) => this.handleDecode(file),
    });

    this.canvasView.clear("#8eb9e2");
    this.controls.setStatus("Enter text and click Generate Image.");
  }

  handleGenerate(text, { skyMode = "auto" } = {}) {
    if (!text.trim()) {
      this.controls.setStatus("Please enter text before generating.", { isError: true });
      return;
    }

    try {
      const metrics = this.textAnalyzer.analyze(text);
      const seed = SeedGenerator.fromText(text);

      const renderInfo = this.renderer.render(this.canvasView.canvas, metrics, seed, {
        skyMode,
      });

      // Embed hidden message after all render/post-process steps are complete.
      const payload = LSBEncoder.createPayload(text);
      LSBEncoder.encode(this.canvasView.canvas, payload);

      this.controls.setDownloadEnabled(true);
      this.controls.setDecodedOutput("");
      this.controls.setStatus(
        `Preset: ${renderInfo.presetName} (${renderInfo.skyCategory}). Suns: ${renderInfo.suns}, moons: ${renderInfo.moons}, stars: ${renderInfo.stars}. Seed: ${seed}.`
      );
    } catch (error) {
      this.controls.setStatus(`Generation failed: ${error.message}`, { isError: true });
    }
  }

  handleDownload() {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    this.canvasView.download(`sky-scene-4k-${timestamp}.png`);
    this.controls.setStatus("PNG download started.");
  }

  async handleDecode(file) {
    try {
      const image = await this.loadImageFromFile(file);
      const tempCanvas = document.createElement("canvas");
      tempCanvas.width = image.width;
      tempCanvas.height = image.height;

      const tempCtx = tempCanvas.getContext("2d", { willReadFrequently: true });
      tempCtx.drawImage(image, 0, 0);

      const imageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
      const decoded = LSBDecoder.decode(imageData);

      this.controls.setDecodedOutput(decoded.message);
      this.controls.setStatus(
        `Decoded payload v${decoded.version}. Message length: ${decoded.length} bytes.`
      );
    } catch (error) {
      this.controls.setDecodedOutput("");
      this.controls.setStatus(`Decode failed: ${error.message}`, { isError: true });
    }
  }

  loadImageFromFile(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const image = new Image();

      image.onload = () => {
        URL.revokeObjectURL(url);
        resolve(image);
      };

      image.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("Unable to load selected image."));
      };

      image.src = url;
    });
  }
}
