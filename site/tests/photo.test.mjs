// Tests for site/photo.js (the parts that don't need a canvas). Run: node --test site/tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const P = createRequire(import.meta.url)('../photo.js');
const UID = '3f1c2a9e-0b7d-4c55-9a1e-2b3c4d5e6f70';

test('squareCrop takes the centre square', () => {
  assert.deepEqual(P.squareCrop(400, 300), { sx: 50, sy: 0, size: 300 });
  assert.deepEqual(P.squareCrop(300, 500), { sx: 0, sy: 100, size: 300 });
  assert.deepEqual(P.squareCrop(256, 256), { sx: 0, sy: 0, size: 256 });
});

test('pathFor builds the caller folder path', () => {
  assert.equal(P.pathFor(UID, 1700000000000, 'image/webp'), UID + '/1700000000000.webp');
  assert.equal(P.pathFor(UID, 5, 'image/jpeg'), UID + '/5.jpg');
});

test('pathOk accepts only the owner folder and a safe name', () => {
  assert.equal(P.pathOk(UID, UID + '/1700000000000.webp'), true);
  assert.equal(P.pathOk(UID, UID + '/5.jpg'), true);
  assert.equal(P.pathOk(UID, 'other-user/5.webp'), false);
  assert.equal(P.pathOk(UID, UID + '/../x.webp'), false);
  assert.equal(P.pathOk(UID, UID + '/a.png'), false);
  assert.equal(P.pathOk(UID, null), false);
});

test('checkFile rejects non-images and huge files', () => {
  assert.equal(P.checkFile({ type: 'image/png', size: 2e6 }), null);
  assert.equal(P.checkFile({ type: 'application/pdf', size: 1000 }), 'Pick a photo (JPG, PNG, WebP or HEIC).');
  assert.equal(P.checkFile({ type: 'image/jpeg', size: 20e6 }), 'That photo is over 15 MB. Pick a smaller one.');
  assert.equal(P.checkFile(null), 'Pick a photo (JPG, PNG, WebP or HEIC).');
});

// The crop step: frame V px, image w×h, zoom 1..4, (ox, oy) = image top-left inside the frame.
test('place centres the image to cover the frame at zoom 1', () => {
  assert.deepEqual(P.place(400, 300, 300, 1), { scale: 1, ox: -50, oy: 0 });
});

test('clamp keeps the frame covered', () => {
  assert.deepEqual(P.clamp(400, 300, 300, 1, 20, 10), { scale: 1, ox: 0, oy: 0 });
  assert.deepEqual(P.clamp(400, 300, 300, 1, -500, -40), { scale: 1, ox: -100, oy: 0 });
});

test('zoomAt keeps the frame centre on the same spot of the photo', () => {
  const z = P.zoomAt(400, 300, 300, { scale: 1, ox: -50, oy: 0 }, 2);
  assert.deepEqual(z, { scale: 2, ox: -250, oy: -150 });
  assert.deepEqual(P.zoomAt(400, 300, 300, z, 9).scale, 4, 'zoom stops at 4×');
  assert.deepEqual(P.zoomAt(400, 300, 300, z, 0.2).scale, 1, 'and at 1×');
});

test('source turns the frame into the photo area to keep', () => {
  assert.deepEqual(P.source(300, { scale: 1, ox: -50, oy: 0 }), { sx: 50, sy: 0, size: 300 });
  assert.deepEqual(P.source(300, { scale: 2, ox: -250, oy: -150 }), { sx: 125, sy: 75, size: 150 });
});
