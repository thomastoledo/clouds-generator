export class CanvasView {
  constructor(canvasElement) {
    if (!canvasElement) {
      throw new Error("Canvas element is required.");
    }

    this.canvas = canvasElement;
    this.ctx = this.canvas.getContext("2d", { willReadFrequently: true });
  }

  clear(color = "#8ab5e0") {
    this.ctx.save();
    this.ctx.globalCompositeOperation = "source-over";
    this.ctx.fillStyle = color;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.restore();
  }

  download(filename = "cloud.png") {
    const link = document.createElement("a");
    link.href = this.canvas.toDataURL("image/png");
    link.download = filename;
    link.click();
  }
}
