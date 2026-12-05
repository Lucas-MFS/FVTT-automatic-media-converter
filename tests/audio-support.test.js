import {test} from "node:test";
import assert from "node:assert/strict";
import {convertFile} from "../scripts/converter.js";

test("unsupported encoder configurations become a localized conversion error", async () => {
  const previous = Object.fromEntries(["AudioEncoder", "AudioData", "OfflineAudioContext"].map(k => [k, globalThis[k]]));
  try {
    globalThis.AudioData = class {};
    globalThis.OfflineAudioContext = class {
      async decodeAudioData() { return {numberOfChannels: 1}; }
    };
    globalThis.AudioEncoder = class {
      static async isConfigSupported(config) {
        assert.equal(config.opus.format, "opus");
        throw new DOMException("Encoder unavailable", "NotSupportedError");
      }
    };
    await assert.rejects(convertFile(new File(["wav"], "a.wav")), error =>
      error.message === "audioUnsupported" && error.cause.name === "NotSupportedError");
  } finally {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete globalThis[key]; else globalThis[key] = value;
    }
  }
});
