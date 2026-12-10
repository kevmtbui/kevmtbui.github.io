import {
  APRON,
  BALL,
  BOARD_FACE,
  BOARD_FRAME,
  COURT_FT_D,
  COURT_FT_W,
  EDGE,
  FAR_Y,
  LANE,
  LINE,
  MARKS,
  NEAR_Y,
  PIN,
  PLANK,
  RIM,
  SILVER,
  WOOD,
  hoopLayout,
  projectFt,
} from "./geometry.js";

const LINE_W = 2.6;
const PLANK_FT = 1.25;

const NS = "http://www.w3.org/2000/svg";

function el(name) {
  return document.createElementNS(NS, name);
}

function pathD(points, close = false) {
  const d = points
    .map((point, index) => `${index === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`)
    .join(" ");
  return close ? `${d} Z` : d;
}

function arcFeet(cx, cy, radius, from, to, steps) {
  const points = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = from + ((to - from) * i) / steps;
    points.push(projectFt(cx + Math.sin(t) * radius, cy + Math.cos(t) * radius));
  }
  return points;
}

function threePointPoints() {
  const { arc, corner, basket } = MARKS;
  const dy = Math.sqrt(arc * arc - corner * corner);
  const yBreak = basket + dy;
  const theta = Math.atan2(corner, dy);
  const points = [projectFt(-corner, 0.4), projectFt(-corner, yBreak)];
  for (let i = 0; i <= 48; i += 1) {
    const ang = -theta + (2 * theta * i) / 48;
    points.push(projectFt(Math.sin(ang) * arc, basket + Math.cos(ang) * arc));
  }
  points.push(projectFt(corner, yBreak), projectFt(corner, 0.4));
  return points;
}

function gradStop(offset, color, opacity) {
  const node = el("stop");
  node.setAttribute("offset", offset);
  node.setAttribute("stop-color", color);
  if (opacity != null) node.setAttribute("stop-opacity", String(opacity));
  return node;
}

function linePath(parent, d, opts = {}) {
  const path = el("path");
  path.setAttribute("d", d);
  path.setAttribute("fill", "none");
  path.setAttribute("stroke", opts.color || LINE);
  path.setAttribute("stroke-width", String(opts.width ?? LINE_W));
  path.setAttribute("stroke-linejoin", "round");
  path.setAttribute("stroke-linecap", "butt");
  if (opts.dash) path.setAttribute("stroke-dasharray", opts.dash);
  if (opts.opacity != null) path.setAttribute("stroke-opacity", String(opts.opacity));
  parent.append(path);
  return path;
}

function apronD() {
  const xL = -COURT_FT_W / 2;
  const xR = COURT_FT_W / 2;
  const yN = COURT_FT_D;
  const band = 3;
  return pathD(
    [
      projectFt(xL - band, yN),
      projectFt(xL - band, -band),
      projectFt(xR + band, -band),
      projectFt(xR + band, yN),
      projectFt(xR, yN),
      projectFt(xR, 0),
      projectFt(xL, 0),
      projectFt(xL, yN),
    ],
    true,
  );
}

function pinD(offset) {
  const xL = -COURT_FT_W / 2 - offset;
  const xR = COURT_FT_W / 2 + offset;
  return pathD([
    projectFt(xL, COURT_FT_D),
    projectFt(xL, -offset),
    projectFt(xR, -offset),
    projectFt(xR, COURT_FT_D),
  ]);
}

function plankPaths() {
  const count = Math.round(COURT_FT_W / PLANK_FT);
  const tint = [];
  const seams = [];
  for (let i = 0; i < count; i += 1) {
    const x0 = -COURT_FT_W / 2 + i * PLANK_FT;
    if (i % 2 === 1) {
      const x1 = x0 + PLANK_FT;
      tint.push(
        pathD(
          [projectFt(x0, 0), projectFt(x1, 0), projectFt(x1, COURT_FT_D), projectFt(x0, COURT_FT_D)],
          true,
        ),
      );
    }
    if (i > 0) seams.push(pathD([projectFt(x0, 0), projectFt(x0, COURT_FT_D)]));
  }
  return { tint: tint.join(" "), seams: seams.join(" ") };
}

function laneRingD() {
  const h = MARKS.laneHalf;
  const inset = 0.5;
  const outer = [
    projectFt(-h, 0),
    projectFt(h, 0),
    projectFt(h, MARKS.ft),
    projectFt(-h, MARKS.ft),
  ];
  const inner = [
    projectFt(-h + inset, inset),
    projectFt(h - inset, inset),
    projectFt(h - inset, MARKS.ft - inset),
    projectFt(-h + inset, MARKS.ft - inset),
  ];
  return `${pathD(outer, true)} ${pathD(inner, true)}`;
}

function hashD() {
  const h = MARKS.laneHalf;
  const len = 0.5;
  const parts = [];
  for (const yFt of MARKS.hash) {
    if (yFt === 7) continue;
    parts.push(pathD([projectFt(-h, yFt), projectFt(-h - len, yFt)]));
    parts.push(pathD([projectFt(h, yFt), projectFt(h + len, yFt)]));
  }
  return parts.join(" ");
}

function blockD() {
  const h = MARKS.laneHalf;
  const y0 = 7 - 0.5;
  const y1 = 7 + 0.5;
  const out = 0.67;
  const left = [projectFt(-h - out, y0), projectFt(-h, y0), projectFt(-h, y1), projectFt(-h - out, y1)];
  const right = [projectFt(h, y0), projectFt(h + out, y0), projectFt(h + out, y1), projectFt(h, y1)];
  return `${pathD(left, true)} ${pathD(right, true)}`;
}

function netD(rimX, rimY, rimRx, rimRy) {
  const count = 12;
  const bottom = Math.min(FAR_Y + 22, rimY + rimRx * 1.7);
  const top = [];
  for (let i = 0; i < count; i += 1) {
    const ang = (Math.PI * 2 * i) / count;
    top.push({
      x: rimX + Math.cos(ang) * rimRx * 0.92,
      y: rimY + Math.sin(ang) * rimRy * 0.92,
      bx: rimX + Math.cos(ang) * rimRx * 0.34,
    });
  }
  const fmt = (p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  const parts = [];
  for (let i = 0; i < count; i += 1) {
    const a = top[i];
    const left = top[(i + count - 1) % count];
    const right = top[(i + 1) % count];
    const cy = ((a.y + bottom) / 2).toFixed(1);
    const cx = rimX.toFixed(1);
    parts.push(`M${fmt(a)} Q${cx} ${cy} ${left.bx.toFixed(1)} ${bottom.toFixed(1)}`);
    parts.push(`M${fmt(a)} Q${cx} ${cy} ${right.bx.toFixed(1)} ${bottom.toFixed(1)}`);
  }
  for (const f of [0.34, 0.6, 0.84]) {
    const row = top.map((a) => ({
      x: a.x + (a.bx - a.x) * f,
      y: a.y + (bottom - a.y) * f,
    }));
    parts.push(`M${row.map(fmt).join(" L")} Z`);
  }
  return parts.join("");
}

export function drawCourt(svg) {
  const defs = el("defs");
  const corners = [projectFt(-25, 47), projectFt(25, 47), projectFt(25, 0), projectFt(-25, 0)];
  const floorD = pathD(corners, true);
  const clip = el("clipPath");
  clip.id = "floor-clip";
  const clipShape = el("path");
  clipShape.setAttribute("d", floorD);
  clip.append(clipShape);

  const depth = el("linearGradient");
  depth.id = "floor-depth";
  depth.setAttribute("gradientUnits", "userSpaceOnUse");
  depth.setAttribute("x1", "0");
  depth.setAttribute("y1", String(FAR_Y));
  depth.setAttribute("x2", "0");
  depth.setAttribute("y2", String(NEAR_Y));
  depth.append(gradStop("0", "#000000", 0.28), gradStop("1", "#000000", 0));

  const paintCenter = projectFt(0, MARKS.ft / 2);
  const light = el("radialGradient");
  light.id = "paint-light";
  light.setAttribute("gradientUnits", "userSpaceOnUse");
  light.setAttribute("cx", paintCenter.x.toFixed(1));
  light.setAttribute("cy", paintCenter.y.toFixed(1));
  light.setAttribute("r", ((NEAR_Y - FAR_Y) * 0.6).toFixed(1));
  light.append(gradStop("0", "#FFFFFF", 0.1), gradStop("1", "#FFFFFF", 0));

  const ballShade = el("radialGradient");
  ballShade.id = "ball-shade";
  ballShade.setAttribute("cx", "30%");
  ballShade.setAttribute("cy", "30%");
  ballShade.setAttribute("fx", "30%");
  ballShade.setAttribute("fy", "30%");
  ballShade.setAttribute("r", "80%");
  ballShade.append(gradStop("0", "#e07a3a"), gradStop("60%", BALL), gradStop("100%", "#7a2f0c"));

  defs.append(clip, depth, light, ballShade);
  svg.append(defs);

  const apron = el("path");
  apron.setAttribute("d", apronD());
  apron.setAttribute("fill", APRON);
  svg.append(apron);
  linePath(svg, pinD(1), { color: PIN, width: 3 });
  linePath(svg, pinD(1.6), { color: SILVER, width: 1.5 });

  const floor = el("g");
  floor.setAttribute("clip-path", "url(#floor-clip)");
  const wood = el("path");
  wood.setAttribute("d", floorD);
  wood.setAttribute("fill", WOOD);
  floor.append(wood);

  const planks = plankPaths();
  const boards = el("path");
  boards.setAttribute("d", planks.tint);
  boards.setAttribute("fill", PLANK);
  boards.setAttribute("fill-opacity", "0.1");
  floor.append(boards);
  linePath(floor, planks.seams, { color: PLANK, width: 1, opacity: 0.18 });

  const laneHalf = MARKS.laneHalf;
  const lane = [
    projectFt(-laneHalf, 0),
    projectFt(laneHalf, 0),
    projectFt(laneHalf, MARKS.ft),
    projectFt(-laneHalf, MARKS.ft),
  ];
  const lanePath = el("path");
  lanePath.setAttribute("d", pathD(lane, true));
  lanePath.setAttribute("fill", LANE);
  floor.append(lanePath);

  const inner = el("path");
  inner.setAttribute("d", laneRingD());
  inner.setAttribute("fill", EDGE);
  inner.setAttribute("fill-opacity", "0.25");
  inner.setAttribute("fill-rule", "evenodd");
  floor.append(inner);

  const stripe = el("path");
  stripe.setAttribute(
    "d",
    pathD(
      [
        projectFt(-laneHalf, 0),
        projectFt(laneHalf, 0),
        projectFt(laneHalf, 2),
        projectFt(-laneHalf, 2),
      ],
      true,
    ),
  );
  stripe.setAttribute("fill", EDGE);
  floor.append(stripe);

  const shade = el("path");
  shade.setAttribute("d", floorD);
  shade.setAttribute("fill", "url(#floor-depth)");
  floor.append(shade);
  const glow = el("path");
  glow.setAttribute("d", floorD);
  glow.setAttribute("fill", "url(#paint-light)");
  floor.append(glow);
  svg.append(floor);

  const marks = el("g");
  marks.setAttribute("fill", "none");
  linePath(marks, floorD);
  linePath(marks, pathD(lane, true));
  linePath(marks, pathD(arcFeet(0, MARKS.ft, MARKS.ftRadius, Math.PI / 2, Math.PI * 1.5, 36)));
  linePath(marks, pathD(arcFeet(0, MARKS.ft, MARKS.ftRadius, -Math.PI / 2, Math.PI / 2, 36)), {
    dash: "10 8",
  });
  const restricted = [];
  for (let i = 0; i <= 32; i += 1) {
    const ang = -Math.PI / 2 + (Math.PI * i) / 32;
    restricted.push(
      projectFt(Math.sin(ang) * MARKS.restricted, MARKS.basket + Math.cos(ang) * MARKS.restricted),
    );
  }
  linePath(marks, pathD(restricted));
  linePath(marks, pathD(threePointPoints()));
  linePath(marks, hashD());
  linePath(marks, pathD([projectFt(-laneHalf, 1.9), projectFt(laneHalf, 1.9)]), { color: PIN, width: 3 });

  const blocks = el("path");
  blocks.setAttribute("d", blockD());
  blocks.setAttribute("fill", LINE);
  marks.append(blocks);
  svg.append(marks);

  const markers = el("g");
  markers.id = "markers";
  svg.append(markers);

  const hoop = hoopLayout();
  const { x: hx, boardW, boardH, boardX, boardTop, boardBottom, rimX, rimY, rimRx, rimRy } = hoop;

  const board = el("g");
  board.id = "backboard";

  const arm = el("path");
  arm.setAttribute(
    "d",
    `M${hx - 22} ${FAR_Y} L${hx - 7} ${boardBottom} L${hx + 7} ${boardBottom} L${hx + 22} ${FAR_Y} Z`,
  );
  arm.setAttribute("fill", BOARD_FRAME);
  board.append(arm);

  const boardFace = el("rect");
  boardFace.setAttribute("x", String(boardX));
  boardFace.setAttribute("y", String(boardTop));
  boardFace.setAttribute("width", String(boardW));
  boardFace.setAttribute("height", String(boardH));
  boardFace.setAttribute("fill", BOARD_FACE);
  boardFace.setAttribute("fill-opacity", "0.82");
  boardFace.setAttribute("stroke", BOARD_FRAME);
  boardFace.setAttribute("stroke-width", "4");
  board.append(boardFace);

  const squareW = boardW * 0.36;
  const squareH = boardH * 0.32;
  const square = el("rect");
  square.setAttribute("x", String(hx - squareW / 2));
  square.setAttribute("y", String(boardTop + boardH * 0.5));
  square.setAttribute("width", String(squareW));
  square.setAttribute("height", String(squareH));
  square.setAttribute("fill", "none");
  square.setAttribute("stroke", "#FFFFFF");
  square.setAttribute("stroke-width", "2");
  board.append(square);

  const frameLip = el("path");
  frameLip.setAttribute("d", `M${boardX} ${boardBottom} H${boardX + boardW}`);
  frameLip.setAttribute("fill", "none");
  frameLip.setAttribute("stroke", PIN);
  frameLip.setAttribute("stroke-width", "2");
  frameLip.setAttribute("stroke-linecap", "butt");
  board.append(frameLip);
  svg.append(board);

  const rimBack = el("g");
  rimBack.id = "rim-back";

  const hole = el("ellipse");
  hole.setAttribute("cx", String(rimX));
  hole.setAttribute("cy", String(rimY));
  hole.setAttribute("rx", String(rimRx));
  hole.setAttribute("ry", String(rimRy));
  hole.setAttribute("fill", "#1a140f");
  rimBack.append(hole);

  const backRim = el("path");
  backRim.setAttribute("d", `M${rimX - rimRx} ${rimY} A${rimRx} ${rimRy} 0 0 0 ${rimX + rimRx} ${rimY}`);
  backRim.setAttribute("fill", "none");
  backRim.setAttribute("stroke", RIM);
  backRim.setAttribute("stroke-width", String(Math.max(3.5, rimRx * 0.18)));
  rimBack.append(backRim);
  svg.append(rimBack);

  const ballsHoop = el("g");
  ballsHoop.id = "balls-hoop";
  svg.append(ballsHoop);

  const net = el("g");
  net.id = "net";
  const strings = el("path");
  strings.setAttribute("d", netD(rimX, rimY, rimRx, rimRy));
  strings.setAttribute("fill", "none");
  strings.setAttribute("stroke", "#FFFFFF");
  strings.setAttribute("stroke-width", "1.4");
  strings.setAttribute("stroke-linejoin", "round");
  strings.setAttribute("stroke-linecap", "round");
  strings.setAttribute("opacity", "0.85");
  net.append(strings);
  svg.append(net);

  const balls = el("g");
  balls.id = "balls";
  svg.append(balls);

  const rimFront = el("g");
  rimFront.id = "rim-front";
  const frontRim = el("path");
  frontRim.setAttribute("d", `M${rimX - rimRx} ${rimY} A${rimRx} ${rimRy} 0 0 1 ${rimX + rimRx} ${rimY}`);
  frontRim.setAttribute("fill", "none");
  frontRim.setAttribute("stroke", RIM);
  frontRim.setAttribute("stroke-width", String(Math.max(4, rimRx * 0.2)));
  rimFront.append(frontRim);
  svg.append(rimFront);

  return { balls, ballsHoop, net, markers, board, rimBack, rimFront, rimX, rimY };
}
