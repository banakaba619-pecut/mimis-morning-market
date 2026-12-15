// The 12 mornings of Mimi's market. Each morning is one stall scene-graph:
// both panels render from this same item list, so every difference is fair.
import { makeRng, pick } from './rng.js';

export const PANEL_W = 600;
export const PANEL_H = 596;
export const DIFFERENCES_PER_MORNING = 7;
export const BOSS_DIFFERENCES = 12; // Morning 12 escalates: 12 diffs, 60s, 2 hints, double points.
export function differencesForMorning(morningIndex) {
  return morningIndex === 11 ? BOSS_DIFFERENCES : DIFFERENCES_PER_MORNING;
}

export const MORNINGS = [
  { name: 'Fruit Stall', sign: 'BUAH SEGAR', price: 'Rp5rb', awning: ['#e2483d', '#fff6e3'], sky: ['#aee3ff', '#fff3cf'], weather: 'sunny', pool: ['crate', 'melon', 'pineapple', 'banana', 'basket', 'jar'] },
  { name: 'Coffee Warung', sign: 'KOPI PAGI', price: 'Rp3rb', awning: ['#7a4a21', '#ffe9c9'], sky: ['#ffd9a0', '#fff6df'], weather: 'cloudy', pool: ['teapot', 'jar', 'cake', 'bottle', 'basket', 'bread'] },
  { name: 'Flower Corner', sign: 'BUNGA', price: 'Rp8rb', awning: ['#d94f8e', '#fff0f6'], sky: ['#b8ecff', '#fff7e0'], weather: 'sunny', pool: ['flowerpot', 'basket', 'jar', 'plant', 'bottle', 'hat'] },
  { name: 'Fish Dock Stall', sign: 'IKAN SEGAR', price: 'Rp12rb', awning: ['#1f7fa8', '#e8fbff'], sky: ['#9fe0ff', '#fff3cf'], weather: 'rain', festival: 'FESTIVAL IKAN', pool: ['fish', 'crate', 'bucket', 'basket', 'bottle', 'scale'] },
  { name: 'Bread & Cake', sign: 'ROTI HANGAT', price: 'Rp4rb', awning: ['#e08a2e', '#fff6e3'], sky: ['#ffe3ae', '#fffaf0'], weather: 'cloudy', pool: ['bread', 'cake', 'jar', 'basket', 'teapot', 'eggs'] },
  { name: 'Spice Row', sign: 'BUMBU & SAMBAL', price: 'Rp6rb', awning: ['#c22f2f', '#ffe9d6'], sky: ['#ffd9a0', '#fff3cf'], weather: 'sunny', festival: 'FESTIVAL SAMBAL', pool: ['chili', 'jar', 'sack', 'basket', 'bottle', 'crate'] },
  { name: 'Veggie Baskets', sign: 'SAYUR MAYUR', price: 'Rp4rb', awning: ['#3d9b4f', '#f2ffe8'], sky: ['#aee3ff', '#f6ffd9'], weather: 'rain', pool: ['carrot', 'cabbage', 'basket', 'crate', 'sack', 'plant'] },
  { name: 'Egg & Dairy', sign: 'TELUR & SUSU', price: 'Rp7rb', awning: ['#f2b134', '#fffaf0'], sky: ['#b8ecff', '#fff6df'], weather: 'cloudy', pool: ['eggs', 'bottle', 'cheese', 'basket', 'jar', 'bread'] },
  { name: 'Juice Stand', sign: 'ES JERUK', price: 'Rp5rb', awning: ['#f2762e', '#fff3e0'], sky: ['#9fe0ff', '#fff7e0'], weather: 'sunny', festival: 'FESTIVAL PANEN', pool: ['bottle', 'crate', 'melon', 'pineapple', 'jar', 'banana'] },
  { name: 'Snack Cart', sign: 'JAJANAN', price: 'Rp2rb', awning: ['#7c4dbd', '#f3eaff'], sky: ['#ffd9a0', '#fff6df'], weather: 'breeze', pool: ['cake', 'jar', 'basket', 'bread', 'bottle', 'hat'] },
  { name: 'Pottery & Plants', sign: 'POT & TANAMAN', price: 'Rp15rb', awning: ['#2e8b74', '#eafff5'], sky: ['#aee3ff', '#f6ffd9'], weather: 'cloudy', pool: ['plant', 'flowerpot', 'teapot', 'basket', 'jar', 'bucket'] },
  { name: 'Raja Tikus Boss', sign: 'RAJA TIKUS', price: 'Rp99rb', awning: ['#4b2e83', '#ffe9a8'], sky: ['#c9b8ff', '#ffe9c9'], weather: 'storm', pool: ['crate', 'chili', 'cake', 'fish', 'jar', 'cheese'], boss: true },
];

const ITEM_COLORS = ['#e2483d', '#f2762e', '#f2b134', '#3d9b4f', '#1f7fa8', '#7c4dbd', '#d94f8e', '#2e8b74'];

// Build one morning's scene-graph: sky, sign, 3 shelf rows, counter, Mimi, rat.
// Every item carries a stable id so mutations can target it in the twin panel.
export function buildMorningItems(morningIndex, seedText) {
  const morning = MORNINGS[morningIndex];
  const rng = makeRng(`${seedText}-morning-${morningIndex + 1}`);
  const items = [];
  let id = 0;
  const add = (kind, x, y, s, extra = {}) => {
    items.push({ id: id++, kind, x, y, s, color: pick(rng, ITEM_COLORS), variant: Math.floor(rng() * 3), label: '', ...extra });
  };
  add('bunting', 300, 74, 1);
  add('sun', 78, 68, 1.24); // v14: bigger morning sun, clear of the panel edge
  add('cloud', 216, 54, 0.95);
  add('cloud', 468, 46, 0.75);
  add('bird', 336, 88, 1.08);
  add('bird', 524, 100, 0.88);
  add('sign', 300, 146, 1.12, { label: morning.sign, price: morning.price });
  add('clock', 84, 146, 1.18);
  const shelfRows = [262, 364, 466];
  const poolCycle = [...morning.pool, ...morning.pool, ...morning.pool]
    .sort(() => rng() - 0.5);
  let poolAt = 0;
  for (const y of shelfRows) {
    for (let slot = 0; slot < 5; slot++) {
      const x = 78 + slot * 112 + Math.floor(rng() * 14) - 7;
      add(poolCycle[poolAt++ % poolCycle.length], x, y, 1.18 + rng() * 0.18); // v13: bigger goods, readable in a 350px panel
    }
  }
  add('crate', 88, 542, 1.42);
  add('sack', 192, 546, 1.26);
  add('scale', 296, 534, 1.26);
  add('basket', 398, 544, 1.32);
  add('mimi', 516, 480, 1.58); // big foreground Mimi, label shifted clear of her
  add(morning.boss ? 'raja' : 'rat', morning.boss ? 86 : 138, morning.boss ? 450 : 532, morning.boss ? 1.42 : 1.22); // Raja Tikus in plain sight, cape and crown
  return items;
}

export function morningTimerSeconds(morningIndex, difficulty) {
  const base = morningIndex === 11 ? 60 : 95 - morningIndex * 2; // boss bell rings sooner
  if (difficulty === 'easy') return base + 35;
  if (difficulty === 'hard') return Math.max(45, base - 28);
  return base;
}
