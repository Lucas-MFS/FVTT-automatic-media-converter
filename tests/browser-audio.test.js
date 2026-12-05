import {test} from "node:test";
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {createRequire} from "node:module";

// Optional real-browser test. Set PLAYWRIGHT_MODULE to a Playwright package
// entry and AMC_BROWSER_EXECUTABLE to an installed Chromium executable.
test("real Chromium converts WAV to playable Ogg with preserved duration and channels", {
  skip: !process.env.PLAYWRIGHT_MODULE, timeout: 60000
}, async () => {
  const require = createRequire(import.meta.url);
  const {chromium} = require(process.env.PLAYWRIGHT_MODULE);
  const files = new Map(await Promise.all(["converter", "ogg"].map(async name =>
    [`/scripts/${name}.js`, await readFile(new URL(`../scripts/${name}.js`, import.meta.url))])));
  const server = createServer((request, response) => {
    const content = files.get(request.url);
    response.setHeader("Content-Type", content ? "text/javascript" : "text/html");
    response.end(content ?? "<!doctype html><title>Audio conversion test</title>");
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  let browser;
  try {
    browser = await chromium.launch({headless: true, executablePath: process.env.AMC_BROWSER_EXECUTABLE});
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${server.address().port}`);
    const results = await page.evaluate(async () => {
      const {convertFile} = await import("/scripts/converter.js");
      const results = [];
      for (const [channels, sampleRate, frames] of [[1, 48000, 48000], [2, 44100, 94242], [1, 48000, 240]]) {
        // PCM WAV with distinct tones and no silence at the end.
        const bytes = new ArrayBuffer(44 + frames * channels * 2);
        const view = new DataView(bytes);
        const text = (offset, value) => [...value].forEach((c, i) => view.setUint8(offset + i, c.charCodeAt(0)));
        text(0, "RIFF"); view.setUint32(4, bytes.byteLength - 8, true); text(8, "WAVE");
        text(12, "fmt "); view.setUint32(16, 16, true); view.setUint16(20, 1, true);
        view.setUint16(22, channels, true); view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * channels * 2, true); view.setUint16(32, channels * 2, true);
        view.setUint16(34, 16, true); text(36, "data"); view.setUint32(40, bytes.byteLength - 44, true);
        for (let i = 0; i < frames; i++) for (let c = 0; c < channels; c++) {
          view.setInt16(44 + (i * channels + c) * 2, Math.round(8192 * Math.sin(2 * Math.PI * (440 + c * 220) * i / sampleRate)), true);
        }
        const input = new File([bytes], "tone.wav", {type: "audio/wav"});
        const output = await convertFile(input);
        const encoded = await output.arrayBuffer();
        const context = new OfflineAudioContext(channels, 1, 48000);
        const decoded = await context.decodeAudioData(encoded.slice(0));
        let squaredError = 0, count = 0;
        for (let c = 0; c < channels; c++) {
          const pcm = decoded.getChannelData(c);
          for (let i = 0; i < pcm.length; i++) {
            const expected = .25 * Math.sin(2 * Math.PI * (440 + c * 220) * i / 48000);
            squaredError += (pcm[i] - expected) ** 2; count++;
          }
        }
        results.push({name: output.name, type: output.type,
          magic: new TextDecoder().decode(new Uint8Array(encoded, 0, 4)),
          channels: decoded.numberOfChannels, expectedChannels: channels,
          duration: decoded.duration, expectedDuration: frames / sampleRate,
          rmse: Math.sqrt(squaredError / count), bytes: encoded.byteLength});
      }
      return results;
    });
    console.log("Real browser WAV/Ogg results:", results);
    for (const result of results) {
      assert.equal(result.name, "tone.ogg"); assert.equal(result.type, "audio/ogg");
      assert.equal(result.magic, "OggS"); assert.equal(result.channels, result.expectedChannels);
      assert.ok(Math.abs(result.duration - result.expectedDuration) < 2 / 48000, JSON.stringify(result));
      assert.ok(result.rmse < .04, JSON.stringify(result));
    }
  } finally {
    await browser?.close();
    await new Promise(resolve => server.close(resolve));
  }
});
