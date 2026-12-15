// Canvas vector art for the twin market panels. One scene-graph, drawn twice:
// left as Mimi left it, right with Raja Tikus's mutations. Bright morning,
// thick outlines, big shapes that survive being shrunk to a 350px panel.
import { PANEL_W, PANEL_H } from './scenes.js';

const INK = '#3a2410';
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function circle(ctx, x, y, r, fill, stroke = INK, lw = 4) { // v14: bolder outlines everywhere
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); }
}
function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); // v14: thicker goods outlines
}
function line(ctx, x1, y1, x2, y2, color = INK, lw = 3) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.lineWidth = lw; ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.stroke();
}
function text(ctx, str, x, y, size, color = INK, align = 'center', weight = 800) {
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color; ctx.fillText(str, x, y);
}

// ---- individual market goods, each ~70px so a mutation reads at a glance ----
const DRAW = {
  sun(ctx, it) {
    // v14: bigger morning sun with a soft halo, still one clean shape
    const halo = ctx.createRadialGradient(it.x, it.y, 20, it.x, it.y, 62);
    halo.addColorStop(0, 'rgba(255,210,62,0.55)'); halo.addColorStop(1, 'rgba(255,210,62,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(it.x, it.y, 62, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      line(ctx, it.x + Math.cos(a) * 39, it.y + Math.sin(a) * 39, it.x + Math.cos(a) * 54, it.y + Math.sin(a) * 54, '#f2a007', 7);
    }
    circle(ctx, it.x, it.y, 35, '#ffd23e', INK, 4);
    circle(ctx, it.x - 12, it.y - 5, 4, INK, null); circle(ctx, it.x + 12, it.y - 5, 4, INK, null);
    ctx.fillStyle = 'rgba(255,120,140,0.6)';
    for (const dx of [-20, 20]) { ctx.beginPath(); ctx.ellipse(it.x + dx, it.y + 7, 7, 4.5, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.beginPath(); ctx.arc(it.x, it.y + 5, 14, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  },
  cloud(ctx, it) {
    ctx.fillStyle = '#ffffff';
    for (const [dx, dy, r] of [[-30, 8, 22], [0, -6, 30], [32, 8, 22], [0, 12, 26]]) {
      ctx.beginPath(); ctx.arc(it.x + dx, it.y + dy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.lineWidth = 3; ctx.strokeStyle = '#9fc6dd';
    ctx.beginPath(); ctx.arc(it.x, it.y - 6, 30, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  },
  bird(ctx, it) {
    // v14: plump little body between bolder wings, reads as a bird not a mark
    ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(it.x - 15, it.y, 15, Math.PI * 1.12, Math.PI * 1.95); ctx.stroke();
    ctx.beginPath(); ctx.arc(it.x + 15, it.y, 15, Math.PI * 1.05, Math.PI * 1.88); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(it.x, it.y + 3, 9, 6.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
    circle(ctx, it.x + 3, it.y + 1, 1.8, INK, null);
    ctx.beginPath(); ctx.moveTo(it.x + 8, it.y + 3); ctx.lineTo(it.x + 15, it.y + 5); ctx.lineTo(it.x + 8, it.y + 7); ctx.closePath();
    ctx.fillStyle = '#f2a007'; ctx.fill();
  },
  bunting(ctx, it) {
    const cols = ['#e2483d', '#f2b134', '#3d9b4f', '#1f7fa8', '#d94f8e'];
    ctx.beginPath(); ctx.moveTo(8, it.y - 26);
    ctx.quadraticCurveTo(300, it.y + 22, 592, it.y - 26);
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const t = (i + 0.5) / 9;
      const x = 8 + t * 584;
      const y = (1 - t) * (1 - t) * (it.y - 26) + 2 * (1 - t) * t * (it.y + 22) + t * t * (it.y - 26);
      ctx.beginPath(); ctx.moveTo(x - 11, y); ctx.lineTo(x + 11, y); ctx.lineTo(x, y + 22); ctx.closePath();
      ctx.fillStyle = cols[i % cols.length]; ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
    }
  },
  sign(ctx, it, morning) {
    rr(ctx, it.x - 138, it.y - 34, 276, 68, 12);
    ctx.fillStyle = '#fff8e6'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = morning.awning[0]; ctx.stroke();
    text(ctx, it.label, it.x - 40, it.y + 1, it.label.length > 10 ? 24 : it.label.length > 7 ? 28 : 33, INK);
    rr(ctx, it.x + 68, it.y - 22, 64, 44, 9);
    ctx.fillStyle = '#e2483d'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    text(ctx, it.price, it.x + 100, it.y + 1, 17, '#ffffff');
  },
  clock(ctx, it) {
    circle(ctx, it.x, it.y, 30, '#ffffff');
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      line(ctx, it.x + Math.cos(a) * 23, it.y + Math.sin(a) * 23, it.x + Math.cos(a) * 27, it.y + Math.sin(a) * 27, INK, 2.5);
    }
    line(ctx, it.x, it.y, it.x + 4, it.y - 17, INK, 5);
    line(ctx, it.x, it.y, it.x + 15, it.y + 6, '#e2483d', 4);
    circle(ctx, it.x, it.y, 4, INK, null);
  },
  crate(ctx, it) {
    for (const [dx, dy] of [[-24, -26], [0, -34], [24, -26], [-12, -16], [12, -16]]) circle(ctx, it.x + dx, it.y + dy, 15, it.color);
    rr(ctx, it.x - 42, it.y - 14, 84, 46, 5);
    ctx.fillStyle = '#b97a3c'; ctx.fill(); ctx.lineWidth = 4.5; ctx.strokeStyle = INK; ctx.stroke();
    line(ctx, it.x - 42, it.y + 2, it.x + 42, it.y + 2, '#8a5a28', 4);
    line(ctx, it.x - 42, it.y + 17, it.x + 42, it.y + 17, '#8a5a28', 4);
  },
  basket(ctx, it) {
    for (const [dx, dy] of [[-22, -24], [2, -32], [24, -22]]) circle(ctx, it.x + dx, it.y + dy, 14, it.color);
    ctx.beginPath(); ctx.moveTo(it.x - 40, it.y - 12); ctx.lineTo(it.x + 40, it.y - 12);
    ctx.lineTo(it.x + 28, it.y + 32); ctx.lineTo(it.x - 28, it.y + 32); ctx.closePath();
    ctx.fillStyle = '#d9a45b'; ctx.fill(); ctx.lineWidth = 4.5; ctx.strokeStyle = INK; ctx.stroke();
    line(ctx, it.x - 36, it.y + 2, it.x + 36, it.y + 2, '#a8742f', 3.5);
    line(ctx, it.x - 32, it.y + 16, it.x + 32, it.y + 16, '#a8742f', 3.5);
  },
  jar(ctx, it) {
    rr(ctx, it.x - 24, it.y - 30, 48, 62, 10);
    ctx.fillStyle = it.color; ctx.fill(); ctx.lineWidth = 4.5; ctx.strokeStyle = INK; ctx.stroke();
    rr(ctx, it.x - 27, it.y - 42, 54, 14, 6);
    ctx.fillStyle = '#8a5a28'; ctx.fill(); ctx.stroke();
    rr(ctx, it.x - 15, it.y - 12, 30, 26, 5);
    ctx.fillStyle = '#fff8e6'; ctx.fill(); ctx.lineWidth = 2.5; ctx.stroke();
    circle(ctx, it.x, it.y + 1, 7, '#e2483d', null);
    line(ctx, it.x - 16, it.y - 24, it.x - 16, it.y + 22, 'rgba(255,255,255,0.65)', 6);
  },
  bottle(ctx, it) {
    rr(ctx, it.x - 9, it.y - 44, 18, 20, 4);
    ctx.fillStyle = it.color; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    rr(ctx, it.x - 22, it.y - 26, 44, 58, 12);
    ctx.fillStyle = it.color; ctx.fill(); ctx.stroke();
    rr(ctx, it.x - 22, it.y - 2, 44, 20, 4);
    ctx.fillStyle = '#fff8e6'; ctx.fill(); ctx.lineWidth = 2.5; ctx.stroke();
    circle(ctx, it.x, it.y + 8, 6, '#f2762e', null);
  },
  melon(ctx, it) {
    ellipse(ctx, it.x, it.y, 38, 30, it.color === '#e2483d' ? '#3d9b4f' : it.color);
    for (const dx of [-20, 0, 20]) {
      ctx.beginPath(); ctx.ellipse(it.x + dx, it.y, 9, 27, 0, 0, Math.PI * 2);
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(20,70,30,0.55)'; ctx.stroke();
    }
    line(ctx, it.x, it.y - 30, it.x + 8, it.y - 42, '#5a3d16', 5);
  },
  pineapple(ctx, it) {
    for (const a of [-0.6, -0.25, 0.1, 0.45]) {
      ctx.beginPath(); ctx.moveTo(it.x, it.y - 22);
      ctx.quadraticCurveTo(it.x + Math.sin(a) * 34, it.y - 52, it.x + Math.sin(a) * 44, it.y - 62);
      ctx.lineWidth = 7; ctx.strokeStyle = '#2e8b4f'; ctx.lineCap = 'round'; ctx.stroke();
    }
    ellipse(ctx, it.x, it.y + 4, 27, 36, '#f2b134');
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#b97a1e';
    for (const d of [-24, -8, 8, 24]) {
      line(ctx, it.x - 24, it.y + d, it.x + 24, it.y + d + 14, '#b97a1e', 2.5);
      line(ctx, it.x + 24, it.y + d, it.x - 24, it.y + d + 14, '#b97a1e', 2.5);
    }
  },
  banana(ctx, it) {
    for (const dx of [-20, 0, 20]) {
      ctx.beginPath();
      ctx.moveTo(it.x + dx - 8, it.y - 34);
      ctx.quadraticCurveTo(it.x + dx - 16, it.y + 18, it.x + dx + 16, it.y + 30);
      ctx.quadraticCurveTo(it.x + dx + 2, it.y + 6, it.x + dx + 8, it.y - 30);
      ctx.closePath();
      ctx.fillStyle = '#ffd23e'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    }
    rr(ctx, it.x - 8, it.y - 44, 16, 14, 4);
    ctx.fillStyle = '#5a3d16'; ctx.fill();
  },
  flowerpot(ctx, it) {
    for (const [dx, dy] of [[-24, -34], [0, -46], [24, -34], [-12, -20], [14, -22]]) {
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        circle(ctx, it.x + dx + Math.cos(a) * 9, it.y + dy + Math.sin(a) * 9, 8, it.color, INK, 2);
      }
      circle(ctx, it.x + dx, it.y + dy, 6, '#ffd23e', INK, 2);
    }
    ctx.beginPath(); ctx.moveTo(it.x - 30, it.y - 8); ctx.lineTo(it.x + 30, it.y - 8);
    ctx.lineTo(it.x + 21, it.y + 34); ctx.lineTo(it.x - 21, it.y + 34); ctx.closePath();
    ctx.fillStyle = '#c25e3a'; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
    rr(ctx, it.x - 34, it.y - 16, 68, 12, 5);
    ctx.fillStyle = '#a84a2c'; ctx.fill(); ctx.stroke();
  },
  plant(ctx, it) {
    for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
      ellipse(ctx, it.x + Math.sin(a) * 26, it.y - 34 - Math.cos(a) * 8, 11, 24, it.color === '#e2483d' ? '#3d9b4f' : it.color, a);
    }
    ctx.beginPath(); ctx.moveTo(it.x - 27, it.y - 6); ctx.lineTo(it.x + 27, it.y - 6);
    ctx.lineTo(it.x + 19, it.y + 34); ctx.lineTo(it.x - 19, it.y + 34); ctx.closePath();
    ctx.fillStyle = '#1f7fa8'; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
    circle(ctx, it.x, it.y + 13, 8, '#ffd23e', INK, 2.5);
  },
  fish(ctx, it) {
    ellipse(ctx, it.x - 4, it.y, 36, 19, it.color);
    ctx.beginPath(); ctx.moveTo(it.x + 26, it.y); ctx.lineTo(it.x + 48, it.y - 18); ctx.lineTo(it.x + 48, it.y + 18); ctx.closePath();
    ctx.fillStyle = it.color; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    circle(ctx, it.x - 22, it.y - 4, 4.5, INK, null);
    ctx.beginPath(); ctx.arc(it.x - 8, it.y, 13, -1.1, 1.1);
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.stroke();
    ellipse(ctx, it.x + 4, it.y - 14, 12, 7, 'rgba(255,255,255,0.5)', -0.5);
  },
  bread(ctx, it) {
    rr(ctx, it.x - 38, it.y - 20, 76, 44, 20);
    ctx.fillStyle = '#e0a458'; ctx.fill(); ctx.lineWidth = 4.5; ctx.strokeStyle = INK; ctx.stroke();
    for (const dx of [-20, 0, 20]) line(ctx, it.x + dx - 7, it.y - 12, it.x + dx + 7, it.y + 2, '#b97a3c', 5);
  },
  cake(ctx, it) {
    rr(ctx, it.x - 38, it.y - 4, 76, 34, 7);
    ctx.fillStyle = it.color; ctx.fill(); ctx.lineWidth = 4.5; ctx.strokeStyle = INK; ctx.stroke();
    rr(ctx, it.x - 38, it.y - 16, 76, 16, 7);
    ctx.fillStyle = '#fff6e3'; ctx.fill(); ctx.stroke();
    for (const dx of [-24, 0, 24]) circle(ctx, it.x + dx, it.y - 24, 8, '#e2483d');
    line(ctx, it.x - 38, it.y + 14, it.x + 38, it.y + 14, 'rgba(255,255,255,0.7)', 5);
  },
  eggs(ctx, it) {
    rr(ctx, it.x - 42, it.y - 8, 84, 36, 7);
    ctx.fillStyle = '#cbb59a'; ctx.fill(); ctx.lineWidth = 4.5; ctx.strokeStyle = INK; ctx.stroke();
    for (const dx of [-28, -9, 9, 28]) ellipse(ctx, it.x + dx, it.y - 16, 11, 15, '#fff6e3');
    line(ctx, it.x - 42, it.y + 10, it.x + 42, it.y + 10, '#a68a68', 3.5);
  },
  chili(ctx, it) {
    line(ctx, it.x, it.y - 46, it.x, it.y + 38, '#5a3d16', 3.5);
    for (let i = 0; i < 5; i++) {
      const y = it.y - 34 + i * 17; const dir = i % 2 ? 1 : -1;
      ctx.beginPath();
      ctx.moveTo(it.x, y);
      ctx.quadraticCurveTo(it.x + dir * 30, y + 2, it.x + dir * 34, y + 22);
      ctx.quadraticCurveTo(it.x + dir * 14, y + 16, it.x, y + 10);
      ctx.closePath();
      ctx.fillStyle = it.color === '#3d9b4f' ? '#3d9b4f' : '#e2483d'; ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
    }
  },
  sack(ctx, it) {
    ctx.beginPath();
    ctx.moveTo(it.x - 16, it.y - 38); ctx.lineTo(it.x + 16, it.y - 38);
    ctx.quadraticCurveTo(it.x + 40, it.y - 6, it.x + 34, it.y + 30);
    ctx.lineTo(it.x - 34, it.y + 30);
    ctx.quadraticCurveTo(it.x - 40, it.y - 6, it.x - 16, it.y - 38);
    ctx.closePath();
    ctx.fillStyle = it.color; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
    rr(ctx, it.x - 18, it.y - 46, 36, 12, 5);
    ctx.fillStyle = '#8a5a28'; ctx.fill(); ctx.stroke();
    circle(ctx, it.x, it.y + 2, 13, '#fff8e6');
    text(ctx, 'kg', it.x, it.y + 3, 15, INK);
  },
  scale(ctx, it) {
    line(ctx, it.x, it.y - 40, it.x, it.y + 24, INK, 6);
    line(ctx, it.x - 42, it.y - 34, it.x + 42, it.y - 34, INK, 5);
    for (const dir of [-1, 1]) {
      line(ctx, it.x + dir * 42, it.y - 34, it.x + dir * 30, it.y - 8, INK, 2.5);
      line(ctx, it.x + dir * 42, it.y - 34, it.x + dir * 54, it.y - 8, INK, 2.5);
      ctx.beginPath(); ctx.arc(it.x + dir * 42, it.y - 10, 17, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.lineWidth = 4; ctx.strokeStyle = '#b97a1e'; ctx.stroke();
    }
    circle(ctx, it.x - 42, it.y - 16, 10, '#e2483d');
    rr(ctx, it.x - 26, it.y + 22, 52, 14, 5);
    ctx.fillStyle = '#7a4a21'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  },
  carrot(ctx, it) {
    for (const dx of [-22, 0, 22]) {
      for (const a of [-0.4, 0, 0.4]) line(ctx, it.x + dx, it.y - 16, it.x + dx + Math.sin(a) * 20, it.y - 44, '#2e8b4f', 5);
      ctx.beginPath(); ctx.moveTo(it.x + dx - 13, it.y - 16); ctx.lineTo(it.x + dx + 13, it.y - 16);
      ctx.lineTo(it.x + dx, it.y + 36); ctx.closePath();
      ctx.fillStyle = '#f2762e'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      line(ctx, it.x + dx - 8, it.y - 2, it.x + dx + 6, it.y - 2, '#c25e1e', 3);
      line(ctx, it.x + dx - 5, it.y + 12, it.x + dx + 4, it.y + 12, '#c25e1e', 3);
    }
  },
  cabbage(ctx, it) {
    circle(ctx, it.x, it.y, 34, '#7ec850');
    for (const r of [24, 15]) {
      ctx.beginPath(); ctx.arc(it.x, it.y, r, 0, Math.PI * 2);
      ctx.lineWidth = 3; ctx.strokeStyle = '#3d9b4f'; ctx.stroke();
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      line(ctx, it.x + Math.cos(a) * 15, it.y + Math.sin(a) * 15, it.x + Math.cos(a) * 33, it.y + Math.sin(a) * 33, '#3d9b4f', 3);
    }
  },
  cheese(ctx, it) {
    ctx.beginPath(); ctx.moveTo(it.x - 40, it.y + 24); ctx.lineTo(it.x + 40, it.y + 24);
    ctx.lineTo(it.x + 40, it.y - 26); ctx.closePath();
    ctx.fillStyle = '#ffd23e'; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
    for (const [dx, dy, r] of [[18, 8, 8], [30, -8, 6], [-2, 14, 6], [8, -2, 5]]) circle(ctx, it.x + dx, it.y + dy, r, '#e8a81c', INK, 2);
  },
  teapot(ctx, it) {
    ellipse(ctx, it.x, it.y + 4, 34, 27, it.color);
    ctx.beginPath(); ctx.moveTo(it.x - 30, it.y - 4); ctx.lineTo(it.x - 52, it.y - 22); ctx.lineTo(it.x - 44, it.y + 8); ctx.closePath();
    ctx.fillStyle = it.color; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.arc(it.x + 36, it.y + 2, 15, -1.2, 1.2);
    ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    rr(ctx, it.x - 14, it.y - 30, 28, 10, 5);
    ctx.fillStyle = INK; ctx.fill();
    circle(ctx, it.x, it.y - 36, 6, '#ffd23e');
    circle(ctx, it.x - 6, it.y + 6, 8, 'rgba(255,255,255,0.55)', null);
  },
  bucket(ctx, it) {
    ctx.beginPath(); ctx.moveTo(it.x - 34, it.y - 22); ctx.lineTo(it.x + 34, it.y - 22);
    ctx.lineTo(it.x + 26, it.y + 32); ctx.lineTo(it.x - 26, it.y + 32); ctx.closePath();
    ctx.fillStyle = it.color; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
    ellipse(ctx, it.x, it.y - 22, 34, 9, '#bfe9ff');
    ctx.beginPath(); ctx.arc(it.x, it.y - 22, 32, Math.PI * 1.08, Math.PI * 1.92);
    ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    line(ctx, it.x - 30, it.y + 4, it.x + 30, it.y + 4, 'rgba(255,255,255,0.6)', 5);
  },
  hat(ctx, it) {
    ellipse(ctx, it.x, it.y + 14, 44, 13, '#e8c87a');
    ctx.beginPath(); ctx.arc(it.x, it.y + 12, 27, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = '#e8c87a'; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.arc(it.x, it.y + 12, 27, Math.PI * 1.12, Math.PI * 1.88);
    ctx.lineWidth = 9; ctx.strokeStyle = it.color; ctx.stroke();
  },
  mimi(ctx, it, morning, opts) { drawCat(ctx, it.x, it.y, it.s, false, opts && opts.mimiPose); },
  rat(ctx, it) { drawRat(ctx, it.x, it.y, it.s, false); },
  raja(ctx, it) { drawRat(ctx, it.x, it.y, it.s, true); },
};

// pose: 'happy' (paws up, streak burning / morning clear) or 'worried'
// (bell about to ring); identical in both panels, never a difference.
export function drawCat(ctx, x, y, s, crown, pose) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (pose === 'happy') {
    for (const dir of [-1, 1]) {
      line(ctx, dir * 24, 18, dir * 44, -22, '#f2762e', 13);
      circle(ctx, dir * 46, -26, 10, '#fff0d6');
    }
  } else if (pose === 'worried') {
    for (const dir of [-1, 1]) ellipse(ctx, dir * 30, 44, 10, 16, '#f2762e');
  }
  // tail
  ctx.beginPath(); ctx.moveTo(26, 34); ctx.quadraticCurveTo(58, 30, 54, -6);
  ctx.lineWidth = 13; ctx.strokeStyle = '#f2762e'; ctx.lineCap = 'round'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(54, -6); ctx.lineTo(53, 6);
  ctx.lineWidth = 13; ctx.strokeStyle = '#fff6e3'; ctx.stroke();
  ellipse(ctx, 0, 26, 30, 34, '#f68b2e');
  ellipse(ctx, 0, 36, 17, 22, '#fff0d6');
  for (const dir of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(dir * 26, -34); ctx.lineTo(dir * 34, -62); ctx.lineTo(dir * 6, -48); ctx.closePath();
    ctx.fillStyle = '#f68b2e'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(dir * 22, -40); ctx.lineTo(dir * 27, -54); ctx.lineTo(dir * 12, -45); ctx.closePath();
    ctx.fillStyle = '#ffb3c2'; ctx.fill();
  }
  circle(ctx, 0, -26, 32, '#f68b2e');
  for (const dx of [-16, 0, 16]) line(ctx, dx, -56, dx, -44, '#c25e1e', 4.5);
  // rosy cheeks + determined brows: Mimi is hunting, not posing
  ellipse(ctx, -21, -12, 8, 5.5, 'rgba(255,120,140,0.65)');
  ellipse(ctx, 21, -12, 8, 5.5, 'rgba(255,120,140,0.65)');
  if (pose !== 'happy' && pose !== 'worried') {
    line(ctx, -19, -41, -6, -37, INK, 3.5); line(ctx, 19, -41, 6, -37, INK, 3.5);
  }
  if (pose === 'happy') {
    for (const dir of [-1, 1]) {
      ctx.beginPath(); ctx.arc(dir * 12, -26, 6, Math.PI * 1.08, Math.PI * 1.92);
      ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
    }
  } else {
    circle(ctx, -12, -28, 5.5, INK, null); circle(ctx, 12, -28, 5.5, INK, null);
    circle(ctx, -10.5, -30, 1.6, '#fff', null); circle(ctx, 13.5, -30, 1.6, '#fff', null);
    if (pose === 'worried') {
      line(ctx, -19, -40, -6, -35, INK, 3.5); line(ctx, 19, -40, 6, -35, INK, 3.5);
      circle(ctx, 0, -4, 4.5, '#fff', INK, 2.5);
    }
  }
  ctx.beginPath(); ctx.moveTo(-5, -17); ctx.lineTo(5, -17); ctx.lineTo(0, -11); ctx.closePath();
  ctx.fillStyle = '#e2483d'; ctx.fill();
  ctx.beginPath(); ctx.arc(-6, -10, 6, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.arc(6, -10, 6, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
  for (const dir of [-1, 1]) for (const dy of [-4, 3]) {
    line(ctx, dir * 18, -16 + dy, dir * 38, -19 + dy * 1.6, INK, 2);
  }
  // v14 signature: teal market scarf with a chili pin, same in both panels
  ctx.beginPath();
  ctx.moveTo(-27, 2); ctx.quadraticCurveTo(0, 16, 27, 2);
  ctx.lineTo(24, 16); ctx.quadraticCurveTo(0, 29, -24, 16); ctx.closePath();
  ctx.fillStyle = '#1f7fa8'; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
  line(ctx, -24, 9, 24, 9, 'rgba(255,255,255,0.55)', 3);
  ctx.beginPath();
  ctx.moveTo(14, 14); ctx.lineTo(26, 14); ctx.lineTo(21, 36); ctx.lineTo(11, 30); ctx.closePath();
  ctx.fillStyle = '#166a8f'; ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
  circle(ctx, 17, 15, 6, '#ffd23e', INK, 2.5);
  ctx.beginPath(); ctx.moveTo(15, 18); ctx.quadraticCurveTo(22, 20, 20, 26);
  ctx.quadraticCurveTo(16, 22, 14, 19); ctx.closePath();
  ctx.fillStyle = '#e2483d'; ctx.fill();
  ellipse(ctx, -20, 56, 13, 8, '#f68b2e'); ellipse(ctx, 20, 56, 13, 8, '#f68b2e');
  if (crown) drawCrown(ctx, 0, -62, 1);
  ctx.restore();
}
function drawCrown(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-24, 8); ctx.lineTo(-24, -14); ctx.lineTo(-12, -2); ctx.lineTo(0, -20);
  ctx.lineTo(12, -2); ctx.lineTo(24, -14); ctx.lineTo(24, 8); ctx.closePath();
  ctx.fillStyle = '#ffd23e'; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
  circle(ctx, -13, 0, 4, '#1f7fa8', INK, 2);
  circle(ctx, 0, 0, 5, '#e2483d', INK, 2);
  circle(ctx, 13, 0, 4, '#3d9b4f', INK, 2);
  // v14: crown sparkles so Raja Tikus glints even at cover size
  for (const [sx, sy, ss] of [[-27, -18, 15], [27, -22, 18], [8, -30, 13]]) {
    text(ctx, '✦', sx, sy, ss, '#f7b500');
    text(ctx, '✦', sx, sy, ss * 0.55, '#fff3b0');
  }
  ctx.restore();
}
export function drawRat(ctx, x, y, s, king) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // dark cape silhouette behind him, so the culprit reads at a glance
  ctx.beginPath();
  ctx.moveTo(-6, -34); ctx.quadraticCurveTo(-52, -6, -44, 44);
  ctx.quadraticCurveTo(-20, 34, 0, 46); ctx.quadraticCurveTo(24, 34, 42, 44);
  ctx.quadraticCurveTo(48, -8, 8, -34); ctx.closePath();
  ctx.fillStyle = 'rgba(58,32,96,0.88)'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-24, 26); ctx.quadraticCurveTo(-58, 34, -64, 6);
  ctx.lineWidth = 6; ctx.strokeStyle = '#e8a0a8'; ctx.lineCap = 'round'; ctx.stroke();
  ellipse(ctx, 0, 16, 28, 26, '#8d8fa3');
  ellipse(ctx, 2, 24, 16, 17, '#d9dae6');
  circle(ctx, -16, -26, 13, '#8d8fa3'); circle(ctx, 16, -26, 13, '#8d8fa3');
  circle(ctx, -16, -26, 7, '#ffb3c2', null); circle(ctx, 16, -26, 7, '#ffb3c2', null);
  ellipse(ctx, 0, -12, 24, 21, '#9a9cb2');
  ellipse(ctx, 0, 0, 13, 10, '#d9dae6');
  circle(ctx, -9, -16, 3.8, INK, null); circle(ctx, 9, -16, 3.8, INK, null);
  circle(ctx, 0, -3, 4, '#e2483d', null);
  rr(ctx, -5, 5, 10, 10, 2); ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
  for (const dir of [-1, 1]) for (const dy of [0, 6]) {
    line(ctx, dir * 12, -2 + dy, dir * 34, -6 + dy * 1.7, INK, 1.8);
  }
  drawCrown(ctx, 0, -40, king ? 1.15 : 0.92); // Raja Tikus, crowned even off-duty
  ctx.restore();
}
export function drawChiliIcon(ctx, x, y, s, lit) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(0.5);
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.quadraticCurveTo(20, -8, 16, 14);
  ctx.quadraticCurveTo(6, 6, -4, -4);
  ctx.closePath();
  ctx.fillStyle = lit ? '#e2483d' : '#cbb59a'; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
  line(ctx, 0, -16, 6, -24, '#2e8b4f', 5);
  ctx.restore();
}

// Morning weather painted identically over BOTH panels (never a difference):
// rain/storm streaks, cloudy band, sunny glow, breeze leaves, storm bolt.
function drawWeather(ctx, weather, pulse) {
  if (!weather || weather === 'sunny') {
    const g = ctx.createRadialGradient(72, 66, 10, 72, 66, 240);
    g.addColorStop(0, 'rgba(255,210,62,0.5)'); g.addColorStop(1, 'rgba(255,210,62,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, PANEL_W, 300);
    return;
  }
  if (weather === 'cloudy') {
    ctx.fillStyle = 'rgba(120,140,160,0.28)';
    for (const [x, y, r] of [[70, 34, 52], [190, 22, 64], [330, 36, 56], [470, 24, 66], [570, 38, 50]]) {
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillRect(0, 0, PANEL_W, 44);
    return;
  }
  if (weather === 'breeze') {
    for (let i = 0; i < 16; i++) {
      const x = ((i * 83 + pulse * 90) % 640) - 20;
      const y = 60 + ((i * 61) % 420);
      ellipse(ctx, x, y, 13, 6, i % 2 ? '#3d9b4f' : '#7ec850');
    }
    return;
  }
  // rain + storm
  if (weather === 'storm') { ctx.fillStyle = 'rgba(60,50,110,0.22)'; ctx.fillRect(0, 0, PANEL_W, PANEL_H); }
  ctx.lineCap = 'round';
  for (let i = 0; i < 24; i++) {
    const x = (i * 97) % PANEL_W;
    const y = ((i * 149 + pulse * 340) % (PANEL_H + 40)) - 20;
    line(ctx, x, y, x - 6, y + 22, 'rgba(70,140,200,0.4)', 3);
  }
  if (weather === 'storm') {
    ctx.beginPath();
    ctx.moveTo(512, 18); ctx.lineTo(478, 92); ctx.lineTo(506, 92); ctx.lineTo(466, 168);
    ctx.lineTo(536, 74); ctx.lineTo(506, 74); ctx.lineTo(540, 18); ctx.closePath();
    ctx.fillStyle = '#ffd23e'; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
  }
}

// Festival mornings hang a lantern string over the stall, identical in
// both panels (never a difference); festival finds pay +10 extra coins.
function drawFestival(ctx, festival) {
  if (!festival) return;
  const cols = ['#e2483d', '#f2b134', '#d94f8e', '#1f7fa8', '#3d9b4f'];
  ctx.beginPath(); ctx.moveTo(6, 96);
  ctx.quadraticCurveTo(300, 124, 594, 96);
  ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const t = (i + 0.5) / 7;
    const x = 6 + t * 588;
    const y = (1 - t) * (1 - t) * 96 + 2 * (1 - t) * t * 124 + t * t * 96;
    line(ctx, x, y, x, y + 9, INK, 2.5);
    ellipse(ctx, x, y + 22, 13, 15, cols[i % cols.length]);
    line(ctx, x - 13, y + 22, x + 13, y + 22, 'rgba(255,255,255,0.65)', 2.5);
    line(ctx, x, y + 37, x, y + 48, '#f2a007', 3.5);
    circle(ctx, x, y + 22, 4, '#ffd23e', null);
  }
}
// The golden chili bunch Raja Tikus hangs on one difference, right panel
// only: gold chilies with sparkles, worth +100 flat when found.
export function drawGoldenChili(ctx, x, y) {
  const glow = ctx.createRadialGradient(x, y, 4, x, y, 52);
  glow.addColorStop(0, 'rgba(255,210,62,0.75)'); glow.addColorStop(1, 'rgba(255,210,62,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, 52, 0, Math.PI * 2); ctx.fill();
  for (const [dx, rot] of [[-16, -0.5], [0, 0], [16, 0.5]]) {
    ctx.save(); ctx.translate(x + dx, y); ctx.rotate(rot);
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.quadraticCurveTo(22, -10, 17, 22);
    ctx.quadraticCurveTo(6, 8, -6, -8);
    ctx.closePath();
    ctx.fillStyle = '#f7b500'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    line(ctx, 0, -24, 7, -34, '#2e8b4f', 6);
    ctx.restore();
  }
  for (const [dx, dy] of [[-34, -26], [34, -20], [-28, 24], [30, 26]]) {
    text(ctx, '✦', x + dx, y + dy, 22, '#f7b500');
  }
}

// Hero scene layers, identical in both panels (never a difference):
// background dock + sea + boats, mid stall wall with arches, foreground
// counter. One coherent place, big shapes, instead of a flat icon shelf.
function drawBackdrop(ctx, morning) {
  const sky = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  sky.addColorStop(0, morning.sky[0]); sky.addColorStop(0.5, morning.sky[1]); sky.addColorStop(1, '#ffe3ae');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  // soft god-rays from the morning sun corner
  ctx.fillStyle = 'rgba(255,215,110,0.16)';
  for (const [x2, w] of [[210, 46], [360, 60], [520, 44]]) {
    ctx.beginPath(); ctx.moveTo(60, 30); ctx.lineTo(x2, 300); ctx.lineTo(x2 + w, 300); ctx.closePath(); ctx.fill();
  }
  // v14: distant morning birds, identical in both panels (never a difference)
  ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(58,36,16,0.75)'; ctx.lineCap = 'round';
  for (const [bx, by, bs] of [[402, 54, 0.72], [452, 80, 0.55], [150, 30, 0.5]]) {
    ctx.beginPath(); ctx.arc(bx - 13 * bs, by, 13 * bs, Math.PI * 1.12, Math.PI * 1.95); ctx.stroke();
    ctx.beginPath(); ctx.arc(bx + 13 * bs, by, 13 * bs, Math.PI * 1.05, Math.PI * 1.88); ctx.stroke();
  }
  // distant hills + rooftops, soft so the stall pops in front
  ctx.fillStyle = 'rgba(90,150,120,0.35)';
  ctx.beginPath(); ctx.moveTo(0, 168);
  ctx.quadraticCurveTo(120, 96, 260, 150);
  ctx.quadraticCurveTo(400, 200, 600, 128);
  ctx.lineTo(600, 210); ctx.lineTo(0, 210); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(190,120,70,0.4)';
  for (const [x, w, h] of [[-10, 120, 74], [452, 130, 64]]) {
    ctx.fillRect(x, 196 - h, w, h);
    ctx.beginPath(); ctx.moveTo(x - 8, 196 - h); ctx.lineTo(x + w / 2, 164 - h); ctx.lineTo(x + w + 8, 196 - h); ctx.closePath(); ctx.fill();
  }
  // sea strip + two fishing boats behind the stall shoulders
  ctx.fillStyle = 'rgba(31,127,168,0.5)'; ctx.fillRect(0, 168, PANEL_W, 34);
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const [x, y] of [[36, 182], [150, 192], [420, 184], [530, 194]]) {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 16, y - 7, x + 32, y); ctx.stroke();
  }
  for (const [x, flip] of [[74, 1], [526, -1]]) {
    ctx.save(); ctx.translate(x, 166); ctx.scale(flip, 1);
    ctx.beginPath(); ctx.moveTo(-42, 0); ctx.lineTo(42, 0); ctx.lineTo(28, 18); ctx.lineTo(-28, 18); ctx.closePath();
    ctx.fillStyle = '#8a5a28'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    line(ctx, 0, 0, 0, -52, INK, 4);
    ctx.beginPath(); ctx.moveTo(2, -50); ctx.lineTo(2, -8); ctx.lineTo(34, -8); ctx.closePath();
    ctx.fillStyle = '#fff6e3'; ctx.fill(); ctx.lineWidth = 2.5; ctx.stroke();
    ctx.restore();
  }
  // palm fronds framing the top corners
  ctx.lineCap = 'round';
  for (const [x, dir] of [[-6, 1], [606, -1]]) {
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.moveTo(x, -4);
      ctx.quadraticCurveTo(x + dir * (70 + i * 22), 16 + i * 13, x + dir * (118 + i * 18), 58 + i * 20);
      ctx.lineWidth = 9 - i; ctx.strokeStyle = i % 2 ? '#2e8b4f' : '#3d9b4f'; ctx.stroke();
    }
  }
}

function drawStall(ctx, morning) {
  // stall back wall with three soft arches, so shelves sit in a real place
  rr(ctx, 16, 192, 568, 326, 16);
  const wall = ctx.createLinearGradient(0, 192, 0, 518);
  wall.addColorStop(0, '#fff6dd'); wall.addColorStop(0.55, '#ffe9bf'); wall.addColorStop(1, '#f7d29a');
  ctx.fillStyle = wall; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#b97a3c'; ctx.stroke();
  // dappled morning light through the awning, painterly not flat
  ctx.fillStyle = 'rgba(255,205,90,0.20)';
  for (const [x, y, r] of [[120, 300, 58], [330, 262, 44], [500, 340, 62], [220, 440, 50], [430, 470, 42]]) {
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.55, -0.4, 0, Math.PI * 2); ctx.fill();
  }
  for (const cx of [112, 300, 488]) {
    ctx.beginPath();
    ctx.moveTo(cx - 76, 508); ctx.lineTo(cx - 76, 268);
    ctx.quadraticCurveTo(cx - 76, 214, cx, 214);
    ctx.quadraticCurveTo(cx + 76, 214, cx + 76, 268);
    ctx.lineTo(cx + 76, 508); ctx.closePath();
    const archG = ctx.createLinearGradient(cx - 76, 214, cx + 76, 508);
    archG.addColorStop(0, 'rgba(255,226,170,0.75)');
    archG.addColorStop(0.6, 'rgba(255,205,140,0.45)');
    archG.addColorStop(1, 'rgba(190,120,60,0.35)');
    ctx.fillStyle = archG; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(185,122,60,0.5)'; ctx.stroke();
    // inner arch shadow on the right jamb gives the niche depth
    ctx.fillStyle = 'rgba(140,85,30,0.20)';
    ctx.fillRect(cx + 58, 262, 18, 246);
  }
  // wooden posts + hanging lamps between the arches
  for (const x of [24, 206, 394, 576]) {
    rr(ctx, x - 7, 196, 14, 322, 6);
    ctx.fillStyle = '#a8742f'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
  }
  for (const x of [206, 394]) {
    line(ctx, x, 204, x, 232, INK, 3);
    const glow = ctx.createRadialGradient(x, 248, 4, x, 248, 44);
    glow.addColorStop(0, 'rgba(255,210,62,0.8)'); glow.addColorStop(1, 'rgba(255,210,62,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, 248, 44, 0, Math.PI * 2); ctx.fill();
    circle(ctx, x, 248, 13, '#ffd23e');
  }
  // shelves with shadow + brackets
  for (const y of [306, 408, 508]) {
    ctx.fillStyle = 'rgba(120,70,20,0.25)'; ctx.fillRect(30, y + 14, 540, 10);
    rr(ctx, 24, y, 552, 15, 6);
    ctx.fillStyle = '#b97a3c'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    ctx.strokeStyle = 'rgba(90,50,15,0.45)'; ctx.lineWidth = 2;
    for (let gx = 44; gx < 560; gx += 58) {
      ctx.beginPath(); ctx.moveTo(gx, y + 8);
      ctx.quadraticCurveTo(gx + 22, y + 4, gx + 46, y + 9); ctx.stroke();
    }
    for (const x of [60, 300, 540]) {
      ctx.beginPath(); ctx.moveTo(x, y + 15); ctx.lineTo(x + 20, y + 15); ctx.lineTo(x, y + 34); ctx.closePath();
      ctx.fillStyle = '#8a5a28'; ctx.fill();
    }
  }
  // foreground counter: plank front the goods and Mimi stand behind
  const counterG = ctx.createLinearGradient(0, 518, 0, 596);
  counterG.addColorStop(0, '#f9d189'); counterG.addColorStop(1, '#e8a95c');
  ctx.fillStyle = counterG; ctx.fillRect(0, 518, PANEL_W, 78);
  rr(ctx, 8, 510, 584, 24, 9);
  ctx.fillStyle = '#8a5a28'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = 'rgba(160,100,40,0.4)';
  for (let i = 0; i < 9; i++) ctx.fillRect(22 + i * 66, 556, 38, 7);
  // striped awning with a soft shadow over the stall mouth
  ctx.fillStyle = 'rgba(90,50,10,0.22)'; ctx.fillRect(0, 206, PANEL_W, 18);
  const [a, b] = morning.awning;
  for (let i = 0; i < 10; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 60, 166); ctx.lineTo(i * 60 + 60, 166); ctx.lineTo(i * 60 + 50, 204); ctx.lineTo(i * 60 + 10, 204); ctx.closePath();
    ctx.fillStyle = i % 2 ? a : b; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(58,36,16,0.65)'; ctx.stroke();
    // v14: crisp stripe shading — sunlit centre, shaded seam, scallop trim
    line(ctx, i * 60 + 30, 170, i * 60 + 30, 200, 'rgba(255,255,255,0.45)', 9);
    line(ctx, i * 60 + 56, 170, i * 60 + 47, 200, 'rgba(58,36,16,0.28)', 7);
    ctx.beginPath(); ctx.arc(i * 60 + 30, 204, 18, 0, Math.PI);
    ctx.fillStyle = i % 2 ? a : b; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(i * 60 + 30, 204, 11, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.stroke();
  }
  line(ctx, 0, 166, PANEL_W, 166, INK, 4);
}

// Draw one whole panel at (ox, oy), scaled to its display size.
// items already include any mutations.
export function drawPanel(ctx, ox, oy, morning, items, opts = {}) {
  const sx = opts.scaleX || 1; const sy = opts.scaleY || 1;
  ctx.save();
  ctx.beginPath(); ctx.roundRect(ox, oy, PANEL_W * sx, PANEL_H * sy, 18); ctx.clip();
  ctx.translate(ox, oy); ctx.scale(sx, sy);
  drawBackdrop(ctx, morning);
  drawStall(ctx, morning);
  drawFestival(ctx, morning.festival);
  // items in scene order (sky first, counter last), soft shadow under goods
  for (const it of items) {
    if (it.hidden) continue;
    if (it.y > 210 && it.kind !== 'mimi' && it.kind !== 'rat' && it.kind !== 'raja') {
      ctx.beginPath(); ctx.ellipse(it.x, it.y + 40 * it.s, 40 * it.s, 9 * it.s, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(120,70,20,0.28)'; ctx.fill();
    }
    ctx.save();
    ctx.translate(it.x, it.y); ctx.scale(it.s, it.s); ctx.translate(-it.x, -it.y);
    DRAW[it.kind](ctx, it, morning, opts);
    ctx.restore();
    if (it.extra) {
      const copy = { ...it, x: it.x + 44, y: it.y + 26, s: it.s * 0.62 };
      ctx.save();
      ctx.translate(copy.x, copy.y); ctx.scale(copy.s, copy.s); ctx.translate(-copy.x, -copy.y);
      DRAW[copy.kind](ctx, copy, morning, opts);
      ctx.restore();
    }
  }
  for (const it of items) {
    if (it.golden && !it.hidden) drawGoldenChili(ctx, it.x + 44, it.y - 44);
  }
  drawWeather(ctx, morning.weather, opts.pulse || 0);
  if (opts.hintQuadrant) drawHintQuadrant(ctx, opts.hintQuadrant, opts.pulse || 0);
  // warm vignette so the panel reads as one lit place
  const vg = ctx.createRadialGradient(300, 280, 240, 300, 300, 470);
  vg.addColorStop(0, 'rgba(255,190,80,0)'); vg.addColorStop(1, 'rgba(120,60,10,0.20)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  ctx.restore();
  // frame only; the label pill is drawn last (drawPanelLabel) so found
  // markers and Mimi can never cover its text in a screenshot.
  rr(ctx, ox, oy, PANEL_W * sx, PANEL_H * sy, 18);
  ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
}

// Panel name pill, bottom left-of-centre clear of big Mimi, drawn on top.
export function drawPanelLabel(ctx, ox, oy, label, sx = 1, sy = 1) {
  const labelW = label.length * 12 + 34;
  const cx = ox + (PANEL_W / 2 - 66) * sx;
  rr(ctx, cx - labelW / 2, oy + (PANEL_H - 40) * sy, labelW, 31, 10);
  ctx.fillStyle = INK; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffd23e'; ctx.stroke();
  text(ctx, label, cx, oy + (PANEL_H - 24) * sy, 18, '#ffd23e');
}

function drawHintQuadrant(ctx, quad, pulse) {
  const x = quad.includes('RIGHT') ? PANEL_W / 2 : 0;
  const y = quad.includes('BOTTOM') ? PANEL_H / 2 : 0;
  const alpha = 0.22 + 0.1 * Math.sin(pulse * 6);
  ctx.fillStyle = `rgba(255,170,0,${alpha})`;
  ctx.fillRect(x, y, PANEL_W / 2, PANEL_H / 2);
  ctx.setLineDash([16, 10]);
  ctx.lineWidth = 9; ctx.strokeStyle = '#e07b00';
  ctx.strokeRect(x + 6, y + 6, PANEL_W / 2 - 12, PANEL_H / 2 - 12);
  ctx.setLineDash([]);
  rr(ctx, x + PANEL_W / 4 - 104, y + 14, 208, 44, 12);
  ctx.fillStyle = '#e07b00'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  text(ctx, `HINT: ${quad}`, x + PANEL_W / 4, y + 37, 24, '#ffffff');
}

// Clean found marker, identical on both panels: green ring + check badge.
export function drawFoundMarker(ctx, x, y, pop = 1) {
  const r = 34 * pop;
  // v14: soft green glow under the ring, found spots pop off the scene
  const glow = ctx.createRadialGradient(x, y, r * 0.55, x, y, r * 1.55);
  glow.addColorStop(0, 'rgba(31,170,61,0)');
  glow.addColorStop(0.72, 'rgba(31,170,61,0.38)');
  glow.addColorStop(1, 'rgba(31,170,61,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, r * 1.55, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.shadowColor = 'rgba(31,170,61,0.85)'; ctx.shadowBlur = 14;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.lineWidth = 11; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  ctx.restore();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.lineWidth = 6.5; ctx.strokeStyle = '#1faa3d'; ctx.stroke();
  circle(ctx, x + r * 0.72, y - r * 0.72, 15, '#1faa3d');
  ctx.beginPath();
  ctx.moveTo(x + r * 0.72 - 8, y - r * 0.72);
  ctx.lineTo(x + r * 0.72 - 2, y - r * 0.72 + 7);
  ctx.lineTo(x + r * 0.72 + 9, y - r * 0.72 - 7);
  ctx.lineWidth = 5; ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
}
export function drawWrongMark(ctx, x, y) {
  ctx.lineCap = 'round';
  line(ctx, x - 20, y - 20, x + 20, y + 20, '#ffffff', 15);
  line(ctx, x + 20, y - 20, x - 20, y + 20, '#ffffff', 15);
  line(ctx, x - 20, y - 20, x + 20, y + 20, '#e2483d', 9);
  line(ctx, x + 20, y - 20, x - 20, y + 20, '#e2483d', 9);
}
export { rr, circle, text, line, INK };
