// WORLD NEWS / Sunday edition, 29 November 2026.
// Entirely original raster artwork and bitmap lettering. Node standard library only.
// Editorial copy is frozen from BBC World and Sport RSS retrieved 29 Nov 2026.
// Market values are illustrative, explicitly labelled as such in the image.
const { mkdirSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { deflateSync } = require('node:zlib');

const W = 1024, H = 1024;
const C = {
  paper: '#f3eedf', ink: '#172f38', muted: '#53625f', rule: '#c7c7b6',
  red: '#bf452d', mint: '#dce6d9', sand: '#e8ddc1', blue: '#dce5e5',
  rose: '#ecdcd1', white: '#fffaf0', gold: '#d9ad56', green: '#287363',
};
const pixels = Buffer.alloc(W * H * 3);
function rgb(hex) { return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); }
const colors = new Map();
function color(hex) {
  if (!colors.has(hex)) colors.set(hex, rgb(hex));
  return colors.get(hex);
}
function dot(x, y, hex) {
  x = Math.round(x); y = Math.round(y);
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3, c = color(hex);
  pixels[i] = c[0]; pixels[i + 1] = c[1]; pixels[i + 2] = c[2];
}
function rect(x, y, w, h, hex) {
  const c = color(hex);
  for (let yy = Math.max(0, Math.round(y)); yy < Math.min(H, Math.round(y + h)); yy++) {
    for (let xx = Math.max(0, Math.round(x)); xx < Math.min(W, Math.round(x + w)); xx++) {
      const i = (yy * W + xx) * 3;
      pixels[i] = c[0]; pixels[i + 1] = c[1]; pixels[i + 2] = c[2];
    }
  }
}
function circle(cx, cy, r, hex) {
  for (let y = Math.ceil(cy - r); y <= Math.floor(cy + r); y++) {
    const span = Math.sqrt(Math.max(0, r * r - (y - cy) ** 2));
    rect(Math.ceil(cx - span), y, Math.floor(cx + span) - Math.ceil(cx - span) + 1, 1, hex);
  }
}
function line(x0, y0, x1, y1, hex, thickness = 1) {
  const steps = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)));
  if (steps === 0) return circle(x0, y0, thickness / 2, hex);
  for (let i = 0; i <= steps; i++) {
    const x = x0 + (x1 - x0) * i / steps, y = y0 + (y1 - y0) * i / steps;
    rect(Math.round(x - thickness / 2), Math.round(y - thickness / 2), thickness, thickness, hex);
  }
}
function path(points, hex, thickness = 1, close = false) {
  for (let i = 1; i < points.length; i++) line(...points[i - 1], ...points[i], hex, thickness);
  if (close) line(...points[points.length - 1], ...points[0], hex, thickness);
}
function outline(x, y, w, h, hex, t = 1) {
  rect(x, y, w, t, hex); rect(x, y + h - t, w, t, hex);
  rect(x, y, t, h, hex); rect(x + w - t, y, t, h, hex);
}

// A hand-authored 5 x 7 bitmap alphabet. Each row is a 5-bit mask.
const FONT = {
  A:[14,17,17,31,17,17,17], B:[30,17,17,30,17,17,30],
  C:[14,17,16,16,16,17,14], D:[30,17,17,17,17,17,30],
  E:[31,16,16,30,16,16,31], F:[31,16,16,30,16,16,16],
  G:[14,17,16,23,17,17,15], H:[17,17,17,31,17,17,17],
  I:[31,4,4,4,4,4,31], J:[7,2,2,2,18,18,12],
  K:[17,18,20,24,20,18,17], L:[16,16,16,16,16,16,31],
  M:[17,27,21,21,17,17,17], N:[17,25,25,21,19,19,17],
  O:[14,17,17,17,17,17,14], P:[30,17,17,30,16,16,16],
  Q:[14,17,17,17,21,18,13], R:[30,17,17,30,20,18,17],
  S:[15,16,16,14,1,1,30], T:[31,4,4,4,4,4,4],
  U:[17,17,17,17,17,17,14], V:[17,17,17,17,17,10,4],
  W:[17,17,17,21,21,21,10], X:[17,17,10,4,10,17,17],
  Y:[17,17,10,4,4,4,4], Z:[31,1,2,4,8,16,31],
  '0':[14,17,19,21,25,17,14], '1':[4,12,4,4,4,4,14],
  '2':[14,17,1,2,4,8,31], '3':[30,1,1,14,1,1,30],
  '4':[2,6,10,18,31,2,2], '5':[31,16,16,30,1,1,30],
  '6':[14,16,16,30,17,17,14], '7':[31,1,2,4,8,8,8],
  '8':[14,17,17,14,17,17,14], '9':[14,17,17,15,1,1,14],
  ' ':[0,0,0,0,0,0,0], '.':[0,0,0,0,0,12,12],
  ',':[0,0,0,0,4,4,8], ':':[0,12,12,0,12,12,0],
  ';':[0,12,12,0,4,4,8], '-':[0,0,0,31,0,0,0],
  '—':[0,0,0,31,0,0,0], '/':[1,2,2,4,8,8,16],
  "'":[4,4,8,0,0,0,0],
  '&':[12,18,20,8,21,18,13], '%':[17,2,4,4,8,16,17],
  '+':[0,4,4,31,4,4,0], '(':[2,4,8,8,8,4,2], ')':[8,4,2,2,2,4,8],
  '$':[4,15,20,14,5,30,4], '=':[0,0,31,0,31,0,0],
  '↑':[4,14,21,4,4,4,4], '↓':[4,4,4,4,21,14,4],
};
function width(s, scale = 1, tracking = 1) {
  return s.length ? (s.length * (5 + tracking) - tracking) * scale : 0;
}
function text(s, x, y, scale = 2, hex = C.ink, tracking = 1) {
  s = s.toUpperCase();
  if (x < 0 || y < 0 || x + width(s, scale, tracking) > W || y + 7 * scale > H)
    throw new Error(`Text outside canvas: ${s}`);
  for (const ch of s) {
    const rows = FONT[ch];
    if (!rows) throw new Error(`Unsupported glyph ${ch}`);
    for (let row = 0; row < 7; row++) for (let col = 0; col < 5; col++) {
      if (rows[row] & (1 << (4 - col))) rect(x + col * scale, y + row * scale, scale, scale, hex);
    }
    x += (5 + tracking) * scale;
  }
}
function right(s, x, y, scale = 2, hex = C.ink) {
  text(s, x - width(s, scale), y, scale, hex);
}
function wrap(s, x, y, maxWidth, scale = 2, hex = C.ink, leading = 20, maxLines = 8) {
  let row = '', rows = [];
  for (const word of s.toUpperCase().split(' ')) {
    if (width(word, scale) > maxWidth) throw new Error(`Unbreakable word ${word}`);
    const next = row ? row + ' ' + word : word;
    if (width(next, scale) > maxWidth) { rows.push(row); row = word; } else row = next;
  }
  if (row) rows.push(row);
  if (rows.length > maxLines) throw new Error(`Too many lines: ${s}`);
  rows.forEach((s, i) => text(s, x, y + i * leading, scale, hex));
  return y + (rows.length - 1) * leading + 7 * scale;
}
function badge(s, x, y, bg = C.red, fg = C.white) {
  rect(x, y, width(s, 1) + 14, 17, bg); text(s, x + 7, y + 5, 1, fg);
}

function globe(cx, cy, r, hex) {
  // Ellipses drawn with integer output; no platform font or graphics dependency.
  for (let a = 0; a < 360; a++) {
    const t = a * Math.PI / 180;
    dot(cx + r * Math.cos(t), cy + r * Math.sin(t), hex);
    dot(cx + r * .48 * Math.cos(t), cy + r * Math.sin(t), hex);
    dot(cx + r * Math.cos(t), cy + r * .42 * Math.sin(t), hex);
  }
  line(cx - r, cy, cx + r, cy, hex); line(cx, cy - r, cx, cy + r, hex);
}
const continents = [
  [[1,5],[4,2],[9,2],[13,4],[12,7],[10,8],[9,11],[7,10],[6,7],[3,7]],
  [[10,11],[14,12],[16,15],[14,19],[12,22],[11,18]],
  [[15,1],[19,0],[21,2],[18,5]],
  [[22,5],[25,3],[28,4],[30,3],[35,4],[39,4],[43,7],[42,10],[38,11],[36,9],[33,12],[31,10],[29,9],[26,8],[24,9],[21,7]],
  [[23,9],[27,10],[29,13],[27,17],[25,20],[23,17],[21,12]],
  [[36,17],[40,16],[43,19],[42,21],[38,21],[35,19]],
  [[30,18],[31,19],[30,21]], [[42,10],[43,11],[42,13]],
];
function inside(x, y, pts) {
  let yes = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) yes = !yes;
  }
  return yes;
}
function worldMap(x, y) {
  for (let row = 0; row < 23; row++) for (let col = 0; col < 45; col++) {
    if (continents.some(p => inside(col, row, p))) circle(x + col * 7, y + row * 6, 1.6, '#a5bab0');
  }
  // Approximate locations: New York, Israel, Taiwan, Belgium, Liverpool.
  for (const [gx, gy] of [[10,7],[27,10],[39,10],[24,6],[22,5]]) {
    circle(x + gx * 7, y + gy * 6, 5, C.paper);
    circle(x + gx * 7, y + gy * 6, 2.8, C.red);
  }
}
function cloud(x, y, hex) {
  circle(x + 10, y + 15, 10, hex); circle(x + 25, y + 8, 15, hex);
  circle(x + 43, y + 15, 11, hex); rect(x + 10, y + 12, 35, 14, hex);
}
function icon(kind, x, y) {
  if (kind === 'vote') {
    outline(x, y + 20, 49, 32, C.ink, 2);
    line(x + 9, y + 26, x + 37, y + 26, C.ink, 2);
    outline(x + 15, y + 1, 24, 29, C.ink, 2);
    path([[x+20,y+14],[x+26,y+20],[x+34,y+9]], C.red, 3);
  } else if (kind === 'oil') {
    path([[x+24,y],[x+7,y+28],[x+6,y+39],[x+12,y+48],[x+24,y+51],[x+36,y+48],[x+42,y+39],[x+41,y+28],[x+24,y]], C.ink, 3);
    line(x+15,y+36,x+15,y+40,C.red,3);
  } else if (kind === 'tech') {
    outline(x+7,y+6,38,38,C.ink,2); outline(x+17,y+16,18,18,C.red,2);
    for(let i=0;i<4;i++) {
      const p = 13+i*8;
      line(x+p,y,x+p,y+6,C.ink,2); line(x+p,y+44,x+p,y+51,C.ink,2);
      line(x,y+p-7,x+7,y+p-7,C.ink,2); line(x+45,y+p-7,x+52,y+p-7,C.ink,2);
    }
  } else if (kind === 'sport') {
    circle(x+26,y+26,24,C.ink); circle(x+26,y+26,21,C.paper);
    path([[x+19,y+19],[x+32,y+18],[x+37,y+30],[x+26,y+38],[x+16,y+29]], C.ink, 2,true);
    path([[x+19,y+19],[x+16,y+7]],C.ink,2);
    path([[x+32,y+18],[x+41,y+9]],C.ink,2);
    path([[x+37,y+30],[x+49,y+32]],C.ink,2);
    path([[x+26,y+38],[x+25,y+49]],C.ink,2);
    path([[x+16,y+29],[x+3,y+33]],C.ink,2);
  } else if (kind === 'culture') {
    circle(x+17,y+17,13,C.red); circle(x+41,y+13,11,C.gold);
    line(x+17,y+30,x+24,y+52,C.ink,1); line(x+41,y+24,x+27,y+52,C.ink,1);
    rect(x+7,y+43,3,3,C.ink); rect(x+47,y+38,3,3,C.red);
  } else if (kind === 'weather') {
    circle(x+38,y+13,12,C.gold);
    for (let i=0;i<8;i++) {
      const a = i*Math.PI/4;
      line(x+38+Math.cos(a)*16,y+13+Math.sin(a)*16,x+38+Math.cos(a)*20,y+13+Math.sin(a)*20,C.gold,2);
    }
    cloud(x,y+7,C.ink);
    for(let i=0;i<3;i++) line(x+12+i*14,y+41,x+8+i*14,y+49,C.red,2);
  }
}

// The newspaper composition, final illustrated edition.
rect(0,0,W,H,C.paper);
rect(24,24,976,3,C.ink);
text('WORLD NEWS — SUNDAY 29 NOVEMBER 2026',32,38,2,C.ink);
right('GLOBAL EDITION / NO. 333',992,42,1,C.muted);
text('WORLD NEWS',32,69,12,C.ink);
globe(932,108,34,C.ink);
text('THE SUNDAY BRIEF',813,152,1,C.muted);
rect(32,171,960,5,C.ink);
text('ONE PLANET. SEVEN STORIES. A DAY IN FOCUS.',32,185,2,C.red);
right('MORNING EDITION',992,187,1,C.muted);

// Market ticker: designed values, not represented as reported financial quotes.
rect(32,215,960,60,C.ink);
const ticker = [
  ['S&P 500','6,840','↑ 0.4%',C.gold], ['NASDAQ','23,480','↓ 0.7%','#e99b83'],
  ['BRENT','$76.20','↑ 0.3%',C.gold], ['GOLD','$4,125','↑ 0.6%',C.gold],
  ['BTC','$92,540','↓ 1.2%','#e99b83'],
];
ticker.forEach(([name,value,move,hex],i) => {
  const x=48+i*192;
  if(i) rect(x-10,228,1,34,'#536967');
  text(name,x,226,1,C.paper); text(value,x,244,2,C.white);
  right(move,x+164,228,1,hex);
  // Decorative trend lines: like the figures above, these are illustrative.
  const up = move.startsWith('↑');
  const trend = up ? [7,6,8,3,5,2,0] : [0,2,1,5,3,6,8];
  path(trend.map((v,j)=>[x+108+j*9,262+v]),hex,1);
});
text('MARKET SNAPSHOT / ILLUSTRATIVE VALUES',32,281,1,C.muted);

// 01 / lead story with a cartographic illustration.
rect(32,304,960,242,C.mint);
rect(32,304,6,242,C.red);
text('01 / MIDDLE EAST',54,322,2,C.red);
text('ISRAEL SEEKS',54,352,6,C.ink);
text('A WAY THROUGH',54,403,6,C.ink);
wrap('Rival leaders plan talks to break the election deadlock as the deadline to form a government nears.',54,466,535,2,C.ink,20,3);
text('BBC WORLD / 29 NOV',54,530,1,C.muted);
rect(614,322,1,204,'#bcccbf');
text('THE WORLD THIS MORNING',644,323,1,C.ink);
worldMap(644,351);
text('FIVE POINTS OF CONNECTION',644,512,1,C.muted);

const stories = [
  {n:'02', category:'ASIA / POLITICS', title:'TAIWAN VOTE\nSPLITS THE MAP', body:'Opposition holds Taipei. The ruling DPP gains in opposition strongholds.', source:'BBC WORLD / 29 NOV', kind:'vote', bg:C.blue},
  {n:'03', category:'ECONOMY / ENERGY', title:'FALKLANDS OIL\nBID GOES AHEAD', body:"Argentina's bid to block oil exploration fails. A joint venture plans to drill.", source:'BBC WORLD / 28 NOV', kind:'oil', bg:C.sand},
  {n:'04', category:'SCIENCE / TECH', title:'AI BUILD-OUT\nHITS A BRAKE', body:'Google halts a Belgian data centre amid a legal row and environmental concerns.', source:'BBC WORLD / 29 NOV', kind:'tech', bg:C.rose},
  {n:'05', category:'SPORT / FOOTBALL', title:'DERBY DAY\nIN LIVERPOOL', body:'Liverpool face derby day with renewed belief as their attack finds form.', source:'BBC SPORT / 29 NOV', kind:'sport', bg:C.mint},
  {n:'06', category:'CULTURE / NEW YORK', title:'THE PARADE\nRETURNS AT 100', body:"After a weather delay, Macy's parade returns with balloons and marching bands.", source:'BBC WORLD / 28 NOV', kind:'culture', bg:C.rose},
  {n:'07', category:'WEATHER / AMERICAS', title:'STORMS DISRUPT\nHOLIDAY TRAVEL', body:'Floods, fallen trees and power cuts follow severe storms on both US coasts.', source:'BBC WORLD / 27 NOV', kind:'weather', bg:C.blue},
];
function panel(s,x,y) {
  rect(x,y,309,190,s.bg);
  text(s.n+' / '+s.category,x+14,y+13,1,C.red);
  // Compact headline spacing leaves a dedicated column for the original icon.
  s.title.split('\n').forEach((row,i)=>text(row,x+14,y+36+i*24,3,C.ink,1/3));
  icon(s.kind,x+245,y+32);
  wrap(s.body,x+14,y+93,281,2,C.ink,19,4);
  text(s.source,x+14,y+176,1,C.muted);
}
stories.forEach((s,i)=>panel(s,32+(i%3)*325,562+Math.floor(i/3)*206));

rect(32,977,960,2,C.ink);
text('NEWS: BBC WORLD + BBC SPORT RSS / 29 NOV MORNING BRIEF',32,989,1,C.muted);
right('THE WORLD, ON ONE PAGE / 01',992,989,1,C.ink);

// Own PNG encoder: PNG signature, RGB8 IHDR, filter-zero scanlines, IDAT and IEND.
// Every chunk's CRC covers its type and payload, as required by the PNG spec.
const crcTable = new Uint32Array(256);
for(let i=0;i<256;i++) {
  let c=i;
  for(let b=0;b<8;b++) c=(c&1)?0xedb88320^(c>>>1):c>>>1;
  crcTable[i]=c>>>0;
}
function crc32(buf) {
  let c=0xffffffff;
  for(const byte of buf) c=crcTable[(c^byte)&255]^(c>>>8);
  return (c^0xffffffff)>>>0;
}
function chunk(type,data) {
  const typeBytes=Buffer.from(type,'ascii'), out=Buffer.alloc(12+data.length);
  out.writeUInt32BE(data.length,0); typeBytes.copy(out,4); data.copy(out,8);
  out.writeUInt32BE(crc32(Buffer.concat([typeBytes,data])),8+data.length);
  return out;
}
function encodePNG() {
  const header=Buffer.alloc(13);
  header.writeUInt32BE(W,0); header.writeUInt32BE(H,4); header[8]=8; header[9]=2;
  const stride=W*3, scanlines=Buffer.alloc((stride+1)*H);
  for(let y=0;y<H;y++) pixels.copy(scanlines,y*(stride+1)+1,y*stride,(y+1)*stride);
  return Buffer.concat([
    Buffer.from([137,80,78,71,13,10,26,10]), chunk('IHDR',header),
    chunk('IDAT',deflateSync(scanlines,{level:9})), chunk('IEND',Buffer.alloc(0)),
  ]);
}
const png=encodePNG();
if(png.length>1048576) throw new Error('PNG exceeds 1 MiB');
const outputDir=process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outputDir,{recursive:true});
const destination=join(outputDir,'entry.png');
writeFileSync(destination,png);
console.log(`Wrote ${destination}: ${W}x${H}, ${png.length} bytes`);
