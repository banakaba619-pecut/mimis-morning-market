// Raja Tikus sneaks registered mutations into the right panel: 7 each morning, 12 on his boss morning.
// Six kinds: vanish, recolor, resize, shift, relabel, extra. Each is recorded
// with its click target, so a find is always verifiable, never a guess.
import { makeRng, shuffle } from './rng.js';
import { differencesForMorning } from './scenes.js';

export const MUTATION_KINDS = ['vanish', 'recolor', 'resize', 'shift', 'relabel', 'extra', 'recolor'];
const RECOLOR = { '#e2483d': '#1f7fa8', '#f2762e': '#7c4dbd', '#f2b134': '#d94f8e', '#3d9b4f': '#e2483d', '#1f7fa8': '#f2762e', '#7c4dbd': '#3d9b4f', '#d94f8e': '#2e8b74', '#2e8b74': '#f2b134' };
const NEVER_MUTATE = new Set(['mimi', 'bunting']);
// Only goods whose art actually paints item.color can recolor / repattern;
// sky and clock mutations must be vanish, resize, shift or extra to stay fair.
const RECOLORABLE = new Set(['crate', 'basket', 'jar', 'bottle', 'flowerpot', 'fish', 'cake', 'chili', 'sack', 'teapot', 'bucket', 'hat', 'plant', 'melon']);

function zoneOf(item) {
  if (item.y < 190) return 'sky';
  if (item.y < 510) return item.x < 300 ? 'shelf-left' : 'shelf-right';
  return 'counter';
}

// Pick spread-out targets (7 a morning, 12 for the Raja Tikus boss), assign
// mutation kinds in a fixed rotation, return { twinItems, differences }.
export function mutateMorning(items, morningIndex, seedText) {
  const rng = makeRng(`${seedText}-mutate-${morningIndex + 1}`);
  const candidates = shuffle(rng, items.filter((it) => !NEVER_MUTATE.has(it.kind)));
  const want = differencesForMorning(morningIndex);
  const boss = morningIndex === 11;
  const chosen = [];
  const usedZones = new Map();
  for (const cand of candidates) {
    if (chosen.length >= want) break;
    const tooClose = chosen.some((c) => Math.hypot(c.x - cand.x, c.y - cand.y) < (boss ? 74 : 118));
    const zoneCount = usedZones.get(zoneOf(cand)) || 0;
    if (tooClose || zoneCount >= (boss ? 5 : 3)) continue;
    chosen.push(cand);
    usedZones.set(zoneOf(cand), zoneCount + 1);
  }
  // Boss fallback: top up from the remaining pool so 12 is always honest.
  for (const cand of candidates) {
    if (chosen.length >= want) break;
    if (!chosen.includes(cand)) chosen.push(cand);
  }
  // The sign always carries one relabel difference: price or wording flips.
  const sign = items.find((it) => it.kind === 'sign');
  if (sign && !chosen.includes(sign)) chosen[chosen.length - 1] = sign;

  const twinItems = items.map((it) => ({ ...it }));
  const differences = chosen.map((target, i) => {
    let kind = target.kind === 'sign' ? 'relabel' : MUTATION_KINDS[i % MUTATION_KINDS.length];
    if (target.kind !== 'sign' && (kind === 'recolor' || kind === 'relabel') && !RECOLORABLE.has(target.kind)) kind = i % 2 ? 'resize' : 'shift';
    if (kind === 'resize' && (target.kind === 'raja' || target.kind === 'rat')) kind = 'shift';
    const twin = twinItems.find((it) => it.id === target.id);
    let label = '';
    if (kind === 'vanish') { twin.hidden = true; label = `${target.kind} vanished`; }
    if (kind === 'recolor') { twin.color = RECOLOR[target.color] || '#e2483d'; label = `${target.kind} changed colour`; }
    if (kind === 'resize') { twin.s = target.s * 1.45; label = `${target.kind} grew`; }
    if (kind === 'shift') { twin.x = target.x + (target.x < 300 ? 34 : -34); label = `${target.kind} moved`; }
    if (kind === 'extra') { twin.extra = true; label = `extra ${target.kind}`; }
    if (kind === 'relabel') {
      if (target.kind === 'sign') { twin.price = target.price === 'Rp99rb' ? 'Rp9rb' : 'Rp99rb'; label = 'sign price changed'; }
      else { twin.variant = (target.variant + 1) % 3; twin.color = RECOLOR[target.color] || '#111'; label = `${target.kind} pattern changed`; }
    }
    return { id: i, itemId: target.id, kind, x: target.x, y: target.y, r: 52, label, found: false };
  });
  // One difference per morning is the golden chili: Raja Tikus hangs a gold
  // chili bunch on it in the right panel only, and finding it pays +100 flat.
  const goldenPool = differences.filter((d) => d.kind !== 'vanish' && d.kind !== 'shift');
  const golden = goldenPool.find((d) => d.id >= 5 && items.find((it) => it.id === d.itemId).kind === 'chili')
    || goldenPool.find((d) => d.id >= 5) || goldenPool[0];
  if (golden) {
    golden.golden = true;
    golden.label += ' · golden chili +100';
    const twin = twinItems.find((it) => it.id === golden.itemId);
    if (twin) twin.golden = true;
  }
  return { twinItems, differences };
}

export function quadrantName(diff) {
  const vertical = diff.y < 298 ? 'TOP' : 'BOTTOM';
  const horizontal = diff.x < 300 ? 'LEFT' : 'RIGHT';
  return `${vertical}-${horizontal}`;
}
