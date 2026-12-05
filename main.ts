// The World Today — front page of Saturday 5 December 2026.
// Node 22, standard library only. Writes /output/entry.png (1024x1024),
// deterministic: two runs produce identical bytes.
import { writeFileSync, mkdirSync } from "node:fs";
import { deflateSync } from "node:zlib";

const W = 1024, H = 1024;
const PAPER = [247, 242, 231];
const INK = [20, 20, 20];
const RED = [178, 32, 42];
const BLUE = [29, 58, 95];
const ORANGE = [224, 123, 31];
const GREY = [107, 107, 107];
const LIGHT = [232, 226, 214];

// ---- 5x7 bitmap font (rows of '#' / '.') ----
const F = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "10101", "01010"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11111", "00010", "00100", "00010", "00001", "10001", "01110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ",": ["00000", "00000", "00000", "00000", "01100", "00100", "01000"],
  ":": ["00000", "01100", "01100", "00000", "01100", "01100", "00000"],
  ";": ["00000", "01100", "01100", "00000", "01100", "00100", "01000"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  "?": ["01110", "10001", "00001", "00110", "00100", "00000", "00100"],
  "'": ["00100", "00100", "01000", "00000", "00000", "00000", "00000"],
  '"': ["01010", "01010", "00000", "00000", "00000", "00000", "00000"],
  "-": ["00000", "00000", "00000", "01110", "00000", "00000", "00000"],
  "(": ["00010", "00100", "01000", "01000", "01000", "00100", "00010"],
  ")": ["01000", "00100", "00010", "00010", "00010", "00100", "01000"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  "&": ["01100", "10010", "10100", "01000", "10101", "10010", "01101"],
  "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
  "$": ["00100", "01111", "10100", "01110", "00101", "11110", "00100"],
  "#": ["01010", "01010", "11111", "01010", "11111", "01010", "01010"],
  "@": ["01110", "10001", "10111", "10101", "10110", "10000", "01110"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "*": ["00000", "10101", "01110", "11111", "01110", "10101", "00000"],
  "=": ["00000", "00000", "11111", "00000", "11111", "00000", "00000"],
  _: ["00000", "00000", "00000", "00000", "00000", "00000", "11111"],
  "<": ["00010", "00100", "01000", "10000", "01000", "00100", "00010"],
  ">": ["01000", "00100", "00010", "00001", "00010", "00100", "01000"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
};

// ---- canvas ----
const px = new Uint8Array(W * H * 3);
for (let i = 0; i < W * H; i++) {
  px[i * 3] = PAPER[0]; px[i * 3 + 1] = PAPER[1]; px[i * 3 + 2] = PAPER[2];
}
function set(x, y, c) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const o = (y * W + x) * 3;
  px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2];
}
function rect(x, y, w, h, c) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) set(i, j, c);
}
function hline(x, y, w, c, t = 1) { rect(x, y, w, t, c); }
function vline(x, y, h, c, t = 1) { rect(x, y, t, h, c); }
function circle(cx, cy, r, c) {
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    if (i * i + j * j <= r * r) set(cx + i, cy + j, c);
  }
}
function ring(cx, cy, r, c, t = 2) {
  for (let j = -r - t; j <= r + t; j++) for (let i = -r - t; i <= r + t; i++) {
    const d = Math.sqrt(i * i + j * j);
    if (d <= r + t && d >= r - t) set(cx + i, cy + j, c);
  }
}
function line(x0, y0, x1, y1, c) {
  const dx = x1 - x0, dy = y1 - y0, n = Math.max(Math.abs(dx), Math.abs(dy));
  for (let s = 0; s <= n; s++) set(Math.round(x0 + dx * s / n), Math.round(y0 + dy * s / n), c);
}
function text(str, x, y, s, c) {
  const up = String(str).toUpperCase();
  let cx = x;
  for (const ch of up) {
    const g = F[ch] || F[" "];
    for (let r = 0; r < 7; r++) for (let col = 0; col < 5; col++) {
      if (g[r][col] === "1") rect(cx + col * s, y + r * s, s, s, c);
    }
    cx += 6 * s;
  }
  return cx;
}
function tw(str, s) { return String(str).toUpperCase().length * 6 * s - s; }
function textC(str, cx, y, s, c) { text(str, cx - Math.floor(tw(str, s) / 2), y, s, c); }
function wrap(str, s, maxW) {
  const words = String(str).toUpperCase().split(" ");
  const lines = []; let cur = "";
  for (const w of words) {
    const t = cur ? cur + " " + w : w;
    if (tw(t, s) <= maxW) cur = t;
    else { if (cur) lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}
function para(str, x, y, s, maxW, c, lh) {
  const lines = wrap(str, s, maxW);
  lines.forEach((l, i) => text(l, x, y + i * (7 * s + (lh || 4)), s, c));
  return y + lines.length * (7 * s + (lh || 4));
}
function kicker(str, x, y, s, c) { text(str, x, y, s, c || RED); }

// ---- PNG encoder (zlib deflate, deterministic) ----
const CRC_T = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_T[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, "ascii"), data])), 8 + data.length);
  return out;
}
function encodePNG() {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr), chunk("IDAT", idat), chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---- masthead ----
rect(0, 0, W, 10, INK);
textC("THE WORLD TODAY", 512, 26, 8, INK);
hline(24, 118, 976, INK, 2);
text("SATURDAY 5 DECEMBER 2026", 24, 128, 2, INK);
text("WORLD NEWS - FRONT PAGE", 1024 - 24 - tw("WORLD NEWS - FRONT PAGE", 2), 128, 2, INK);
hline(24, 152, 976, INK, 4);
hline(24, 160, 976, INK, 1);

// ---- lead story: Sarov blast ----
kicker("RUSSIA - NUCLEAR ARMS CENTRE", 24, 176, 2);
const leadHead = ["BLAST AT RUSSIA'S", "SECRET NUCLEAR CITY", "KILLS FIVE"];
leadHead.forEach((l, i) => text(l, 24, 200 + i * 26, 3, INK));
para("Five staff died on Thursday evening when a gunpowder charge blew up at the Sarov weapons research centre, Russia's closed nuclear city. Officials said the fire was put out fast and that no radiation leaked.", 24, 292, 1, 520, INK, 5);
para("Rosatom said the blast hit a workshop making conventional munitions, far from any fissile material. The centre, once called Arzamas-16, has built Soviet and Russian nuclear arms since 1946.", 24, 372, 1, 520, GREY, 5);

// Sarov illustration (right of lead): night sky, plant blocks, blast burst
const ix = 580, iy = 176, iw = 420, ih = 268;
rect(ix, iy, iw, ih, [24, 30, 44]);
for (let s = 0; s < 40; s++) {
  const sx = ix + 12 + ((s * 97) % (iw - 24));
  const sy = iy + 10 + ((s * 53) % 70);
  set(sx, sy, LIGHT);
}
rect(ix + 30, iy + 150, 90, 118, [52, 58, 74]);
rect(ix + 140, iy + 120, 70, 148, [52, 58, 74]);
rect(ix + 230, iy + 165, 110, 103, [52, 58, 74]);
rect(ix + 350, iy + 135, 55, 133, [52, 58, 74]);
for (let b = 0; b < 4; b++) {
  for (let wy = 0; wy < 5; wy++) {
    set(ix + 44 + b * 0, iy + 168 + wy * 18, [240, 200, 90]);
  }
}
for (let wy = 0; wy < 4; wy++) set(ix + 168, iy + 140 + wy * 24, [240, 200, 90]);
// blast starburst over the middle block
const bx = ix + 175, by = iy + 95;
for (let a = 0; a < 16; a++) {
  const ang = a * Math.PI / 8;
  line(bx, by, Math.round(bx + Math.cos(ang) * 62), Math.round(by + Math.sin(ang) * 62), ORANGE);
  line(bx, by, Math.round(bx + Math.cos(ang) * 34), Math.round(by + Math.sin(ang) * 34), RED);
}
circle(bx, by, 26, ORANGE);
circle(bx, by, 14, [250, 210, 80]);
circle(bx, by, 6, [255, 240, 180]);
circle(bx - 52, by - 34, 16, GREY);
circle(bx + 58, by - 44, 20, GREY);
circle(bx + 96, by - 18, 13, GREY);
hline(ix, iy + ih - 1, iw, INK, 2);
text("SAROV, RUSSIA", ix + 8, iy + ih - 24, 1, LIGHT);
hline(24, 452, 976, INK, 2);

// ---- middle row: RBI + Kim ----
kicker("INDIA - ECONOMY", 24, 468, 2);
["INDIA HIKES RATES", "TO 6% IN SURPRISE", "MOVE"].forEach((l, i) => text(l, 24, 492 + i * 24, 2, INK));
para("The Reserve Bank raised its repo rate by half a point to 6%, twice what most economists expected, to tame inflation running above its tolerance band. It was the second rise in a row.", 24, 572, 1, 460, INK, 5);
rect(400, 640, 34, 24, BLUE); rect(450, 616, 34, 48, RED);
text("5.5%", 400, 668, 1, INK); text("6.0%", 450, 668, 1, INK);
text("OCT", 400, 678, 1, GREY); text("NOW", 450, 678, 1, GREY);
vline(512, 460, 224, INK, 1);

kicker("ASIA - DIPLOMACY", 524, 468, 2);
["KIM ENDS FIRST STATE", "VISIT TO CHINA IN", "44 YEARS"].forEach((l, i) => text(l, 524, 492 + i * 24, 2, INK));
para("Kim Jong Un went home by train on Friday after a four-day state visit, the first by a North Korean leader in 44 years. He and Xi Jinping pledged closer ties and more trade.", 524, 572, 1, 460, INK, 5);
rect(760, 616, 200, 40, BLUE);
for (let w = 0; w < 4; w++) rect(772 + w * 46, 626, 30, 16, LIGHT);
circle(786, 660, 9, INK); circle(850, 660, 9, INK); circle(920, 660, 9, INK);
hline(24, 688, 976, INK, 2);

// ---- lower row: UN appeal + Gaza ----
kicker("UNITED NATIONS", 24, 700, 2);
["UN SEEKS $2.8BN TO", "FIGHT FAMINE"].forEach((l, i) => text(l, 24, 724 + i * 24, 2, INK));
para("The UN appealed for $2.8 billion to tackle hunger and famine risk in the Horn of Africa, where drought and conflict have left millions short of food.", 24, 778, 1, 460, INK, 5);
vline(512, 696, 140, INK, 1);

kicker("GAZA", 524, 700, 2);
["WINTER RAINS FLOOD", "CAMPS IN GAZA"].forEach((l, i) => text(l, 524, 724 + i * 24, 2, INK));
para("Torrential winter rain flooded tents in Gaza's displacement camps, soaking bedding and worsening life for families already displaced by war.", 524, 778, 1, 460, INK, 5);
for (let d = 0; d < 12; d++) {
  const dx = 940 + (d % 4) * 14, dy = 700 + Math.floor(d / 4) * 12;
  line(dx, dy, dx - 5, dy + 9, BLUE);
}
hline(24, 840, 976, INK, 2);

// ---- cheetah strip ----
rect(24, 848, 976, 82, [232, 160, 60]);
for (let s = 0; s < 26; s++) {
  const sx = 40 + ((s * 173) % 940);
  const sy = (s % 2 === 0) ? 852 + ((s * 7) % 6) : 910 + ((s * 11) % 14);
  circle(sx, sy, 4 + (s % 3), INK);
}
text("FOUR CHEETAH CUBS BORN AT KUNO", 40, 862, 2, INK);
text("BOTSWANA-BORN MOTHER'S LITTER TAKES INDIA'S CHEETAH COUNT TO 66", 40, 892, 1, INK);
text("66", 920, 856, 4, INK);
hline(24, 934, 976, INK, 2);

// ---- also today ----
kicker("ALSO TODAY", 24, 942, 1);
para("CHESS: GUKESH DRAWS GAME 9; SINDAROV KEEPS 2-POINT LEAD", 24, 962, 1, 300, INK, 4);
para("BOLTON GETS 6 MONTHS IN PRISON", 360, 962, 1, 300, INK, 4);
para("QUAKE OF 5.5 SHAKES TURKEY", 690, 962, 1, 300, INK, 4);
vline(348, 942, 44, GREY, 1); vline(678, 942, 44, GREY, 1);
hline(24, 992, 976, INK, 1);
textC("SOURCES: REUTERS - WSJ - CNN - RBI - KCNA - UNITED NATIONS", 512, 1000, 1, GREY);

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "out";
mkdirSync(outDir, { recursive: true });
writeFileSync(outDir + "/entry.png", encodePNG());
console.log("wrote " + outDir + "/entry.png");
