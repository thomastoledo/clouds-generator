export class Controls {
  constructor(doc = document) {
    this.textarea = doc.getElementById("input-text");
    this.counter = doc.getElementById("char-counter");
    this.skyModeSelect = doc.getElementById("sky-mode");
    this.generateButton = doc.getElementById("generate-btn");
    this.downloadButton = doc.getElementById("download-btn");
    this.decodeButton = doc.getElementById("decode-btn");
    this.decodeUpload = doc.getElementById("decode-upload");
    this.status = doc.getElementById("status");
    this.decodedOutput = doc.getElementById("decoded-output");

    this.updateCounter();
    this.textarea.addEventListener("input", () => this.updateCounter());
  }

  bind({ onGenerate, onDownload, onDecodeFile }) {
    this.generateButton.addEventListener("click", () => {
      onGenerate?.(this.getText(), {
        skyMode: this.getSkyMode(),
      });
    });

    this.downloadButton.addEventListener("click", () => {
      onDownload?.();
    });

    this.decodeButton.addEventListener("click", () => {
      this.decodeUpload.click();
    });

    this.decodeUpload.addEventListener("change", () => {
      const file = this.decodeUpload.files?.[0];
      if (file) {
        onDecodeFile?.(file);
      }
      this.decodeUpload.value = "";
    });
  }

  getText() {
    return this.textarea.value.slice(0, 500);
  }

  getSkyMode() {
    return this.skyModeSelect?.value ?? "auto";
  }

  updateCounter() {
    const length = this.textarea.value.length;
    this.counter.textContent = `${length} / 500`;
  }

  setDownloadEnabled(enabled) {
    this.downloadButton.disabled = !enabled;
  }

  setStatus(message, { isError = false } = {}) {
    this.status.textContent = message;
    this.status.classList.toggle("error", isError);
  }

  setDecodedOutput(message) {
    this.decodedOutput.textContent = message ? `Decoded message:\n${message}` : "";
  }
}
