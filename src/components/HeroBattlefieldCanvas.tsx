import React, { useEffect, useRef } from 'react';

type OpeningPhase = 'launch' | 'climb' | 'flyby' | 'descent' | 'intercept' | 'detonation' | 'handoff';

interface HeroBattlefieldCanvasProps {
  mode: 'opening' | 'title';
  phase?: OpeningPhase;
}

type Point = { x: number; y: number };

const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const seeded = (index: number) => {
  const value = Math.sin(index * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
};
const px = (value: number) => Math.round(value);

const quad = (ctx: CanvasRenderingContext2D, points: Point[], fill: string, stroke?: string) => {
  ctx.beginPath();
  ctx.moveTo(px(points[0].x), px(points[0].y));
  points.slice(1).forEach((point) => ctx.lineTo(px(point.x), px(point.y)));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
};

const line = (ctx: CanvasRenderingContext2D, points: Point[], color: string, width = 1) => {
  ctx.beginPath();
  ctx.moveTo(px(points[0].x), px(points[0].y));
  points.slice(1).forEach((point) => ctx.lineTo(px(point.x), px(point.y)));
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1, px(width));
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'miter';
  ctx.stroke();
};

const pixelTrail = (ctx: CanvasRenderingContext2D, points: Point[], dark: string, light: string, size = 4) => {
  for (let p = 0; p < points.length - 1; p += 1) {
    const a = points[p];
    const b = points[p + 1];
    const distance = Math.hypot(b.x - a.x, b.y - a.y);
    const steps = Math.max(1, Math.ceil(distance / (size * 1.35)));
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const x = px(mix(a.x, b.x, t));
      const y = px(mix(a.y, b.y, t));
      ctx.fillStyle = dark;
      ctx.fillRect(x - size, y - Math.ceil(size / 2), size * 2, size);
      if ((i + p) % 3 !== 1) {
        ctx.fillStyle = light;
        ctx.fillRect(x - size + 1, y - Math.ceil(size / 2), size, 1);
      }
    }
  }
};

const isoBlock = (ctx: CanvasRenderingContext2D, x: number, y: number, width: number, depth: number, height: number, top: string, left: string, right: string) => {
  const topPoint = { x, y: y - height };
  const west = { x: x - width, y: y - height + depth };
  const south = { x, y: y - height + depth * 2 };
  const east = { x: x + width, y: y - height + depth };
  quad(ctx, [topPoint, west, south, east], top);
  quad(ctx, [west, { x: west.x, y: west.y + height }, { x: south.x, y: south.y + height }, south], left);
  quad(ctx, [south, { x: south.x, y: south.y + height }, { x: east.x, y: east.y + height }, east], right);
};

const drawPixelLabel = (ctx: CanvasRenderingContext2D, point: Point, title: string, price: string, metal: string, color: string, alpha = 1) => {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const w = 196;
  const h = 70;
  const x = Math.round(point.x - w / 2);
  const y = Math.round(point.y - h - 34);
  ctx.fillStyle = 'rgba(3,8,12,.88)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + .5, y + .5, w - 1, h - 1);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, 7, h);
  ctx.font = '8px "Press Start 2P", monospace';
  ctx.fillText(title, x + 17, y + 19);
  ctx.fillStyle = '#f3ead1';
  ctx.font = 'bold 23px "Rajdhani", monospace';
  ctx.fillText(price, x + 17, y + 48);
  ctx.fillStyle = '#9ca8a6';
  ctx.font = '10px "JetBrains Mono", monospace';
  ctx.fillText(metal, x + 132, y + 46);
  ctx.restore();
};

const drawMissile = (ctx: CanvasRenderingContext2D, point: Point, angle: number, scale: number, kind: 'regime' | 'patriot', flameTick: number) => {
  ctx.save();
  ctx.translate(Math.round(point.x), Math.round(point.y));
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  const isPatriot = kind === 'patriot';
  const body = isPatriot ? '#d7e2e5' : '#ddd7c4';
  const shade = isPatriot ? '#637a84' : '#6f7067';
  const band = isPatriot ? '#378bc4' : '#a92c24';
  const flame = isPatriot ? '#66c7ff' : '#ff6933';

  ctx.fillStyle = flame;
  const flicker = 24 + (flameTick % 3) * 5;
  quad(ctx, [{ x: -54 - flicker, y: 0 }, { x: -49, y: -7 }, { x: -49, y: 7 }], flame);
  quad(ctx, [{ x: -65 - flicker, y: 0 }, { x: -49, y: -3 }, { x: -49, y: 3 }], '#fff7bb');

  quad(ctx, [{ x: 55, y: 0 }, { x: 40, y: -11 }, { x: 40, y: 11 }], '#f2efe1');
  ctx.fillStyle = body;
  ctx.fillRect(-48, -11, 88, 22);
  ctx.fillStyle = '#f4f0df';
  ctx.fillRect(-46, -9, 84, 5);
  ctx.fillStyle = shade;
  ctx.fillRect(-46, 4, 84, 7);
  ctx.fillStyle = band;
  ctx.fillRect(isPatriot ? 8 : 0, -11, 9, 22);
  quad(ctx, [{ x: -43, y: -8 }, { x: -68, y: -24 }, { x: -36, y: -23 }, { x: -22, y: -9 }], shade);
  quad(ctx, [{ x: -43, y: 8 }, { x: -68, y: 24 }, { x: -36, y: 23 }, { x: -22, y: 9 }], shade);
  ctx.strokeStyle = isPatriot ? '#9fe2ff' : '#e99b77';
  ctx.lineWidth = 2;
  ctx.strokeRect(-48, -11, 88, 22);
  ctx.restore();
};

const drawPatriotBattery = (ctx: CanvasRenderingContext2D, point: Point, scale: number, tick: number) => {
  ctx.save();
  ctx.translate(px(point.x), px(point.y));
  ctx.scale(scale, scale);
  quad(ctx, [{ x: -40, y: 17 }, { x: 0, y: 31 }, { x: 40, y: 17 }, { x: 0, y: 4 }], '#07151e');
  isoBlock(ctx, 0, 4, 31, 10, 13, '#2d7395', '#12394f', '#0b2738');
  ctx.fillStyle = '#09141a';
  [-25, -8, 12, 29].forEach((x) => ctx.fillRect(x, 17, 11, 7));
  ctx.fillStyle = '#86d8f5';
  ctx.fillRect(-25, -8, 8, 3);
  ctx.fillRect(18, -5, 7, 3);
  ctx.save();
  ctx.translate(1, -8);
  ctx.rotate(-.23);
  quad(ctx, [{ x: -27, y: -18 }, { x: 23, y: -18 }, { x: 29, y: 1 }, { x: -21, y: 1 }], '#718891');
  quad(ctx, [{ x: -21, y: 1 }, { x: 29, y: 1 }, { x: 24, y: 7 }, { x: -26, y: 7 }], '#344a55');
  for (let row = 0; row < 2; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      const x = -20 + column * 12;
      const y = -14 + row * 9;
      ctx.fillStyle = '#17262d';
      ctx.fillRect(x, y, 8, 6);
      ctx.fillStyle = '#b7d4d8';
      ctx.fillRect(x + 1, y + 1, 5, 1);
    }
  }
  ctx.restore();
  const blink = Math.floor(tick / 260) % 2 === 0;
  ctx.fillStyle = blink ? '#b9f3ff' : '#277da8';
  ctx.fillRect(33, 7, 3, 3);
  ctx.fillStyle = 'rgba(59,182,242,.22)';
  for (let i = 0; i < 4; i += 1) ctx.fillRect(-48 + i * 27, 30 - i * 4, 12, 2);
  ctx.restore();
};

const drawRadar = (ctx: CanvasRenderingContext2D, point: Point, scale: number, tick: number) => {
  ctx.save();
  ctx.translate(px(point.x), px(point.y));
  ctx.scale(scale, scale);
  isoBlock(ctx, 0, 7, 16, 6, 8, '#285f6c', '#123442', '#0c2631');
  ctx.fillStyle = '#183f4c';
  ctx.fillRect(-4, -10, 8, 16);
  ctx.save();
  ctx.translate(0, -10);
  ctx.rotate(Math.sin(tick * .0007) * .32 - .25);
  quad(ctx, [{ x: -22, y: -17 }, { x: 19, y: -10 }, { x: 8, y: 2 }, { x: -10, y: -3 }], '#4a91a1', '#8fe8ef');
  quad(ctx, [{ x: -14, y: -12 }, { x: 14, y: -8 }, { x: 6, y: -3 }, { x: -8, y: -6 }], '#173b48');
  ctx.fillStyle = '#bdfbff';
  ctx.fillRect(-2, -18, 3, 18);
  ctx.restore();
  ctx.fillStyle = Math.floor(tick / 180) % 2 ? '#63e6ee' : '#1a6979';
  ctx.fillRect(9, 3, 3, 3);
  ctx.restore();
};

const drawMinigun = (ctx: CanvasRenderingContext2D, point: Point, scale: number, angle: number) => {
  ctx.save();
  ctx.translate(px(point.x), px(point.y));
  ctx.scale(scale, scale);
  quad(ctx, [{ x: -20, y: 8 }, { x: 0, y: 16 }, { x: 20, y: 8 }, { x: 0, y: 0 }], '#34260f');
  isoBlock(ctx, 0, 3, 12, 5, 8, '#b88630', '#69471a', '#3d2b16');
  ctx.rotate(angle);
  ctx.fillStyle = '#e2b552';
  ctx.fillRect(-2, -5, 31, 3);
  ctx.fillRect(-2, 1, 31, 3);
  ctx.fillStyle = '#785421';
  ctx.fillRect(7, -7, 8, 13);
  ctx.fillStyle = '#fff0a6';
  ctx.fillRect(27, -5, 8, 3);
  ctx.fillRect(27, 1, 8, 3);
  ctx.restore();
};

const drawDecoy = (ctx: CanvasRenderingContext2D, point: Point, scale: number) => {
  ctx.save();
  ctx.translate(px(point.x), px(point.y));
  ctx.scale(scale, scale);
  quad(ctx, [{ x: 0, y: -18 }, { x: 20, y: 0 }, { x: 0, y: 18 }, { x: -20, y: 0 }], '#493716');
  quad(ctx, [{ x: 0, y: -13 }, { x: 14, y: 0 }, { x: 0, y: 12 }, { x: -14, y: 0 }], '#c99b2b');
  ctx.fillStyle = '#f2d25a';
  ctx.fillRect(-3, -10, 6, 19);
  ctx.fillRect(-10, -3, 20, 6);
  ctx.fillStyle = '#51330f';
  ctx.fillRect(-2, -2, 4, 4);
  ctx.restore();
};

const drawJet = (ctx: CanvasRenderingContext2D, point: Point, scale: number, angle: number, bright = false) => {
  ctx.save();
  ctx.translate(px(point.x), px(point.y));
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  const outline = [{ x: 35, y: 0 }, { x: 8, y: -7 }, { x: -25, y: -33 }, { x: -12, y: -6 }, { x: -34, y: -13 }, { x: -27, y: 0 }, { x: -34, y: 13 }, { x: -12, y: 6 }, { x: -25, y: 33 }, { x: 8, y: 7 }];
  quad(ctx, outline, '#0b2638');
  const metal = bright ? '#e8f7f8' : '#78aac1';
  quad(ctx, [{ x: 31, y: 0 }, { x: 6, y: -4 }, { x: -20, y: -26 }, { x: -8, y: -4 }, { x: -28, y: -9 }, { x: -21, y: 0 }, { x: -28, y: 9 }, { x: -8, y: 4 }, { x: -20, y: 26 }, { x: 6, y: 4 }], metal);
  quad(ctx, [{ x: 28, y: -1 }, { x: -18, y: -2 }, { x: -10, y: -10 }, { x: 8, y: -4 }], '#d9eff3');
  quad(ctx, [{ x: 26, y: 1 }, { x: -18, y: 2 }, { x: -8, y: 5 }, { x: 8, y: 4 }], '#315f7a');
  ctx.fillStyle = '#102e45';
  ctx.fillRect(3, -4, 11, 4);
  ctx.fillStyle = '#62c9ed';
  ctx.fillRect(5, -3, 6, 2);
  ctx.fillStyle = bright ? '#c7f4ff' : '#328fbd';
  ctx.fillRect(-30, -6, 7, 3);
  ctx.fillRect(-30, 3, 7, 3);
  ctx.restore();
};

const drawDisintegration = (ctx: CanvasRenderingContext2D, point: Point, progress: number, tick: number) => {
  const eased = 1 - Math.pow(1 - clamp(progress), 3);
  const fade = 1 - clamp((progress - .35) / .65);
  ctx.save();
  ctx.globalAlpha = fade;
  const flashRadius = 8 + Math.sin(clamp(progress * 2) * Math.PI) * 25;
  const flash = ctx.createRadialGradient(point.x, point.y, 0, point.x, point.y, flashRadius);
  flash.addColorStop(0, 'rgba(255,255,245,.95)');
  flash.addColorStop(.28, 'rgba(255,220,92,.8)');
  flash.addColorStop(1, 'rgba(255,98,42,0)');
  ctx.fillStyle = flash;
  ctx.beginPath(); ctx.arc(point.x, point.y, flashRadius, 0, Math.PI * 2); ctx.fill();

  for (let i = 0; i < 42; i += 1) {
    const fromPatriot = i % 2 === 0;
    const baseAngle = fromPatriot ? -.18 : Math.PI + .12;
    const spread = (seeded(i * 7 + 2) - .5) * 1.45;
    const speed = 24 + seeded(i * 13 + 5) * 125;
    const distance = eased * speed;
    const x = point.x + Math.cos(baseAngle + spread) * distance;
    const y = point.y + Math.sin(baseAngle + spread) * distance + eased * eased * (18 + seeded(i) * 38);
    const length = 3 + seeded(i + 30) * 14;
    const width = 2 + seeded(i + 60) * 5;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.rotate(baseAngle + spread + eased * (seeded(i + 80) - .5) * 5);
    ctx.fillStyle = fromPatriot
      ? (i % 6 === 0 ? '#57c8ff' : i % 4 === 0 ? '#5a7682' : '#d9e7e8')
      : (i % 6 === 1 ? '#e24531' : i % 4 === 1 ? '#6c3028' : '#ddd4bd');
    ctx.fillRect(-length / 2, -width / 2, length, width);
    if (i % 7 === 0) {
      ctx.fillStyle = '#ffcd55';
      ctx.fillRect(-length - 4 - ((tick / 80) % 3), -1, length, 2);
    }
    ctx.restore();
  }
  ctx.restore();
};

const drawRegimeBase = (ctx: CanvasRenderingContext2D, point: Point, scale: number, index: number, tick: number) => {
  ctx.save();
  ctx.translate(px(point.x), px(point.y));
  ctx.scale(scale, scale);
  quad(ctx, [{ x: -44, y: 13 }, { x: 0, y: 31 }, { x: 44, y: 13 }, { x: 0, y: -5 }], '#26100d');
  isoBlock(ctx, 0, 5, 28, 11, 15, '#7d291d', '#4a1814', '#35100f');
  isoBlock(ctx, -18, -5, 10, 5, 18, '#9d3824', '#561914', '#3f1210');
  isoBlock(ctx, 16, -2, 8, 4, 12, '#8a2d20', '#4a1713', '#35100f');
  ctx.fillStyle = '#1b0b0a';
  ctx.fillRect(-23, -14, 8, 11);
  ctx.fillRect(12, -8, 7, 8);
  ctx.fillStyle = '#e15832';
  ctx.fillRect(-19, -12, 2, 2);
  ctx.fillRect(15, -6, 2, 2);
  isoBlock(ctx, 0, -5, 10, 5, 5, '#a44027', '#5d1d16', '#44130f');
  ctx.fillStyle = '#1b0b0a';
  ctx.fillRect(-6, -12, 12, 5);
  const pulse = Math.floor(tick / 220 + index) % 2 === 0;
  ctx.fillStyle = pulse ? '#ffb05c' : '#742518';
  ctx.fillRect(-1, -10, 3, 3);
  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2;
    const radius = i % 2 ? 39 : 48;
    ctx.fillStyle = i % 3 === 0 && pulse ? '#d6482a' : '#612017';
    ctx.fillRect(px(Math.cos(angle) * radius) - 2, px(Math.sin(angle) * radius * .45) + 8, 4, 2);
  }
  ctx.restore();
};

const drawCivilian = (ctx: CanvasRenderingContext2D, point: Point, scale: number) => {
  ctx.save();
  ctx.translate(px(point.x), px(point.y));
  ctx.scale(scale, scale);
  isoBlock(ctx, 0, 1, 18, 8, 16, '#6e7040', '#3a482d', '#263923');
  quad(ctx, [{ x: -22, y: -15 }, { x: 0, y: -28 }, { x: 22, y: -15 }, { x: 0, y: -2 }], '#7f7640');
  quad(ctx, [{ x: 0, y: -28 }, { x: 22, y: -15 }, { x: 18, y: -12 }, { x: 0, y: -23 }], '#a68a48');
  ctx.fillStyle = '#161b14';
  ctx.fillRect(-10, -4, 6, 8);
  ctx.fillRect(5, -1, 5, 6);
  ctx.fillStyle = '#d3b868';
  ctx.fillRect(-8, -2, 2, 2);
  ctx.restore();
};

const drawTruck = (ctx: CanvasRenderingContext2D, point: Point, scale: number, angle: number, index: number, tick: number) => {
  ctx.save();
  ctx.translate(px(point.x), px(point.y));
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#130b08';
  ctx.fillRect(-22, 7, 45, 5);
  ctx.fillStyle = '#24110c';
  [-16, 8, 17].forEach((x) => ctx.fillRect(x, 9, 7, 7));
  ctx.fillStyle = index % 2 ? '#7f3521' : '#6b2b1c';
  ctx.fillRect(-22, -5, 30, 13);
  ctx.fillStyle = '#a84a2b';
  ctx.fillRect(-20, -4, 27, 4);
  ctx.fillStyle = '#5b261a';
  ctx.fillRect(8, -10, 15, 18);
  ctx.fillStyle = '#d47b44';
  ctx.fillRect(11, -7, 8, 5);
  ctx.fillStyle = '#f2b56a';
  ctx.fillRect(20, 1, 4, 3);
  if (Math.floor(tick / 180 + index) % 2 === 0) {
    ctx.fillStyle = '#ff5d2e';
    ctx.fillRect(-22, 1, 3, 3);
  }
  ctx.restore();
};

const drawDrone = (ctx: CanvasRenderingContext2D, point: Point, scale: number, index: number) => {
  ctx.save();
  ctx.translate(px(point.x), px(point.y));
  ctx.scale(scale, scale);
  ctx.fillStyle = '#1b0b08';
  ctx.fillRect(-8, -2, 16, 4);
  ctx.fillRect(-2, -8, 4, 16);
  ctx.fillStyle = index % 3 === 0 ? '#e55a30' : '#9d3824';
  ctx.fillRect(-4, -4, 8, 8);
  ctx.fillStyle = '#ca7850';
  ctx.fillRect(-11, -6, 5, 2);
  ctx.fillRect(6, -6, 5, 2);
  ctx.fillRect(-11, 4, 5, 2);
  ctx.fillRect(6, 4, 5, 2);
  ctx.fillStyle = '#ff9b4f';
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
};

const drawTerrain = (ctx: CanvasRenderingContext2D, w: number, h: number, tick: number, mode: 'opening' | 'title') => {
  const horizon = h * .13;
  const bottom = h * 1.04;
  const map = (u: number, v: number): Point => {
    const near = .58 + v * .42;
    return {
      x: w / 2 + (u - .5) * w * near * 1.22 + (v - .5) * w * .055,
      y: horizon + v * (bottom - horizon) + Math.abs(u - .5) * h * .035,
    };
  };

  ctx.fillStyle = '#020608';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#071013';
  ctx.fillRect(0, h * .05, w, h * .08);
  ctx.fillStyle = '#0a1718';
  ctx.fillRect(0, h * .13, w, h * .1);
  for (let i = 0; i < 90; i += 1) {
    const x = px(seeded(i * 5) * w);
    const y = px(seeded(i * 13 + 4) * horizon * .9);
    ctx.fillStyle = i % 9 === 0 ? '#4d6b69' : '#1e3436';
    ctx.fillRect(x, y, i % 9 === 0 ? 2 : 1, 1);
  }

  const leftCoast = (v: number) => .205 + Math.sin(v * 10.5) * .012 + Math.sin(v * 26) * .006;
  const rightCoast = (v: number) => .29 + Math.sin(v * 8.2 + 1.4) * .018 + Math.sin(v * 21) * .008;
  const cellsX = 72;
  const cellsY = 48;
  for (let y = 0; y < cellsY; y += 1) {
    for (let x = 0; x < cellsX; x += 1) {
      const u0 = x / cellsX;
      const u1 = (x + 1) / cellsX;
      const v0 = y / cellsY;
      const v1 = (y + 1) / cellsY;
      const u = (u0 + u1) / 2;
      const n = seeded(x + y * cellsX);
      let fill = '#162f32';
      if (u < leftCoast((v0 + v1) / 2)) fill = n > .78 ? '#31523b' : n > .54 ? '#254331' : n > .25 ? '#19362d' : '#102824';
      else if (u < rightCoast((v0 + v1) / 2)) fill = n > .75 ? '#1c5360' : n > .48 ? '#16404c' : n > .2 ? '#0f303e' : '#092430';
      else fill = n > .82 ? '#70472c' : n > .58 ? '#593823' : n > .28 ? '#422a1c' : '#2d1d16';
      const tile = [map(u0, v0), map(u1, v0), map(u1, v1), map(u0, v1)];
      quad(ctx, tile, fill);
      if ((x + y) % 3 === 0) {
        ctx.fillStyle = u < .29 ? 'rgba(115,179,163,.16)' : 'rgba(211,132,67,.13)';
        const mark = map(u0 + .2 / cellsX, v0 + .25 / cellsY);
        ctx.fillRect(px(mark.x), px(mark.y), 3 + (x % 3), 1);
      }
      if (n > .91 && (u < .2 || u > .31)) {
        const p = map(u, v0 + .5 / cellsY);
        const height = (2 + n * 6) * (.5 + v0);
        ctx.fillStyle = u < .29 ? '#243b2d' : '#4a2b1e';
        ctx.fillRect(px(p.x - 6), px(p.y - height), 12, px(height));
        ctx.fillStyle = u < .29 ? '#527154' : '#855135';
        ctx.fillRect(px(p.x - 6), px(p.y - height), 8, 2);
      }
    }
  }

  const corners = [map(0, 1), map(1, 1)];
  quad(ctx, [corners[0], corners[1], { x: corners[1].x, y: h }, { x: corners[0].x, y: h }], '#090c0c');
  const leftCoastline: Point[] = [];
  const rightCoastline: Point[] = [];
  for (let i = 0; i <= 36; i += 1) {
    const v = i / 36;
    leftCoastline.push(map(leftCoast(v), v));
    rightCoastline.push(map(rightCoast(v), v));
  }
  line(ctx, leftCoastline, 'rgba(79,151,160,.7)', 3);
  line(ctx, rightCoastline, 'rgba(135,120,76,.5)', 3);

  // Gulf glints and tactical grid: the same geography as the playable board, now staged as a diorama.
  for (let i = 0; i < 36; i += 1) {
    const u = .215 + seeded(i * 9) * .065;
    const v = seeded(i * 17 + 3);
    const p = map(u, v);
    ctx.fillStyle = `rgba(71,143,164,${.08 + seeded(i * 5) * .16})`;
    ctx.fillRect(Math.round(p.x), Math.round(p.y), 3 + Math.round(v * 8), 2);
  }
  for (let y = 0; y <= 8; y += 1) line(ctx, [map(0, y / 8), map(1, y / 8)], 'rgba(203,203,153,.075)');
  for (let x = 0; x <= 12; x += 1) line(ctx, [map(x / 12, 0), map(x / 12, 1)], 'rgba(203,203,153,.055)');

  // Topographic marks, roads and canyons are plotted as discrete map pixels.
  for (let band = 0; band < 6; band += 1) {
    const contour: Point[] = [];
    for (let i = 0; i <= 18; i += 1) {
      const v = .08 + i / 21;
      const u = .018 + band * .027 + Math.sin(v * 13 + band) * .01;
      contour.push(map(u, v));
    }
    contour.forEach((point, index) => {
      if (index % 2 === 0) {
        ctx.fillStyle = band % 2 ? 'rgba(94,137,90,.2)' : 'rgba(129,159,102,.16)';
        ctx.fillRect(px(point.x), px(point.y), 5, 2);
      }
    });
  }
  for (let canyon = 0; canyon < 7; canyon += 1) {
    const a = map(.34 + seeded(canyon) * .61, .08 + seeded(canyon + 9) * .79);
    const b = { x: a.x + 35 + seeded(canyon + 18) * 80, y: a.y + 18 + seeded(canyon + 27) * 60 };
    pixelTrail(ctx, [a, b], '#4d2017', '#9b4f31', 4 + canyon % 2);
  }
  const regimeRoad = [map(.92, .2), map(.74, .49), map(.55, .7), map(.36, .88)];
  pixelTrail(ctx, regimeRoad, '#4e3320', '#a16e3d', 5);
  const coalitionRoad = [map(.04, .18), map(.17, .42), map(.07, .68), map(.18, .88)];
  pixelTrail(ctx, coalitionRoad, '#173b38', '#497b70', 4);

  const scaleAt = (v: number) => (.6 + v * 1.08) * Math.min(w / 1440, h / 850);
  const patriots = [[.045, .76], [.105, .7], [.16, .63], [.065, .54], [.155, .45], [.055, .34], [.14, .23]];
  patriots.forEach(([u, v]) => drawPatriotBattery(ctx, map(u, v), scaleAt(v), tick));
  drawRadar(ctx, map(.18, .79), scaleAt(.79), tick);
  drawRadar(ctx, map(.12, .58), scaleAt(.58), tick + 300);
  drawRadar(ctx, map(.07, .18), scaleAt(.18), tick + 500);
  [[.18,.87], [.04,.64], [.18,.55], [.035,.46], [.175,.36], [.08,.28]].forEach(([u,v], index) => drawMinigun(ctx, map(u,v), scaleAt(v), -.25 - index * .08));
  [[.58, .73], [.81, .46], [.9, .2]].forEach(([u, v], index) => drawRegimeBase(ctx, map(u, v), scaleAt(v), index, tick));
  drawCivilian(ctx, map(.39, .6), scaleAt(.6));
  drawCivilian(ctx, map(.72, .27), scaleAt(.27));
  drawDecoy(ctx, map(.93, .64), scaleAt(.64) * .72);
  drawDecoy(ctx, map(.48, .19), scaleAt(.19) * .72);

  // Mobile launch columns: the regime's mass is a moving network, not a monument.
  for (let i = 0; i < 9; i += 1) {
    const speed = .000018 + seeded(i + 40) * .000018;
    const travel = (tick * speed + seeded(i * 19 + 7)) % 1;
    const start = { u: .96 - (i % 3) * .035, v: .12 + (i % 4) * .2 };
    const end = { u: .39 + (i % 2) * .1, v: .82 - (i % 4) * .17 };
    const u = mix(start.u, end.u, travel);
    const v = mix(start.v, end.v, travel);
    const truckPoint = map(u, v);
    const next = map(mix(start.u, end.u, clamp(travel + .015)), mix(start.v, end.v, clamp(travel + .015)));
    drawTruck(ctx, truckPoint, scaleAt(v) * .62, Math.atan2(next.y - truckPoint.y, next.x - truckPoint.x), i, tick);

    const launchCycle = (tick * .00013 + i * .173) % 1;
    if (launchCycle > .3 && launchCycle < .9) {
      const lift = (launchCycle - .3) / .6;
      for (let drone = 0; drone < 3; drone += 1) {
        const drift = (drone - 1) * (14 + lift * 18) + Math.sin(lift * 8 + drone) * 5;
        drawDrone(ctx, {
          x: truckPoint.x + drift + lift * (18 + i % 3 * 5),
          y: truckPoint.y - 8 - lift * (32 + drone * 9),
        }, scaleAt(v) * (.42 + lift * .16), i + drone);
      }
    }
  }

  // A small coalition footprint behaves like a crowded carrier deck.
  [[.03,.82],[.08,.84],[.13,.82],[.17,.87],[.045,.68],[.145,.7]].forEach(([u,v], index) => {
    const p = map(u,v);
    isoBlock(ctx, px(p.x), px(p.y), 19, 7, 6, index % 2 ? '#33779a' : '#285e80', '#12374c', '#0a2436');
    ctx.fillStyle = '#8ddcf3';
    ctx.fillRect(px(p.x - 8), px(p.y - 5), 12, 2);
    ctx.fillStyle = '#0b1a23';
    ctx.fillRect(px(p.x + 3), px(p.y + 3), 8, 3);
  });

  // The regime looks empty at a glance, yet swarms with low-visibility logistics.
  for (let i = 0; i < 120; i += 1) {
    const lane = seeded(i * 5 + 1);
    const travel = (tick * (.000018 + seeded(i + 60) * .000025) + seeded(i * 11)) % 1;
    const u = .33 + lane * .62;
    const v = (travel + seeded(i + 90) * .18) % 1;
    const p = map(u, v);
    const alpha = .16 + seeded(i + 20) * .34;
    ctx.fillStyle = i % 11 === 0 ? `rgba(255,145,66,${alpha + .2})` : `rgba(179,59,37,${alpha})`;
    ctx.fillRect(Math.round(p.x), Math.round(p.y), i % 11 === 0 ? 3 : 2, 2);
  }

  // Numerous strike aircraft make the coalition's concentrated power instantly legible.
  const jetTime = (tick % 9000) / 9000;
  for (let i = 0; i < 9; i += 1) {
    const t = (jetTime + i / 9) % 1;
    const start = map(.04 + (i % 3) * .045, .82 - (i % 4) * .11);
    const end = map(.62 + (i % 3) * .12, .2 + (i % 5) * .13);
    const p = { x: mix(start.x, end.x, t), y: mix(start.y, end.y, t) - Math.sin(t * Math.PI) * h * (.08 + (i % 3) * .025) };
    drawJet(ctx, p, (.24 + t * .11) * Math.min(w / 1400, h / 850), Math.atan2(end.y - start.y, end.x - start.x), i < 3);
  }

  // Faction light is dithered in blocks so it belongs to the pixel map.
  for (let i = 0; i < 58; i += 1) {
    const v = seeded(i * 17 + 2);
    const coalition = i < 22;
    const u = coalition ? seeded(i * 7) * .2 : .33 + seeded(i * 7) * .64;
    const p = map(u, v);
    const size = 4 + Math.floor(seeded(i * 23) * 9);
    ctx.fillStyle = coalition
      ? `rgba(44,166,241,${.04 + seeded(i) * .1})`
      : `rgba(180,48,29,${.025 + seeded(i) * .07})`;
    ctx.fillRect(px(p.x), px(p.y), size, Math.max(2, Math.floor(size / 3)));
  }

  if (mode === 'title') {
    // Every title-screen attack is visibly stopped: three interceptors converge
    // on the inbound missile, touch it, then both assets break into pixels.
    const cycle = (tick % 6800) / 6800;
    const inboundStart = map(.9, .31);
    const contact = map(.34, .4);
    const inboundT = clamp(cycle / .62);
    const arcPoint = (start: Point, end: Point, t: number, lift: number): Point => ({
      x: mix(start.x, end.x, t),
      y: mix(start.y, end.y, t) - Math.sin(t * Math.PI) * lift,
    });

    if (cycle < .62) {
      const inbound = arcPoint(inboundStart, contact, inboundT, h * .19);
      const inboundTrail: Point[] = [];
      for (let i = 15; i >= 0; i -= 1) inboundTrail.push(arcPoint(inboundStart, contact, clamp(inboundT - i * .018), h * .19));
      line(ctx, inboundTrail, '#48140f', 6);
      line(ctx, inboundTrail, '#e74d2e', 2);
      const next = arcPoint(inboundStart, contact, clamp(inboundT + .01), h * .19);
      drawMissile(ctx, inbound, Math.atan2(next.y - inbound.y, next.x - inbound.x), .3 + inboundT * .12, 'regime', Math.floor(tick / 80));

      const interceptorT = clamp((cycle - .24) / .38);
      if (interceptorT > 0) {
        const interceptorStarts = [map(.06, .72), map(.14, .78), map(.18, .62)];
        interceptorStarts.forEach((start, index) => {
          const lift = h * (.08 + index * .025);
          const interceptor = arcPoint(start, contact, interceptorT, lift);
          const trail: Point[] = [];
          for (let i = 12; i >= 0; i -= 1) trail.push(arcPoint(start, contact, clamp(interceptorT - i * .027), lift));
          line(ctx, trail, '#0b3d6a', 11 - index * 2);
          line(ctx, trail, index === 1 ? '#ffffff' : '#6bd7ff', 4 - index * .6);
          for (let spark = 0; spark < 5; spark += 1) {
            const sparkPoint = trail[Math.max(0, trail.length - 1 - spark * 2)];
            ctx.fillStyle = spark % 2 ? '#bff4ff' : '#318dcc';
            ctx.fillRect(px(sparkPoint.x) - 2, px(sparkPoint.y) - 2, 4, 4);
          }
          const next = arcPoint(start, contact, clamp(interceptorT + .015), lift);
          drawMissile(ctx, interceptor, Math.atan2(next.y - interceptor.y, next.x - interceptor.x), .22 + interceptorT * .15, 'patriot', Math.floor(tick / 70) + index);
        });
      }
    } else if (cycle < .9) {
      const burst = (cycle - .62) / .28;
      drawDisintegration(ctx, contact, burst, tick);
      const flash = Math.max(0, 1 - burst * 1.7);
      ctx.fillStyle = `rgba(210,247,255,${flash})`;
      ctx.fillRect(px(contact.x - 28 * flash), px(contact.y - 4), px(56 * flash), 8);
      ctx.fillRect(px(contact.x - 4), px(contact.y - 28 * flash), 8, px(56 * flash));
    }
  }

  return { map };
};

export const HeroBattlefieldCanvas: React.FC<HeroBattlefieldCanvasProps> = ({ mode, phase }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const startedAt = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let frame = 0;
    let disposed = false;

    const render = (now: number) => {
      if (disposed) return;
      if (startedAt.current === undefined) startedAt.current = now;
      const elapsed = now - startedAt.current;
      // The battlefield is authored on a half-resolution logical framebuffer,
      // then enlarged by CSS with nearest-neighbour sampling: actual pixels,
      // not a high-resolution vector scene with a scanline filter.
      const renderScale = .38;
      const width = Math.max(1, Math.round(canvas.clientWidth * renderScale));
      const height = Math.max(1, Math.round(canvas.clientHeight * renderScale));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
      ctx.imageSmoothingEnabled = false;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);
      const { map } = drawTerrain(ctx, w, h, now, mode);

      if (mode === 'opening') {
        const missileProgress = clamp(elapsed / 5050);
        const source = map(.86, .63);
        const intercept = map(.29, .46);
        const visualScale = Math.min(w / 1350, h / 760);
        const target = { x: intercept.x + 21 * visualScale, y: intercept.y };
        const mx = mix(source.x, target.x, missileProgress);
        const my = mix(source.y, target.y, missileProgress) - Math.sin(missileProgress * Math.PI) * h * .45;
        const missilePoint = { x: mx, y: my };
        const missileScale = (.38 + Math.sin(missileProgress * Math.PI) * 1.65) * visualScale;
        const trails: Point[] = [];
        for (let i = 17; i >= 0; i -= 1) {
          const p = clamp(missileProgress - i * .012);
          trails.push({ x: mix(source.x, target.x, p), y: mix(source.y, target.y, p) - Math.sin(p * Math.PI) * h * .45 });
        }
        if (missileProgress < .999) {
          line(ctx, trails, 'rgba(93,24,16,.58)', Math.max(2, missileScale * 7));
          line(ctx, trails, 'rgba(255,92,39,.85)', Math.max(2, missileScale * 2.5));
          const nextP = clamp(missileProgress + .004);
          const next = { x: mix(source.x, target.x, nextP), y: mix(source.y, target.y, nextP) - Math.sin(nextP * Math.PI) * h * .45 };
          drawMissile(ctx, missilePoint, Math.atan2(next.y - my, next.x - mx), missileScale, 'regime', Math.floor(now / 70));
          drawPixelLabel(ctx, { x: missilePoint.x, y: missilePoint.y - 12 * missileScale }, 'BALLISTIC MISSILE', '95 M $', '22 T', '#ff6548', clamp(1 - Math.max(0, missileProgress - .86) / .14));
        }

        const patriotProgress = clamp((elapsed - 4200) / 850);
        if (patriotProgress > 0 && patriotProgress < 1) {
          const patriotStart = map(.08, .68);
          const contactDx = intercept.x - patriotStart.x;
          const contactDy = intercept.y - patriotStart.y;
          const contactLength = Math.hypot(contactDx, contactDy) || 1;
          const patriotEnd = {
            x: intercept.x - (contactDx / contactLength) * 37 * visualScale,
            y: intercept.y - (contactDy / contactLength) * 37 * visualScale,
          };
          const px = mix(patriotStart.x, patriotEnd.x, patriotProgress);
          const py = mix(patriotStart.y, patriotEnd.y, patriotProgress) - Math.sin(patriotProgress * Math.PI) * h * .09;
          const pPoint = { x: px, y: py };
          const patriotTrail: Point[] = [];
          for (let i = 13; i >= 0; i -= 1) {
            const p = clamp(patriotProgress - i * .025);
            patriotTrail.push({ x: mix(patriotStart.x, patriotEnd.x, p), y: mix(patriotStart.y, patriotEnd.y, p) - Math.sin(p * Math.PI) * h * .09 });
          }
          line(ctx, patriotTrail, 'rgba(30,119,200,.6)', 9);
          line(ctx, patriotTrail, 'rgba(155,226,255,.95)', 3);
          const pScale = (.34 + patriotProgress * .34) * visualScale;
          drawMissile(ctx, pPoint, Math.atan2(intercept.y - patriotStart.y, intercept.x - patriotStart.x), pScale, 'patriot', Math.floor(now / 70));
          drawPixelLabel(ctx, { x: pPoint.x, y: pPoint.y + 55 }, 'PATRIOT INTERCEPTOR', '240 M $', '42 T', '#63c9ff', 1);
        }

        if (elapsed >= 5050 && elapsed < 6450) {
          drawDisintegration(ctx, intercept, (elapsed - 5050) / 1400, now);
        }
      }

      // Pixel scan and table vignette unify generated sprites with the code-native battlefield.
      ctx.fillStyle = 'rgba(255,255,255,.025)';
      for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1);
      // Stepped edge falloff keeps the framing graphic without reintroducing smooth gradients.
      for (let edge = 0; edge < 7; edge += 1) {
        const inset = edge * 13;
        ctx.fillStyle = `rgba(0,0,0,${.1 - edge * .011})`;
        ctx.fillRect(inset, inset, w - inset * 2, 8);
        ctx.fillRect(inset, h - inset - 8, w - inset * 2, 8);
        ctx.fillRect(inset, inset, 8, h - inset * 2);
        ctx.fillRect(w - inset - 8, inset, 8, h - inset * 2);
      }
      frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
    };
  }, [mode]);

  return <canvas ref={canvasRef} className={`hero-battlefield hero-battlefield-${mode}`} aria-hidden="true" data-phase={phase} />;
};

