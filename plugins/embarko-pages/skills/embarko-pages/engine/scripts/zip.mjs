// Small zip files without a system tool, so the engine runs on any computer. Files are stored as they are.
import { readFileSync, writeFileSync } from "node:fs";
const table = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = (b) => { let c = ~0; for (const x of b) c = table[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
// entries: [[name, bytes], …]
export function writeZip(out, entries) {
  const parts = [], index = [];
  let at = 0;
  for (const [name, bytes] of entries) {
    const n = Buffer.from(name), sum = crc(bytes), local = Buffer.alloc(30), dir = Buffer.alloc(46);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(0x800, 6); local.writeUInt16LE(0x21, 12);
    local.writeUInt32LE(sum, 14); local.writeUInt32LE(bytes.length, 18); local.writeUInt32LE(bytes.length, 22); local.writeUInt16LE(n.length, 26);
    dir.writeUInt32LE(0x02014b50, 0); dir.writeUInt16LE(0x314, 4); local.copy(dir, 6, 4, 30); dir.writeUInt32LE((0o100644 << 16) >>> 0, 38); dir.writeUInt32LE(at, 42);
    parts.push(local, n, bytes); index.push(dir, n);
    at += 30 + n.length + bytes.length;
  }
  const size = index.reduce((s, b) => s + b.length, 0), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10); end.writeUInt32LE(size, 12); end.writeUInt32LE(at, 16);
  writeFileSync(out, Buffer.concat([...parts, ...index, end]));
}
export function readZip(file) {
  const b = readFileSync(file), found = new Map();
  for (let i = 0; i + 4 < b.length && b.readUInt32LE(i) === 0x04034b50; ) {
    const size = b.readUInt32LE(i + 18), n = b.readUInt16LE(i + 26), from = i + 30 + n + b.readUInt16LE(i + 28);
    found.set(b.toString("utf8", i + 30, i + 30 + n), b.subarray(from, from + size));
    i = from + size;
  }
  return found;
}
