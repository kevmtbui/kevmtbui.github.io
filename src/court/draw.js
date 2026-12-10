import {
  BOARD_FACE,
  BOARD_FRAME,
  EDGE,
  FAR_Y,
  LANE,
  LANE_LINE,
  LINE,
  MARKS,
  NEAR_Y,
  PLANK,
  RIM,
  WOOD,
  depthAt,
  hoopLayout,
  projectFt,
} from "./geometry.js";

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

function segments(parent, points, color = LINE) {
  for (let i = 0; i < points.length - 1; i += 1) {
    const from = points[i];
    const to = points[i + 1];
    const line = el("line");
    line.setAttribute("x1", String(from.x));
    line.setAttribute("y1", String(from.y));
    line.setAttribute("x2", String(to.x));
    line.setAttribute("y2", String(to.y));
    line.setAttribute("stroke", color);
    line.setAttribute("stroke-linecap", "square");
    const width = 1.7 + depthAt((from.y + to.y) / 2) * 2.5;
    line.setAttribute("stroke-width", width.toFixed(2));
    parent.append(line);
  }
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
  for (let i = 0; i <= 40; i += 1) {
    const ang = -theta + (2 * theta * i) / 40;
    points.push(projectFt(Math.sin(ang) * arc, basket + Math.cos(ang) * arc));
  }
  points.push(projectFt(corner, yBreak), projectFt(corner, 0.4));
  return points;
}

function addChevrons(parent) {
  for (let i = 0; i < 7; i += 1) {
    const x = -7.8 + i * 2.6;
    const tip = projectFt(x, -0.15);
    const left = projectFt(x - 0.75, 0.55);
    const right = projectFt(x + 0.75, 0.55);
    const path = el("path");
    path.setAttribute(
      "d",
      `M${left.x.toFixed(1)} ${left.y.toFixed(1)} L${tip.x.toFixed(1)} ${tip.y.toFixed(1)} L${right.x.toFixed(1)} ${right.y.toFixed(1)}`,
    );
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "#F4F4F2");
    path.setAttribute("stroke-width", "2.2");
    path.setAttribute("stroke-linejoin", "miter");
    parent.append(path);
  }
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
  const edgeFade = el("radialGradient");
  edgeFade.id = "edge-fade";
  edgeFade.setAttribute("gradientUnits", "userSpaceOnUse");
  edgeFade.setAttribute("cx", "800");
  edgeFade.setAttribute("cy", String(FAR_Y + 30));
  edgeFade.setAttribute("r", "280");
  for (const [offset, opacity] of [
    ["0", "0.95"],
    ["0.45", "0.35"],
    ["1", "0"],
  ]) {
    const stop = el("stop");
    stop.setAttribute("offset", offset);
    stop.setAttribute("stop-color", EDGE);
    stop.setAttribute("stop-opacity", opacity);
    edgeFade.append(stop);
  }
  defs.append(clip, edgeFade);
  svg.append(defs);

  const band = el("path");
  band.setAttribute("d", floorD);
  band.setAttribute("fill", "none");
  band.setAttribute("stroke", "url(#edge-fade)");
  band.setAttribute("stroke-width", "14");
  svg.append(band);

  const floor = el("g");
  floor.setAttribute("clip-path", "url(#floor-clip)");
  const wood = el("path");
  wood.setAttribute("d", floorD);
  wood.setAttribute("fill", WOOD);
  floor.append(wood);

  for (let i = -8; i <= 8; i += 1) {
    const x = i * 2.7;
    const from = projectFt(x, 0);
    const to = projectFt(x, 47);
    const seam = el("line");
    seam.setAttribute("x1", String(from.x));
    seam.setAttribute("y1", String(from.y));
    seam.setAttribute("x2", String(to.x));
    seam.setAttribute("y2", String(to.y));
    seam.setAttribute("stroke", PLANK);
    seam.setAttribute("stroke-opacity", "0.45");
    seam.setAttribute("stroke-width", "2");
    floor.append(seam);
  }

  const lane = [
    projectFt(-MARKS.laneHalf, 0),
    projectFt(MARKS.laneHalf, 0),
    projectFt(MARKS.laneHalf, MARKS.ft),
    projectFt(-MARKS.laneHalf, MARKS.ft),
  ];
  const lanePath = el("path");
  lanePath.setAttribute("d", pathD(lane, true));
  lanePath.setAttribute("fill", LANE);
  floor.append(lanePath);
  svg.append(floor);

  const marks = el("g");
  marks.setAttribute("fill", "none");
  segments(marks, [...corners, corners[0]]);
  const laneStroke = el("path");
  laneStroke.setAttribute("d", pathD(lane, true));
  laneStroke.setAttribute("fill", "none");
  laneStroke.setAttribute("stroke", LANE_LINE);
  laneStroke.setAttribute("stroke-width", "3");
  marks.append(laneStroke);

  const ftSolid = arcFeet(0, MARKS.ft, MARKS.ftRadius, Math.PI / 2, Math.PI * 1.5, 20);
  segments(marks, ftSolid);
  const dashed = el("path");
  dashed.setAttribute("d", pathD(arcFeet(0, MARKS.ft, MARKS.ftRadius, -Math.PI / 2, Math.PI / 2, 20)));
  dashed.setAttribute("fill", "none");
  dashed.setAttribute("stroke", LINE);
  dashed.setAttribute("stroke-width", String((1.7 + depthAt(projectFt(0, MARKS.ft).y) * 2.5).toFixed(2)));
  dashed.setAttribute("stroke-dasharray", "10 9");
  marks.append(dashed);

  const restricted = [];
  for (let i = 0; i <= 18; i += 1) {
    const ang = -Math.PI / 2 + (Math.PI * i) / 18;
    restricted.push(
      projectFt(Math.sin(ang) * MARKS.restricted, MARKS.basket + Math.cos(ang) * MARKS.restricted),
    );
  }
  segments(marks, restricted);
  segments(marks, threePointPoints());

  for (const yFt of MARKS.hash) {
    segments(marks, [projectFt(-MARKS.laneHalf, yFt), projectFt(-MARKS.laneHalf - 0.75, yFt)]);
    segments(marks, [projectFt(MARKS.laneHalf, yFt), projectFt(MARKS.laneHalf + 0.75, yFt)]);
  }

  segments(marks, arcFeet(0, 47, MARKS.centerRadius, Math.PI / 2, Math.PI * 1.5, 18));
  svg.append(marks);
  addChevrons(svg);

  const markers = el("g");
  markers.id = "markers";
  svg.append(markers);

  const hoop = hoopLayout();
  const { x: hx, boardW, boardH, boardX, boardTop, boardBottom, rimX, rimY, rimRx, rimRy } = hoop;

  const arm = el("path");
  arm.setAttribute(
    "d",
    `M${hx - 22} ${FAR_Y} L${hx - 7} ${boardBottom} L${hx + 7} ${boardBottom} L${hx + 22} ${FAR_Y} Z`,
  );
  arm.setAttribute("fill", BOARD_FRAME);
  svg.append(arm);

  const board = el("rect");
  board.setAttribute("x", String(boardX));
  board.setAttribute("y", String(boardTop));
  board.setAttribute("width", String(boardW));
  board.setAttribute("height", String(boardH));
  board.setAttribute("fill", BOARD_FACE);
  board.setAttribute("stroke", BOARD_FRAME);
  board.setAttribute("stroke-width", "5");
  svg.append(board);

  const squareW = boardW * 0.36;
  const squareH = boardH * 0.32;
  const square = el("rect");
  square.setAttribute("x", String(hx - squareW / 2));
  square.setAttribute("y", String(boardTop + boardH * 0.5));
  square.setAttribute("width", String(squareW));
  square.setAttribute("height", String(squareH));
  square.setAttribute("fill", "none");
  square.setAttribute("stroke", BOARD_FRAME);
  square.setAttribute("stroke-width", "2.2");
  svg.append(square);

  const hole = el("ellipse");
  hole.setAttribute("cx", String(rimX));
  hole.setAttribute("cy", String(rimY));
  hole.setAttribute("rx", String(rimRx));
  hole.setAttribute("ry", String(rimRy));
  hole.setAttribute("fill", "#1a140f");
  svg.append(hole);

  const backRim = el("path");
  backRim.setAttribute("d", `M${rimX - rimRx} ${rimY} A${rimRx} ${rimRy} 0 0 0 ${rimX + rimRx} ${rimY}`);
  backRim.setAttribute("fill", "none");
  backRim.setAttribute("stroke", RIM);
  backRim.setAttribute("stroke-width", String(Math.max(3.5, rimRx * 0.18)));
  svg.append(backRim);

  const net = el("g");
  net.id = "net";
  const netBottom = Math.min(FAR_Y + 22, rimY + rimRx * 1.7);
  for (let i = 0; i < 12; i += 1) {
    const t = i / 12;
    const ang = Math.PI * 2 * t;
    const x1 = rimX + Math.cos(ang) * rimRx * 0.92;
    const y1 = rimY + Math.sin(ang) * rimRy * 0.92;
    const x2 = rimX + Math.cos(ang + 0.7) * rimRx * 0.34;
    const x3 = rimX + Math.cos(ang - 0.55) * rimRx * 0.34;
    for (const xEnd of [x2, x3]) {
      const strand = el("path");
      strand.setAttribute(
        "d",
        `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${rimX} ${((rimY + netBottom) / 2).toFixed(1)} ${xEnd.toFixed(1)} ${netBottom.toFixed(1)}`,
      );
      strand.setAttribute("fill", "none");
      strand.setAttribute("stroke", "#F4F4F2");
      strand.setAttribute("stroke-width", "1.3");
      strand.setAttribute("opacity", "0.9");
      net.append(strand);
    }
  }
  svg.append(net);

  const balls = el("g");
  balls.id = "balls";
  svg.append(balls);

  const frontRim = el("path");
  frontRim.setAttribute("d", `M${rimX - rimRx} ${rimY} A${rimRx} ${rimRy} 0 0 1 ${rimX + rimRx} ${rimY}`);
  frontRim.setAttribute("fill", "none");
  frontRim.setAttribute("stroke", RIM);
  frontRim.setAttribute("stroke-width", String(Math.max(4, rimRx * 0.2)));
  svg.append(frontRim);

  return { balls, net, markers };
}
