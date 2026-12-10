// Ball slots are decided once, before the run. Render only reads this.

export function dayNumber(iso) {
  const [year, month, date] = String(iso || "").slice(0, 10).split("-").map(Number);
  if (!year || !month || !date) return NaN;
  return Math.floor(Date.UTC(year, month - 1, date) / 86400000);
}

export function formatDayNumber(day) {
  if (!Number.isFinite(day)) return "";
  const date = new Date(day * 86400000);
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const dateNum = String(date.getUTCDate()).padStart(2, "0");
  return `${month}/${dateNum}/${date.getUTCFullYear()}`;
}

export function buildDateAnchors(shots, launch, flight) {
  let firstDay = NaN;
  let lastDay = NaN;
  for (let i = 0; i < shots.length; i += 1) {
    if (!shots[i].made) continue;
    const day = dayNumber(shots[i].date);
    if (!Number.isFinite(firstDay)) firstDay = day;
    lastDay = day;
  }
  const anchors = [];
  if (!Number.isFinite(firstDay)) return { anchors, firstDay, lastDay };
  for (let i = 0; i < shots.length; i += 1) {
    const shot = shots[i];
    const t = launch[i] + flight;
    if (shot.made) {
      anchors.push({ t, day: dayNumber(shot.date) });
      continue;
    }
    const day = dayNumber(`${shot.month}-15`);
    if (day > firstDay && day < lastDay) anchors.push({ t, day });
  }
  return { anchors, firstDay, lastDay };
}

// Linear day between the anchors around t, floored. Before the first landing
// the clock already shows the first commit; after the last it stays there.
export function rollingDay(anchors, firstDay, lastDay, t) {
  if (!anchors.length || !Number.isFinite(firstDay)) return NaN;
  if (t <= anchors[0].t) return firstDay;
  const last = anchors.length - 1;
  if (t >= anchors[last].t) return lastDay;
  let lo = 0;
  let hi = last;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (anchors[mid].t <= t) lo = mid;
    else hi = mid;
  }
  const a = anchors[lo];
  const b = anchors[hi];
  const span = b.t - a.t;
  const u = span > 0 ? (t - a.t) / span : 0;
  let day = Math.floor(a.day + (b.day - a.day) * u);
  if (day < firstDay) day = firstDay;
  if (day > lastDay) day = lastDay;
  return day;
}

export function buildBallSchedule(launch, timings) {
  const flight = timings.flight;
  const bounce = timings.bounce;
  const rest = timings.rest;
  const fade = timings.fade;
  const cap = timings.cap;
  const pool = timings.pool;
  const keep = timings.keep;
  const count = launch.length;
  const keepFrom = Math.max(0, count - Math.min(keep, count));
  const restDelay = flight + bounce;
  const naturalFade = restDelay + rest;
  const schedule = new Array(count);
  const live = [];
  const nodeFreeAt = Array.from({ length: pool }, () => 0);
  const reservedFor = Array.from({ length: pool }, () => -1);
  for (let k = 0; k < count - keepFrom && k < pool; k += 1) reservedFor[k] = keepFrom + k;

  function dropGone(time) {
    for (let i = live.length - 1; i >= 0; i -= 1) {
      if (live[i].goneAt > time) continue;
      nodeFreeAt[live[i].node] = live[i].goneAt;
      live.splice(i, 1);
    }
  }

  function evictOldest(time) {
    let oldest = null;
    let at = -1;
    const ready = time - fade;
    for (let i = 0; i < live.length; i += 1) {
      const ball = live[i];
      if (ball.kept || ball.restAt > ready) continue;
      if (!oldest || ball.start < oldest.start) {
        oldest = ball;
        at = i;
      }
    }
    if (!oldest) return false;
    oldest.fadeAt = ready;
    oldest.goneAt = time;
    schedule[oldest.shot].fadeAt = ready;
    schedule[oldest.shot].goneAt = time;
    nodeFreeAt[oldest.node] = time;
    live.splice(at, 1);
    return true;
  }

  function takeNode(time, goneAt, prefer) {
    if (prefer >= 0 && nodeFreeAt[prefer] <= time) return prefer;
    let best = -1;
    for (let node = 0; node < pool; node += 1) {
      if (nodeFreeAt[node] > time) continue;
      const owner = reservedFor[node];
      if (owner >= 0 && goneAt > launch[owner]) continue;
      if (best < 0 || nodeFreeAt[node] < nodeFreeAt[best]) best = node;
    }
    return best;
  }

  for (let i = 0; i < count; i += 1) {
    const start = launch[i];
    const kept = i >= keepFrom;
    dropGone(start);

    if (!kept) {
      const fadeAt = start + naturalFade;
      const goneAt = fadeAt + fade;
      let node = -1;
      for (;;) {
        if (live.length >= cap && !evictOldest(start)) break;
        node = takeNode(start, goneAt, -1);
        if (node >= 0) break;
        if (!evictOldest(start)) break;
      }
      if (node < 0) {
        schedule[i] = { kind: "dot", node: -1, fadeAt: 0, goneAt: 0 };
        continue;
      }
      schedule[i] = { kind: "ball", node, fadeAt, goneAt };
      nodeFreeAt[node] = goneAt;
      live.push({
        shot: i,
        node,
        start,
        restAt: start + restDelay,
        fadeAt,
        goneAt,
        kept: false,
      });
      continue;
    }

    const prefer = i - keepFrom;
    while (live.length >= cap && evictOldest(start));
    const holder = live.find((ball) => ball.node === prefer);
    if (holder && !holder.kept && holder.restAt <= start - fade) {
      holder.fadeAt = start - fade;
      holder.goneAt = start;
      schedule[holder.shot].fadeAt = holder.fadeAt;
      schedule[holder.shot].goneAt = start;
      nodeFreeAt[holder.node] = start;
      live.splice(live.indexOf(holder), 1);
    }
    let node = takeNode(start, Infinity, prefer);
    while (node < 0 && evictOldest(start)) node = takeNode(start, Infinity, prefer);
    schedule[i] = {
      kind: "ball",
      node: node < 0 ? prefer : node,
      fadeAt: Infinity,
      goneAt: Infinity,
    };
    const used = schedule[i].node;
    nodeFreeAt[used] = Infinity;
    live.push({
      shot: i,
      node: used,
      start,
      restAt: start + restDelay,
      fadeAt: Infinity,
      goneAt: Infinity,
      kept: true,
    });
  }

  return schedule;
}
