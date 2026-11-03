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

const quad = (ctx: CanvasRenderingContext2D, points: Point[], fill: string, stroke?: string) => {
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  points.slice(1).forEach((point) => ctx.lineTo(point.x, point.y));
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
  ctx.moveTo(points[0].x, points[0].y);
  points.slice(1).forEach((point) => ctx.lineTo(point.x, point.y));
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
};

const drawPixelLabel = (ctx: CanvasRenderingContext2D, point: Point, title: string, price: string, metal: string, color: string, alpha = 1) => {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const w = 138;
  const h = 52;
  const x = Math.round(point.x - w / 2);
  const y = Math.round(point.y - h - 28);
  ctx.fillStyle = 'rgba(3,8,12,.88)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + .5, y + .5, w - 1, h - 1);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, 5, h);
  ctx.font = '7px "Press Start 2P", monospace';
  ctx.fillText(title, x + 13, y + 14);
  ctx.fillStyle = '#f3ead1';
  ctx.font = 'bold 15px "Rajdhani", monospace';
  ctx.fillText(price, x + 13, y + 33);
  ctx.fillStyle = '#9ca8a6';
  ctx.font = '8px "JetBrains Mono", monospace';
  ctx.fillText(metal, x + 76, y + 32);
  ctx.restore();
};

const drawMissile = (ctx: CanvasRenderingContext2D, point: Point, angle: number, scale: number, kind: 'regime' | 'patriot', flameTick: number) => {
  ctx.save();
  ctx.translate(Math.round(point.x), Math.round(point.y));
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.shadowColor = 'rgba(0,0,0,.8)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 9;

  const isPatriot = kind === 'patriot';
  const body = isPatriot ? '#d7e2e5' : '#ddd7c4';
  const shade = isPatriot ? '#637a84' : '#6f7067';
  const band = isPatriot ? '#378bc4' : '#a92c24';
  const flame = isPatriot ? '#66c7ff' : '#ff6933';

  ctx.fillStyle = flame;
  ctx.shadowColor = flame;
  ctx.shadowBlur = 15;
  const flicker = 24 + (flameTick % 3) * 5;
  quad(ctx, [{ x: -54 - flicker, y: 0 }, { x: -49, y: -7 }, { x: -49, y: 7 }], flame);
  quad(ctx, [{ x: -65 - flicker, y: 0 }, { x: -49, y: -3 }, { x: -49, y: 3 }], '#fff7bb');
  ctx.shadowBlur = 0;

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
  ctx.translate(point.x, point.y);
  ctx.scale(scale, scale);
  ctx.shadowColor = '#258dce';
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#173c55';
  ctx.fillRect(-30, -8, 60, 20);
  ctx.fillStyle = '#1f587c';
  ctx.fillRect(-36, 8, 72, 11);
  ctx.fillStyle = '#10212b';
  for (let i = 0; i < 4; i += 1) ctx.fillRect(-30 + i * 17, 19, 12, 7);
  ctx.save();
  ctx.rotate(-.22);
  ctx.fillStyle = '#51656b';
  ctx.fillRect(-24, -29, 48, 22);
  ctx.strokeStyle = '#9ab1b5';
  ctx.lineWidth = 2;
  ctx.strokeRect(-24, -29, 48, 22);
  ctx.fillStyle = '#24343a';
  for (let x = -19; x <= 15; x += 11) {
    ctx.fillRect(x, -25, 7, 6);
    ctx.fillRect(x, -16, 7, 6);
  }
  ctx.restore();
  ctx.strokeStyle = `rgba(82,190,255,${.35 + Math.sin(tick * .002) * .14})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 45, -2.8, -.4);
  ctx.stroke();
  ctx.restore();
};

const drawRadar = (ctx: CanvasRenderingContext2D, point: Point, scale: number, tick: number) => {
  ctx.save();
  ctx.translate(point.x, point.y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#133a43';
  ctx.fillRect(-14, 6, 28, 10);
  ctx.fillRect(-4, -8, 8, 18);
  ctx.rotate(Math.sin(tick * .0007) * .25 - .35);
  ctx.strokeStyle = '#64cad5';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -8, 19, Math.PI * .1, Math.PI * .9);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -8); ctx.lineTo(0, -24); ctx.stroke();
  ctx.restore();
};

const drawMinigun = (ctx: CanvasRenderingContext2D, point: Point, scale: number, angle: number) => {
  ctx.save();
  ctx.translate(point.x, point.y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#6e4c1f';
  ctx.beginPath(); ctx.ellipse(0, 7, 17, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d6a346';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 5, 10, 0, Math.PI * 2); ctx.stroke();
  ctx.rotate(angle);
  ctx.fillStyle = '#dfb256';
  ctx.fillRect(-2, -4, 25, 5);
  ctx.fillStyle = '#fff0a6';
  ctx.fillRect(20, -4, 8, 2);
  ctx.restore();
};

const drawDecoy = (ctx: CanvasRenderingContext2D, point: Point, scale: number) => {
  ctx.save();
  ctx.translate(point.x, point.y);
  ctx.scale(scale, scale);
  quad(ctx, [{ x: 0, y: -18 }, { x: 18, y: 0 }, { x: 0, y: 18 }, { x: -18, y: 0 }], '#7e641d', '#f1ce55');
  ctx.fillStyle = '#e0b83a';
  ctx.fillRect(-3, -12, 6, 24);
  ctx.fillRect(-12, -3, 24, 6);
  ctx.restore();
};

const drawJet = (ctx: CanvasRenderingContext2D, point: Point, scale: number, angle: number, bright = false) => {
  ctx.save();
  ctx.translate(point.x, point.y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.shadowColor = bright ? '#bceaff' : '#4bbfff';
  ctx.shadowBlur = bright ? 15 : 7;
  const metal = bright ? '#eef9ff' : '#86b9d2';
  quad(ctx, [{ x: 32, y: 0 }, { x: 7, y: -5 }, { x: -24, y: -31 }, { x: -10, y: -4 }, { x: -30, y: -11 }, { x: -23, y: 0 }, { x: -30, y: 11 }, { x: -10, y: 4 }, { x: -24, y: 31 }, { x: 7, y: 5 }], metal, '#d8f4ff');
  ctx.fillStyle = '#225d83';
  ctx.fillRect(-10, -3, 28, 6);
  ctx.fillStyle = '#67d2ff';
  ctx.fillRect(-28, -2, 8, 4);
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
  ctx.translate(point.x, point.y);
  ctx.scale(scale, scale);
  const pulse = .55 + Math.sin(tick * .002 + index) * .18;
  ctx.strokeStyle = `rgba(232,74,48,${pulse})`;
  ctx.setLineDash([4, 5]);
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 4, 36, 18, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 4, 48, 25, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  quad(ctx, [{ x: -25, y: 7 }, { x: 0, y: -9 }, { x: 25, y: 7 }, { x: 0, y: 23 }], '#581a17', '#ef5c43');
  quad(ctx, [{ x: -15, y: 4 }, { x: 0, y: -6 }, { x: 15, y: 4 }, { x: 0, y: 14 }], '#9f2b21');
  ctx.fillStyle = '#ff8b4d';
  ctx.fillRect(-3, -18, 6, 19);
  quad(ctx, [{ x: 0, y: -28 }, { x: -5, y: -18 }, { x: 5, y: -18 }], '#e8d8b5');
  ctx.restore();
};

const drawCivilian = (ctx: CanvasRenderingContext2D, point: Point, scale: number) => {
  ctx.save();
  ctx.translate(point.x, point.y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#315f35';
  ctx.fillRect(-16, -2, 32, 21);
  quad(ctx, [{ x: -21, y: -2 }, { x: 0, y: -18 }, { x: 21, y: -2 }], '#51804a', '#76aa68');
  ctx.fillStyle = '#d5bd70';
  ctx.fillRect(-4, 7, 8, 12);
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

  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#02070b');
  sky.addColorStop(.28, '#0a1719');
  sky.addColorStop(1, '#040708');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  const leftCoast = (v: number) => .205 + Math.sin(v * 10.5) * .012 + Math.sin(v * 26) * .006;
  const rightCoast = (v: number) => .29 + Math.sin(v * 8.2 + 1.4) * .018 + Math.sin(v * 21) * .008;
  const cellsX = 64;
  const cellsY = 42;
  for (let y = 0; y < cellsY; y += 1) {
    for (let x = 0; x < cellsX; x += 1) {
      const u0 = x / cellsX;
      const u1 = (x + 1) / cellsX;
      const v0 = y / cellsY;
      const v1 = (y + 1) / cellsY;
      const u = (u0 + u1) / 2;
      const n = seeded(x + y * cellsX);
      let fill = '#162f32';
      if (u < leftCoast((v0 + v1) / 2)) fill = n > .72 ? '#233f32' : n > .34 ? '#19362d' : '#122a28';
      else if (u < rightCoast((v0 + v1) / 2)) fill = n > .7 ? '#153e4b' : n > .3 ? '#0f303e' : '#0b2533';
      else fill = n > .72 ? '#563624' : n > .34 ? '#402a1d' : '#312118';
      quad(ctx, [map(u0, v0), map(u1, v0), map(u1, v1), map(u0, v1)], fill, 'rgba(160,190,171,.055)');
      if (n > .91 && (u < .2 || u > .31)) {
        const p = map(u, v0 + .5 / cellsY);
        const height = (2 + n * 6) * (.5 + v0);
        ctx.fillStyle = u < .29 ? 'rgba(68,100,70,.34)' : 'rgba(112,67,38,.42)';
        ctx.fillRect(Math.round(p.x - 7), Math.round(p.y - height), 14, height);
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

  // Topographic marks, roads and canyons turn the tactical grid into a landscape.
  for (let band = 0; band < 6; band += 1) {
    const contour: Point[] = [];
    for (let i = 0; i <= 18; i += 1) {
      const v = .08 + i / 21;
      const u = .018 + band * .027 + Math.sin(v * 13 + band) * .01;
      contour.push(map(u, v));
    }
    line(ctx, contour, `rgba(94,137,90,${.1 + band * .012})`, 2);
  }
  for (let canyon = 0; canyon < 7; canyon += 1) {
    const a = map(.34 + seeded(canyon) * .61, .08 + seeded(canyon + 9) * .79);
    const b = { x: a.x + 35 + seeded(canyon + 18) * 80, y: a.y + 18 + seeded(canyon + 27) * 60 };
    line(ctx, [a, b], 'rgba(111,49,29,.72)', 7);
    line(ctx, [a, b], 'rgba(190,103,58,.26)', 2);
  }
  const regimeRoad = [map(.92, .2), map(.74, .49), map(.55, .7), map(.36, .88)];
  line(ctx, regimeRoad, 'rgba(191,137,70,.22)', 9);
  line(ctx, regimeRoad, 'rgba(219,171,96,.25)', 2);
  const coalitionRoad = [map(.04, .18), map(.17, .42), map(.07, .68), map(.18, .88)];
  line(ctx, coalitionRoad, 'rgba(95,146,133,.2)', 8);
  line(ctx, coalitionRoad, 'rgba(125,186,174,.23)', 2);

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

  // A small coalition footprint behaves like a crowded carrier deck.
  [[.03,.82],[.08,.84],[.13,.82],[.17,.87],[.045,.68],[.145,.7]].forEach(([u,v], index) => {
    const p = map(u,v);
    ctx.fillStyle = index % 2 ? '#1b5271' : '#183c57';
    ctx.fillRect(p.x - 18, p.y - 10, 36, 20);
    ctx.strokeStyle = 'rgba(103,207,255,.55)';
    ctx.strokeRect(p.x - 18, p.y - 10, 36, 20);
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

  // Faction light, kept below the central title so it reads as land ownership rather than a UI split.
  const blue = ctx.createRadialGradient(w * .09, h * .64, 0, w * .09, h * .64, w * .22);
  blue.addColorStop(0, 'rgba(44,166,241,.34)'); blue.addColorStop(1, 'rgba(25,130,205,0)');
  ctx.fillStyle = blue; ctx.fillRect(0, 0, w, h);
  const red = ctx.createRadialGradient(w * .72, h * .64, 0, w * .72, h * .64, w * .66);
  red.addColorStop(0, 'rgba(167,43,29,.23)'); red.addColorStop(1, 'rgba(138,34,24,.025)');
  ctx.fillStyle = red; ctx.fillRect(0, 0, w, h);

  if (mode === 'title') {
    // Ambient exchanges keep the title alive without competing with menu legibility.
    const cycle = (tick % 6200) / 6200;
    const start = map(.84, .39);
    const end = map(.19, .34);
    const p = { x: mix(start.x, end.x, cycle), y: mix(start.y, end.y, cycle) - Math.sin(cycle * Math.PI) * h * .18 };
    const past: Point[] = [];
    for (let i = 10; i >= 1; i -= 1) {
      const q = clamp(cycle - i * .012);
      past.push({ x: mix(start.x, end.x, q), y: mix(start.y, end.y, q) - Math.sin(q * Math.PI) * h * .18 });
    }
    past.push(p);
    line(ctx, past, 'rgba(255,92,48,.46)', 3);
    drawMissile(ctx, p, Math.atan2(end.y - start.y, end.x - start.x), .28 + cycle * .13, 'regime', Math.floor(tick / 80));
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
      const dpr = Math.min(window.devicePixelRatio || 1, 1.4);
      const width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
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
          drawPixelLabel(ctx, { x: missilePoint.x, y: missilePoint.y - 12 * missileScale }, 'INBOUND ASSET', '12 M $', '3.2 T', '#ff6548', clamp(1 - Math.max(0, missileProgress - .86) / .14));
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
          drawPixelLabel(ctx, { x: pPoint.x, y: pPoint.y + 55 }, 'COUNTER-ASSET', '6 M $', '1.8 T', '#63c9ff', 1);
        }

        if (elapsed >= 5050 && elapsed < 6450) {
          drawDisintegration(ctx, intercept, (elapsed - 5050) / 1400, now);
        }
      }

      // Pixel scan and table vignette unify generated sprites with the code-native battlefield.
      ctx.fillStyle = 'rgba(255,255,255,.025)';
      for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1);
      const vignette = ctx.createRadialGradient(w / 2, h * .52, Math.min(w, h) * .18, w / 2, h * .52, Math.max(w, h) * .68);
      vignette.addColorStop(0, 'rgba(0,0,0,0)');
      vignette.addColorStop(1, 'rgba(0,0,0,.76)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, w, h);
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

