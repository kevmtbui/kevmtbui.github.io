import { COURT_FT_D, COURT_FT_W, MARKS, backboardTop, pointOnCourt, poseAt, sampleZone, unit } from "./geometry.js";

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

function buildPlan(release, seed, made) {
  let x1 = 0;
  let d1 = RIM_DEPTH;
  let h1 = RIM_H;
  let missKind = "";
  const side = unit(`side:${seed}`) < 0.5 ? -1 : 1;
  const slip = 0.1 + unit(`slip:${seed}`) * 0.16;

  if (!made) {
    const kinds = ["short", "long", "wide"];
    missKind = kinds[Math.floor(unit(`miss:${seed}`) * kinds.length)];
    if (missKind === "short") {
      d1 = RIM_DEPTH + 0.26 + slip;
      x1 = side * slip * 0.45;
    } else if (missKind === "long") {
      d1 = RIM_DEPTH - 0.38;
      x1 = side * slip * 0.4;
      h1 = RIM_H + 0.06 + unit(`board:${seed}`) * 0.12;
    } else {
      x1 = side * (0.34 + slip);
      d1 = RIM_DEPTH + (unit(`wide:${seed}`) - 0.5) * 0.1;
    }
  }

  const dist = Math.hypot(x1 - release.x, d1 - release.depth);
  let peak = peakFraction(dist);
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
  const { g, vz } = solveArc(RELEASE_H, h1, peak);
  const spin = (unit(`spin:${seed}`) < 0.5 ? -1 : 1) * (70 + unit(`spins:${seed}`) * 140);
  let floorX = (unit(`fx:${seed}`) - 0.5) * 0.4;
  let floorD = RIM_DEPTH + 0.25;
  if (missKind === "short") {
    floorX = x1 + side * 0.2;
    floorD = d1 + 0.85 + unit(`fd:${seed}`) * 0.4;
  } else if (missKind === "long") {
    floorX = x1 + side * 0.25;
    floorD = d1 + 1.05 + unit(`fd:${seed}`) * 0.45;
  } else if (missKind === "wide") {
    floorX = x1 + Math.sign(x1 || side) * (0.55 + unit(`fd:${seed}`) * 0.4);
    floorD = d1 + 0.35;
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
    floorX,
    floorD,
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

function bounceHeight(h1, q) {
  if (q <= 0.34) {
    const k = q / 0.34;
    return h1 * (1 - k * k);
  }
  const keys = [
    [0.34, 0],
    [0.48, h1 * 0.18],
    [0.62, 0],
    [0.74, h1 * 0.07],
    [0.86, 0],
    [1, 0],
  ];
  for (let i = 0; i < keys.length - 1; i += 1) {
    const [t0, h0] = keys[i];
    const [t1, hNext] = keys[i + 1];
    if (q >= t0 && q <= t1) return h0 + ((hNext - h0) * (q - t0)) / (t1 - t0);
  }
  return 0;
}

export function settlePosition(shot, p) {
  const plan = shot.plan;
  const q = Math.min(1, Math.max(0, p));
  const travel = Math.min(1, q / 0.5);
  const x = plan.x1 + (plan.floorX - plan.x1) * travel;
  const depth = plan.d1 + (plan.floorD - plan.d1) * travel;
  const height = bounceHeight(plan.h1, q);
  const pose = poseAt(x, depth, Math.max(0, height));
  pose.opacity = q < 0.72 ? 1 : Math.max(0, 1 - (q - 0.72) / 0.28);
  pose.squash = height < 0.12 ? 0.8 : 1;
  pose.rotation = plan.spin * (1 + q);
  pose.height = height;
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
