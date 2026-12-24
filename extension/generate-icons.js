// generate-icons.js: Generates valid minimal PNG icons without external packages
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function createPNG(size) {
  const width = size;
  const height = size;

  // Uncompressed RGBA data with filter byte 0 at start of each row
  const rowSize = width * 4 + 1;
  const buffer = Buffer.alloc(rowSize * height);

  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowSize;
    buffer[rowOffset] = 0; // Filter: None

    for (let x = 0; x < width; x++) {
      const pxOffset = rowOffset + 1 + x * 4;

      // Distance from center
      const cx = width / 2;
      const cy = height / 2;
      const r = width / 2 - 1;
      const dist = Math.hypot(x - cx, y - cy);

      if (dist <= r) {
        // Gradient from Indigo (#6366f1) to Purple (#a855f7)
        const t = (x + y) / (width + height);
        const red = Math.round(99 + (168 - 99) * t);
        const green = Math.round(102 + (85 - 102) * t);
        const blue = Math.round(241 + (247 - 241) * t);

        // Center play shape / lightning
        const nx = (x - cx) / (width * 0.4);
        const ny = (y - cy) / (height * 0.4);
        const inPlayTriangle = (nx >= -0.5 && nx <= 0.6 && Math.abs(ny) <= (0.6 - nx * 0.5));

        if (inPlayTriangle) {
          buffer[pxOffset] = 255;
          buffer[pxOffset + 1] = 255;
          buffer[pxOffset + 2] = 255;
          buffer[pxOffset + 3] = 255;
        } else {
          buffer[pxOffset] = red;
          buffer[pxOffset + 1] = green;
          buffer[pxOffset + 2] = blue;
          buffer[pxOffset + 3] = 255;
        }
      } else {
        // Transparent
        buffer[pxOffset] = 0;
        buffer[pxOffset + 1] = 0;
        buffer[pxOffset + 2] = 0;
        buffer[pxOffset + 3] = 0;
      }
    }
  }

  const deflated = zlib.deflateSync(buffer);

  // PNG Signature
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR chunk
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type: RGBA
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const ihdrChunk = makeChunk('IHDR', ihdr);
  const idatChunk = makeChunk('IDAT', deflated);
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

function makeChunk(type, data) {
  const len = data.length;
  const chunk = Buffer.alloc(12 + len);
  chunk.writeUInt32BE(len, 0);
  chunk.write(type, 4);
  data.copy(chunk, 8);
  const crc = crc32(chunk.subarray(4, 8 + len));
  chunk.writeUInt32BE(crc, 8 + len);
  return chunk;
}

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

const iconsDir = path.join(__dirname, 'icons');
if (!fs.existsSync(iconsDir)) fs.mkdirSync(iconsDir, { recursive: true });

[16, 48, 128].forEach(size => {
  const pngBuf = createPNG(size);
  fs.writeFileSync(path.join(iconsDir, `icon${size}.png`), pngBuf);
  console.log(`Created icon${size}.png`);
});
