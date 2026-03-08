import { crc32 } from "../utils/Hash.js";

const VERSION = 1;

export class LSBEncoder {
  static createPayload(text) {
    const messageBytes = new TextEncoder().encode(text ?? "");

    if (messageBytes.length > 65535) {
      throw new Error("Message is too long to encode in payload header.");
    }

    const payload = new Uint8Array(1 + 2 + messageBytes.length + 4);
    payload[0] = VERSION;
    payload[1] = (messageBytes.length >>> 8) & 0xff;
    payload[2] = messageBytes.length & 0xff;
    payload.set(messageBytes, 3);

    const checksum = crc32(messageBytes);
    const checksumOffset = 3 + messageBytes.length;
    payload[checksumOffset] = (checksum >>> 24) & 0xff;
    payload[checksumOffset + 1] = (checksum >>> 16) & 0xff;
    payload[checksumOffset + 2] = (checksum >>> 8) & 0xff;
    payload[checksumOffset + 3] = checksum & 0xff;

    return payload;
  }

  static encode(canvas, payload) {
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    const capacityBits = Math.floor((data.length / 4) * 3);
    const payloadBits = payload.length * 8;

    if (payloadBits > capacityBits) {
      throw new Error(`Payload too large for image capacity (${payloadBits} > ${capacityBits} bits).`);
    }

    let bitIndex = 0;

    // Embed bits sequentially in R, G, B channels and leave alpha untouched.
    for (let i = 0; i < data.length && bitIndex < payloadBits; i += 4) {
      for (let channel = 0; channel < 3 && bitIndex < payloadBits; channel += 1) {
        const byteIndex = bitIndex >> 3;
        const shift = 7 - (bitIndex & 7);
        const bit = (payload[byteIndex] >> shift) & 1;
        data[i + channel] = (data[i + channel] & 0xfe) | bit;
        bitIndex += 1;
      }
    }

    ctx.putImageData(imageData, 0, 0);
    return { bytesEncoded: payload.length, bitsEncoded: payloadBits };
  }
}
