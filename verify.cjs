'use strict';
// Independent, dependency-free structural and repeatability check.
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join, resolve } = require('node:path');
const { inflateSync } = require('node:zlib');
const { createHash } = require('node:crypto');
const { spawnSync } = require('node:child_process');

function crc(bytes) {
  // Bitwise implementation deliberately independent of the encoder's lookup table.
  let result = 0xffffffff;
  for (const byte of bytes) {
    result ^= byte;
    for (let bit = 0; bit < 8; bit++)
      result = (result >>> 1) ^ ((result & 1) ? 0xedb88320 : 0);
  }
  return (result ^ 0xffffffff) >>> 0;
}
function validate(png) {
  assert(png.length <= 1048576, 'File exceeds 1 MiB');
  assert.deepEqual(png.subarray(0, 8), Buffer.from([137,80,78,71,13,10,26,10]));
  const types = [], compressed = [];
  let cursor = 8, header;
  while (cursor < png.length) {
    assert(cursor + 12 <= png.length, 'Incomplete chunk');
    const length = png.readUInt32BE(cursor);
    assert(cursor + length + 12 <= png.length, 'Chunk extends past EOF');
    const type = png.toString('ascii', cursor + 4, cursor + 8);
    const data = png.subarray(cursor + 8, cursor + 8 + length);
    assert.equal(crc(png.subarray(cursor + 4, cursor + 8 + length)), png.readUInt32BE(cursor + 8 + length), `${type} CRC mismatch`);
    types.push(type);
    if (type === 'IHDR') header = data;
    if (type === 'IDAT') compressed.push(data);
    if (type === 'IEND') assert.equal(length, 0);
    cursor += length + 12;
  }
  assert.deepEqual(types, ['IHDR','IDAT','IEND']);
  assert.equal(header.length, 13);
  assert.equal(header.readUInt32BE(0), 1024);
  assert.equal(header.readUInt32BE(4), 1024);
  assert.deepEqual([...header.subarray(8)], [8,2,0,0,0], 'Expected RGB8, non-interlaced PNG');
  const raw = inflateSync(Buffer.concat(compressed), { maxOutputLength: 1024 * 3073 });
  assert.equal(raw.length, 1024 * 3073);
  const colors = new Set();
  for (let y = 0; y < 1024; y++) {
    assert.equal(raw[y * 3073], 0, `Invalid scanline filter at ${y}`);
    for (let x = 0; x < 1024; x++) {
      const offset = y * 3073 + 1 + x * 3;
      colors.add(raw.readUIntBE(offset, 3));
    }
  }
  assert(colors.size >= 12, 'Expected a full colored composition');
  return colors.size;
}
function run() {
  const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? 'out');
  const env = { ...process.env, MAKEFUN_OUTPUT_DIR: outputDir };
  const result = spawnSync(process.execPath, ['--experimental-strip-types', join(__dirname,'main.ts')], {
    env, timeout: 60000, encoding: 'utf8', maxBuffer: 1024 * 1024,
  });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr);
  return readFileSync(join(outputDir,'entry.png'));
}
const first = run();
const count = validate(first);
const second = run();
validate(second);
assert.deepEqual(second, first, 'Two independent renders differ');
const broken = Buffer.from(second);
broken[45] ^= 1;
assert.throws(() => validate(broken), /CRC mismatch/, 'Validator must catch corruption');
const digest = createHash('sha256').update(second).digest('hex');
console.log(`PASS ${process.version}: PNG signature, chunks, CRCs, inflate, RGB8, 1024x1024`);
console.log(`PASS size: ${second.length.toLocaleString('en-US')} / 1,048,576 bytes; ${count} colors`);
console.log('PASS two renders are byte-identical; corrupted PNG rejected');
console.log(`SHA-256 ${digest}`);
