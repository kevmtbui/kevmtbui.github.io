import { COURT_FT_D, COURT_FT_W, MARKS, backboardTop, pointOnCourt, poseAt, poseLoose, sampleZone, unit } from "./geometry.js";

const METRE = 0.3048;
const RELEASE_H = 2.4;
const RIM_H = 3.05;
const RIM_DEPTH = MARKS.basket * METRE;

// Pin the chart to a date later. Null starts at the earliest commit in the file.
export const SEASON_START = null;

export const SETTLE = 0.55;
const RUN_SECONDS = 10;

const ZONES = [
  ["paint", 0.22],
  ["elbow", 0.12],
  ["mid", 0.28],
  ["corner", 0.13],
  ["three", 0.25],
];

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function monthOf(iso) {
  return String(iso).slice(0, 7);
}

function nextMonth(ym) {
  const [year, month] = ym.split("-").map(Number);
  return new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 7);
}

export function formatShort(iso) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatMonth(ym) {
  const [year, month] = String(ym).split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function missText(month) {
  return formatMonth(month);
}

function zoneFor(seed) {
  let roll = unit(`zone:${seed}`);
  let cursor = 0;
  for (const [id, weight] of ZONES) {
    cursor += weight;
    if (roll <= cursor) return id;
  }
  return "three";
}

function releaseOf(seed) {
  const zone = zoneFor(seed);
  const spot = sampleZone(zone, seed);
  const yFt = (1 - spot.v) * COURT_FT_D;
  const xFt = (spot.u - 0.5) * COURT_FT_W;
  return {
    zone,
    spot,
    x: xFt * METRE,
    depth: yFt * METRE,
  };
}

function peakFraction(dist) {
  const ratio = Math.max(0.4, dist) / 0.65;
  const peak = (1 + 0.5 * ratio) / (1 + ratio);
  return Math.min(0.6, Math.max(0.55, peak));
}

function flightTime(dist) {
  return Math.min(1.1, Math.max(0.7, 0.58 + dist * 0.05));
}

function solveArc(h0, h1, peak) {
  const g = (h1 - h0) / (peak - 0.5);
  return { g, vz: g * peak };
}

function missProfile(seed) {
  const roll = unit(`miss:${seed}`);
  const side = unit(`side:${seed}`) < 0.5 ? -1 : 1;
  if (roll < 0.2) return { kind: "front", side };
  if (roll < 0.4) return { kind: "back", side };
  if (roll < 0.62) return { kind: "side", side };
  if (roll < 0.84) return { kind: "glass", side };
  return { kind: "air", side };
}

function caromLanding(kind, seed, side, xM, dM) {
  const spread = unit(`reb:${seed}`);
  let frac = 0.42;
  let ang = side * 0.5;
  if (kind === "front") {
    frac = 0.35 + spread * 0.07;
    ang = side * (0.2 + unit(`ang:${seed}`) * 0.32);
  } else if (kind === "back") {
    frac = 0.5 + spread * 0.1;
    ang = side * (0.58 + unit(`ang:${seed}`) * 0.46);
  } else if (kind === "side") {
    frac = 0.38 + spread * 0.18;
    ang = side * (1.02 + unit(`ang:${seed}`) * 0.42);
  } else {
    frac = 0.42 + spread * 0.14;
    ang = side * (0.36 + unit(`ang:${seed}`) * 0.42);
  }
  const dist = frac * COURT_FT_D * METRE;
  return {
    x: xM + Math.sin(ang) * dist,
    d: dM + Math.cos(ang) * dist,
  };
}

function buildPlan(release, seed, made) {
  let x1 = 0;
  let d1 = RIM_DEPTH;
  let h1 = RIM_H;
  let missKind = "";
  let shake = "";
  let side = unit(`side:${seed}`) < 0.5 ? -1 : 1;
  const profile = made ? null : missProfile(seed);

  if (profile) {
    missKind = profile.kind;
    side = profile.side;
    const slip = 0.04 + unit(`slip:${seed}`) * 0.1;
    if (missKind === "front") {
      d1 = RIM_DEPTH + 0.18;
      x1 = side * slip;
      h1 = RIM_H;
      shake = "rim";
    } else if (missKind === "back") {
      d1 = RIM_DEPTH - 0.24;
      x1 = side * slip;
      h1 = RIM_H + 0.05;
      shake = "rim";
    } else if (missKind === "side") {
      x1 = side * (0.3 + slip);
      d1 = RIM_DEPTH + (unit(`wide:${seed}`) - 0.5) * 0.1;
      h1 = RIM_H;
      shake = "rim";
    } else if (missKind === "glass") {
      d1 = RIM_DEPTH - 0.42;
      x1 = side * slip * 1.5;
      h1 = RIM_H + 0.2 + unit(`board:${seed}`) * 0.18;
      shake = "board";
    } else {
      d1 = RIM_DEPTH + 1.2 + unit(`air:${seed}`) * 0.75;
      x1 = side * (0.12 + unit(`airx:${seed}`) * 0.5);
      h1 = 0;
      shake = "";
    }
  }

  const dist = Math.hypot(x1 - release.x, d1 - release.depth);
  let peak = missKind === "air" ? 0.42 : peakFraction(dist);
  if (missKind !== "air") {
    const board = backboardTop();
    for (let step = 0; step < 8 && peak < 0.6; step += 1) {
      const solved = solveArc(RELEASE_H, h1, peak);
      const height = RELEASE_H + solved.vz * peak - 0.5 * solved.g * peak * peak;
      const x = release.x + (x1 - release.x) * peak;
      const depth = release.depth + (d1 - release.depth) * peak;
      const screen = poseAt(x, depth, height).y;
      if (board - screen <= 16) break;
      peak = Math.min(0.6, peak + 0.01);
    }
  }
  const { g, vz } = solveArc(RELEASE_H, h1, peak);
  const spin = (unit(`spin:${seed}`) < 0.5 ? -1 : 1) * (70 + unit(`spins:${seed}`) * 140);

  const bounce = { type: made ? "make" : missKind === "air" ? "air" : "miss" };
  if (made) {
    // Straight down through the net, then 2–3 bounces out into the paint.
    const travel = 2.5 + unit(`mkdist:${seed}`) * 3;
    const ang = (unit(`mkang:${seed}`) - 0.5) * ((150 * Math.PI) / 180);
    const hopCount = unit(`mkhops:${seed}`) < 0.5 ? 2 : 3;
    const roll = 0.3 + unit(`mkroll:${seed}`) * 0.5;
    const dirX = Math.sin(ang);
    const dirD = Math.cos(ang);
    const weights = hopCount === 3 ? [0.59, 0.28, 0.13] : [0.68, 0.32];
    const contacts = [{ x: x1, d: d1 }];
    let cx = x1;
    let cd = d1;
    const apexes = [];
    let apex = 0.55;
    for (let i = 0; i < hopCount; i += 1) {
      const dist = travel * weights[i];
      cx += dirX * dist;
      cd += dirD * dist;
      contacts.push({ x: cx, d: cd });
      apexes.push(apex);
      apex *= 0.4;
    }
    bounce.straight = true;
    bounce.contacts = contacts;
    bounce.apexes = apexes;
    bounce.endX = cx + dirX * roll;
    bounce.endD = cd + dirD * roll;
  } else if (missKind === "air") {
    const step = 0.35 + unit(`airb:${seed}`) * 0.35;
    bounce.endX = x1 + side * step;
    bounce.endD = d1 + 0.15 + unit(`aird:${seed}`) * 0.35;
    bounce.apex = 0.42 + unit(`aira:${seed}`) * 0.2;
  } else {
    const land = caromLanding(missKind, seed, side, x1, d1);
    const dx = land.x - x1;
    const dd = land.d - d1;
    const hopCount = unit(`hops:${seed}`) < 0.45 ? 2 : 3;
    const steps = [0.32, 0.15, 0.07];
    const contacts = [{ x: land.x, d: land.d }];
    let cx = land.x;
    let cd = land.d;
    for (let i = 0; i < hopCount; i += 1) {
      cx += dx * steps[i];
      cd += dd * steps[i];
      contacts.push({ x: cx, d: cd });
    }
    const oob = unit(`oob:${seed}`) < 0.4;
    bounce.contacts = contacts;
    bounce.apexes = [0.95, 0.36, 0.13].slice(0, hopCount);
    bounce.endX = oob ? side * 8.1 : cx + dx * 0.18 + side * 0.45;
    bounce.endD = cd + dd * 0.06;
  }

  return {
    x0: release.x,
    d0: release.depth,
    h0: RELEASE_H,
    x1,
    d1,
    h1,
    g,
    vz,
    peak,
    dist,
    flight: flightTime(dist),
    spin,
    missKind,
    shake,
    side,
    bounce,
  };
}

function record(seed, made, fields) {
  const release = releaseOf(seed);
  return {
    made,
    zone: release.zone,
    u: release.spot.u,
    v: release.spot.v,
    start: pointOnCourt(release.spot.u, release.spot.v),
    plan: buildPlan(release, seed, made),
    ...fields,
  };
}

export function buildShots(shots) {
  const commits = (shots || [])
    .filter((shot) => shot?.date && shot?.sha)
    .map((shot) => ({
      sha: String(shot.sha),
      message: shot.message || "",
      repo: shot.repo || "",
      date: shot.date,
      url: shot.url || "",
      day: String(shot.date).slice(0, 10),
    }))
    .sort((a, b) => Date.parse(a.date) - Date.parse(b.date));

  if (!commits.length) return [];

  const startDay = SEASON_START || commits[0].day;
  const endDay = todayIso();
  if (endDay < startDay) return [];

  const ranged = commits.filter((shot) => shot.day >= startDay && shot.day <= endDay);
  const busy = new Set(ranged.map((shot) => monthOf(shot.day)));
  const records = ranged.map((shot) =>
    record(shot.sha, true, {
      id: shot.sha,
      message: shot.message,
      repo: shot.repo,
      url: shot.url,
      date: shot.day,
      sort: Date.parse(shot.date),
    }),
  );

  const startMonth = monthOf(ranged[0]?.day || startDay);
  const endMonth = monthOf(endDay);
  for (let month = startMonth; month <= endMonth; month = nextMonth(month)) {
    if (busy.has(month)) continue;
    const seed = `month:${month}`;
    records.push(
      record(seed, false, {
        id: seed,
        message: "",
        repo: "",
        url: "",
        date: `${month}-01`,
        month,
        sort: Date.parse(`${month}-01T00:00:00Z`),
      }),
    );
  }

  records.sort((a, b) => a.sort - b.sort || a.id.localeCompare(b.id));
  return records;
}

export function launchSchedule(shots) {
  if (!shots.length) return [];
  const maxFlight = shots.reduce((max, shot) => Math.max(max, shot.plan.flight), 0);
  const span = Math.max(0, RUN_SECONDS - maxFlight - SETTLE);
  const batch = 8;
  const batches = Math.ceil(shots.length / batch);
  return shots.map((_, index) => {
    const wave = Math.floor(index / batch);
    const stagger = (index % batch) * 0.012;
    if (batches <= 1) return stagger;
    return (wave / (batches - 1)) * span + stagger;
  });
}

export function arcPosition(shot, t) {
  const plan = shot.plan;
  const x = plan.x0 + (plan.x1 - plan.x0) * t;
  const depth = plan.d0 + (plan.d1 - plan.d0) * t;
  const height = plan.h0 + plan.vz * t - 0.5 * plan.g * t * t;
  const pose = poseAt(x, depth, Math.max(0, height));
  pose.opacity = 1;
  pose.squash = 1;
  pose.rotation = plan.spin * t;
  pose.height = height;
  return pose;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function squashOf(height) {
  if (height >= 0.14) return 1;
  return 0.68 + 0.32 * (height / 0.14);
}

function fadeOf(q, from) {
  return q < from ? 1 : Math.max(0, 1 - (q - from) / (1 - from));
}

const AIR_LAND = 0.46;
const CAROM_END = 0.34;
const ROLL_START = 0.78;

// Settle-time (0–1) floor hits, shared with the shot animation.
export function floorContacts(shot) {
  const bounce = shot.plan?.bounce;
  if (!bounce) return [];
  if (bounce.type === "air") return [0, AIR_LAND];
  const hops = Math.max(1, (bounce.contacts?.length || 2) - 1);
  const span = ROLL_START - CAROM_END;
  const marks = [];
  for (let k = 0; k <= hops; k += 1) marks.push(CAROM_END + (k / hops) * span);
  return marks;
}

function sampleBounce(plan, q) {
  const bounce = plan.bounce;
  if (bounce.type === "air") {
    const hop = AIR_LAND;
    if (q < hop) {
      const u = q / hop;
      const height = Math.sin(u * Math.PI) * bounce.apex;
      return {
        x: lerp(plan.x1, bounce.endX, u),
        depth: lerp(plan.d1, bounce.endD, u),
        height,
        squash: squashOf(height),
        opacity: 1,
      };
    }
    const u = (q - hop) / (1 - hop);
    return {
      x: lerp(bounce.endX, bounce.endX + plan.side * 0.2, u),
      depth: lerp(bounce.endD, bounce.endD + 0.12, u),
      height: 0,
      squash: 0.84,
      opacity: fadeOf(u, 0.2),
    };
  }

  const caromEnd = CAROM_END;
  const rollStart = ROLL_START;
  const contacts = bounce.contacts;
  if (q < caromEnd) {
    const u = q / caromEnd;
    const fall = plan.h1 * (1 - u * u);
    const height = bounce.straight ? fall : fall + Math.sin(u * Math.PI) * plan.h1 * 0.08;
    return {
      x: lerp(plan.x1, contacts[0].x, u),
      depth: lerp(plan.d1, contacts[0].d, u),
      height,
      squash: squashOf(height),
      opacity: 1,
    };
  }
  if (q < rollStart) {
    const span = rollStart - caromEnd;
    const hops = contacts.length - 1;
    const hopT = ((q - caromEnd) / span) * hops;
    const index = Math.min(hops - 1, Math.floor(hopT));
    const u = hopT - index;
    const from = contacts[index];
    const to = contacts[index + 1];
    const height = Math.sin(u * Math.PI) * bounce.apexes[index];
    return {
      x: lerp(from.x, to.x, u),
      depth: lerp(from.d, to.d, u),
      height,
      squash: squashOf(height),
      opacity: 1,
    };
  }
  const u = (q - rollStart) / (1 - rollStart);
  const last = contacts[contacts.length - 1];
  return {
    x: lerp(last.x, bounce.endX, u),
    depth: lerp(last.d, bounce.endD, u),
    height: 0,
    squash: 0.86,
    opacity: fadeOf(u, 0.15),
  };
}

export function settlePosition(shot, p) {
  const plan = shot.plan;
  const q = Math.min(1, Math.max(0, p));
  const sample = sampleBounce(plan, q);
  const pose = poseLoose(sample.x, sample.depth, Math.max(0, sample.height));
  pose.opacity = sample.opacity;
  pose.squash = sample.squash;
  pose.rotation = plan.spin * (1 + q);
  pose.height = sample.height;
  return pose;
}

export function apexClearance(shot) {
  const plan = shot.plan;
  const height = plan.h0 + plan.vz * plan.peak - 0.5 * plan.g * plan.peak * plan.peak;
  let highest = Infinity;
  let at = 0;
  for (let i = 0; i <= 40; i += 1) {
    const pose = arcPosition(shot, i / 40);
    if (pose.y < highest) {
      highest = pose.y;
      at = i / 40;
    }
  }
  const end = arcPosition(shot, 1);
  const mid = arcPosition(shot, 0.75);
  const late = arcPosition(shot, 0.9);
  return {
    height,
    aboveRim: height - RIM_H,
    screen: highest,
    at,
    board: backboardTop(),
    dist: plan.dist,
    peak: plan.peak,
    endY: end.y,
    midY: mid.y,
    lateY: late.y,
    flight: plan.flight,
  };
}
