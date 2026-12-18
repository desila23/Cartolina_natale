// Scenografia della cartolina originale. Un pixel della griglia = un pixel di disegno.
function creaStanza(canvas, SCENE_MODE,state={}) {
const ballet=SCENE_MODE==='lei';
const arredo=ballet?{
  parete:['#411937','#65274e','#552041','#86345c','#aa527c'],
  tenda:['#681340','#bc386b','#f379a6','#9a2557'],
  tappeto:['#832356','#50163e','#ffd275','#c18150','#ffd6de','#e789ae','#691d4a'],
  abete:['#1b6354','#103833','#a2dacc','#459785']
}:{
  parete:['#0b172c','#183750','#112c42','#23506a','#386680'],
  tenda:['#551622','#9c2834','#e45643','#79212d'],
  tappeto:['#154160','#0f2039','#e5ae55','#a16628','#ffde97','#498297','#10354c'],
  abete:['#195045','#0c2d2b','#60ac88','#2e8170']
};
const W = 180;
const H = 320;
const PIXEL = 1;
const TARGET_FPS = 30;
const FRAME_DURATION = 1000 / TARGET_FPS;

const SAFE_TOP_Y = 32;
const SAFE_BOTTOM_Y = 288;
const FLOOR_Y = 212;
const ctx = canvas.getContext('2d', { willReadFrequently: true });
ctx.imageSmoothingEnabled = false;

const bgCanvas = document.createElement('canvas');
bgCanvas.width = W;
bgCanvas.height = H;
const bgCtx = bgCanvas.getContext('2d');
bgCtx.imageSmoothingEnabled = false;

const BAYER_4X4 = [
  [ 0,  8,  2, 10],
  [12,  4, 14,  6],
  [ 3, 11,  1,  9],
  [15,  7, 13,  5]
];

// =====================================================================
// PRIMITIVE PIXEL ART PURE (ZERO ANTI-ALIASING, ZERO GRADIENTI)
// =====================================================================
function px(c, x, y, color) {
  c.fillStyle = color;
  c.fillRect(x | 0, y | 0, PIXEL, PIXEL);
}

function rect(c, x, y, w, h, color) {
  if (w <= 0 || h <= 0) return;
  c.fillStyle = color;
  c.fillRect(x | 0, y | 0, w | 0, h | 0);
}

function line(c, x0, y0, x1, y1, color) {
  x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
  c.fillStyle = color;
  const dx = Math.abs(x1 - x0);
  const sx = x0 < x1 ? 1 : -1;
  const dy = -Math.abs(y1 - y0);
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  while (true) {
    c.fillRect(x0, y0, 1, 1);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

function drawBitmap(c, ox, oy, rows, palette) {
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch !== '.' && ch !== ' ' && palette[ch]) {
        c.fillStyle = palette[ch];
        c.fillRect((ox + x) | 0, (oy + y) | 0, 1, 1);
      }
    }
  }
}

const OUTLINE = '#160b12';

function strokeRect1px(c, x, y, w, h, color = OUTLINE) {
  if (w <= 0 || h <= 0) return;
  rect(c, x, y, w, 1, color);
  rect(c, x, y + h - 1, w, 1, color);
  rect(c, x, y, 1, h, color);
  rect(c, x + w - 1, y, 1, h, color);
}

function outlineMask4(c, mask, ox, oy, mw, mh, color = OUTLINE) {
  c.fillStyle = color;
  for (let ly = 0; ly < mh; ly++) {
    const rowOff = ly * mw;
    for (let lx = 0; lx < mw; lx++) {
      if (mask[rowOff + lx] !== 0) continue;
      const hasNeighbor =
        (lx > 0 && mask[rowOff + lx - 1] === 1) ||
        (lx < mw - 1 && mask[rowOff + lx + 1] === 1) ||
        (ly > 0 && mask[rowOff - mw + lx] === 1) ||
        (ly < mh - 1 && mask[rowOff + mw + lx] === 1);
      if (hasNeighbor) {
        c.fillRect((ox + lx) | 0, (oy + ly) | 0, 1, 1);
      }
    }
  }
}

function hash2(x, y) {
  let n = (x * 374761393 + y * 668265263) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function drawLightCluster(c, cx, cy, coreColor, armColor, intensity) {
  cx |= 0; cy |= 0;
  if (intensity <= 0) return;
  if (intensity >= 2) {
    c.fillStyle = armColor;
    c.fillRect(cx - 1, cy, 1, 1);
    c.fillRect(cx + 1, cy, 1, 1);
    c.fillRect(cx, cy - 1, 1, 1);
    c.fillRect(cx, cy + 1, 1, 1);
  }
  if (intensity >= 3) {
    c.fillStyle = armColor;
    c.fillRect(cx - 2, cy, 1, 1);
    c.fillRect(cx + 2, cy, 1, 1);
    c.fillRect(cx, cy - 2, 1, 1);
    c.fillRect(cx, cy + 2, 1, 1);
  }
  c.fillStyle = coreColor;
  c.fillRect(cx, cy, 1, 1);
}

const FONT_3X5 = {
  'W':['101','101','101','111','101'],
  'N':['101','111','111','111','101'],
  'D':['110','101','101','101','110'],
  'J':['111','001','001','101','010'],
  'A': ['010', '101', '111', '101', '101'],
  'C': ['011', '100', '100', '100', '011'],
  'E': ['111', '100', '110', '100', '111'],
  'G': ['011', '100', '101', '101', '011'],
  'H': ['101', '101', '111', '101', '101'],
  'I': ['1', '1', '1', '1', '1'],
  'L': ['100', '100', '100', '100', '111'],
  'M': ['101', '111', '111', '101', '101'],
  'O': ['010', '101', '101', '101', '010'],
  'P': ['110', '101', '110', '100', '100'],
  'R': ['110', '101', '110', '101', '101'],
  'S': ['011', '100', '010', '001', '110'],
  'T': ['111', '010', '010', '010', '010'],
  'U': ['101', '101', '101', '101', '111'],
  'X': ['101', '101', '010', '101', '101'],
  '/': ['001', '001', '010', '100', '100'],
  ':': ['0', '1', '0', '1', '0'],
  ' ': ['00', '00', '00', '00', '00'],
  '0': ['111', '101', '101', '101', '111'],
  '1': ['01', '11', '01', '01', '11'],
  '2': ['111', '001', '111', '100', '111'],
  '3': ['111', '001', '111', '001', '111'],
  '4': ['101', '101', '111', '001', '001'],
  '5': ['111', '100', '111', '001', '111'],
  '6': ['111', '100', '111', '101', '111'],
  '7': ['111', '001', '010', '010', '010'],
  '8': ['111', '101', '111', '101', '111'],
  '9': ['111', '101', '111', '001', '111']
};

function measurePixelText(text) {
  let w = 0;
  for (let i = 0; i < text.length; i++) {
    const glyph = FONT_3X5[text[i]] || FONT_3X5[' '];
    w += glyph[0].length + (i < text.length - 1 ? 1 : 0);
  }
  return w;
}

function drawPixelText(c, text, x, y, color, shadowColor) {
  let cx = x | 0;
  const cy = y | 0;
  for (let i = 0; i < text.length; i++) {
    const glyph = FONT_3X5[text[i]] || FONT_3X5[' '];
    const gw = glyph[0].length;
    for (let gy = 0; gy < 5; gy++) {
      for (let gx = 0; gx < gw; gx++) {
        if (glyph[gy][gx] === '1') {
          if (shadowColor) {
            c.fillStyle = shadowColor;
            c.fillRect(cx + gx + 1, cy + gy + 1, 1, 1);
          }
          c.fillStyle = color;
          c.fillRect(cx + gx, cy + gy, 1, 1);
        }
      }
    }
    cx += gw + 1;
  }
}

// =====================================================================
// GEOMETRIE CONDIVISE & DATI SCENA DETERMINISTICI (180x320)
// =====================================================================
function getCurtainWidth(y) {
  let w = 8;
  if (y > 96 && y < 132) {
    const d = Math.abs(y - 114) / 18;
    w = Math.round(5 + 3 * d * d);
  } else if (y >= 132) {
    w = 8 + Math.round((y - 132) / 11);
  }
  return w;
}

function isFirebox(x, y) {
  if (x < 134 || x > 162 || y < 180 || y > 211) return false;
  if (y >= 191) return true;
  const dx = x - 148;
  const dy = y - 191;
  return (dx * dx) / (14 * 14) + (dy * dy) / (11 * 11) <= 1.0;
}

const CEILING_LIGHTS = [];
const WIRE_SWAGS = [
  { x0: 0, x1: 60, yTop: 37, sag: 8, count: 6 },
  { x0: 60, x1: 120, yTop: 37, sag: 8, count: 6 },
  { x0: 120, x1: 179, yTop: 37, sag: 8, count: 6 }
];
{
  const colors = [
    ['#fff7cc', '#ffcf40', [255, 207, 64]],
    ['#ffd6dc', '#ff3b5c', [255, 59, 92]],
    ['#d4ffe4', '#3be87a', [59, 232, 122]],
    ['#d6f3ff', '#42bfff', [66, 191, 255]],
    ['#ffe8cc', '#ff8524', [255, 133, 36]]
  ];
  let idx = 0;
  for (const s of WIRE_SWAGS) {
    for (let i = 0; i < s.count; i++) {
      const u = (i + 0.5) / s.count;
      const bx = Math.round(s.x0 + (s.x1 - s.x0) * u);
      const by = Math.round(s.yTop + 4 * s.sag * u * (1 - u)) + 2;
      const pal = colors[idx % colors.length];
      CEILING_LIGHTS.push({ x: bx, y: by, core: pal[0], arm: pal[1], rgb: pal[2], phase: idx * 0.75 });
      idx++;
    }
  }
}

// 15 lucine dentro la sagoma dell'albero (cx = 32, y = 118..195)
const TREE_LIGHTS = [
  { x: 31, y: 118, c: '#ff425e', w: '#ffd9e0', rgb: [255, 66, 94],  p: 0.0 },
  { x: 35, y: 124, c: '#ffd242', w: '#fff8cf', rgb: [255, 210, 66], p: 1.1 },
  { x: 27, y: 130, c: '#48c8ff', w: '#d9f4ff', rgb: [72, 200, 255], p: 2.2 },
  { x: 37, y: 136, c: '#46ea7e', w: '#d9ffe6', rgb: [70, 234, 126], p: 0.7 },
  { x: 24, y: 143, c: '#ffd242', w: '#fff8cf', rgb: [255, 210, 66], p: 1.8 },
  { x: 34, y: 148, c: '#ff425e', w: '#ffd9e0', rgb: [255, 66, 94],  p: 2.9 },
  { x: 42, y: 152, c: '#48c8ff', w: '#d9f4ff', rgb: [72, 200, 255], p: 0.4 },
  { x: 20, y: 157, c: '#ff8a2b', w: '#ffe3c7', rgb: [255, 138, 43], p: 1.5 },
  { x: 30, y: 162, c: '#46ea7e', w: '#d9ffe6', rgb: [70, 234, 126], p: 2.6 },
  { x: 44, y: 168, c: '#ffd242', w: '#fff8cf', rgb: [255, 210, 66], p: 0.9 },
  { x: 16, y: 174, c: '#ff425e', w: '#ffd9e0', rgb: [255, 66, 94],  p: 2.0 },
  { x: 32, y: 178, c: '#48c8ff', w: '#d9f4ff', rgb: [72, 200, 255], p: 3.1 },
  { x: 48, y: 184, c: '#ff8a2b', w: '#ffe3c7', rgb: [255, 138, 43], p: 0.3 },
  { x: 13, y: 191, c: '#46ea7e', w: '#d9ffe6', rgb: [70, 234, 126], p: 1.4 },
  { x: 25, y: 193, c: '#ffd242', w: '#fff8cf', rgb: [255, 210, 66], p: 2.5 },
  { x: 39, y: 195, c: '#ff425e', w: '#ffd9e0', rgb: [255, 66, 94],  p: 1.2 }
].slice(0, 15);

const rainbow=[[255,32,49],[255,122,12],[255,231,20],[25,247,83],[13,221,255],[53,82,255],[194,47,255]];
const treePalettes=[
  TREE_LIGHTS,
  [[255,98,28],[255,216,76]],
  [[52,163,255],[86,255,245]],
  [[255,55,142],[181,89,255]],
  rainbow
].map((palette,index)=>index===0?palette:TREE_LIGHTS.map((bulb,i)=>{
  const rgb=palette[i%palette.length];
  return {...bulb,w:'#fffbea',c:'rgb('+rgb+')',rgb};
}));
function lamp(i){
  return treePalettes[state.lights||0][i];
}
const TREE_GARLANDS = [
  { x0: 23, x1: 41, y: 134, sag: 4 },
  { x0: 17, x1: 47, y: 157, sag: 6 },
  { x0: 11, x1: 53, y: 182, sag: 7 }
];

// 54 fiocchi su 3 livelli di parallasse (22 far, 20 mid, 12 near)
const SNOWFLAKES = [];
for (let i = 0; i < 54; i++) {
  const layer = i < 22 ? 0 : (i < 42 ? 1 : 2);
  const speed = layer === 0
    ? 3 + hash2(i, 47) * 2
    : (layer === 1 ? 7 + hash2(i, 47) * 4 : 12 + hash2(i, 47) * 5);
  const sway = layer === 0 ? 0.6 : (layer === 1 ? 1.1 : 1.7);
  const color = layer === 0 ? '#6c8bb5' : (layer === 1 ? '#b8d4f2' : '#ffffff');
  SNOWFLAKES.push({
    layer,
    x0: 71 + Math.floor(hash2(i, 11) * 38),
    y0: 67 + Math.floor(hash2(i, 29) * 82),
    speed,
    sway,
    color,
    phase: hash2(i, 83) * 6.28
  });
}

// 26 scintille turbolente interne al focolare
const SPARKS = [];
for (let i = 0; i < 26; i++) {
  SPARKS.push({
    x0: 136 + Math.floor(hash2(i, 17) * 25),
    speed: 14 + hash2(i, 31) * 18,
    phase: hash2(i, 53) * 4.0,
    wobble: 1.0 + hash2(i, 71) * 1.8,
    freq: 4.5 + hash2(i, 109) * 4.0,
    tail: hash2(i, 89) > 0.4
  });
}

// 20 braci ascendenti dal camino nella stanza
const ROOM_EMBERS = [];
for (let i = 0; i < 20; i++) {
  ROOM_EMBERS.push({
    x0: 134 + Math.floor(hash2(i, 13) * 27),
    y0: 194 + Math.floor(hash2(i, 23) * 16),
    vx: -(4.5 + hash2(i, 37) * 11.5),
    vy: 8 + hash2(i, 43) * 12,
    life: 3.2 + hash2(i, 59) * 3.3,
    swirl: 2 + hash2(i, 67) * 3,
    swirlFreq: 1.4 + hash2(i, 101) * 1.4,
    phase: hash2(i, 79) * 6.28
  });
}

// 42 granelli di polvere sospesi su orbite Lissajous
const DUST_MOTES = [];
for (let i = 0; i < 42; i++) {
  DUST_MOTES.push({
    x0: 8 + hash2(i, 19) * 163,
    y0: 44 + hash2(i, 27) * 233,
    fx: 0.18 + hash2(i, 39) * 0.34,
    fy: 0.18 + hash2(i, 49) * 0.34,
    rx: 3 + hash2(i, 57) * 6,
    ry: 3 + hash2(i, 69) * 6,
    pxPhase: hash2(i, 81) * 6.28,
    pyPhase: hash2(i, 91) * 6.28,
    twinklePhase: hash2(i, 107) * 6.28,
    twinkleFreq: 0.9 + hash2(i, 113) * 1.1,
    altTint: hash2(i, 127) > 0.5
  });
}

// 14 luccichii intermittenti dentro le fronde dell'albero e sulla stella
const TREE_SPARKLES = [];
for (let i = 0; i < 14; i++) {
  let sx, sy;
  if (i === 0) {
    sx = 29; sy = 105;
  } else if (i === 1) {
    sx = 35; sy = 107;
  } else {
    sy = 114 + Math.floor(hash2(i, 21) * 81);
    const maxHW = Math.max(1, Math.floor((sy - 112) * 0.22));
    sx = 32 + Math.round((hash2(i, 41) * 2 - 1) * maxHW);
  }
  TREE_SPARKLES.push({
    x: sx,
    y: sy,
    period: 3.2 + hash2(i, 85) * 2.8,
    phase: hash2(i, 63) * 12.0,
    armCol: (i % 2 === 0) ? '#fff0a8' : '#ffe082'
  });
}

// =====================================================================
// 1. SFONDO STATICO DELLA STANZA (drawRoomBackground)
// =====================================================================
function ballerina(c){
  rect(c,13,57,38,43,OUTLINE);
  rect(c,14,58,36,41,'#c58148');
  strokeRect1px(c,15,59,34,39,'#ffde8a');
  rect(c,16,60,32,37,'#501739');
  rect(c,18,61,28,34,'#301633');
  for(const [x,y] of [[15,59],[48,59],[15,97],[48,97],[20,65],[43,86],[23,91],[39,63]])
    drawLightCluster(c,x,y,'#fff4bf','#ffa856',2);
  const pink='#ff8fbf',satin='#ffe1f1',shade='#ba3c77';
  // Chignon, nastro e ritratto di MOSCA.
  rect(c,28,62,8,2,colori.a);rect(c,29,61,6,2,colori.A);
  rect(c,30,61,2,1,'#e28e64');
  rect(c,27,63,10,2,pink);
  drawBitmap(c,21,64,forme.lei,colori);
  for(const x of [25,33]){
    rect(c,x,70,3,1,colori.k);px(c,x+1,69,colori.k);
    rect(c,x,72,2,1,pink);
  }
  rect(c,26,74,10,2,colori.S);rect(c,28,76,6,2,colori.S);
  rect(c,30,74,3,1,shade);
  // Mezzo busto, scollo a cuore, corpetto di raso e tulle bianco.
  rect(c,29,77,5,4,colori.S);
  rect(c,27,79,9,3,colori.S);rect(c,29,82,5,1,colori.s);
  for(const d of [-1,1]){
    for(let i=0;i<5;i++)rect(c,30+d*(6+i),79+i,3,7,colori.S);
    rect(c,30+d*10,86,3,9,colori.S);
    rect(c,30+d*5,78,2,7,satin);
  }
  drawBitmap(c,19,79,[
    '.......ww.......ww.......',
    '......www.......www......',
    '.....wwwww.....wwwww.....',
    '....hswwwww...wwwwwsh....',
    '.....shwwwwwwwwwwwhs.....',
    '......shwwwpwpwwwhs......',
    '......shwwwwwwwwwhs......',
    '.......shwwwwwwwhs.......',
    '.......shwwwwwwwhs.......',
    '.......swwwwwwwwws.......',
    '......hpppppgppppph......',
    '.....wwwhwwwwwwwhwww.....',
    '...wwwhwwwhwwwhwwwhwww...',
    '..whwwwwhwwwhwwwhwwwwhw..',
    '.wwwwhwwwwhwwwhwwwwhwwww.',
    'wwhwwwwhwwwwhwwwwhwwwwhww'
  ],{w:'#fffefa',h:'#e6e2fc',s:'#bca5d6',p:pink,g:'#ffd670'});
  for(const [x,y] of [[28,79],[29,80],[31,81],[33,80],[34,79]])px(c,x,y,'#ffffff');
}

function modulari(c){
  const cream='#fff1cc',grey='#a8aab1',navy='#183457',glass='#1a1829',brick='#c2623a',gold='#ffd25d';
  function facade(x,y,w,col,trim){
    rect(c,x,y,w,156-y,col);
    rect(c,x+w-1,y,1,156-y,'#493338');
    for(let i=0;i<w-1;i+=2)px(c,x+i,y-1,trim);
    for(let h of [y,144,150]){
      rect(c,x,h,w-1,1,trim);
      for(let j=x+1;j<x+w-2;j+=3){
        rect(c,j,h+1,2,h===150?5:4,glass);
        rect(c,j,h+2,1,2,h===150?gold:'#7392b0');
      }
    }
  }
  // Assembly Square, tre facciate, torre e fontana.
  facade(119,138,8,'#7289a6',cream);
  facade(127,138,9,'#817d81',grey);
  facade(136,138,9,brick,cream);
  rect(c,127,136,9,2,glass);
  for(let i=0;i<5;i++)rect(c,138-Math.floor(i/2),133+i,1+2*Math.floor(i/2),1,navy);
  px(c,138,132,cream);rect(c,137,138,3,12,cream);
  for(let j=139;j<150;j+=4)rect(c,138,j,1,3,navy);
  for(let i=0;i<7;i++){
    rect(c,119+i,150,1,2,i%2?gold:cream);
    rect(c,128+i,150,1,2,i%2?'#bc1950':cream);
  }
  rect(c,140,150,5,2,navy);px(c,142,150,gold);
  rect(c,130,153,1,3,'#98ecff');rect(c,128,154,5,1,'#52bfe7');
  // Downtown Diner, torre turchese, insegna rosa e cabriolet.
  facade(146,139,14,'#daa96b',cream);
  rect(c,155,136,5,18,'#2cbab8');rect(c,156,135,3,18,cream);
  rect(c,157,137,1,15,navy);
  rect(c,145,149,14,2,cream);rect(c,145,150,14,1,'#28cbc5');
  rect(c,144,143,17,6,'#492347');
  drawBitmap(c,144,143,[
    'pp..p.p.p.ppp.pp.',
    'p.p.p.ppp.p...p.p',
    'p.p.p.ppp.pp..pp.',
    'p.p.p.p.p.p...p.p',
    'pp..p.p.p.ppp.p.p'
  ],{p:'#ff78bc'});
  rect(c,145,154,9,2,'#ff82b4');rect(c,147,153,4,1,'#f4e6ed');
  px(c,146,155,glass);px(c,152,155,glass);
  // Parisian Restaurant, mansarda blu, abbaini, rampicanti e scala.
  facade(161,139,15,'#878555',cream);
  rect(c,161,134,14,5,navy);
  for(let x of [161,174])rect(c,x,132,2,8,grey);
  for(let x of [163,167,171]){
    rect(c,x,136,3,3,cream);px(c,x+1,135,cream);rect(c,x+1,137,1,2,glass);
    px(c,x,143,'#ff5b91');px(c,x+1,143,'#6eb949');
  }
  rect(c,161,148,8,2,'#277340');
  for(let i=0;i<7;i++)px(c,161+i,148+i%3,'#7dc844');
  for(let i=0;i<4;i++)rect(c,173+i,155-i,3,1,'#985336');
  rect(c,169,149,5,2,'#922637');rect(c,170,148,3,1,'#dc414a');
  rect(c,119,156,59,1,grey);
}

function dualSense(c,x,y){
  drawBitmap(c,x,y,[
    '..kkk...kkk..','.wwwwgggwwww.','whkhbkkkbhphw',
    'wkkkwkkkwgbpw','whkhkkkkkhghw','wwdkggkggkdww','whkkddkddkkhw',
    'whk.......khw','dk.........kd'
  ],{k:'#110f21',w:'#fafaff',h:'#c4cce1',g:'#75869b',b:'#4687ff',p:'#cb719c',d:'#494659'});
}

function statuette(c){
  // Due basi separate, pietra scura e supporto trasparente.
  const k='#100e1a',steel='#aeb5cc',white='#ffefdb',jade='#128350',lime='#46e986',red='#f04047';
  function bar(x,y,a,b,w,col){
    const steps=Math.max(1,Math.abs(a-x),Math.abs(b-y));
    for(let i=0;i<=steps;i++)rect(c,Math.round(x+(a-x)*i/steps)-(w>>1),Math.round(y+(b-y)*i/steps)-(w>>1),w,w,col);
  }
  rect(c,2,27,27,2,k);rect(c,4,26,22,2,'#464056');
  for(const x of [4,10,14,21])rect(c,x,26,3,1,'#807076');
  rect(c,36,27,21,2,'#76829a');rect(c,38,26,17,2,'#d7e2ee');
  bar(46,27,49,20,2,'#9bbed2');bar(46,26,49,20,1,white);
  // Zoro, affondo, mantello e tre katane.
  const tunic='#175449',skin='#e3935b';
  bar(16,18,8,21,5,k);bar(8,21,12,25,4,k);
  bar(16,18,23,21,5,k);bar(22,21,26,25,3,k);
  bar(8,21,11,23,2,'#414057');bar(21,20,25,24,1,steel);
  bar(12,25,9,25,2,k);bar(24,25,27,25,2,k);
  drawBitmap(c,5,11,[
    '..............rrr......','....ddddd....r...r.....','..ddgggddddddd...r.....',
    '.dgghggggggggddddddd...','dg..dgghhggdgghhhgggd..','d...dggghgggddd....ggd.',
    '...dgggghgggggdd....gd.','..dghgggggggghgggdd..d.',
    '.ddggggggggddggghgggd..','dgghgggddd...dddggggd..','dgggdd..........dddd...'
  ],{d:'#0e2830',g:tunic,h:'#25806a',r:'#bf1435'});
  bar(11,10,15,14,6,'#7f4133');bar(11,10,15,13,5,skin);
  bar(12,11,15,13,1,'#ffcb8d');
  for(const [x,y,a,b] of [[12,10,17,5],[11,13,3,18]]){
    bar(x,y,a,b,4,'#65302d');bar(x,y,a,b,3,skin);bar(x,y-1,a,b-1,1,'#ffcd94');
  }
  bar(18,6,13,1,1,steel);bar(17,5,19,7,1,k);
  drawBitmap(c,4,5,[
    '...g.g.g..','.gghhhgghg','ghhggggggd','.ggdggddgd','.dssdswsd.',
    '.dsksksds.','..swswskg.','...dssdk..'
  ],{g:jade,h:lime,d:'#11352e',s:'#ffbc7c',w:white,k});
  bar(2,13,29,9,1,steel);bar(3,13,9,12,1,white);
  bar(3,18,25,20,1,red);bar(5,17,25,19,1,k);
  for(const [x,y] of [[4,18],[11,12],[17,5]]){
    rect(c,x-1,y-1,2,3,'#a76427');px(c,x,y-1,'#ffcf65');
  }
  // Rayquaza avvolto a spirale, pinne bordate di rosso e anelli dorati.
  function body(points,w){
    for(const [width,col] of [[w+2,'#123632'],[w,jade],[1,lime]]){
      for(let i=1;i<points.length;i++){
        const [x,y]=points[i-1],[a,b]=points[i];
        bar(x,y,a,b,width,col);
      }
    }
  }
  const fin=(x,y)=>drawBitmap(c,x,y,['.rrrr.','rggggr','rggggr','.rrrr.'],{r:red,g:'#16a668'});
  fin(51,9);fin(51,14);fin(39,14);
  body([[59,18],[59,13],[56,12],[49,13],[42,16],[39,20],[42,22],[48,20]],3);
  body([[36,8],[42,8],[47,11],[49,16],[47,20],[44,21]],4);
  fin(42,19);
  for(const [x,y] of [[42,8],[49,14],[54,12],[40,20]]){
    px(c,x-1,y,'#ffc946');px(c,x,y-1,'#ffe68a');px(c,x+1,y,'#ffb527');
  }
  bar(45,11,47,5,2,jade);bar(47,5,44,4,2,lime);
  bar(45,10,40,13,2,jade);bar(40,13,35,12,2,lime);
  bar(36,7,38,1,1,lime);bar(32,7,41,7,1,lime);
  drawBitmap(c,32,6,[
    '...gggggg','..ghhhgg.','hhgykgg..','.ggggdd..','.gwrwwr..',
    '..rpppr..','...rprr..','....rr...'
  ],{k,g:jade,h:lime,y:'#ffd843',d:'#143829',w:white,r:red,p:'#ff8f94'});
  bar(59,15,58,20,1,red);
}

function scatolaLindt(){
  const art=document.createElement('canvas');
  art.width=36;art.height=28;
  const c=art.getContext('2d'),gold='#f3c164',dark='#4c231b';
  for(let y=0;y<27;y++){
    const edge=Math.max(0,Math.round((y-19)*1.1));
    rect(c,edge,y,36-edge,1,'#25131b');
    if(y===0||y===26)continue;
    if(y<6){
      rect(c,1,y,34,1,'#713520');
      rect(c,10-y,y,16+y,1,'#bf7434');
      rect(c,14,y,8,1,y===3?gold:'#995023');
    }else{
      const h=y-6;
      rect(c,edge+1,y,7-edge,1,'#a35527');
      rect(c,8,y,27,1,'#d58a34');
      rect(c,8+Math.floor(h*.62),y,27-2*Math.floor(h*.62),1,dark);
    }
  }
  rect(c,7,6,1,19,'#ffbf57');
  drawBitmap(c,12,7,[
    'g...g.........g..g..',
    'g.....ggg..gggg.ggg.',
    'g...g.g..g.g..g..g..',
    'g...g.g..g.g..g..g..',
    'ggg.g.g..g.gggg..gg.',
    '....................',
    'gggggggggggggggggggg'
  ],{g:gold});
  drawBitmap(c,16,14,[
    '...bbbbbb....','..bghggggbb..','.bgdbggdhggb.','bgdbghggggdgb',
    'bbbgdggdghggb','dddgghggggdgb','dddgdbggdgggb','dddgghggghggb','ddddbbbbbbbbb'
  ],{b:'#924318',d:'#32121a',g:'#ed9c39',h:'#ffe38a'});
  for(const [x,y] of [[3,13],[4,14],[4,15],[3,16],[4,17],[21,24],[22,24]])px(c,x,y,gold);
  return art;
}


function quadro(c){
  if(ballet){
    ballerina(c);
  }else{
    // Manifesto da ricercato con il ritratto di JJ.
    const ink='#552820',papier='#dfae69';
    rect(c,13,57,38,43,OUTLINE);rect(c,14,58,36,41,papier);
    strokeRect1px(c,15,59,34,39,'#9b592d');
    for(let i=0;i<38;i++)px(c,16+(i*7)%32,60+(i*17)%37,'#c08346');
    drawPixelText(c,'WANTED',20,61,ink);
    rect(c,18,68,28,21,ink);rect(c,19,69,26,19,'#ffdc90');
    rect(c,25,83,14,5,'#82503e');rect(c,28,82,8,4,papier);
    drawBitmap(c,22,70,forme.lui,{k:'#321e1c',L:'#855038',l:'#4e2c29',S:'#ffe09e',s:'#cd9055','9':'#4b231d','<':'#4b231d',W:'#fff2ca'});
    rect(c,28,80,10,3,'#ffda8c');rect(c,30,81,5,1,ink);
    drawPixelText(c,'JJ',28,91,ink);
    rect(c,19,93,7,1,ink);rect(c,37,93,7,1,ink);
    for(const [x,y] of [[15,59],[47,59],[15,96],[47,96]])px(c,x,y,'#6a402b');
  }
}
function decorazioni(c){
  const oro='#ffcb6b',bianco='#fff2ca';
  const bows=ballet?[[148,116],[27,132],[41,145],[22,166],[44,181],[29,193],[66,113],[113,113]]:[];
  for(const [x,y] of bows){
    drawBitmap(c,x-4,y-2,['pp.....pp','pplp.plpp','lpppgpppl','pp.r.r.pp','..r...r..','.pl...lp.'],
      {p:'#ff74a1',r:'#b02c63',l:'#ffd0db',g:oro});
  }
  if(ballet){
    for(let i=0;i<3;i++){
      const a=65+i*16;
      for(let k=0;k<=16;k++){
        const y=65+Math.round(6*Math.sin(k*Math.PI/16));
        rect(c,a+k,y,1,3,'#b73368');px(c,a+k,y+3,oro);
      }
    }
    for(const x of [65,81,97,113])drawLightCluster(c,x,66,bianco,'#fe93b9',2);
  }else{
    // Bandiere della cabina.
    for(let j=0;j<7;j++){
      const x=66+7*j,y=65+Math.round(2*Math.sin(j*Math.PI/6));
      const col=['#f3d9a4','#c9413d','#398ca1'][j%3];
      for(let k=0;k<=5;k++)rect(c,x+Math.floor(k/2),y+k,6-2*Math.floor(k/2),1,col);
      rect(c,x,y,6,1,'#cb8f4e');
    }
    for(const [x,y] of [[26,133],[40,150],[26,170],[43,187]]){
      drawBitmap(c,x-3,y-3,['..ggg..','..g.g..','...g...','.ggggg.','...g...','g..g..g','.ggggg.','...g...'],{g:'#ffca66'});
    }
    dualSense(c,129,219);
    dualSense(c,144,224);
    // Rotta ricamata tra la rosa dei venti e la croce sulla mappa.
    for(let j=0;j<92;j++){
      if(j%6>=3)continue;
      px(c,44+j,264+Math.round(3*Math.sin(j*.14)),oro);
    }
    for(let k=-4;k<=4;k++){
      px(c,141+k,265+k,'#ff7258');px(c,141+k,265-k,'#ff7258');
      px(c,142+k,265-k,'#ffa053');
    }
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16;px(c,36+Math.round(6*Math.cos(a)),264+Math.round(6*Math.sin(a)),'#d39243');
    }
    for(let j=-7;j<=7;j++){
      const r=Math.floor((7-Math.abs(j))/3);
      rect(c,36-r,264+j,2*r+1,1,j<0?bianco:oro);
      rect(c,36+j,264-r,1,2*r+1,j<0?oro:bianco);
    }
    px(c,36,264,'#ba3d39');
  }
}

function drawRoomBackground() {
  const c = bgCtx;

  // --- A. SOFFITTO E CORNICIONE (y = 0..36) ---
  rect(c, 0, 0, W, 26, '#13070d');
  rect(c, 0, 26, W, 6, '#1e0c13');
  rect(c, 0, 32, W, 1, '#2a1410');
  rect(c, 0, 33, W, 1, '#522b1e');
  rect(c, 0, 34, W, 1, '#73412b');
  rect(c, 0, 35, W, 1, '#3d1f16');
  rect(c, 0, 36, W, 1, OUTLINE);

  // --- B. CARTA DA PARATI A RIGHE + MICRO-MOTIVI (y = 37..179) ---
  for (let y = 37; y < 180; y++) {
    for (let x = 0; x < W; x++) {
      const stripe = Math.floor(x / 8) % 2;
      const seam = (x % 8 === 0);
      c.fillStyle = arredo.parete[seam?0:stripe?1:2];
      c.fillRect(x, y, 1, 1);
    }
  }
  const motif = [
    '.1.',
    '121',
    '.1.'
  ];
  const motifPal = { '1':arredo.parete[3], '2':arredo.parete[4] };
  for (let my = 46; my < 174; my += 18) {
    const offset = (((my - 46) / 18) | 0) % 2 === 0 ? 0 : 8;
    for (let mx = 3 + offset; mx < W - 5; mx += 16) {
      drawBitmap(c, mx, my, motif, motifPal);
    }
  }

  quadro(c);

  // --- C. BOISERIE / PANNELLATURA IN LEGNO (y = 180..211) ---
  rect(c, 0, 179, W, 1, OUTLINE);
  rect(c, 0, 180, W, 1, '#7d4a2d');
  rect(c, 0, 181, W, 2, '#542e1c');
  rect(c, 0, 183, W, 1, '#24120e');
  rect(c, 0, 184, W, 23, '#3a1d14');
  for (let px0 = 4; px0 < W - 10; px0 += 18) {
    rect(c, px0, 187, 14, 17, '#29130e');
    rect(c, px0 + 1, 188, 12, 15, '#462417');
    rect(c, px0 + 1, 188, 12, 1, '#22100b');
    rect(c, px0 + 1, 188, 1, 15, '#22100b');
    rect(c, px0 + 1, 202, 12, 1, '#5e3320');
    rect(c, px0 + 12, 188, 1, 15, '#582f1e');
  }
  rect(c, 0, 207, W, 1, '#633723');
  rect(c, 0, 208, W, 3, '#2c1510');
  rect(c, 0, 211, W, 1, OUTLINE);

  // --- D. PAVIMENTO PARQUET IN PROSPETTIVA (y = 212..319) ---
  const plankShades = ['#3d2116', '#48281a', '#522f1e'];
  const plankHi = ['#4c2a1c', '#583322', '#633a26'];
  let py = FLOOR_Y;
  let rowIdx = 0;
  while (py < H) {
    const rowH = Math.min(H - py, 5 + Math.floor(rowIdx * 0.65));
    for (let y = py; y < py + rowH; y++) {
      const isSeamY = (y === py);
      for (let x = 0; x < W; x++) {
        const tPersp = (y - 118) / (FLOOR_Y - 118);
        const worldX = (x - 90) / tPersp + 90;
        const plankLen = 24;
        const shift = (rowIdx % 2) * 12 + (rowIdx % 3) * 4;
        const plankId = Math.floor((worldX + shift) / plankLen);
        const localX = ((worldX + shift) % plankLen + plankLen) % plankLen;

        if (isSeamY || localX < 1.1) {
          c.fillStyle = OUTLINE;
        } else {
          const shadeIdx = Math.abs(plankId * 5 + rowIdx * 3) % 3;
          c.fillStyle = (y === py + 1) ? plankHi[shadeIdx] : plankShades[shadeIdx];
        }
        c.fillRect(x, y, 1, 1);
      }
    }
    py += rowH;
    rowIdx++;
  }

  // --- E. FILO LUCINE PARETE SUPERIORE ---
  for (const s of WIRE_SWAGS) {
    let prevX = s.x0;
    let prevY = s.yTop;
    for (let x = s.x0 + 1; x <= s.x1; x++) {
      const u = (x - s.x0) / (s.x1 - s.x0);
      const y = Math.round(s.yTop + 4 * s.sag * u * (1 - u));
      line(c, prevX, prevY, x, y, OUTLINE);
      prevX = x;
      prevY = y;
    }
  }
  for (const b of CEILING_LIGHTS) {
    rect(c, b.x - 1, b.y - 2, 3, 2, OUTLINE);
    px(c, b.x, b.y - 2, '#3a4052');
  }

  // --- F. TAPPETO INTEGRATO DAVANTI AI MOBILI (y = 212..282) ---
  drawStaticRug(c);

  // --- G. FINESTRA CON TENDE (y = 64..154) ---
  drawStaticWindow(c);

  // --- H. MOBILETTO BASSO + TV CRT VINTAGE (y = 164..212) ---
  drawStaticTvAndCabinet(c);

  // --- I. CAMINO IN MATTONI (x = 120..176, mensola y = 158..162) ---
  drawStaticFireplace(c);

  // --- J. ALBERO DI NATALE + REGALI ALLA BASE (y = 103..212) ---
  drawStaticChristmasTree(c);
  decorazioni(c);
}

function drawStaticRug(c) {
  const yTop = 212;
  const yBot = 282;
  const xTopL = 16, xTopR = 163;
  const xBotL = 10, xBotR = 169;

  for (let y = yTop; y <= yBot; y++) {
    const v = (y - yTop) / (yBot - yTop);
    const xl = Math.round(xTopL + (xBotL - xTopL) * v);
    const xr = Math.round(xTopR + (xBotR - xTopR) * v);
    const span = xr - xl;

    if (y === yBot) {
      rect(c, xl, y + 1, span + 1, 1, '#160a09');
    }

    for (let x = xl; x <= xr; x++) {
      const dxL = x - xl;
      const dxR = xr - x;
      let col = arredo.tappeto[0];

      if (y === yTop || y === yBot || dxL === 0 || dxR === 0) {
        col = OUTLINE;
      } else if (y <= yTop + 2 || y >= yBot - 2 || dxL <= 2 || dxR <= 2) {
        col = arredo.tappeto[1];
      } else if (y === yTop + 3 || y === yBot - 3 || dxL === 3 || dxR === 3) {
        col = arredo.tappeto[2];
      } else if (y === yTop + 4 || y === yBot - 4 || dxL === 4 || dxR === 4) {
        col = arredo.tappeto[3];
      } else if (y <= yTop + 6 || y >= yBot - 6 || dxL <= 6 || dxR <= 6) {
        col = arredo.tappeto[0];
      } else if (y === yTop + 7 || y === yBot - 7 || dxL === 7 || dxR === 7) {
        col = arredo.tappeto[4];
      } else {
        const u = dxL / span;
        const gx = Math.floor(u * 14);
        const gy = Math.floor(v * 7);
        const fx = (u * 14) - gx - 0.5;
        const fy = (v * 7) - gy - 0.5;
        const manhattan = Math.abs(fx) + Math.abs(fy);
        if (manhattan < 0.16) {
          col = arredo.tappeto[5];
        } else if (manhattan < 0.30 && ((gx + gy) % 2 === 0)) {
          col = arredo.tappeto[6];
        }
      }

      c.fillStyle = col;
      c.fillRect(x, y, 1, 1);
    }

    if (y % 2 === 0) {
      rect(c, xl - 3, y, 3, 1, arredo.tappeto[4]);
      px(c, xl - 1, y, '#8f7e68');
      rect(c, xr + 1, y, 3, 1, arredo.tappeto[4]);
      px(c, xr + 1, y, '#8f7e68');
    }
  }
}

function drawStaticWindow(c) {
  const wx = 71, wy = 67, ww = 38, wh = 83;
  const skyBands = ['#070b1c', '#0b132e', '#111d42', '#182b5c'];
  for (let y = wy; y < wy + 58; y++) {
    const norm = (y - wy) / 57 * (skyBands.length - 1);
    const idx0 = Math.floor(norm);
    const idx1 = Math.min(skyBands.length - 1, idx0 + 1);
    const frac = (norm - idx0) * 16;
    for (let x = wx; x < wx + ww; x++) {
      const useNext = frac > BAYER_4X4[y & 3][x & 3];
      c.fillStyle = useNext ? skyBands[idx1] : skyBands[idx0];
      c.fillRect(x, y, 1, 1);
    }
  }

  // Luna falce 6x6 nitida
  const moonRows = [
    '..111.',
    '.1122.',
    '112...',
    '112...',
    '.1122.',
    '..111.'
  ];
  drawBitmap(c, 97, 74, moonRows, { '1': '#f5ebc4', '2': '#c4b894' });

  if(ballet){
    // Torri del palazzo dietro la collina.
    for(const [x,y,h] of [[76,113,7],[82,103,10],[88,115,8],[96,112,8],[102,103,11],[107,116,7]]){
      rect(c,x-2,y,5,21,'#c580c1');rect(c,x+1,y,2,21,'#7b579c');
      for(let j=0;j<h;j++){const r=Math.round(j*3/h);rect(c,x-r,y-h+j,2*r+1,1,'#963e83');px(c,x-r,y-h+j,'#ffb3da')}
      rect(c,x-3,y,7,1,'#ffd9a1');
      for(let j=3;j<16;j+=6)rect(c,x-1,y+j,2,3,'#ffdb83');
      px(c,x,y-h-1,'#fff6b0');
    }
  // Colline innevate
  for (let x = wx; x < wx + ww; x++) {
    const h1 = Math.round(123 + Math.sin((x - 66) * 0.11) * 4);
    const h2 = Math.round(132 + Math.cos((x - 71) * 0.14) * 3);
    rect(c, x, h1, 1, wy + wh - h1, '#6f8eb5');
    rect(c, x, h1, 1, 2, '#9bb6d6');
    rect(c, x, h2, 1, wy + wh - h2, '#bcd2eb');
    rect(c, x, h2, 1, 2, '#e3f0fc');
  }

  // 3 abeti distanti
  const pine = ['.1.', '111', '121', '.3.'];
  drawBitmap(c, 73, 121, pine, { '1': '#15253d', '2': '#223959', '3': '#101824' });
  drawBitmap(c, 95, 119, pine, { '1': '#192b47', '2': '#284163', '3': '#101824' });
  drawBitmap(c, 102, 124, pine, { '1': '#15253d', '2': '#223959', '3': '#101824' });

  // Casetta calda illuminata (x = 76, y = 129) + comignolo (x = 83..84, y = 127..129) con contorno 1px
  const cottage = [
    '..111111.',
    '.12222221',
    '122222222',
    '.3666663.',
    '.3443553.',
    '.3443553.',
    '.6666666.'
  ];
  // Maschera casetta + comignolo con (83, 126) aperto per il fumo
  const cotMask = new Uint8Array(11 * 11);
  for (let cy = 0; cy < cottage.length; cy++) {
    const row = cottage[cy];
    for (let cx0 = 0; cx0 < row.length; cx0++) {
      if (row[cx0] !== '.') cotMask[(cy + 3) * 11 + (cx0 + 1)] = 1;
    }
  }
  // Comignolo locale: x=83..84 -> lx=8..9, y=127..129 -> ly=1..3
  cotMask[1 * 11 + 8] = 1; cotMask[1 * 11 + 9] = 1;
  cotMask[2 * 11 + 8] = 1; cotMask[2 * 11 + 9] = 1;
  outlineMask4(c, cotMask, 75, 126, 11, 11, OUTLINE);
  // Riapri i 2 pixel sopra il comignolo per la scia di fumo da (83, 126)
  c.fillStyle = '#bcd2eb';
  c.fillRect(83, 126, 2, 1);
  drawBitmap(c, 76, 129, cottage, {
    '1': '#e8f3ff', '2': '#9bb4d4', '3': '#573329',
    '4': '#ffd65c', '5': '#291614', '6': '#3e221d'
  });
  rect(c, 83, 127, 2, 3, '#3e221d'); // comignolo

  }else{
    // Mare aperto dietro i vetri.
    rect(c,71,109,38,41,'#184968');
    for(let i=0;i<38;i++){
      const x=71+i;
      const h=12-Math.min(12,Math.floor(Math.abs(7-i)*1.7));
      rect(c,x,115-h,1,h,'#112342');
      rect(c,x,115,1,1,'#4e8fb0');
    }
    for(let y=116;y<=149;y++)for(let x=71;x<=106;x++){
      if(hash2(x,y)>.91)rect(c,x,y,3,1,y%3?'#3880a2':'#82c4d2');
    }
    drawBitmap(c,94,113,barca,vela);
  }
  // Brina leggera negli angoli inferiori dei vetri
  px(c, 72, 148, '#d9ecff'); px(c, 73, 148, '#a8c3e0'); px(c, 72, 147, '#a8c3e0');
  px(c, 107, 148, '#d9ecff'); px(c, 106, 148, '#a8c3e0'); px(c, 107, 147, '#a8c3e0');

  // Cornice esterna in legno (x = 68..111, y = 64..149)
  rect(c, 68, 64, 44, 1, OUTLINE);
  rect(c, 68, 65, 44, 1, '#7a482c');
  rect(c, 68, 66, 44, 1, OUTLINE);
  rect(c, 68, 67, 2, 83, '#4f2a1b');
  rect(c, 110, 67, 2, 83, '#4f2a1b');
  rect(c, 70, 67, 1, 83, OUTLINE);
  rect(c, 109, 67, 1, 83, OUTLINE);

  // Crociera interna (x = 89..90, y = 107..108)
  rect(c, 89, 67, 1, 83, '#78452a');
  rect(c, 90, 67, 1, 83, OUTLINE);
  rect(c, 71, 107, 38, 1, '#78452a');
  rect(c, 71, 108, 38, 1, OUTLINE);

  // Davanzale (x = 64..115, y = 150..154)
  rect(c, 65, 155, 50, 1, '#1c0b10');
  strokeRect1px(c, 64, 150, 52, 5, OUTLINE);
  rect(c, 65, 151, 50, 1, '#945b39');
  rect(c, 65, 152, 50, 1, '#633722');
  rect(c, 65, 153, 50, 1, '#452317');

  // Bastone e tendine laterali (y = 61..156)
  rect(c, 60, 61, 3, 4, OUTLINE);
  px(c, 61, 62, '#e0b044');
  px(c, 61, 63, '#9c6a24');
  rect(c, 117, 61, 3, 4, OUTLINE);
  px(c, 118, 62, '#e0b044');
  px(c, 118, 63, '#9c6a24');
  rect(c, 63, 61, 54, 1, OUTLINE);
  rect(c, 63, 62, 54, 1, '#e0b044');
  rect(c, 63, 63, 54, 1, '#9c6a24');
  rect(c, 63, 64, 54, 1, OUTLINE);

  rect(c, 63, 64, 1, 92, OUTLINE);
  rect(c, 116, 64, 1, 92, OUTLINE);
  for (let y = 64; y <= 155; y++) {
    const w = getCurtainWidth(y);
    for (let dx = 0; dx < w; dx++) {
      let col;
      if (dx === w - 1) {
        col = OUTLINE;
      } else if (dx === w - 2) {
        col = '#d4a23b';
      } else {
        const pleat = dx % 4;
        col = arredo.tenda[pleat];
      }
      c.fillStyle = col;
      c.fillRect(64 + dx, y, 1, 1);
      c.fillRect(115 - dx, y, 1, 1);
    }
  }
  const botW = getCurtainWidth(155);
  rect(c, 63, 156, botW + 1, 1, OUTLINE);
  rect(c, 116 - botW, 156, botW + 1, 1, OUTLINE);

  // Fascette tenda (y = 113..114) con contorno 1px
  rect(c, 64, 112, 5, 1, OUTLINE);
  rect(c, 64, 113, 4, 1, '#f0c44d');
  rect(c, 64, 114, 4, 1, '#b88224');
  px(c, 68, 113, OUTLINE);
  px(c, 68, 114, OUTLINE);
  rect(c, 64, 115, 5, 1, OUTLINE);

  rect(c, 111, 112, 5, 1, OUTLINE);
  rect(c, 112, 113, 4, 1, '#f0c44d');
  rect(c, 112, 114, 4, 1, '#b88224');
  px(c, 111, 113, OUTLINE);
  px(c, 111, 114, OUTLINE);
  rect(c, 111, 115, 5, 1, OUTLINE);
}

function drawStaticTvAndCabinet(c) {
  // --- MOBILETTO BASSO (x = 66..113, y = 184..212) ---
  rect(c, 68, 212, 44, 1, '#170c0b');
  rect(c, 73, 208, 34, 4, '#1a0c0a'); // ombra sotto mobile
  // Gambe
  strokeRect1px(c, 68, 208, 5, 5, OUTLINE);
  rect(c, 69, 209, 2, 3, '#663722');
  rect(c, 71, 209, 1, 3, '#4a2618');
  strokeRect1px(c, 107, 208, 5, 5, OUTLINE);
  rect(c, 108, 209, 2, 3, '#663722');
  rect(c, 110, 209, 1, 3, '#4a2618');

  // Corpo mobile
  rect(c, 66, 187, 1, 22, OUTLINE);
  rect(c, 113, 187, 1, 22, OUTLINE);
  rect(c, 66, 208, 48, 1, OUTLINE);
  rect(c, 67, 187, 46, 21, '#522c1c');
  rect(c, 67, 207, 46, 1, '#381d13');

  // Piano top (x = 66..113, y = 184..185)
  rect(c, 65, 183, 50, 1, OUTLINE);
  rect(c, 65, 184, 1, 2, OUTLINE);
  rect(c, 114, 184, 1, 2, OUTLINE);
  rect(c, 65, 186, 50, 1, OUTLINE);
  rect(c, 66, 184, 48, 1, '#945937');
  rect(c, 66, 185, 48, 1, '#6b3b24');

  // Antine laterali + manigliette
  strokeRect1px(c, 68, 188, 11, 18, OUTLINE);
  rect(c, 69, 189, 9, 16, '#613521');
  rect(c, 69, 189, 9, 1, '#78452b');
  rect(c, 69, 189, 1, 16, '#78452b');
  rect(c, 69, 204, 9, 1, '#452316');
  rect(c, 77, 189, 1, 16, '#452316');
  rect(c, 75, 195, 1, 3, '#e0b044');

  strokeRect1px(c, 101, 188, 11, 18, OUTLINE);
  rect(c, 102, 189, 9, 16, '#613521');
  rect(c, 102, 189, 9, 1, '#78452b');
  rect(c, 102, 189, 1, 16, '#78452b');
  rect(c, 102, 204, 9, 1, '#452316');
  rect(c, 110, 189, 1, 16, '#452316');
  rect(c, 103, 195, 1, 3, '#e0b044');

  // Nicchia centrale aperta (x = 80..99, y = 188..205)
  strokeRect1px(c, 79, 187, 22, 20, OUTLINE);
  rect(c, 80, 188, 20, 18, '#140a0e');
  rect(c, 80, 196, 20, 1, '#78452b'); // ripiano top
  rect(c, 80, 197, 20, 1, '#522c1c');
  rect(c, 80, 198, 20, 1, OUTLINE);

  // Cornice orologio digitale verde (17x5 px in x=81..97, y=190..194)
  rect(c, 81, 189, 17, 1, '#2a2f3a');
  rect(c, 81, 195, 17, 1, '#2a2f3a');
  rect(c, 81, 190, 17, 5, '#06120b');

  if(!ballet){
    // PS5 Slim orizzontale, scocca divisa e luce blu.
    drawBitmap(c,80,198,[
      '...wwwwwwwwkwwwwwww.',
      '..wwwwwwwwkwwwwwwww.',
      '.hhhhhhhhkhhhhhhhhk.',
      'kbbbbbbbbbbbbbbbkkk.',
      '.kkkkkkkkkkkkkkkkk..',
      '.hwwwwwwwwwwwwwwh...',
      '..hkkkkkkh....hh....',
      '...hhhhhh...........'
    ],{w:'#ffffff',h:'#a6bad6',k:'#101223',b:'#252c46'});
  }else{
  // Mini console / VCR nello scomparto inferiore (x = 82..97, y = 199..204)
  rect(c, 82, 199, 16, 6, '#262a33');
  rect(c, 82, 199, 16, 1, '#434857');
  rect(c, 83, 201, 7, 2, '#14161c');

  }
  // --- TV CRT COMPATTA + ANTENNA A V (x = 76..103, y = 164..183) ---
  line(c, 88, 163, 81, 157, OUTLINE);
  line(c, 91, 163, 98, 157, OUTLINE);
  line(c, 88, 162, 81, 156, '#a4aebf');
  line(c, 91, 162, 98, 156, '#a4aebf');
  px(c, 80, 156, OUTLINE); px(c, 81, 155, OUTLINE);
  px(c, 99, 156, OUTLINE); px(c, 98, 155, OUTLINE);
  px(c, 81, 156, '#e8eef7');
  px(c, 98, 156, '#e8eef7');
  rect(c, 86, 161, 8, 3, OUTLINE);
  rect(c, 87, 162, 6, 1, '#3c4250');

  strokeRect1px(c, 75, 163, 30, 22, OUTLINE);
  rect(c, 76, 164, 28, 20, '#5c321f');
  rect(c, 76, 164, 28, 1, '#854e30');
  rect(c, 76, 183, 28, 1, '#3b1e13');

  // Cornice & schermo (x = 79..96, y = 167..180 -> 18x14 px)
  strokeRect1px(c, 77, 165, 22, 18, OUTLINE);
  rect(c, 78, 166, 20, 16, '#2b2d36');
  rect(c, 78, 166, 20, 1, '#3e424f');
  rect(c, 78, 166, 1, 16, '#3e424f');
  rect(c, 79, 167, 18, 14, '#13151a');

  // Manopole & speaker a destra (x = 99..103)
  rect(c, 99, 166, 4, 16, '#361d15');
  rect(c, 100, 170, 2, 1, OUTLINE);
  rect(c, 100, 168, 2, 2, '#7d8594');
  px(c, 100, 168, '#cfd6e0');
  rect(c, 100, 174, 2, 1, OUTLINE);
  rect(c, 100, 172, 2, 2, '#7d8594');
  px(c, 100, 172, '#cfd6e0');
  rect(c, 100, 176, 2, 1, OUTLINE);
  rect(c, 100, 178, 2, 1, OUTLINE);
  rect(c, 100, 180, 2, 1, OUTLINE);
}

function drawStaticFireplace(c) {
  const brickPalette = ['#752c24', '#823429', '#6b2621'];
  const brickHiPalette = ['#8f3c2f', '#9c4534', '#82342a'];

  function drawBrickRegion(x0, y0, x1, y1, skipFn) {
    const brickW = 6;
    const brickH = 3;
    for (let row = 0, y = y0; y < y1; y += brickH, row++) {
      const offset = (row % 2) * 3;
      for (let bx = x0 - offset; bx < x1; bx += brickW) {
        const brickIdx = Math.abs(Math.floor(bx / brickW) * 5 + row * 3) % 3;
        const baseCol = brickPalette[brickIdx];
        const hiCol = brickHiPalette[brickIdx];
        for (let py = y; py < Math.min(y1, y + brickH); py++) {
          for (let px0 = Math.max(x0, bx); px0 < Math.min(x1, bx + brickW); px0++) {
            if (skipFn && skipFn(px0, py)) continue;
            if (py === y + 2 || px0 === bx + brickW - 1 || px0 === x0 || px0 === x1 - 1) {
              c.fillStyle = '#261116';
            } else if (py === y) {
              c.fillStyle = hiCol;
            } else {
              c.fillStyle = baseCol;
            }
            c.fillRect(px0, py, 1, 1);
          }
        }
      }
    }
  }

  // Cappa superiore (x = 125..171, y = 37..158)
  drawBrickRegion(125, 37, 171, 158, null);
  rect(c, 125, 37, 46, 1, OUTLINE);
  rect(c, 124, 37, 1, 121, OUTLINE);
  rect(c, 171, 37, 1, 121, OUTLINE);

  // Corpo inferiore con apertura ad arco (x = 121..175, y = 162..211)
  drawBrickRegion(121, 162, 175, 211, isFirebox);
  rect(c, 120, 162, 1, 49, OUTLINE);
  rect(c, 175, 162, 1, 49, OUTLINE);

  // Conci dell'arco intorno alla bocca del fuoco con contorno 1px
  const archW = 41, archH = 22, archOX = 128, archOY = 174;
  const archMask = new Uint8Array(archW * archH);
  for (let y = 177; y <= 193; y++) {
    for (let x = 130; x <= 166; x++) {
      if (isFirebox(x, y)) continue;
      const dx = x - 148;
      const dy = y - 191;
      const dist = Math.sqrt((dx * dx) / (14 * 14) + (dy * dy) / (11 * 11));
      if (dist > 1.0 && dist <= 1.24) {
        archMask[(y - archOY) * archW + (x - archOX)] = 1;
        const angle = Math.atan2(dy, dx);
        const seg = Math.floor((angle + Math.PI) / 0.36);
        const seam = Math.abs((angle + Math.PI) % 0.36) < 0.045;
        c.fillStyle = seam ? '#261116' : (seg % 2 ? '#8f402e' : '#782e25');
        c.fillRect(x, y, 1, 1);
      }
    }
  }
  // Contorno esterno dei conci dell'arco
  c.fillStyle = OUTLINE;
  for (let ly = 0; ly < archH; ly++) {
    const y = archOY + ly;
    if (y > 193) continue;
    const rowOff = ly * archW;
    for (let lx = 0; lx < archW; lx++) {
      if (archMask[rowOff + lx] !== 0) continue;
      const x = archOX + lx;
      if (isFirebox(x, y)) continue;
      const hasArch =
        (lx > 0 && archMask[rowOff + lx - 1] === 1) ||
        (lx < archW - 1 && archMask[rowOff + lx + 1] === 1) ||
        (ly > 0 && archMask[rowOff - archW + lx] === 1) ||
        (ly < archH - 1 && archMask[rowOff + archW + lx] === 1);
      if (hasArch) c.fillRect(x, y, 1, 1);
    }
  }
  // Contorno netto 1px immediatamente intorno alla bocca del focolare
  for (let y = 178; y <= 210; y++) {
    for (let x = 132; x <= 164; x++) {
      if (isFirebox(x, y)) continue;
      if (isFirebox(x - 1, y) || isFirebox(x + 1, y) || isFirebox(x, y - 1) || isFirebox(x, y + 1)) {
        c.fillRect(x, y, 1, 1);
      }
    }
  }

  // Interno focolare scuro fuliggine (mattoncini 6x3 scuri)
  for (let y = 180; y <= 211; y++) {
    for (let x = 134; x <= 162; x++) {
      if (isFirebox(x, y)) {
        const row = Math.floor(y / 3);
        const seam = (y % 3 === 2) || ((x + (row % 2) * 3) % 6 === 5);
        c.fillStyle = seam ? '#0c0609' : '#180c10';
        c.fillRect(x, y, 1, 1);
      }
    }
  }

  // Basamento pietra sottile a pavimento (x = 117..178, y = 210..214)
  rect(c, 117, 210, 4, 1, OUTLINE);
  rect(c, 175, 210, 4, 1, OUTLINE);
  rect(c, 117, 211, 1, 4, OUTLINE);
  rect(c, 178, 211, 1, 4, OUTLINE);
  rect(c, 117, 214, 62, 1, OUTLINE);
  rect(c, 118, 211, 60, 1, '#945646');
  rect(c, 118, 212, 60, 2, '#66372f');
  for (let sx = 124; sx < 177; sx += 12) {
    rect(c, sx, 211, 1, 3, '#261116');
  }

  // Griglia in ferro + ceppi puliti a 2 toni
  rect(c, 138, 209, 20, 1, '#222026');
  rect(c, 140, 210, 2, 2, OUTLINE);
  rect(c, 154, 210, 2, 2, OUTLINE);
  rect(c, 139, 205, 11, 4, '#301812');
  rect(c, 140, 205, 9, 1, '#4d2b1f');
  rect(c, 146, 203, 11, 4, '#301812');
  rect(c, 147, 204, 9, 1, '#4d2b1f');
  rect(c, 142, 207, 13, 2, '#3d2017');

  // --- MENSOLA IN LEGNO (x = 118..177, y = 157..162) ---
  strokeRect1px(c, 118, 157, 60, 6, OUTLINE);
  rect(c, 119, 158, 58, 1, '#9c603b');
  rect(c, 119, 159, 58, 2, '#693923');
  rect(c, 119, 161, 58, 1, '#452316');

  c.save();
  c.translate(0,-26);
  // --- GHIRLANDA ROTONDA SOPRA LA MENSOLA (centro 148, 127) ---
  const wrW = 37, wrH = 37, wrOX = 130, wrOY = 109;
  const wrMask = new Uint8Array(wrW * wrH);
  for (let ly = 0; ly < wrH; ly++) {
    const y = wrOY + ly;
    const dy = y - 127;
    for (let lx = 0; lx < wrW; lx++) {
      const x = wrOX + lx;
      const dx = x - 148;
      const r = Math.sqrt(dx * dx + dy * dy);
      const angle = Math.atan2(dy, dx);
      const lobe = Math.sin(angle * 8) * 0.65;
      if (r >= 8.0 + lobe * 0.4 && r <= 15.2 + lobe) {
        wrMask[ly * wrW + lx] = 1;
        let col = '#1f5c38';
        if (dy > 6 || r < 9.6) col = '#103324';
        else if ((dy < -3 && r > 11.4) || (lobe > 0.35 && dy < 4 && r > 12.2)) col = '#35874c';
        c.fillStyle = col;
        c.fillRect(x, y, 1, 1);
      }
    }
  }
  outlineMask4(c, wrMask, wrOX, wrOY, wrW, wrH, OUTLINE);

  // Bacche sulla ghirlanda
  const berries = [
    [137, 121, '#d9293e'], [158, 120, '#d9293e'], [148, 115, '#e8b938'],
    [136, 131, '#e8b938'], [159, 132, '#d9293e'], [141, 138, '#d9293e']
  ];
  for (const [bx, by, bc] of berries) {
    rect(c, bx, by, 2, 2, bc);
    px(c, bx, by, '#ff9aa8');
    px(c, bx + 1, by + 1, OUTLINE);
  }
  // Fiocco rosso 11x9 con contorno 1px (x = 143..153, y = 140..148)
  const bowRows = [
    '.000...000.',
    '01110.01110',
    '01220002210',
    '01231213210',
    '.001232100.',
    '..0122210..',
    '.0120.0210.',
    '.0110.0110.',
    '.000...000.'
  ];
  if(ballet)drawBitmap(c, 143, 140, bowRows, { '0': OUTLINE, '1': '#8c1528', '2': '#d62840', '3': '#ff5c70' });
  else drawBitmap(c,143,138,[
    '...kkkkk...',
    '..krrrrrk..',
    '.krwwrrrrk.',
    'krwrkkkrrdk',
    'krrkwwwkrdk',
    'kkkkwwwkkkk',
    'kwwkwwskwsk',
    'kwwwkkkwssk',
    '.kwwwwwssk.',
    '..ksssssk..',
    '...kkkkk...'
  ],{k:'#100e1a',r:'#ff263a',d:'#b51429',w:'#fffdf3',s:'#a4b8d7'});

  c.restore();
  {
    // Conserva l'intera mensola per lo zoom. In stanza resta nel campo della camera.
    const models=document.createElement('canvas');
    models.width=62;models.height=32;
    const mc=models.getContext('2d');
    if(ballet){
      mc.translate(-118,-128);
      modulari(mc);
      state.cake=scatolaLindt();
    }else statuette(mc);
    state.models=models;
    const shelf=document.createElement('canvas');
    shelf.width=62;shelf.height=32;
    const sc=shelf.getContext('2d');
    sc.drawImage(c.canvas,118,128,62,32,0,0,62,32);
    sc.drawImage(models,0,0);
    state.shelf=shelf;
  }
  // --- FESTONE ORIZZONTALE SOTTO LA MENSOLA (y = 161..164) ---
  for (let x = 121; x <= 174; x++) {
    const sag = Math.round(Math.abs(Math.sin((x - 121) * 0.17)) * 2);
    px(c, x, 161 + sag, '#2e7844');
    px(c, x, 162 + sag, '#1a4d30');
    px(c, x, 163 + sag, OUTLINE);
    if (x % 9 === 0) {
      px(c, x, 162 + sag, '#e03044');
    }
  }

}
function calze(c,t){
  function appesa(c,x,y,rows,palette){
    const age=t-(state.socks?.[(x-127)/17]??-Infinity);
    const swing=age<1.6?4.5*Math.sin(16*age)*Math.exp(-2.1*age):0;
    rows.forEach((row,j)=>drawBitmap(c,x+Math.round(swing*j/11),y+j,[row],palette));
  }
  // --- 3 CALZE NATALIZIE (9x12 px con contorno 1px, libere dall'arco fuoco) ---
  const stockingShape = [
    '..000000.',
    '..011110.',
    '..022220.',
    '..033330.',
    '..034330.',
    '..033330.',
    '..033330.',
    '.0033330.',
    '03333330.',
    '03333300.',
    '0111300..',
    '.0000....'
  ];
  appesa(c, 127, 164, stockingShape, { '0': OUTLINE, '1': '#f0e6d2', '2': '#c4b89d', '3': '#b82135', '4': '#e63e52' });
  appesa(c, 144, 163, stockingShape, { '0': OUTLINE, '1': '#f0d878', '2': '#bd9328', '3': '#1d5e3c', '4': '#2e8252' });
  appesa(c, 161, 164, stockingShape, { '0': OUTLINE, '1': '#f0e6d2', '2': '#c4b89d', '3': '#7d1b32', '4': '#a82944' });
}

function drawStaticChristmasTree(c) {
  const cx = 32;

  // Vaso & tronco a pavimento con contorno 1px (y = 199..212)
  rect(c, 22, 212, 20, 1, '#170c0b');
  rect(c, 29, 199, 6, 3, OUTLINE);
  rect(c, 30, 199, 4, 3, '#4a2618');
  rect(c, 32, 199, 2, 3, '#6b3923');

  rect(c, 24, 205, 16, 8, OUTLINE);
  rect(c, 25, 205, 14, 7, '#6e1d27');
  rect(c, 25, 205, 3, 7, '#471119');
  rect(c, 35, 205, 3, 7, '#962f3b');

  strokeRect1px(c, 23, 201, 18, 4, OUTLINE);
  rect(c, 24, 202, 16, 1, '#e6b845');
  rect(c, 24, 203, 16, 1, '#b07c24');

  // 5 strati di fronde con contorno 1px e cel-shading pulito a 4 toni
  const tiers = [
    { yTop: 176, yBot: 200, wTop: 26, wBot: 54 },
    { yTop: 158, yBot: 181, wTop: 20, wBot: 46 },
    { yTop: 141, yBot: 162, wTop: 14, wBot: 36 },
    { yTop: 125, yBot: 145, wTop: 8,  wBot: 26 },
    { yTop: 110, yBot: 129, wTop: 2,  wBot: 16 }
  ];

  for (let tIdx = 0; tIdx < tiers.length; tIdx++) {
    const tr = tiers[tIdx];
    const mw = tr.wBot + 6;
    const mh = (tr.yBot - tr.yTop) + 4;
    const ox = cx - Math.ceil(tr.wBot * 0.5) - 3;
    const oy = tr.yTop - 1;
    const tierMask = new Uint8Array(mw * mh);

    for (let y = tr.yTop; y <= tr.yBot; y++) {
      const u = (y - tr.yTop) / (tr.yBot - tr.yTop);
      const halfW = Math.round((tr.wTop + (tr.wBot - tr.wTop) * u) * 0.5);
      for (let x = cx - halfW; x <= cx + halfW; x++) {
        if (u > 0.90 && Math.abs((x - cx) % 4) === 2) continue;
        tierMask[(y - oy) * mw + (x - ox)] = 1;
      }
    }

    outlineMask4(c, tierMask, ox, oy, mw, mh, OUTLINE);

    for (let y = tr.yTop; y <= tr.yBot; y++) {
      const u = (y - tr.yTop) / (tr.yBot - tr.yTop);
      const halfW = Math.round((tr.wTop + (tr.wBot - tr.wTop) * u) * 0.5);
      const litStart = cx + Math.max(1, Math.round(halfW * 0.35));
      const shadeEnd = cx - Math.round(halfW * 0.55);
      for (let x = cx - halfW; x <= cx + halfW; x++) {
        const ly = y - oy;
        const lx = x - ox;
        if (tierMask[ly * mw + lx] !== 1) continue;

        const isBottomEdge =
          tierMask[(ly + 1) * mw + lx] === 0 ||
          (ly + 2 < mh && tierMask[(ly + 2) * mw + lx] === 0);

        let col = arredo.abete[0];
        if (isBottomEdge || (x < shadeEnd && u > 0.25)) {
          col = arredo.abete[1];
        } else if (x >= cx + halfW - 2 && halfW >= 4) {
          col = arredo.abete[2];
        } else if (x >= litStart) {
          col = arredo.abete[3];
        }

        c.fillStyle = col;
        c.fillRect(x, y, 1, 1);
      }
    }
  }

  // 3 festoni dorati puliti
  for (const g of TREE_GARLANDS) {
    for (let x = g.x0; x <= g.x1; x++) {
      const u = (x - g.x0) / (g.x1 - g.x0);
      const y = Math.round(g.y + 4 * g.sag * u * (1 - u));
      px(c, x, y, x % 2 === 0 ? '#f0c954' : '#c78f28');
      if (x % 4 === 0) px(c, x, y + 1, '#fff0a6');
    }
  }

  // 9 palline 2x2 / 3x3 con riflesso 1px e ombra contorno
  const baubles = [
    [29, 130, '#d9293e', '#ff8091', 2],
    [34, 139, '#3aa4f0', '#b8e4ff', 2],
    [23, 149, '#e6b835', '#fff5b3', 3],
    [38, 151, '#d9293e', '#ff8091', 2],
    [28, 166, '#3aa4f0', '#b8e4ff', 3],
    [42, 169, '#e6b835', '#fff5b3', 2],
    [17, 179, '#d9293e', '#ff8091', 3],
    [34, 185, '#3aa4f0', '#b8e4ff', 2],
    [47, 189, '#e6b835', '#fff5b3', 3]
  ];
  for (const [bx, by, col, hi, sz] of baubles) {
    rect(c, bx, by, sz, sz, col);
    px(c, bx, by, hi);
    if (sz === 3) px(c, bx + 2, by + 2, OUTLINE);
  }

  // Stella dorata 7x7 con contorno 1px in cima (centro 32, 106)
  const star = [
    '...1...',
    '..121..',
    '1123211',
    '.13331.',
    '.12321.',
    '.12.21.',
    '11...11'
  ];
  const starMask = new Uint8Array(9 * 9);
  for (let sy = 0; sy < 7; sy++) {
    for (let sx = 0; sx < 7; sx++) {
      if (star[sy][sx] !== '.') starMask[(sy + 1) * 9 + (sx + 1)] = 1;
    }
  }
  outlineMask4(c, starMask, 28, 102, 9, 9, OUTLINE);
  drawBitmap(c, 29, 103, star, { '1': '#c4861d', '2': '#f5cb42', '3': '#fff7bd' });

  // 4 pacchetti decorativi con contorno 1px ai piedi (appoggiati a y = 212..214)
  function drawBaseGift(gx, gy, gw, gh, boxCol, hiCol, ribCol) {
    rect(c, gx, gy + gh + 1, gw + 1, 1, '#170c0b');
    strokeRect1px(c, gx - 1, gy - 1, gw + 2, gh + 2, OUTLINE);
    rect(c, gx, gy, gw, gh, boxCol);
    rect(c, gx, gy, gw, 2, hiCol);
    rect(c, gx, gy + 2, gw, 1, OUTLINE);
    const midX = gx + Math.floor(gw / 2);
    const midY = gy + Math.floor(gh / 2);
    rect(c, midX, gy, 2, gh, ribCol);
    rect(c, gx, midY, gw, 1, ribCol);
    // Fiocco superiore con contorno 1px
    px(c, midX - 2, gy - 2, OUTLINE);
    px(c, midX - 1, gy - 3, OUTLINE);
    px(c, midX, gy - 2, OUTLINE);
    px(c, midX + 1, gy - 2, OUTLINE);
    px(c, midX + 2, gy - 3, OUTLINE);
    px(c, midX + 3, gy - 2, OUTLINE);
    px(c, midX - 1, gy - 2, ribCol);
    px(c, midX + 2, gy - 2, ribCol);
    px(c, midX, gy - 1, ribCol);
    px(c, midX + 1, gy - 1, ribCol);
  }
  // Panettoni al cioccolato: cupola a fungo dorata sporgente, pirottino plissettato e uno con fetta mancante.
  function drawPanettone(gx, gy, sliced) {
    const pal = {
      k: OUTLINE,
      c: '#34170f', // cioccolato fondente / gocce
      C: '#542719', // glassa cioccolato
      h: '#854b35', // riflesso lucido glassa
      d: '#b86e28', // crosta cotta dorata
      D: '#e09a43', // crosta chiara cupola
      Y: '#ffe484', // mollica gialla soffice interna
      y: '#e8b648', // ombra mollica interna
      o: '#c48a2c', // angolo interno fetta
      p: '#69371e', // pirottino marrone
      P: '#874c2c', // piega chiara pirottino
      s: '#472212', // piega scura pirottino
    };
    const cutArt = [
      '....kkkkkkkk....',
      '..kkCchCCcCCkk..',
      '.kCchcCCCcCcCCk.',
      'kDCcCCddCCcdccDk',
      'kDDddDDkoYyykDDk',
      'kDddDDdkoYcYykdk',
      '.kdddddkoyYYykk.',
      '..kpPspkoYYcyk..',
      '..kpPspkoYcYYk..',
      '..kpPspkoYYyYk..',
      '..kpPspkoYcyYk..',
      '..kpPspkoYYcYk..',
      '..kpPspkoYcYYk..',
      '..kpPspkoYYYyk..',
      '...kpPskkkkkk...',
      '....kkkk........'
    ];
    const wholeArt = [
      '...kkkkkkk...',
      '.kkCchCCcCkk.',
      'kCchCccCCcCCk',
      'kDCcDdCDdCcDk',
      'kDDdDDDddDDDk',
      '.kdddddddddk.',
      '.kpPspPspPsk.',
      '.kpPspPspPsk.',
      '.kpPspPspPsk.',
      '.kpPspPspPsk.',
      '.kpPspPspPsk.',
      '..kpPspPspk..',
      '...kkkkkkk...'
    ];
    const art = sliced ? cutArt : wholeArt;
    const sw = sliced ? 10 : art[0].length - 4;
    rect(c, gx + 2, gy + art.length, sw, 1, '#170c0b');
    drawBitmap(c, gx, gy, art, pal);
  }
  drawBaseGift(7,  201, 13, 12, '#a82235', '#d9384e', '#f0cf65');
  if (ballet) {
    drawBaseGift(16, 201, 9, 12, '#236e42', '#39965c', '#e6394e');
    drawBaseGift(29,202,12,11,'#8e345e','#cb648b','#ffca72');
    rect(c,45,212,18,2,'#2c141f');
    // Panettone tagliato su un piatto davanti al camino.
    rect(c,140,229,19,2,'#4e1b30');
    rect(c,139,227,21,2,'#f1bc64');rect(c,140,226,19,2,'#fff0cc');
    drawPanettone(142,212,true);
  } else {
    drawBaseGift(18, 204, 10, 10, '#235e8c', '#3b82b8', '#f0e6d2');
    drawBaseGift(39, 200, 12, 13, '#236e42', '#39965c', '#e6394e');
    drawBaseGift(48, 204, 10, 10, '#b87d24', '#e3a83b', '#c42138');
  }
}

// =====================================================================
// 2. ANIMAZIONI AMBIENTALI (drawAmbientAnimations)
// =====================================================================
const TOTAL_PX = W * H;
const fireMap = new Uint8Array(TOTAL_PX);
const moonRayMap = new Uint8Array(TOTAL_PX);
const ceilingBulbLevel = new Uint8Array(CEILING_LIGHTS.length);
const treeBulbLevel = new Uint8Array(TREE_LIGHTS.length);
let starSparkleLevel = 0;

function drawAmbientAnimations(t) {
  drawAnimatedWindow(t);
  drawAnimatedTvAndClock(t);
  drawAnimatedFireplaceAndCandles(t);
  calze(ctx,t);
  const age=t-(state.ring??-Infinity);
  const offset=age<1?Math.round(3*Math.sin(age*20)*Math.exp(-2*age)):0;
  drawBitmap(ctx,144+offset,97,[
    '...kkk...','..kgwgk..','.kgwggdk.','.kgwggdk.','kggggggdk','kwwgggggk','kkkkkkkkk','...kgk...'
  ],{k:OUTLINE,g:'#ffbf31',w:'#fff4b6',d:'#cd682d'});
  drawAnimatedLights(t);
  drawRoomParticles(t);
}

function drawAnimatedWindow(t) {
  const setWinPx = (x, y, col) => {
    x |= 0; y |= 0;
    if (x < 71 || x > 108 || y < 67 || y > 149) return;
    if (x === 89 || x === 90 || y === 107 || y === 108) return;
    const cw = getCurtainWidth(y);
    if (x < 64 + cw || x > 115 - cw) return;
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  };

  // 7 stelle scintillanti
  const stars = [
    [75, 73, 0.2], [82, 80, 1.4], [86, 71, 2.5],
    [93, 76, 0.9], [95, 89, 2.1], [77, 92, 1.7], [105, 89, 0.5]
  ];
  for (const [sx, sy, ph] of stars) {
    const pulse = Math.sin(t * 2.5 + ph);
    if (pulse > 0.6) {
      setWinPx(sx, sy, '#ffffff');
      setWinPx(sx - 1, sy, '#7b94bd');
      setWinPx(sx + 1, sy, '#7b94bd');
    } else if (pulse > -0.4) {
      setWinPx(sx, sy, '#b4c9e8');
    }
  }

  // Stella cadente diagonale nel cielo superiore (y < 116) ogni 11s
  const shootCycle = state.skyStart==null?t%11:(t-state.skyStart+10.25)%11;
  if (shootCycle < 1.25) {
    const u = shootCycle / 1.25;
    const hx = 73 + u * 33;
    const hy = 70 + u * 26;
    if (hy < 116) {
      setWinPx(Math.round(hx), Math.round(hy), '#ffffff');
    }
    for(const d of [-1,1]){
      setWinPx(Math.round(hx)+d,Math.round(hy),'#ffe289');
      setWinPx(Math.round(hx),Math.round(hy)+d,'#fff2bb');
    }
    const trailCols=['#fffad1','#ffe682','#ffd36c','#ed9d59','#bd7067','#875988','#595184','#3a4571'];
    for (let k = 1; k <= trailCols.length; k++) {
      const tx = Math.round(hx - k * 1.15);
      const ty = Math.round(hy - k * 0.9);
      if (ty < 116) {
        setWinPx(tx, ty, trailCols[k - 1]);
      }
    }
  }

  // Slitta occasionale ogni 18s (visibile 5.5s) + scia dorata
  const sleighCycle = t % 18;
  if (sleighCycle < 5.5) {
    const sx = Math.round(69 + (sleighCycle / 5.5) * 44);
    const sy = Math.round(82 + Math.sin(sleighCycle * 2.2) * 1.5);
    for (let k = 1; k <= 6; k++) {
      const twinkle = Math.sin(t * 14 + k * 1.9);
      if (twinkle > -0.25) {
        const dx = sx - k * 2 + (k % 2);
        const dy = sy + Math.round(Math.sin(t * 9 + k * 2.3));
        const dustCol = twinkle > 0.55 ? '#fff3b0' : (k <= 3 ? '#ffd242' : '#c98f28');
        setWinPx(dx, dy, dustCol);
      }
    }
    setWinPx(sx, sy, '#192647');
    setWinPx(sx + 1, sy, '#192647');
    setWinPx(sx + 1, sy - 1, '#8c2b3d');
    setWinPx(sx + 3, sy, '#2c3d66');
    setWinPx(sx + 5, sy - 1, '#2c3d66');
    setWinPx(sx + 6, sy - 1, '#c94a4a');
  }

  if(!ballet){
    for(let j=0;j<12;j++){
      const sx=71+Math.floor((j*11+t*4)%37),sy=127+(j*7)%21;
      setWinPx(sx,sy,'#8dcad8');setWinPx(sx+1,sy,'#c5f8ff');
    }
  }
  // Fumo dal comignolo casetta (7 sbuffi sfalsati con dissolvenza a scacchiera)
  if(ballet)for (let i = 0; i < 7; i++) {
    const age = ((t * 0.75 + i * (1.8 / 7)) % 1.8) / 1.8;
    const fx = Math.round(83 + Math.sin(age * 4.5 + i * 1.1) * 1.4 + age * 2.5);
    const fy = Math.round(126 - age * 13);
    if (age > 0.62 && (((fx + fy + Math.floor(t * 6)) & 1) === 1)) continue;
    const col = age < 0.35 ? '#d4e2f5' : age < 0.7 ? '#9cb2d1' : '#657999';
    setWinPx(fx, fy, col);
  }

  // 54 fiocchi di neve su 3 livelli di parallasse + raffica condivisa
  const gust = Math.sin(t * 0.45);
  for (const sf of SNOWFLAKES) {
    const y = 67 + ((sf.y0 - 67 + t * sf.speed) % 83);
    const rawX = sf.x0 + Math.sin(t * 1.5 + sf.phase) * sf.sway + gust * (sf.layer * 2.2);
    const x = 71 + (((Math.round(rawX) - 71) % 38 + 38) % 38);
    setWinPx(x, y, sf.color);
    if (sf.layer === 2 && Math.abs(gust) > 0.65 && Math.sin(t * 9 + sf.phase) > 0.78) {
      setWinPx(x + (gust >= 0 ? -1 : 1), y, '#b8d4f2');
    }
  }

  // Sottili riflessi intermittenti di brina sugli angoli inferiori
  if (Math.sin(t * 2.3) > 0.78) setWinPx(73, 148, '#ffffff');
  if (Math.sin(t * 2.7 + 2.1) > 0.8) setWinPx(106, 148, '#ffffff');
}

// Piccolo veliero e cappello di paglia si alternano sulla TV di JJ.
const vela={k:'#211631',r:'#ed3c3b',w:'#fff4d8',o:'#d98740',y:'#ffdf77',s:'#f5ad6a'};
const barca=['.....krrr....','.....k.......','...wwkwwo....','..wwwkwwwo...','..rrrkrrro...','.wwwwkwwww...','.....k.......','koooooooooook','.koykkykkyok.','..kkkkkkkkk..'];
const paglia=['....yyyyy....','...yyssooo...','..yysssssso..','..yssssssso..','..rrrrrrrrr..','..rrrrrrrrr..','oyyyyyyyyyyyo','.ooooooooooo.'];
function drawTvMare(t,sx,sy,sw,sh){
  const u=t%6;
  if(u<4.2){
    rect(ctx,sx,sy,sw,10,'#359fdb');
    rect(ctx,sx,sy+7,sw,3,'#ffa45e');
    rect(ctx,sx,sy+10,sw,4,'#0c498e');
    rect(ctx,sx+13,sy+3,4,4,'#ffe493');
    drawBitmap(ctx,sx+1+Math.floor(u*.8),sy+1+Math.round(.7*Math.sin(t*4)),barca,vela);
    for(let i=0;i<6;i++)rect(ctx,sx+Math.floor((i*5+t*6)%17),sy+11+i%3,2,1,i%2?'#75e0ed':'#ebffff');
  }else{
    rect(ctx,sx,sy,sw,sh,'#13223c');
    drawBitmap(ctx,sx+3,sy+3+Math.round(.6*Math.sin(t*5)),paglia,vela);
    for(let i=0;i<3;i++)px(ctx,sx+2+i*6,sy+1+Math.round(Math.sin(6*t+i)),'#fff5b4');
  }
}

function drawTvBarbiePrincesses(t, sx, sy, sw, sh) {
  // Padiglione stellato incantato (viola reale + archi dorati)
  rect(ctx, sx, sy, sw, 9, '#23103b');
  rect(ctx, sx, sy + 7, sw, 2, '#3b1959');
  // Colonne laterali del padiglione
  rect(ctx, sx, sy, 1, 9, '#8c6130');
  rect(ctx, sx + sw - 1, sy, 1, 9, '#8c6130');
  px(ctx, sx + 3, sy + 1, '#ffe89e');
  px(ctx, sx + 14, sy + 2, '#ffe89e');

  // Pavimento magico luminoso (piastrelle rosa/oro che pulsano a ritmo)
  rect(ctx, sx, sy + 9, sw, 5, '#42143d');
  const tileWave = Math.floor(t * 4) % 3;
  for (let tx = 0; tx < sw; tx += 3) {
    const lit = ((tx / 3) | 0) % 3 === tileWave;
    rect(ctx, sx + tx, sy + 10, 2, 1, lit ? '#ffd24d' : '#7a2566');
    rect(ctx, sx + tx + 1, sy + 12, 2, 1, !lit ? '#ff6eb8' : '#5e1a4f');
  }

  // Sorelle danzanti ai lati (abiti pastello che ondeggiano in cerchio)
  const swayL = Math.round(Math.sin(t * 4.5));
  const swayR = Math.round(Math.sin(t * 4.5 + 1.6));
  const miniPrincess = [
    '.1.',
    '.2.',
    '333',
    '343',
    '333'
  ];
  // Principessa sinistra (lavanda)
  drawBitmap(ctx, sx + 2 + swayL, sy + 5, miniPrincess, {
    '1': '#ffe055', '2': '#ffd2b3', '3': '#a86bff', '4': '#e2b8ff'
  });
  // Principessa destra (azzurro cielo)
  drawBitmap(ctx, sx + 13 + swayR, sy + 5, miniPrincess, {
    '1': '#8c4c27', '2': '#ffd2b3', '3': '#52b8ff', '4': '#b8e4ff'
  });
  // Accenno di terza sorella sullo sfondo (verde menta)
  px(ctx, sx + 5 - swayL, sy + 5, '#ffe055');
  rect(ctx, sx + 4 - swayL, sy + 6, 3, 2, '#48dba8');

  // Genevieve (Barbie) al centro: piroetta con abito rosa/oro che si allarga
  const spinWide = Math.sin(t * 6.0) > 0;
  const bob = Math.sin(t * 9.0) > 0.3 ? -1 : 0;
  const gx = sx + 6;
  const gy = sy + 2 + bob;
  const barbieWide = [
    '..1..',
    '.222.',
    '..3..',
    '.454.',
    '.444.',
    '44544',
    '45454',
    '44444'
  ];
  const barbieSpin = [
    '..1..',
    '.222.',
    '..3..',
    '.454.',
    '..4..',
    '.454.',
    '.444.',
    '.454.'
  ];
  drawBitmap(ctx, gx, gy, spinWide ? barbieWide : barbieSpin, {
    '1': '#fff29c', // tiara oro
    '2': '#ffe04d', // chioma bionda
    '3': '#ffd2b3', // viso
    '4': '#ff4d9e', // abito rosa Barbie
    '5': '#ff9ed0'  // riflessi abito / cintura
  });

  // Scintille magiche danzanti intorno alle principesse
  const sp1 = Math.floor(t * 7) % 4;
  px(ctx, sx + 4 + sp1, sy + 3, '#fff5b8');
  px(ctx, sx + 13 - sp1, sy + 3, '#ff9ce0');
}

const CLOCK_DIGITS = {
  '0': ['111','1.1','1.1','1.1','111'],
  '1': ['..1','..1','..1','..1','..1'],
  '2': ['111','..1','111','1..','111'],
  '3': ['111','..1','111','..1','111'],
  '4': ['1.1','1.1','111','..1','..1'],
  '5': ['111','1..','111','..1','111'],
  '6': ['111','1..','111','1.1','111'],
  '7': ['111','..1','..1','..1','..1'],
  '8': ['111','1.1','111','1.1','111'],
  '9': ['111','1.1','111','..1','111']
};

function drawAnimatedTvAndClock(t) {
  // Orologio digitale verde sincronizzato con l'ora del dispositivo (17x5 px in x=81..97, y=190..194)
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const colonOn = now.getMilliseconds() < 500;
  rect(ctx, 81, 190, 17, 5, '#06120b');
  const xs = [81, 85, 91, 95];
  const chars = [hh[0], hh[1], mm[0], mm[1]];
  for (let i = 0; i < 4; i++) {
    drawBitmap(ctx, xs[i], 190, CLOCK_DIGITS[chars[i]], { '1': '#3eff74' });
  }
  const colCol = colonOn ? '#3eff74' : '#0a2914';
  px(ctx, 89, 191, colCol);
  px(ctx, 89, 193, colCol);

  if(ballet){
  // 3 micro-LED console sotto la TV
  const led1 = Math.floor(t * 1.5) % 4 !== 0 ? '#3eff74' : '#13401f';
  const led2 = Math.floor(t * 4.0) % 2 === 0 ? '#ffb833' : '#4a330c';
  px(ctx, 92, 202, led1);
  px(ctx, 94, 202, led2);
  px(ctx, 96, 202, '#ff3b4e');

  }
  // Schermo TV CRT 18x14 px (x = 79..96, y = 167..180)
  const sx = 79, sy = 167, sw = 18, sh = 14;
  if(!ballet){
    if(state.game){
      rect(ctx,81,201,15,1,'#30bfff');
      rect(ctx,82,201,6,1,'#c7ffff');
      px(ctx,98,202,'#29ffbb');
    }
    for(const [i,x,y,color] of [[0,129,219,'#1dbaff'],[1,144,224,'#ff497b']]){
      if(!state.pads?.[i])continue;
      rect(ctx,x+4,y+1,5,2,color);
      rect(ctx,x+5,y+1,3,1,'#ffffff');
      for(const d of [4,8])rect(ctx,x+d,y+2,1,3,color);
    }
  }
  if(state.game)ctx.drawImage(state.screen,sx,sy,sw,sh);
  else if(state.channel)programma(ctx,ballet,state.channel,t-state.tune);
  else if(ballet)drawTvBarbiePrincesses(t,sx,sy,sw,sh);
  else drawTvMare(t,sx,sy,sw,sh);

  // Riflesso vetro 2px in alto a sinistra (scanline applicate in drawLightingAndDitherOverlay)
  px(ctx, sx + 1, sy + 1, '#9eb4cf');
  px(ctx, sx + 2, sy + 1, '#9eb4cf');
}

function drawAnimatedFireplaceAndCandles(t) {
  // Braci pulsanti sui ceppi (y = 206..208) + carboni extra
  const glowPulse = Math.floor((Math.sin(t * 5) + 1) * 1.5);
  const emberCols = ['#a82814', '#e8521a', '#ff9924', '#ffcf4d'];
  const emberCol = emberCols[Math.min(3, glowPulse)];
  rect(ctx, 141, 206, 4, 1, emberCol);
  rect(ctx, 149, 207, 4, 1, emberCol);
  rect(ctx, 145, 208, 3, 1, '#ff731a');
  px(ctx, 140, 207, Math.sin(t * 6.5) > 0 ? '#ff9924' : '#a82814');
  px(ctx, 154, 206, Math.sin(t * 7.2 + 1.4) > 0.1 ? '#ffcf4d' : '#c9381c');
  px(ctx, 144, 206, Math.sin(t * 8.1 + 2.5) > 0.2 ? '#fff4b3' : '#e8521a');
  // 2 braci spente/fioche a terra sotto la griglia (y = 210)
  px(ctx, 145, 210, Math.sin(t * 3.8) > 0.15 ? '#b83516' : '#5e180e');
  px(ctx, 151, 210, Math.sin(t * 4.4 + 2.0) > 0.15 ? '#c94518' : '#691c10');

  // Fiamme stratificate organiche (centro x = 148, base y = 206)
  for (let dx = -9; dx <= 9; dx++) {
    const nx = dx / 9;
    const envelope = 1 - nx * nx;
    const wave = Math.sin(t * 11 + dx * 0.6) * 2.2 + Math.cos(t * 17 - dx * 0.85) * 1.5;
    const h = Math.max(0, Math.round(envelope * 15 + wave * envelope));
    const x = 148 + dx;

    for (let dy = 0; dy < h; dy++) {
      const y = 206 - dy;
      if (!isFirebox(x, y)) continue;
      const u = dy / Math.max(1, h);
      let col = '#d9281c';
      if (dy <= 2 && Math.abs(dx) <= 2 && Math.sin(t * 23 + dx * 1.7 + dy) > 0.15) {
        col = '#ffffff';
      } else if (u < 0.28 && Math.abs(dx) < 4) {
        col = '#fff5ad';
      } else if (u < 0.52 && Math.abs(dx) < 6) {
        col = '#ffd042';
      } else if (u < 0.78) {
        col = '#ff731a';
      }
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  // 4 lingue di fuoco staccate in alto dentro isFirebox
  for (let i = 0; i < 4; i++) {
    const cycle = ((t * 1.6 + i * 0.37) % 1.0);
    const lx = 141 + i * 4 + Math.round(Math.sin(t * 9 + i * 2.1) * 1.6);
    const ly = Math.round(193 - cycle * 9);
    if (isFirebox(lx, ly)) px(ctx, lx, ly, cycle < 0.5 ? '#ff8a24' : '#d9281c');
    if (cycle < 0.75 && isFirebox(lx, ly + 1)) px(ctx, lx, ly + 1, '#ffd042');
  }

  // 6 volute di calore/fuliggine vicino all'arco superiore (y = 181..194, dropout a scacchiera)
  for (let i = 0; i < 6; i++) {
    const wAge = ((t * 0.9 + i * 0.27) % 1.0);
    const wx = Math.round(139 + i * 3.5 + Math.sin(t * 4.5 + i * 1.7) * 2.0);
    const wy = Math.round(194 - wAge * 13);
    if (wy >= 181 && wy <= 194 && isFirebox(wx, wy)) {
      if (((wx + wy + Math.floor(t * 8)) & 1) === 0) {
        px(ctx, wx, wy, wAge < 0.45 ? '#702916' : '#3d1712');
      }
    }
  }

  // 26 scintille turbolente ascendenti dentro il focolare
  for (const sp of SPARKS) {
    const cycle = (t * sp.speed + sp.phase * 10) % 28;
    const sy = Math.round(205 - cycle);
    const sx = Math.round(sp.x0 + Math.sin(t * sp.freq + sp.phase) * sp.wobble + Math.cos(t * 9.3 + sp.phase) * 0.6);
    if (isFirebox(sx, sy)) {
      const col = cycle < 9 ? '#fff4b3' : cycle < 18 ? '#ff9924' : '#c9341a';
      px(ctx, sx, sy, col);
      if (sp.tail && cycle < 14 && isFirebox(sx, sy + 1)) {
        px(ctx, sx, sy + 1, cycle < 7 ? '#ff7b1a' : '#b83214');
      }
    }
  }

}

function drawAnimatedLights(t) {
  for (let i = 0; i < CEILING_LIGHTS.length; i++) {
    const b = CEILING_LIGHTS[i];
    const wave = Math.sin(t * 2.4 + b.phase);
    const intensity = wave > 0.35 ? 3 : wave > -0.35 ? 2 : 1;
    ceilingBulbLevel[i] = intensity;
    drawLightCluster(ctx, b.x, b.y, b.core, b.arm, intensity);
  }

  for (let i = 0; i < TREE_LIGHTS.length; i++) {
    const tl = lamp(i);
    const wave = Math.sin(t * 3.0 + tl.p);
    const intensity = wave > 0.65 ? 3 : wave > -0.3 ? 2 : 1;
    treeBulbLevel[i] = intensity;
    if(state.lights){
      rect(ctx,tl.x-1,tl.y-1,3,3,tl.c);
      drawLightCluster(ctx,tl.x,tl.y,tl.w,tl.c,3);
    }else drawLightCluster(ctx,tl.x,tl.y,tl.w,tl.c,intensity);
  }

  // Riflessi speculari 1px lungo i 3 festoni dorati dell'albero
  for (let gi = 0; gi < TREE_GARLANDS.length; gi++) {
    const g = TREE_GARLANDS[gi];
    if(state.lights)for(let x=g.x0;x<=g.x1;x++){
      const q=(x-g.x0)/(g.x1-g.x0),y=Math.round(g.y+4*g.sag*q*(1-q));
      const band=state.lights===4?Math.round(q*(rainbow.length-1)):gi;
      rect(ctx,x,y,1,2,lamp(band).c);
      if((x-g.x0)%5===0)drawLightCluster(ctx,x,y+1,'#fffada',lamp(state.lights===4?band:gi+1).c,2);
    }
    for (let k = 0; k < 2; k++) {
      const u = (t * 0.32 + gi * 0.31 + k * 0.5) % 1.0;
      const gx = Math.round(g.x0 + (g.x1 - g.x0) * u);
      const gy = Math.round(g.y + 4 * g.sag * u * (1 - u));
      px(ctx, gx, gy, (k === 0) ? '#ffffff' : '#fff8cc');
    }
  }

  // Scintillio stella in cima (32, 106)
  const starWave = Math.sin(t * 3.6);
  starSparkleLevel = starWave > 0.72 ? 3 : (starWave > 0.20 ? 2 : (starWave > -0.25 ? 1 : 0));
  if (starSparkleLevel > 0) {
    drawLightCluster(ctx, 32, 106, '#ffffff', '#ffe875', starSparkleLevel);
  }
}

function drawRoomParticles(t) {
  // 42 granelli di polvere tintati per zona luminosa
  for (const m of DUST_MOTES) {
    const mx = Math.round(m.x0 + Math.sin(t * m.fx + m.pxPhase) * m.rx);
    const my = Math.round(m.y0 + Math.cos(t * m.fy + m.pyPhase) * m.ry);
    if (mx < 4 || mx >= W - 4 || my < SAFE_TOP_Y + 2 || my > SAFE_BOTTOM_Y - 2) continue;

    const tw = Math.sin(t * m.twinkleFreq + m.twinklePhase);
    const idx = my * W + mx;
    let col = null;

    if (fireMap[idx] > 70) {
      if (tw >= -0.45) col = tw > 0.4 ? '#ffe5a3' : '#ffb85c';
    } else if (moonRayMap[idx] > 40) {
      if (tw >= -0.45) col = tw > 0.4 ? '#b8ddff' : '#7fb2e6';
    } else if (mx >= 6 && mx <= 60 && my >= 102 && my <= 204) {
      if (tw >= -0.4) col = m.altTint ? '#b6f5cf' : '#fff2ba';
    } else if (mx >= 66 && mx <= 112 && my >= 156 && my <= 210) {
      if (tw >= -0.25) col = '#a8e8ff';
    } else if (tw > 0.86) {
      col = '#5e3a46';
    }

    if (col) px(ctx, mx, my, col);
  }

  // 14 luccichii sull'albero: spento -> puntino 1px -> croce + (intensity = 2)
  for (const sp of TREE_SPARKLES) {
    const u = ((t + sp.phase) % sp.period) / sp.period;
    if (u < 0.74) continue;
    const intensity = (u >= 0.80 && u < 0.94) ? 2 : 1;
    drawLightCluster(ctx, sp.x, sp.y, '#ffffff', sp.armCol, intensity);
  }

  // 20 braci calde che sfuggono dal camino nella stanza (y = 34..286)
  for (let i = 0; i < ROOM_EMBERS.length; i++) {
    const em = ROOM_EMBERS[i];
    const ageT = (t + em.phase * 1.3) % em.life;
    const u = ageT / em.life;
    if (u > 0.86 && ((Math.floor(t * 16) + i) & 1) === 1) continue;

    const ex = Math.round(em.x0 + em.vx * ageT + Math.sin(ageT * em.swirlFreq + em.phase) * em.swirl);
    const ey = Math.round(em.y0 - em.vy * ageT + Math.cos(ageT * (em.swirlFreq * 0.8) + em.phase) * (em.swirl * 0.45));
    if (ex < 2 || ex >= W - 2 || ey < 34 || ey > 286) continue;

    const col = u < 0.18 ? '#fff7c4' : (u < 0.45 ? '#ffc947' : (u < 0.74 ? '#ff7b24' : '#c9381c'));
    px(ctx, ex, ey, col);
  }
}

// =====================================================================
// 3. PERSONAGGI / SPRITE ANIMATI, TIMELINE SCENE & EMOTE
// =====================================================================
const placeholderMask = new Uint8Array(TOTAL_PX);
function drawGroundShadow(cx, shadowY, rx) {
  cx |= 0;
  shadowY |= 0;
  rx |= 0;
  if (rx <= 0) return;
  for (let sy = -2; sy <= 2; sy++) {
    for (let sx = -rx; sx <= rx; sx++) {
      if ((sx * sx) / (rx * rx) + (sy * sy) / 5 <= 1) {
        if (((sx + sy) & 1) === 0 || Math.abs(sy) <= 1) {
          px(ctx, cx + sx, shadowY + sy, '#17080d');
        }
      }
    }
  }
}

// 4. POST-PROCESSING PURO PIXEL, LUCI & BAYER DITHER (drawLightingAndDitherOverlay)
// =====================================================================
const tvMap = new Uint8Array(TOTAL_PX);
const vignetteMap = new Uint8Array(TOTAL_PX);
const bloomR = new Int16Array(TOTAL_PX);
const bloomG = new Int16Array(TOTAL_PX);
const bloomB = new Int16Array(TOTAL_PX);

// Kernel sparso croce + diamante + lieve streak orizzontale anamorfico (dx=-4..4, dy=-3..3)
const BK_LEN = 27;
const BK_DX = new Int8Array([0, -1, 0, 1, -2, -1, 0, 1, 2, -4, -3, -2, -1, 0, 1, 2, 3, 4, -2, -1, 0, 1, 2, -1, 0, 1, 0]);
const BK_DY = new Int8Array([-3, -2, -2, -2, -1, -1, -1, -1, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 2, 3]);
const BK_W = new Uint8Array([1, 1, 2, 1, 1, 3, 5, 3, 1, 1, 2, 4, 6, 2, 6, 4, 2, 1, 1, 3, 5, 3, 1, 1, 2, 1, 1]);

{

  for (let y = 0; y < H; y++) {
    const rowOff = y * W;
    const inWinY = (y >= 67 && y <= 149);
    const inTvY = (y >= 167 && y <= 180);

    for (let x = 0; x < W; x++) {
      const i = rowOff + x;
      const inWinGlass = inWinY && x >= 71 && x <= 108;
      const inTvGlass = inTvY && x >= 79 && x <= 96;

      // 1) fireMap: ampio rimbalzo ellittico caldo da (148, 204), raggio ~128 px, smorzato sopra y = 162
      let fVal = 0;
      const dx = x - 148;
      const dy = y - 204;
      const ex = dx * 0.80;
      const ey = dy > 0 ? dy * 0.78 : dy * 1.38;
      const dist = Math.sqrt(ex * ex + ey * ey);
      if (dist < 128) {
        let raw = (1 - dist / 128) * 255;
        if (y < 162) {
          const damp = Math.max(0, 1 - (162 - y) / 18);
          raw *= damp * damp;
        }
        fVal = Math.max(0, Math.min(255, Math.round(raw)));
      }
      fireMap[i] = fVal;

      // 2) moonRayMap: 2 fasci diagonali di luce lunare dai vetri (72..107, 68..149) fino a y = 268
      let mVal = 0;
      if (!inWinGlass && !inTvGlass && y >= 68 && y <= 268) {
        const srcX = x - (y - 68) * -0.26;
        if (srcX > 70 && srcX < 109) {
          const edgeL = Math.min(1, (srcX - 70) / 5);
          const edgeR = Math.min(1, (109 - srcX) / 5);
          const latMask = Math.max(0, Math.min(edgeL, edgeR));
          const mDist = Math.abs(srcX - 89.5);
          const mullion = mDist < 1.0 ? 0.16 : (mDist < 2.8 ? 0.16 + 0.84 * ((mDist - 1.0) / 1.8) : 1.0);
          const topFade = Math.min(1, (y - 68) / 20);
          const vFalloff = y <= 140 ? 1.0 : Math.max(0, 1 - (y - 140) / 128);
          mVal = Math.round(latMask * mullion * topFade * vFalloff * 185);
        }
      }
      moonRayMap[i] = mVal;

      // 4) tvMap: riverbero CRT attorno a (88, 174), raggio ~38 px, piu' forte verso il basso, zero nel vetro
      let tVal = 0;
      if (!inTvGlass) {
        const tdx = x - 88;
        const tdy = y - 174;
        const tex = tdx * 0.92;
        const tey = tdy > 0 ? tdy * 0.78 : tdy * 1.15;
        const tdist = Math.sqrt(tex * tex + tey * tey);
        if (tdist < 38) {
          const tn = 1 - tdist / 38;
          const downBoost = tdy > 6 ? 1.18 : 1.0;
          tVal = Math.min(255, Math.round(tn * (0.45 + 0.55 * tn) * 220 * downBoost));
        }
      }
      tvMap[i] = tVal;

      // 5) vignetteMap: 4 bande OLED verso #060408 (top y<32, bottom y>284, angoli ellittici)
      const vTop = y < 32 ? (32 - y) / 32 : 0;
      const vBot = y > 284 ? (y - 284) / (H - 1 - 284) : 0;
      const nx = (x - 89.5) / 90;
      const ny = (y - 159.5) / 160;
      const er = Math.sqrt(nx * nx + ny * ny);
      const vCorner = er > 0.92 ? Math.min(1, (er - 0.92) / 0.58) * 0.65 : 0;
      const v = Math.max(vTop, vBot, vCorner);
      vignetteMap[i] = Math.round(Math.min(1, v) * 255);
    }
  }
}

function stampDiamondPool(cx, cy, radius, cr, cg, cb, strength) {
  if (strength <= 0) return;
  const minY = Math.max(0, cy - radius);
  const maxY = Math.min(H - 1, cy + radius);
  const minX = Math.max(0, cx - radius);
  const maxX = Math.min(W - 1, cx + radius);
  const invR = 1 / (radius + 1);
  for (let y = minY; y <= maxY; y++) {
    const ady = Math.abs(y - cy);
    const rowOff = y * W;
    const bRow = BAYER_4X4[y & 3];
    for (let x = minX; x <= maxX; x++) {
      const md = Math.abs(x - cx) + ady;
      if (md > radius) continue;
      const falloff = 1 - md * invR;
      const bMod = (falloff * falloff * 16 > bRow[x & 3]) ? 1.0 : 0.45;
      const w4 = falloff * strength * bMod * 4.0;
      const idx = rowOff + x;
      bloomR[idx] += (cr * w4 + 0.5) | 0;
      bloomG[idx] += (cg * w4 + 0.5) | 0;
      bloomB[idx] += (cb * w4 + 0.5) | 0;
    }
  }
}

function drawLightingAndDitherOverlay(t) {
  // a) Leggi framebuffer e azzera buffer bloom preallocati
  const img = ctx.getImageData(0, 0, W, H);
  const data = img.data;
  bloomR.fill(0);
  bloomG.fill(0);
  bloomB.fill(0);

  // b) Media cromatica live dello schermo TV CRT (x = 79..96, y = 167..180 -> 252 px)
  let tvSumR = 0, tvSumG = 0, tvSumB = 0;
  for (let y = 167; y <= 180; y++) {
    let p = (y * W + 79) << 2;
    for (let x = 79; x <= 96; x++) {
      tvSumR += data[p];
      tvSumG += data[p + 1];
      tvSumB += data[p + 2];
      p += 4;
    }
  }
  const tvAvgR = (tvSumR / 252) | 0;
  const tvAvgG = (tvSumG / 252) | 0;
  const tvAvgB = (tvSumB / 252) | 0;

  // c) Pozze colorate a diamante Bayer-dithered per lucine soffitto, albero e stella
  for (let i = 0; i < CEILING_LIGHTS.length; i++) {
    const b = CEILING_LIGHTS[i];
    const lvl = ceilingBulbLevel[i];
    const rad = lvl >= 3 ? 4 : 3;
    const str = lvl === 3 ? 0.19 : (lvl === 2 ? 0.12 : 0.06);
    stampDiamondPool(b.x, b.y, rad, b.rgb[0], b.rgb[1], b.rgb[2], str);
  }
  for (let i = 0; i < TREE_LIGHTS.length; i++) {
    const tl = lamp(i);
    const lvl = treeBulbLevel[i];
    const rad = lvl >= 3 ? 4 : 3;
    const str = lvl === 3 ? 0.17 : (lvl === 2 ? 0.11 : 0.06);
    stampDiamondPool(tl.x,tl.y,state.lights?9:rad,...tl.rgb,state.lights?.25+str:str);
  }
  stampDiamondPool(32, 106, 7, 255, 218, 96, 0.09 + starSparkleLevel * 0.07);

  if(state.game)stampDiamondPool(88,201,10,26,125,255,.42);
  if(state.pads?.[0])stampDiamondPool(135,221,8,24,152,255,.52);
  if(state.pads?.[1])stampDiamondPool(150,226,8,255,42,113,.52);

  // d) Estrazione emissiva bright-pass sparsa (>176) + scatter kernel croce/diamante/streak
  for (let y = 0; y < H; y++) {
    const rowOff = y * W;
    const inClockY = (y >= 189 && y <= 195);
    const inWinY = (y >= 67 && y <= 149);
    for (let x = 0; x < W; x++) {
      const idx = rowOff + x;
      if (placeholderMask[idx] === 1) continue;
      const p = idx << 2;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const maxC = r > g ? (r > b ? r : b) : (g > b ? g : b);
      if (maxC <= 176) continue;
      const luma = (r * 77 + g * 150 + b * 29) >> 8;
      const score = (luma + maxC) >> 1;
      const excess = score - 176;
      if (excess <= 0) continue;

      let energy = (excess * excess) / 79;
      if (inClockY && x >= 81 && x <= 97) {
        energy *= 0.42;
      } else if (inWinY && x >= 71 && x <= 108) {
        energy *= 0.55;
      }
      const er4 = r * energy * 0.00022;
      const eg4 = g * energy * 0.00022;
      const eb4 = b * energy * 0.00022;
      if (er4 < 0.25 && eg4 < 0.25 && eb4 < 0.25) continue;

      for (let k = 0; k < BK_LEN; k++) {
        const nx = x + BK_DX[k];
        const ny = y + BK_DY[k];
        if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
        const kw = BK_W[k];
        const nIdx = ny * W + nx;
        bloomR[nIdx] += (er4 * kw + 0.5) | 0;
        bloomG[nIdx] += (eg4 * kw + 0.5) | 0;
        bloomB[nIdx] += (eb4 * kw + 0.5) | 0;
      }
    }
  }

  // Parametri temporali del frame (tutti discreti/quantizzati)
  const cloudMod = Math.max(0.55, Math.min(1.05, 0.78 + 0.22 * Math.sin(t * 0.37) + 0.10 * Math.cos(t * 0.21 + 1.4)));
  const rawFire = 0.78 + 0.16 * Math.sin(t * 7.3) + 0.08 * Math.cos(t * 13.1) + 0.05 * Math.sin(t * 19.7);
  const firePulse = Math.round(Math.max(0.5, Math.min(1.125, rawFire)) * 8) / 8;
  const fireJitterX = Math.max(-2, Math.min(2, Math.round(Math.sin(t * 9.4) * 1.3 + Math.cos(t * 15.2) * 0.9)));
  const fireHueDelta = (firePulse - 0.875) * 2.0;
  const fireStepR = 11;
  const fireStepG = Math.round(5.0 + fireHueDelta * 2.2);
  const fireStepB = Math.round(-1.5 + fireHueDelta * 1.0);
  const crtScanY = 167 + (Math.floor(((t % 3.2) / 3.2) * 14) % 14);

  // f) Passata composita unica finale con soglia BAYER_4X4
  for (let y = 0; y < H; y++) {
    const bayerRow = BAYER_4X4[y & 3];
    const rowOff = y * W;
    const inTvY = (y >= 167 && y <= 180);
    const isTvScanRow = inTvY && ((y & 1) === 0);
    const isTvRefreshRow = (y === crtScanY);

    for (let x = 0; x < W; x++) {
      const idx = rowOff + x;
      const p = idx << 2;
      const threshold = bayerRow[x & 3];
      const masked = placeholderMask[idx] === 1;

      let r = data[p];
      let g = data[p + 1];
      let b = data[p + 2];

      // 1) Schermo CRT: scanline righe pari, triade fosfori x%3, barra refresh 3.2s
      const inTv = inTvY && x >= 79 && x <= 96;
      if (inTv) {
        if (isTvScanRow) {
          r = (r * 194) >> 8;
          g = (g * 194) >> 8;
          b = (b * 194) >> 8;
        }
        const triad = x % 3;
        if (triad === 0) {
          r = r + 7 < 255 ? r + 7 : 255;
          g = g > 2 ? g - 2 : 0;
        } else if (triad === 1) {
          g = g + 7 < 255 ? g + 7 : 255;
          b = b > 2 ? b - 2 : 0;
        } else {
          b = b + 7 < 255 ? b + 7 : 255;
          r = r > 2 ? r - 2 : 0;
        }
        if (isTvRefreshRow) {
          r = r + 20 < 255 ? r + 20 : 255;
          g = g + 20 < 255 ? g + 20 : 255;
          b = b + 20 < 255 ? b + 20 : 255;
        }
      }

      // 3) Fasci diagonali di luce lunare a 2 bande Bayer modulati dalle nuvole
      const mBase = moonRayMap[idx];
      if (mBase > 0) {
        const mScaled = (mBase / 255) * cloudMod * 2.0;
        const mBand = mScaled | 0;
        const mFrac = (mScaled - mBand) * 16;
        const mLevel = mBand + (mFrac > threshold ? 1 : 0);
        if (mLevel > 0) {
          const shift = masked ? 1 : 0;
          r += (mLevel * 6) >> shift;
          g += (mLevel * 12) >> shift;
          b += (mLevel * 23) >> shift;
        }
      }

      // 4) Riverbero live CRT a 2 bande Bayer (~22% forza)
      const tBase = tvMap[idx];
      if (tBase > 0) {
        const tScaled = (tBase / 255) * 2.0;
        const tBand = tScaled | 0;
        const tFrac = (tScaled - tBand) * 16;
        const tLevel = tBand + (tFrac > threshold ? 1 : 0);
        if (tLevel > 0) {
          const mul = masked ? 14 : 28;
          r += (tvAvgR * tLevel * mul) >> 8;
          g += (tvAvgG * tLevel * mul) >> 8;
          b += (tvAvgB * tLevel * mul) >> 8;
        }
      }

      // 5) Rimbalzo camino a 5 bande Bayer con jitter orizzontale, hue-shift e glint metallico
      if (!inTv) {
        let fx = x + fireJitterX;
        if (fx < 0) fx = 0;
        else if (fx >= W) fx = W - 1;
        const fBase = fireMap[rowOff + fx];
        if (fBase > 0) {
          const fScaled = (fBase / 255) * firePulse * 5.0;
          const fBand = fScaled | 0;
          const fFrac = (fScaled - fBand) * 16;
          const fLevel = fBand + (fFrac > threshold ? 1 : 0);
          if (fLevel > 0) {
            if (fLevel >= 2 && r > 175 && g > 130 && b < 90 && !masked) {
              const glint = fLevel >= 4 ? 16 : 10;
              r += glint;
              g += (glint * 3) >> 2;
              b += glint >> 2;
            }
            if (masked) {
              r += (fLevel * fireStepR) >> 1;
              g += (fLevel * fireStepG) >> 1;
              b += (fLevel * fireStepB) >> 1;
            } else {
              r += fLevel * fireStepR;
              g += fLevel * fireStepG;
              b += fLevel * fireStepB;
            }
          }
        }
      }

      // 6) Bloom emissivo additivo quantizzato a passo 10 con Bayer 4x4
      let br = bloomR[idx] >> 2;
      let bg = bloomG[idx] >> 2;
      let bb = bloomB[idx] >> 2;
      if (br > 0 || bg > 0 || bb > 0) {
        if (br > 64) br = 64;
        if (bg > 64) bg = 64;
        if (bb > 64) bb = 64;
        if (masked) {
          br >>= 1;
          bg >>= 1;
          bb >>= 1;
        }
        if (br > 0) {
          const q = (br / 10) | 0;
          const rem = br - q * 10;
          r += (q + (rem * 16 > threshold * 10 ? 1 : 0)) * 10;
        }
        if (bg > 0) {
          const q = (bg / 10) | 0;
          const rem = bg - q * 10;
          g += (q + (rem * 16 > threshold * 10 ? 1 : 0)) * 10;
        }
        if (bb > 0) {
          const q = (bb / 10) | 0;
          const rem = bb - q * 10;
          b += (q + (rem * 16 > threshold * 10 ? 1 : 0)) * 10;
        }
      }

      if (r < 0) r = 0; else if (r > 255) r = 255;
      if (g < 0) g = 0; else if (g > 255) g = 255;
      if (b < 0) b = 0; else if (b > 255) b = 255;

      // 7) Split-tone color grading cozy + roll-off caldo delle alte luci > 236
      if (!masked) {
        const luma = (r * 77 + g * 150 + b * 29) >> 8;
        if (luma < 56) {
          const sw = (56 - luma) >> 5;
          r = r > sw ? r - sw : 0;
          g = g > (sw + 1) ? g - (sw + 1) : 0;
          b = b + sw < 255 ? b + sw : 255;
        } else if (luma < 210) {
          const mw = (luma < 140 ? (luma - 56) : (210 - luma)) >> 5;
          r = r + mw < 255 ? r + mw : 255;
          g = g + (mw >> 1) < 255 ? g + (mw >> 1) : 255;
          b = b > (mw >> 1) ? b - (mw >> 1) : 0;
        }
        if (r > 236) r = 236 + (((r - 236) * 190) >> 8);
        if (g > 236) g = 236 + (((g - 236) * 180) >> 8);
        if (b > 236) b = 236 + (((b - 236) * 145) >> 8);
      }

      // 8) Vignettatura OLED a 4 bande Bayer 4x4 verso #060408 (6, 4, 8)
      const vBase = vignetteMap[idx];
      if (!masked && vBase > 0) {
        const vScaled = (vBase / 255) * 4.0;
        const vBand = vScaled | 0;
        const vFrac = (vScaled - vBand) * 16;
        const vLevel = vBand + (vFrac > threshold ? 1 : 0);
        if (vLevel >= 4) {
          r = 6; g = 4; b = 8;
        } else if (vLevel === 3) {
          r = (r + 18) >> 2;
          g = (g + 12) >> 2;
          b = (b + 24) >> 2;
        } else if (vLevel === 2) {
          r = (r + 6) >> 1;
          g = (g + 4) >> 1;
          b = (b + 8) >> 1;
        } else if (vLevel === 1) {
          r = (r * 3 + 6) >> 2;
          g = (g * 3 + 4) >> 2;
          b = (b * 3 + 8) >> 2;
        }
      }

      data[p] = r;
      data[p + 1] = g;
      data[p + 2] = b;
    }
  }

  // g) Scrivi il frame finale
  ctx.putImageData(img, 0, 0);
}

drawRoomBackground();
return {
  start(t) {
    placeholderMask.fill(0);
    ctx.drawImage(bgCanvas,0,0);
    drawAmbientAnimations(t);
  },
  preview(target,i){
    ctx.save();
    if(i)programma(ctx,ballet,i,.68);
    else if(ballet)drawTvBarbiePrincesses(1,79,167,18,14);
    else drawTvMare(1,79,167,18,14);
    ctx.restore();
    target.getContext('2d').drawImage(canvas,79,167,18,14,0,0,18,14);
  },
  picture(target){
    const c=target.getContext('2d');
    c.save();c.translate(-13,-57);quadro(c);c.restore();
  },
  shadow: drawGroundShadow,
  mask: placeholderMask,
  finish: drawLightingAndDitherOverlay
};
}
