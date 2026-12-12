// Turns shots.json into a shot chart: every commit is a made shot,
// and each repo shoots from its own spot on the floor.

export const RIM = [25, 5.25];

function random(seed) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Where each repo shoots from, in feet, busiest repo first.
const SPOTS = [
  [38, 22], [11, 25], [25, 13], [25, 31], [46, 8], [5, 7],
  [36, 8], [14, 12], [8, 39], [20, 21], [33, 33],
];

// Inside the part of the half court the panel shows.
const onFloor = ([x, y]) => x > 1.2 && x < 48.8 && y > 0.8 && x + y < 71;

function anySpot(next) {
  for (;;) {
    const at = [next() * 50, next() * 45];
    if (onFloor(at)) return at;
  }
}

// Dense in the middle of the group, thinner at the edge. Of a few tries,
// keep the one with the most room so dots rarely cover each other.
function place(seed, center, spread, taken) {
  const next = random(seed);
  let best = center;
  let room = -1;
  for (let i = 0; i < 60; i += 1) {
    const dist = spread * Math.sqrt(-2 * Math.log(1 - next() * 0.95));
    const turn = next() * Math.PI * 2;
    const at = [center[0] + dist * Math.cos(turn), center[1] + dist * Math.sin(turn)];
    if (!onFloor(at)) continue;
    const gap = Math.min(0.8, ...taken.map((p) => Math.hypot(p[0] - at[0], p[1] - at[1])));
    if (gap > room) { room = gap; best = at; }
    if (room >= 0.8) break;
  }
  taken.push(best);
  return best;
}

export function monthLabel(iso) {
  return new Date(`${iso.slice(0, 7)}-01T00:00:00Z`).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
}

export function buildChart(commits) {
  const counts = new Map();
  for (const c of commits) counts.set(c.repo, (counts.get(c.repo) || 0) + 1);
  const ranked = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const groups = new Map(ranked.map(([repo, count], i) => [repo, {
    count,
    center: SPOTS[i] || anySpot(random(repo)),
    spread: 0.25 + 0.26 * Math.sqrt(count),
  }]));
  const taken = [];
  const shots = [...commits]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((c) => {
      const { count, center, spread } = groups.get(c.repo);
      return { id: c.sha, date: c.date, repo: c.repo, message: c.message, count, at: place(c.sha, center, spread, taken) };
    });
  // Shuffled, so the shots come from all over the floor and not one repo at a time.
  const next = random("tip-off");
  for (let i = shots.length - 1; i > 0; i -= 1) {
    const j = Math.floor(next() * (i + 1));
    [shots[i], shots[j]] = [shots[j], shots[i]];
  }
  return shots;
}
