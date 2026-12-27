import test from "node:test";
import assert from "node:assert/strict";
import {
  detectImageType,
  normalizeImageExtension,
} from "../utils/imageType.js";

const padded = (bytes) => Buffer.concat([Buffer.from(bytes), Buffer.alloc(16)]);

test("detectImageType recognizes supported image signatures", () => {
  assert.equal(detectImageType(padded([0xff, 0xd8, 0xff, 0xe0])), "jpg");
  assert.equal(
    detectImageType(padded([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
    "png"
  );
  assert.equal(
    detectImageType(
      Buffer.concat([
        Buffer.from("RIFF"),
        Buffer.from([1, 2, 3, 4]),
        Buffer.from("WEBP"),
        Buffer.alloc(8),
      ])
    ),
    "webp"
  );
});

test("detectImageType rejects HTML, SVG, truncated data, and non-buffers", () => {
  assert.equal(detectImageType(Buffer.from("<svg><script/></svg>")), null);
  assert.equal(detectImageType(Buffer.from([0xff, 0xd8, 0xff])), null);
  assert.equal(detectImageType("not a buffer"), null);
  assert.equal(detectImageType(null), null);
});

test("image extensions normalize consistently", () => {
  assert.equal(normalizeImageExtension(".JPEG"), "jpg");
  assert.equal(normalizeImageExtension(".png"), "png");
  assert.equal(normalizeImageExtension("webp"), "webp");
});
