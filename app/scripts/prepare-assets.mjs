import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { deflateSync } from 'node:zlib'
import path from 'node:path'

const crcTable = Array.from({ length: 256 }, (_, value) => {
  let crc = value
  for (let bit = 0; bit < 8; bit += 1) crc = (crc & 1) ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1
  return crc >>> 0
})
function crc32(buffer) {
  let crc = 0xffffffff
  for (const byte of buffer) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}
function chunk(type, data) {
  const name = Buffer.from(type)
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const checksum = Buffer.alloc(4)
  checksum.writeUInt32BE(crc32(Buffer.concat([name, data])))
  return Buffer.concat([length, name, data, checksum])
}
function createIcon(size) {
  const pixels = Buffer.alloc((size * 4 + 1) * size)
  const ink = [16, 40, 44, 255]
  const paper = [221, 237, 240, 255]
  const yellow = [250, 222, 60, 255]
  for (let y = 0; y < size; y += 1) {
    pixels[y * (size * 4 + 1)] = 0
    for (let x = 0; x < size; x += 1) {
      const distance = Math.hypot(x - size / 2, y - size / 2) / size
      const color = distance < 0.14 || (distance > 0.10 && distance < 0.12) ? yellow : distance > 0.23 && distance < 0.25 ? paper : ink
      const offset = y * (size * 4 + 1) + 1 + x * 4
      pixels.set(color, offset)
    }
  }
  const header = Buffer.alloc(13)
  header.writeUInt32BE(size, 0)
  header.writeUInt32BE(size, 4)
  header.set([8, 6, 0, 0, 0], 8)
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(pixels, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dir = path.join(root, 'public', 'icons')
mkdirSync(dir, { recursive: true })
for (const size of [192, 512]) writeFileSync(path.join(dir, `icon-${size}.png`), createIcon(size))
