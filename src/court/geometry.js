// Broadcast view of a 50 ft × 47 ft half court.
// The far baseline is 70% of the near (half-court) width, and the
// on-screen depth is 45% of that near width.

export const VIEW_Y = 12;
export const VIEW_W = 1600;
export const VIEW_H = 808;

export const NEAR_L = 90;
export const NEAR_R = 1510;
export const NEAR_Y = 789;
export const FAR_L = 303;
export const FAR_R = 1297;
export const FAR_Y = 150;

export const COURT_FT_W = 50;
export const COURT_FT_D = 47;

export const MARKS = {
  laneHalf: 8,
  ft: 19,
  ftRadius: 6,
  restricted: 4,
  arc: 23.75,
  corner: 22,
  hash: [7, 8, 11, 14],
  centerRadius: 6,
  basket: 5.25,
};

export const LINE = "#FFFFFF";
export const WOOD = "#c99a62";
export const PLANK = "#a8763f";
export const LANE = "#CE1141"; // red paint (was black)
export const LANE_LINE = "#FFFFFF";
export const EDGE = "#0B0B0C";
export const APRON = "#0B0B0C";
export const PIN = "#CE1141";
export const SILVER = "#A1A1A4";
export const BALL = "#c4551a";
export const RIM = "#E04A1A";
export const MAKE = "#2fbf71";
export const MISS = "#FF4D5E";
export const MISS_EDGE = "#0B0B0C";
export const BOARD_FACE = "#FFFFFF";
export const BOARD_FRAME = "#0B0B0C";

export const BALL_R = 20;

export function hash32(value) {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function unit(value) {
  let h = hash32(String(value));
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
  h = Math.imul(h ^ (h >>> 15), 0x846ca68b);
  h = (h ^ (h >>> 16)) >>> 0;
  return h / 4294967296;
}

export function span(v) {
  return {
    y: NEAR_Y + (FAR_Y - NEAR_Y) * v,
    left: NEAR_L + (FAR_L - NEAR_L) * v,
    right: NEAR_R + (FAR_R - NEAR_R) * v,
  };
}

export function pointOnCourt(u, v) {
  const edge = span(v);
  return {
    x: edge.left + (edge.right - edge.left) * u,
    y: edge.y,
    u,
    v,
  };
}

export function projectFt(xFt, yFt) {
  const u = (xFt + COURT_FT_W / 2) / COURT_FT_W;
  const v = 1 - yFt / COURT_FT_D;
  return pointOnCourt(u, v);
}

export function ftToUV(xFt, yFt) {
  const u = Math.min(0.98, Math.max(0.02, (xFt + COURT_FT_W / 2) / COURT_FT_W));
  const v = Math.min(0.98, Math.max(0.02, 1 - yFt / COURT_FT_D));
  return { u, v };
}

export function pxPerFtAt(v) {
  const edge = span(v);
  return (edge.right - edge.left) / COURT_FT_W;
}

const BASKET_V = 1 - MARKS.basket / COURT_FT_D;
const PX_AT_RIM = pxPerFtAt(BASKET_V);

export const HOOP_PT = projectFt(0, MARKS.basket);
export const HOOP = { x: HOOP_PT.x, y: HOOP_PT.y };

// The backboard is 6 ft on a 50 ft floor, so it is 12% of the far baseline.
// It sits on that baseline; the rim hangs in front of the board, over the lane.
export function hoopLayout() {
  const farW = FAR_R - FAR_L;
  const boardW = farW * 0.12;
  const boardH = boardW * 0.7;
  const x = (FAR_L + FAR_R) / 2;
  const boardBottom = FAR_Y - 26;
  const boardTop = boardBottom - boardH;
  const rimRx = boardW * 0.24;
  const rimRy = rimRx * 0.38;
  return {
    x,
    boardW,
    boardH,
    boardX: x - boardW / 2,
    boardTop,
    boardBottom,
    rimX: x,
    rimY: boardBottom - boardH * 0.3,
    rimRx,
    rimRy,
  };
}

// Floor spots stay put. Height is scaled so a ball at the rim meets the drawn hoop.
export function presentPose(pose) {
  const rim = poseAt(0, MARKS.basket * 0.3048, 3.05);
  const layout = hoopLayout();
  const floorY = pose.floorY ?? pose.y;
  const lift = floorY - pose.y;
  const rimLift = rim.floorY - rim.y;
  const drawnLift = rim.floorY - layout.rimY;
  const scale = rimLift > 0 ? drawnLift / rimLift : 1;
  return { ...pose, y: floorY - lift * scale };
}

export function laneEdge(v) {
  const edge = span(v);
  const width = (edge.right - edge.left) * (16 / 50);
  const center = (edge.left + edge.right) / 2;
  return { y: edge.y, x1: center - width / 2, x2: center + width / 2 };
}

export function depthAt(y) {
  return Math.min(1, Math.max(0, (y - FAR_Y) / (NEAR_Y - FAR_Y)));
}

const METRE = 0.3048;

export function pxPerMetre(v) {
  return pxPerFtAt(v) / METRE;
}

function poseSpace(xM, depthM, heightM, loose) {
  const xFt = xM / METRE;
  const yFt = loose ? depthM / METRE : Math.min(COURT_FT_D, Math.max(0, depthM / METRE));
  const uRaw = (xFt + COURT_FT_W / 2) / COURT_FT_W;
  const u = loose ? Math.min(1.14, Math.max(-0.14, uRaw)) : Math.min(0.985, Math.max(0.015, uRaw));
  const v = 1 - yFt / COURT_FT_D;
  const floor = pointOnCourt(u, v);
  return {
    x: floor.x,
    y: floor.y - heightM * pxPerMetre(Math.min(1, Math.max(0, v))),
    floorY: floor.y,
    shadowX: floor.x,
  };
}

export function poseAt(xM, depthM, heightM) {
  return poseSpace(xM, depthM, heightM, false);
}

export function poseLoose(xM, depthM, heightM) {
  return poseSpace(xM, depthM, heightM, true);
}

export function backboardTop() {
  return poseAt(0, (MARKS.basket - 1.25) * 0.3048, 3.81).y;
}

export function floorClamp(x, y) {
  const v = Math.min(1, Math.max(0, (y - NEAR_Y) / (FAR_Y - NEAR_Y)));
  const edge = span(v);
  const pad = (edge.right - edge.left) * 0.035;
  return Math.min(edge.right - pad, Math.max(edge.left + pad, x));
}

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

export function sampleZone(id, day) {
  const a = unit(`a:${id}:${day}`);
  const b = unit(`b:${id}:${day}`);
  const side = unit(`side:${id}:${day}`) < 0.5 ? -1 : 1;
  let xFt = 0;
  let yFt = 20;

  if (id === "paint") {
    xFt = (a - 0.5) * 12;
    yFt = 8 + b * 9;
  } else if (id === "elbow") {
    xFt = side * (8.2 + a * 3.4);
    yFt = 16.5 + b * 4;
  } else if (id === "mid") {
    const theta = side * (0.78 + a * 0.62);
    const dist = 13 + b * 7;
    xFt = Math.sin(theta) * dist;
    yFt = MARKS.basket + Math.cos(theta) * dist;
  } else if (id === "corner") {
    xFt = side * (22 + a * 2.1);
    yFt = 1 + b * 8;
  } else {
    const theta = (b - 0.5) * 2.05;
    const dist = 24.1 + a * 6.5;
    xFt = Math.sin(theta) * dist;
    yFt = MARKS.basket + Math.cos(theta) * dist;
  }

  xFt = clamp(xFt, -24.2, 24.2);
  yFt = clamp(yFt, 0.6, 45.5);
  return ftToUV(xFt, yFt);
}
