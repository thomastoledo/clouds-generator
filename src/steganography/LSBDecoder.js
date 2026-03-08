import { crc32 } from "../utils/Hash.js";

function readByte(data, byteIndex) {
  let value = 0;

  for (let bit = 0; bit < 8; bit += 1) {
    const bitIndex = byteIndex * 8 + bit;
    const pixelIndex = Math.floor(bitIndex / 3);
    const channel = bitIndex % 3;
    const dataIndex = pixelIndex * 4 + channel;

    value = (value << 1) | (data[dataIndex] & 1);
  }

  return value;
}

export class LSBDecoder {
  static decode(imageData) {
    const data = imageData.data;
    const capacityBits = Math.floor((data.length / 4) * 3);

    if (capacityBits < 24) {
      throw new Error("Image is too small to contain a valid payload.");
    }

    const version = readByte(data, 0);
    const messageLength = (readByte(data, 1) << 8) | readByte(data, 2);

    const totalBytes = 1 + 2 + messageLength + 4;
    const neededBits = totalBytes * 8;

    if (neededBits > capacityBits) {
      throw new Error("No valid hidden payload found in image.");
    }

    const payload = new Uint8Array(totalBytes);
    for (let i = 0; i < totalBytes; i += 1) {
      payload[i] = readByte(data, i);
    }

    const messageStart = 3;
    const messageEnd = messageStart + messageLength;
    const messageBytes = payload.slice(messageStart, messageEnd);

    const storedChecksum =
      (payload[messageEnd] << 24) |
      (payload[messageEnd + 1] << 16) |
      (payload[messageEnd + 2] << 8) |
      payload[messageEnd + 3];

    const computedChecksum = crc32(messageBytes);
    const checksumValid = (storedChecksum >>> 0) === computedChecksum;

    if (!checksumValid) {
      throw new Error("Hidden payload checksum mismatch.");
    }

    const message = new TextDecoder().decode(messageBytes);

    return {
      version,
      length: messageLength,
      message,
      checksumValid,
    };
  }
}
