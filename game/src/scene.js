// scene.js — paints one festival panel on canvas, entirely procedural.
// The left picture paints with no variants; the right picture paints with
// the level's difference keys switched on. Same painter, two near-twins.

import { PANEL_W, PANEL_H } from './levels.js';

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

export function drawScene(ctx, level, variants, t) {
  const th = level.theme;
  const on = (key) => variants.has(key);
  const rand = rng(level.seed * 7919 + 13);

  paintSky(ctx, th, rand, on, t);
  paintMoon(ctx, on);
  paintDistantRoofs(ctx, th, on);
  paintStringLights(ctx, th, on, t);
  paintLeftHouse(ctx, th, on);
  paintMainStall(ctx, th, on, t);
  paintRightStall(ctx, th, on, t);
  paintGround(ctx, th, rand, on);
  if (th.snow) paintSnowfall(ctx, rand, t);
  if (th.harbour) paintHarbourMasts(ctx, th);
}

function paintSky(ctx, th, rand, on, t) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  g.addColorStop(0, th.skyTop);
  g.addColorStop(0.55, th.skyMid);
  g.addColorStop(1, th.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  for (let i = 0; i < 90; i++) {
    const x = rand() * PANEL_W;
    const y = rand() * 300;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 0.7 + i * 1.7));
    ctx.fillStyle = `rgba(255,244,214,${(0.25 + rand() * 0.6) * tw})`;
    const r = rand() < 0.12 ? 1.9 : 1.1;
    ellipse(ctx, x, y, r, r);
    ctx.fill();
  }
  // the one bright star a player can lose
  if (!on('brightStar')) {
    ctx.save();
    ctx.translate(96, 66);
    ctx.fillStyle = '#fff3c4';
    ctx.shadowColor = 'rgba(255,230,150,.9)';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const rad = i % 2 === 0 ? 13 : 4;
      ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // two birds on a wire
  ctx.strokeStyle = 'rgba(10,12,30,.8)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(116, 78);
  ctx.quadraticCurveTo(190, 104, 268, 88);
  ctx.stroke();
  drawBird(ctx, 168, 90);
  if (!on('birdPair')) drawBird(ctx, 198, 95);
}

function drawBird(ctx, x, y) {
  ctx.fillStyle = '#0d1026';
  ellipse(ctx, x, y, 9, 6.5);
  ctx.fill();
  ellipse(ctx, x + 8, y - 5, 4.6, 4.6);
  ctx.fill();
  ctx.beginPath(); // tail
  ctx.moveTo(x - 7, y + 1);
  ctx.lineTo(x - 17, y + 7);
  ctx.lineTo(x - 6, y + 6);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath(); // beak
  ctx.moveTo(x + 12, y - 6);
  ctx.lineTo(x + 17, y - 4);
  ctx.lineTo(x + 12, y - 2);
  ctx.closePath();
  ctx.fill();
}

function paintMoon(ctx, on) {
  const x = 492, y = 74, r = 33;
  ctx.save();
  const halo = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 2.6);
  halo.addColorStop(0, 'rgba(255,236,180,.5)');
  halo.addColorStop(1, 'rgba(255,236,180,0)');
  ctx.fillStyle = halo;
  ellipse(ctx, x, y, r * 2.6, r * 2.6);
  ctx.fill();
  ctx.fillStyle = '#f7e7b8';
  ctx.shadowColor = 'rgba(255,232,170,.85)';
  ctx.shadowBlur = 22;
  if (on('moonShape')) {
    ctx.beginPath();
    ctx.arc(x, y, r, Math.PI * 0.32, Math.PI * 1.68, false);
    ctx.arc(x + 17, y - 4, r * 0.86, Math.PI * 1.62, Math.PI * 0.38, true);
    ctx.closePath();
    ctx.fill();
  } else {
    ellipse(ctx, x, y, r, r);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(214,188,130,.55)';
    ellipse(ctx, x - 11, y - 8, 6, 5); ctx.fill();
    ellipse(ctx, x + 9, y + 12, 8, 6.5); ctx.fill();
    ellipse(ctx, x + 15, y - 14, 4.5, 4); ctx.fill();
  }
  ctx.restore();
}

function paintDistantRoofs(ctx, th, on) {
  ctx.fillStyle = th.roofFar;
  // far rooftops band
  ctx.beginPath();
  ctx.moveTo(0, 300);
  ctx.lineTo(0, 252); ctx.lineTo(70, 226); ctx.lineTo(140, 252);
  ctx.lineTo(210, 232); ctx.lineTo(280, 256); ctx.lineTo(470, 250);
  ctx.lineTo(540, 228); ctx.lineTo(580, 248); ctx.lineTo(580, 330);
  ctx.lineTo(0, 330);
  ctx.closePath();
  ctx.fill();
  // pagoda roof the cat sits on
  ctx.fillStyle = th.roofNear;
  ctx.beginPath();
  ctx.moveTo(272, 196);
  ctx.quadraticCurveTo(356, 128, 440, 196);
  ctx.lineTo(424, 200);
  ctx.quadraticCurveTo(356, 146, 288, 200);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(300, 196, 112, 66);
  ctx.fillStyle = 'rgba(255,205,120,.85)';
  rr(ctx, 322, 216, 20, 26, 3); ctx.fill();
  rr(ctx, 372, 216, 20, 26, 3); ctx.fill();
  if (th.snow) {
    ctx.strokeStyle = 'rgba(240,246,255,.9)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(280, 192);
    ctx.quadraticCurveTo(356, 130, 432, 192);
    ctx.stroke();
  }
  if (!on('catOnRoof')) drawCat(ctx, 356, 152);
}

function drawCat(ctx, x, y) {
  ctx.fillStyle = '#232a52';
  ellipse(ctx, x, y, 15, 11); ctx.fill();            // body
  ellipse(ctx, x + 13, y - 10, 8.5, 8); ctx.fill();  // head
  ctx.beginPath();                                    // ears
  ctx.moveTo(x + 7, y - 16); ctx.lineTo(x + 9, y - 24); ctx.lineTo(x + 13, y - 17);
  ctx.moveTo(x + 15, y - 17); ctx.lineTo(x + 19, y - 24); ctx.lineTo(x + 21, y - 15);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#232a52';                        // tail curling up
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 13, y + 4);
  ctx.quadraticCurveTo(x - 28, y - 2, x - 24, y - 20);
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';                          // eyes
  ellipse(ctx, x + 11, y - 11, 1.6, 2.2); ctx.fill();
  ellipse(ctx, x + 17, y - 11, 1.6, 2.2); ctx.fill();
}

function paintStringLights(ctx, th, on, t) {
  const strings = [
    { x0: 8, y0: 92, x1: 572, y1: 84, sag: 52, n: 13 },
    { x0: 30, y0: 150, x1: 556, y1: 142, sag: 40, n: 11 },
  ];
  const bulbCols = ['#ffd166', '#ff8fa3', '#8be0d4', '#ffb84d', '#c3a6ff'];
  strings.forEach((s, si) => {
    ctx.strokeStyle = 'rgba(8,10,26,.75)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(s.x0, s.y0);
    ctx.quadraticCurveTo((s.x0 + s.x1) / 2, Math.max(s.y0, s.y1) + s.sag * 2, s.x1, s.y1);
    ctx.stroke();
    for (let i = 1; i < s.n; i++) {
      const u = i / s.n;
      const x = (1 - u) * (1 - u) * s.x0 + 2 * (1 - u) * u * ((s.x0 + s.x1) / 2) + u * u * s.x1;
      const y = (1 - u) * (1 - u) * s.y0 + 2 * (1 - u) * u * (Math.max(s.y0, s.y1) + s.sag * 2) + u * u * s.y1;
      let col = bulbCols[(i + si * 2) % bulbCols.length];
      if (si === 0 && i === 6) col = on('bulbColour') ? '#57e6ff' : '#ffd166';
      const glow = 0.75 + 0.25 * Math.sin(t * 2 + i * 1.3 + si);
      ctx.save();
      ctx.fillStyle = col;
      ctx.shadowColor = col;
      ctx.shadowBlur = 12 * glow;
      ellipse(ctx, x, y + 7, 5, 6.5);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#2a2140';
      ctx.fillRect(x - 2, y - 1, 4, 4);
    }
  });
}

function paintLeftHouse(ctx, th, on) {
  ctx.fillStyle = th.roofNear;
  ctx.fillRect(6, 268, 104, 216);
  ctx.beginPath(); // roof
  ctx.moveTo(-4, 272); ctx.lineTo(58, 232); ctx.lineTo(120, 272);
  ctx.closePath(); ctx.fill();
  if (th.snow) {
    ctx.strokeStyle = 'rgba(240,246,255,.9)';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(2, 268); ctx.lineTo(58, 234); ctx.lineTo(114, 268); ctx.stroke();
  }
  // the window that can go dark
  const lit = !on('windowDark');
  ctx.fillStyle = lit ? '#ffca7a' : '#232c4e';
  rr(ctx, 40, 300, 52, 62, 4); ctx.fill();
  if (lit) {
    const g = ctx.createRadialGradient(66, 331, 4, 66, 331, 60);
    g.addColorStop(0, 'rgba(255,190,100,.5)');
    g.addColorStop(1, 'rgba(255,190,100,0)');
    ctx.fillStyle = g;
    ellipse(ctx, 66, 331, 60, 60); ctx.fill();
    ctx.fillStyle = '#7a4a26'; // plant silhouette on the sill
    ellipse(ctx, 52, 350, 8, 6); ctx.fill();
    ctx.strokeStyle = '#7a4a26'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(52, 348); ctx.quadraticCurveTo(44, 332, 40, 326);
    ctx.moveTo(52, 348); ctx.quadraticCurveTo(54, 330, 60, 322);
    ctx.stroke();
  }
  ctx.strokeStyle = '#141838';
  ctx.lineWidth = 4;
  ctx.strokeRect(40, 300, 52, 62);
  ctx.beginPath();
  ctx.moveTo(66, 300); ctx.lineTo(66, 362);
  ctx.moveTo(40, 331); ctx.lineTo(92, 331);
  ctx.stroke();
  // small round window above
  ctx.fillStyle = '#ffca7a';
  ellipse(ctx, 66, 272 + 6, 10, 10); ctx.fill();
  ctx.strokeStyle = '#141838'; ctx.lineWidth = 3;
  ellipse(ctx, 66, 278, 10, 10); ctx.stroke();
}

function drawLantern(ctx, x, y, rx, ry, colour, glowColour, glyph) {
  ctx.save();
  const halo = ctx.createRadialGradient(x, y, 4, x, y, rx * 2.4);
  halo.addColorStop(0, glowColour);
  halo.addColorStop(1, 'rgba(255,150,60,0)');
  ctx.fillStyle = halo;
  ellipse(ctx, x, y, rx * 2.4, ry * 2.2);
  ctx.fill();
  const g = ctx.createRadialGradient(x - rx * 0.3, y - ry * 0.3, 4, x, y, rx * 1.25);
  g.addColorStop(0, '#ffe3ae');
  g.addColorStop(0.45, colour);
  g.addColorStop(1, shade(colour, -46));
  ctx.fillStyle = g;
  ctx.shadowColor = glowColour;
  ctx.shadowBlur = 18;
  ellipse(ctx, x, y, rx, ry);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(90,20,10,.45)';
  ctx.lineWidth = 1.6;
  for (const k of [-0.66, -0.33, 0, 0.33, 0.66]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(2, rx * Math.sqrt(1 - k * k)), ry, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a5a1e';
  rr(ctx, x - rx * 0.42, y - ry - 5, rx * 0.84, 8, 3); ctx.fill();
  rr(ctx, x - rx * 0.42, y + ry - 3, rx * 0.84, 8, 3); ctx.fill();
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x, y + ry + 5);
  ctx.lineTo(x, y + ry + 22);
  ctx.stroke();
  ctx.fillStyle = '#e8492f';
  ellipse(ctx, x, y + ry + 27, 4, 7); ctx.fill();
  if (glyph) {
    ctx.fillStyle = 'rgba(255,240,200,.92)';
    ctx.font = `bold ${Math.round(ry * 0.95)}px "Noto Serif CJK SC","Songti SC",serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(glyph, x, y + 1);
  }
  ctx.restore();
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, v + amt));
  const r = c((n >> 16) & 255), g = c((n >> 8) & 255), b = c(n & 255);
  return `rgb(${r},${g},${b})`;
}

function paintMainStall(ctx, th, on, t) {
  const sway = Math.sin(t * 0.9) * 2.2;
  // poles
  ctx.fillStyle = th.stallDark;
  ctx.fillRect(122, 262, 10, 222);
  ctx.fillRect(392, 262, 10, 222);
  // back wall glow
  const g = ctx.createLinearGradient(0, 300, 0, 484);
  g.addColorStop(0, '#4a2c1c');
  g.addColorStop(1, '#2e1c12');
  ctx.fillStyle = g;
  ctx.fillRect(132, 306, 260, 178);
  ctx.fillStyle = 'rgba(255,176,92,.16)';
  ctx.fillRect(132, 306, 260, 178);

  // sign board
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.5)';
  ctx.shadowBlur = 10;
  ctx.fillStyle = th.signBg;
  rr(ctx, 172, 210, 160, 58, 8); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = th.accent;
  ctx.lineWidth = 3;
  rr(ctx, 178, 216, 148, 46, 6); ctx.stroke();
  ctx.fillStyle = th.signInk;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 34px "Noto Serif CJK SC","Songti SC",serif';
  ctx.fillText(on('signGlyph') ? '茶' : '麺', 214, 240);
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(on('signGlyph') ? 'TEA' : 'NOODLES', 286, 240);

  // awning with stripes
  const ax = 108, ay = 272, aw = 308, ah = 44, stripes = 11;
  for (let i = 0; i < stripes; i++) {
    let col = i % 2 === 0 ? th.awningA : th.awningB;
    if (on('awningStripe') && i === 3) col = '#1f8a8a';
    ctx.fillStyle = col;
    const sx = ax + (aw / stripes) * i;
    ctx.beginPath();
    ctx.moveTo(sx, ay + 14);
    ctx.lineTo(sx + aw / stripes, ay + 14);
    ctx.lineTo(sx + aw / stripes + 6, ay + ah);
    ctx.lineTo(sx + 6, ay + ah);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath(); // scalloped hem
    ctx.arc(sx + aw / stripes / 2 + 6, ay + ah, aw / stripes / 2, 0, Math.PI);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,.18)';
  ctx.fillRect(ax, ay + ah + 8, aw + 12, 7);
  if (th.snow) {
    ctx.fillStyle = 'rgba(242,247,255,.95)';
    rr(ctx, ax + 4, ay + 6, aw, 12, 6); ctx.fill();
  }

  // big lantern, left pole
  ctx.strokeStyle = 'rgba(8,10,26,.8)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(128, 150); ctx.lineTo(128 + sway, 158); ctx.stroke();
  drawLantern(ctx, 128 + sway, 196, 33, 40,
    on('bigLantern') ? '#1f9e9e' : th.lantern, th.lanternGlow, '福');

  // hanging dried fish under the awning's right end
  const fishX = [306, 330, 354];
  fishX.forEach((fx, i) => {
    if (on('fishCount') && i === 1) return;
    ctx.strokeStyle = 'rgba(230,220,200,.7)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(fx, 322); ctx.lineTo(fx, 336); ctx.stroke();
    drawFish(ctx, fx, 356);
  });

  // vendor silhouette behind the counter
  ctx.fillStyle = '#241226';
  ellipse(ctx, 322, 392, 17, 19); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(296, 446);
  ctx.quadraticCurveTo(322, 402, 348, 446);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = th.awningA; // headband
  ctx.fillRect(306, 380, 32, 8);
  ctx.fillStyle = '#f2c79b';
  ellipse(ctx, 322, 394, 13, 14); ctx.fill();
  ctx.fillStyle = '#241226';
  ellipse(ctx, 317, 393, 1.8, 2.4); ctx.fill();
  ellipse(ctx, 327, 393, 1.8, 2.4); ctx.fill();
  ctx.strokeStyle = '#241226'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(322, 399, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();

  // counter
  ctx.fillStyle = th.counter;
  rr(ctx, 116, 444, 292, 18, 4); ctx.fill();
  ctx.fillStyle = th.stallWood;
  ctx.fillRect(124, 462, 276, 24);
  ctx.strokeStyle = 'rgba(0,0,0,.3)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(124 + i * 46, 462);
    ctx.lineTo(124 + i * 46, 486);
    ctx.stroke();
  }

  // pickle jars on the counter
  drawJar(ctx, 150, 428, on('jarColour') ? '#8e4fa8' : '#5da24a');
  drawJar(ctx, 182, 432, '#d98a2b');
  drawJar(ctx, 212, 430, '#c64545');

  // soup pot with curling steam
  ctx.fillStyle = '#3a3f52';
  ctx.beginPath();
  ctx.moveTo(238, 420);
  ctx.lineTo(290, 420);
  ctx.quadraticCurveTo(288, 446, 264, 446);
  ctx.quadraticCurveTo(240, 446, 238, 420);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f0b45a';
  ellipse(ctx, 264, 420, 26, 6); ctx.fill();
  ctx.fillStyle = '#e8492f';
  ellipse(ctx, 254, 419, 4, 2.4); ctx.fill();
  ellipse(ctx, 274, 421, 4, 2.4); ctx.fill();
  if (!on('steamSwirl')) {
    ctx.strokeStyle = 'rgba(255,250,240,.75)';
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      const ph = t * 1.6 + dx;
      ctx.moveTo(264 + dx, 412);
      ctx.bezierCurveTo(264 + dx + Math.sin(ph) * 7, 398,
                        264 + dx - Math.sin(ph) * 7, 388,
                        264 + dx + Math.sin(ph + 1) * 5, 376);
      ctx.stroke();
    }
  }

  // bowls stack + menu cards
  ctx.fillStyle = '#f2e3c6';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(368, 442 - i * 7, 15, 0, Math.PI);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#f6ead2';
  rr(ctx, 140, 330, 30, 44, 3); ctx.fill();
  rr(ctx, 178, 330, 30, 44, 3); ctx.fill();
  ctx.fillStyle = '#8a3324';
  ctx.font = 'bold 15px "Noto Serif CJK SC","Songti SC",serif';
  ctx.fillText('湯', 155, 346);
  ctx.fillText('餃', 193, 346);
  ctx.strokeStyle = 'rgba(90,58,38,.7)';
  ctx.lineWidth = 2;
  for (const cx of [155, 193]) {
    ctx.beginPath(); ctx.moveTo(cx - 9, 360); ctx.lineTo(cx + 9, 360); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 9, 367); ctx.lineTo(cx + 9, 367); ctx.stroke();
  }
}

function drawFish(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.PI / 2.15);
  const g = ctx.createLinearGradient(-20, 0, 20, 0);
  g.addColorStop(0, '#c8d4e2');
  g.addColorStop(1, '#7e93ad');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.quadraticCurveTo(-4, -10, 16, 0);
  ctx.quadraticCurveTo(-4, 10, -22, 0);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); // tail
  ctx.moveTo(15, 0); ctx.lineTo(26, -8); ctx.lineTo(26, 8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1c2438';
  ellipse(ctx, -14, -2, 2.2, 2.2); ctx.fill();
  ctx.restore();
}

function drawJar(ctx, x, y, colour) {
  ctx.fillStyle = 'rgba(220,235,245,.28)';
  rr(ctx, x - 14, y - 20, 28, 36, 6); ctx.fill();
  ctx.fillStyle = colour;
  rr(ctx, x - 11, y - 12, 22, 25, 5); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  rr(ctx, x - 9, y - 18, 6, 30, 3); ctx.fill();
  ctx.fillStyle = '#8a5a1e';
  rr(ctx, x - 15, y - 26, 30, 8, 3); ctx.fill();
}

function paintRightStall(ctx, th, on, t) {
  const sway = Math.sin(t * 0.9 + 1.4) * 2;
  // smaller stall / harbour kiosk
  ctx.fillStyle = th.stallDark;
  ctx.fillRect(428, 330, 9, 154);
  ctx.fillRect(548, 330, 9, 154);
  const g = ctx.createLinearGradient(0, 350, 0, 484);
  g.addColorStop(0, '#3d2a20');
  g.addColorStop(1, '#281a12');
  ctx.fillStyle = g;
  ctx.fillRect(437, 356, 111, 128);
  // its awning
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 === 0 ? th.awningB : th.awningA;
    const sx = 420 + i * 29;
    ctx.beginPath();
    ctx.moveTo(sx, 330);
    ctx.lineTo(sx + 29, 330);
    ctx.lineTo(sx + 34, 362);
    ctx.lineTo(sx + 5, 362);
    ctx.closePath(); ctx.fill();
  }
  if (th.snow) {
    ctx.fillStyle = 'rgba(242,247,255,.95)';
    rr(ctx, 422, 322, 140, 11, 5); ctx.fill();
  }
  // paper umbrellas / pinwheels inside
  const cols = ['#ff8fa3', '#ffd166', '#8be0d4'];
  cols.forEach((c, i) => {
    const ux = 462 + i * 32, uy = 398;
    ctx.strokeStyle = '#d9c9a8'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(ux, uy); ctx.lineTo(ux, uy + 34); ctx.stroke();
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(ux - 17, uy + 4);
    ctx.quadraticCurveTo(ux, uy - 18, ux + 17, uy + 4);
    ctx.quadraticCurveTo(ux + 8, uy - 2, ux, uy + 4);
    ctx.quadraticCurveTo(ux - 8, uy - 2, ux - 17, uy + 4);
    ctx.closePath(); ctx.fill();
  });
  ctx.fillStyle = th.counter;
  rr(ctx, 424, 444, 140, 15, 4); ctx.fill();
  ctx.fillStyle = th.stallWood;
  ctx.fillRect(430, 459, 128, 25);

  // hanging lantern that can vanish
  ctx.strokeStyle = 'rgba(8,10,26,.8)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(452, 128); ctx.lineTo(452 + sway, 146); ctx.stroke();
  if (!on('lanternGone')) {
    drawLantern(ctx, 452 + sway, 178, 25, 31, th.lantern, th.lanternGlow, '灯');
  }

  // balloon bunch at the right edge
  drawBalloon(ctx, 502, 268, '#e8492f');
  drawBalloon(ctx, 544, 252, '#ffd166');
  if (on('balloonExtra')) drawBalloon(ctx, 520, 302, '#1f9e9e');
}

function drawBalloon(ctx, x, y, colour) {
  ctx.strokeStyle = 'rgba(240,235,220,.65)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, y + 30);
  ctx.quadraticCurveTo(x - 6, y + 70, x - 16, y + 118);
  ctx.stroke();
  const g = ctx.createRadialGradient(x - 8, y - 10, 3, x, y, 30);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.25, colour);
  g.addColorStop(1, shade(colour, -40));
  ctx.fillStyle = g;
  ellipse(ctx, x, y, 21, 26); ctx.fill();
  ctx.fillStyle = shade(colour, -30);
  ctx.beginPath();
  ctx.moveTo(x - 4, y + 25); ctx.lineTo(x + 4, y + 25); ctx.lineTo(x, y + 32);
  ctx.closePath(); ctx.fill();
}

function paintGround(ctx, th, rand, on) {
  const g = ctx.createLinearGradient(0, 484, 0, PANEL_H);
  g.addColorStop(0, th.groundLine);
  g.addColorStop(0.18, th.ground);
  g.addColorStop(1, shade(th.ground, -14));
  ctx.fillStyle = g;
  ctx.fillRect(0, 484, PANEL_W, PANEL_H - 484);
  // cobblestones
  ctx.strokeStyle = 'rgba(255,255,255,.07)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row++) {
    const y = 500 + row * 22;
    for (let i = 0; i < 9; i++) {
      const x = 24 + i * 66 + (row % 2) * 30 + rand() * 8;
      ctx.beginPath();
      ctx.ellipse(x, y, 27, 8.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  if (th.snow) {
    ctx.fillStyle = 'rgba(238,244,255,.92)';
    ctx.fillRect(0, 484, PANEL_W, 9);
    ellipse(ctx, 90, 540, 90, 13); ctx.fill();
    ellipse(ctx, 520, 548, 80, 12); ctx.fill();
  }
  // warm light pools under the stalls
  for (const [x, r] of [[262, 190], [492, 110], [128, 90]]) {
    const lg = ctx.createRadialGradient(x, 500, 6, x, 500, r);
    lg.addColorStop(0, 'rgba(255,170,80,.20)');
    lg.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = lg;
    ellipse(ctx, x, 502, r, r * 0.24);
    ctx.fill();
  }
  // puddle with the moon in it
  ctx.fillStyle = 'rgba(90,130,200,.35)';
  ellipse(ctx, 392, 522, 92, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(190,215,255,.4)';
  ctx.lineWidth = 1.6;
  ellipse(ctx, 392, 522, 92, 16); ctx.stroke();
  if (!on('puddleMoon')) {
    ctx.fillStyle = 'rgba(247,231,184,.85)';
    ctx.beginPath();
    ctx.ellipse(392, 522, 15, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(247,231,184,.4)';
    ctx.fillRect(366, 520, 14, 2.4);
    ctx.fillRect(404, 525, 18, 2.4);
  }
  // crate stack, right foreground
  drawCrate(ctx, 438, 486, 64, 40);
  drawCrate(ctx, 502, 492, 58, 34);
  if (!on('crateStack')) drawCrate(ctx, 452, 446, 58, 38);
  // oranges spilling from the lower crate
  ctx.fillStyle = '#f28c28';
  for (const [x, y] of [[452, 484], [472, 480], [490, 485], [462, 474]]) {
    ellipse(ctx, x, y, 8, 8); ctx.fill();
  }
  ctx.fillStyle = '#ffe3ae';
  ellipse(ctx, 449, 481, 2.6, 2.6); ctx.fill();
  // barrel, left foreground
  ctx.fillStyle = '#5a3a26';
  rr(ctx, 34, 478, 48, 58, 9); ctx.fill();
  ctx.strokeStyle = '#33241a';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(34, 494); ctx.lineTo(82, 494); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(34, 520); ctx.lineTo(82, 520); ctx.stroke();
}

function drawCrate(ctx, x, y, w, h) {
  ctx.fillStyle = '#7a5636';
  rr(ctx, x, y, w, h, 3); ctx.fill();
  ctx.strokeStyle = '#4e351d';
  ctx.lineWidth = 3;
  rr(ctx, x, y, w, h, 3); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2);
  ctx.moveTo(x + 4, y + 4); ctx.lineTo(x + w - 4, y + h - 4);
  ctx.moveTo(x + w - 4, y + 4); ctx.lineTo(x + 4, y + h - 4);
  ctx.stroke();
}

function paintHarbourMasts(ctx, th) {
  ctx.strokeStyle = 'rgba(8,18,28,.85)';
  ctx.lineWidth = 3;
  for (const x of [36, 556]) {
    ctx.beginPath(); ctx.moveTo(x, 300); ctx.lineTo(x, 168); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, 180); ctx.lineTo(x + (x < 300 ? 34 : -34), 268); ctx.stroke();
  }
  ctx.fillStyle = '#ffd166';
  ellipse(ctx, 36, 164, 4.5, 4.5); ctx.fill();
  ellipse(ctx, 556, 164, 4.5, 4.5); ctx.fill();
}

function paintSnowfall(ctx, rand, t) {
  ctx.fillStyle = 'rgba(245,249,255,.85)';
  for (let i = 0; i < 70; i++) {
    const x = (rand() * PANEL_W + t * (6 + rand() * 10)) % PANEL_W;
    const y = (rand() * PANEL_H + t * (14 + rand() * 16)) % PANEL_H;
    ellipse(ctx, x, y, 1.6 + rand() * 1.8, 1.6 + rand() * 1.8);
    ctx.fill();
  }
}
