import gsap from "gsap";

const NS = "http://www.w3.org/2000/svg";

const NEAR_Y = 458;
const FAR_Y = 108;
const NEAR_L = 36;
const NEAR_R = 464;
const FAR_L = 168;
const FAR_R = 332;
const HOOP = { x: 250, y: 124 };
const LINE = "#f3f0e8";
const WOOD = "#b68449";
const PLANK = "#9a6e38";
const LANE = "#1a3f72";

const LANGUAGE_COLORS = {
  JavaScript: "#e2b340",
  TypeScript: "#7eb6d6",
  Python: "#4f9a62",
  Go: "#79c6d4",
  Rust: "#d4653a",
  HTML: "#d06a3a",
  CSS: "#6a93d6",
  Java: "#d08a4a",
  Ruby: "#c44b4b",
  PHP: "#8b82c9",
  C: "#8aa0b4",
  "C++": "#7f97c9",
  "C#": "#8d6bc4",
  Shell: "#8fbf7a",
  Swift: "#e07a4c",
  Kotlin: "#c47ad4",
};

function svgEl(name) {
  return document.createElementNS(NS, name);
}

function hash32(value) {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function randFrom(sha, salt) {
  return hash32(`${salt}:${sha}`) / 4294967296;
}

function span(v) {
  return {
    y: NEAR_Y + (FAR_Y - NEAR_Y) * v,
    left: NEAR_L + (FAR_L - NEAR_L) * v,
    right: NEAR_R + (FAR_R - NEAR_R) * v,
  };
}

function pointOnCourt(u, v) {
  const edge = span(v);
  return {
    x: edge.left + (edge.right - edge.left) * u,
    y: edge.y,
  };
}

function ballColor(language) {
  if (LANGUAGE_COLORS[language]) return LANGUAGE_COLORS[language];
  const hue = hash32(language || "none") % 360;
  return `hsl(${hue} 42% 52%)`;
}

function launchGaps(shots) {
  if (shots.length < 2) return [];
  const weights = [];
  for (let i = 1; i < shots.length; i += 1) {
    const delta = Math.max(0, Date.parse(shots[i].date) - Date.parse(shots[i - 1].date));
    weights.push(Math.sqrt(delta));
  }
  const min = 0.05;
  const flex = Math.max(0, 15 - weights.length * min);
  const sum = weights.reduce((total, weight) => total + weight, 0) || 1;
  return weights.map((weight) => min + (weight / sum) * flex);
}

function shotPath(shot) {
  const u = 0.08 + randFrom(shot.sha, "u") * 0.84;
  const v = 0.06 + randFrom(shot.sha, "v") * 0.7;
  const start = pointOnCourt(u, v);
  const endY = HOOP.y + 22;
  const dist = Math.hypot(HOOP.x - start.x, endY - start.y);
  const depth = (start.y - FAR_Y) / (NEAR_Y - FAR_Y);
  const midY = (start.y + endY) / 2;
  const apex = Math.min(78 + dist * 0.16, Math.max(48, midY - 36));
  return {
    x0: start.x,
    y0: start.y,
    x1: HOOP.x,
    y1: endY,
    bend: (randFrom(shot.sha, "arc") - 0.5) * 46,
    apex,
    startScale: 0.45 + depth * 0.7,
    endScale: 0.24,
  };
}

function placeBall(ball, shadow, t, path) {
  const lift = Math.sin(Math.PI * t);
  const x = path.x0 + (path.x1 - path.x0) * t + lift * path.bend;
  const y = path.y0 + (path.y1 - path.y0) * t - lift * path.apex;
  const scale = path.startScale * (1 - t) + path.endScale * t + lift * 0.28;
  ball.setAttribute("transform", `translate(${x} ${y}) scale(${scale})`);
  const sx = path.x0 + (path.x1 - path.x0) * t;
  const sy = path.y0 + (path.y1 - path.y0) * t;
  shadow.setAttribute(
    "transform",
    `translate(${sx} ${sy}) scale(${path.startScale * (1 - lift * 0.45)})`,
  );
  shadow.setAttribute("opacity", String(0.3 * (1 - lift * 0.5)));
}

function formatWhen(iso) {
  return new Date(iso).toLocaleString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function mountCourt(section, payload) {
  const shots = [...(payload.shots || [])].sort(
    (a, b) => Date.parse(a.date) - Date.parse(b.date),
  );

  section.replaceChildren();

  const frame = document.createElement("div");
  frame.className = "court-frame";

  const svg = svgEl("svg");
  svg.setAttribute("viewBox", "0 16 500 460");
  svg.setAttribute("class", "court-svg");
  svg.setAttribute("role", "img");
  svg.setAttribute(
    "aria-label",
    "A basketball court where each shot stands for one commit.",
  );

  const { balls, net } = drawCourt(svg);
  frame.append(svg);

  const legend = document.createElement("p");
  legend.className = "legend";
  legend.textContent =
    "Each ball is one commit, and the pause between shots follows the pause between those commits.";

  const tally = document.createElement("p");
  tally.className = "tally";
  tally.setAttribute("aria-live", "polite");

  const meta = document.createElement("div");
  meta.className = "court-meta";
  meta.append(legend, tally);

  const actions = document.createElement("div");
  actions.className = "court-actions";
  const replay = document.createElement("button");
  replay.type = "button";
  replay.textContent = "Replay";
  const skip = document.createElement("button");
  skip.type = "button";
  skip.textContent = "Skip";
  actions.append(replay, skip);

  const detail = document.createElement("p");
  detail.className = "detail";

  section.append(frame, meta, actions, detail);

  if (payload.sample) {
    const sample = document.createElement("p");
    sample.className = "sample-note";
    sample.textContent =
      "This court is using the sample commit file, so the animation can be judged before your history is loaded.";
    section.append(sample);
  }

  let makes = 0;
  let token = 0;
  let timeline = null;
  let flight = 0.82;
  let reduced = false;

  function renderTally() {
    const word = makes === 1 ? "make" : "makes";
    tally.textContent = `The run has ${makes} ${word}.`;
  }

  function showDetail(shot) {
    detail.replaceChildren();
    if (!shot) {
      detail.textContent = shots.length
        ? "Select a ball to read the commit it stands for."
        : "This commit file does not contain any shots yet.";
      return;
    }
    const language = shot.language || "No language was recorded";
    const text = document.createElement("span");
    text.textContent = `${shot.message} It landed in ${shot.repo} on ${formatWhen(shot.date)}. The ball color is ${language}. `;
    const link = document.createElement("a");
    link.href = shot.url;
    link.target = "_blank";
    link.rel = "noreferrer";
    link.textContent = "View the commit";
    detail.append(text, link);
  }

  function spawn(shot) {
    const path = shotPath(shot);
    const shadow = svgEl("ellipse");
    shadow.setAttribute("rx", "14");
    shadow.setAttribute("ry", "4.5");
    shadow.setAttribute("fill", "#000");
    shadow.classList.add("shadow");

    const ball = svgEl("g");
    ball.classList.add("ball");
    const hit = svgEl("circle");
    hit.setAttribute("r", "26");
    hit.setAttribute("fill", "transparent");
    const orb = svgEl("circle");
    orb.setAttribute("r", "12");
    orb.setAttribute("fill", ballColor(shot.language));
    const seams = svgEl("path");
    seams.setAttribute(
      "d",
      "M-12 0h24M0-12v24M-9-8c6 4 12 4 18 0M-9 8c6-4 12-4 18 0",
    );
    seams.setAttribute("fill", "none");
    seams.setAttribute("stroke", "#24140c");
    seams.setAttribute("stroke-width", "1.25");
    ball.setAttribute("role", "button");
    ball.setAttribute("tabindex", "-1");
    ball.setAttribute("aria-label", shot.message);
    ball.append(hit, orb, seams);
    const open = () => showDetail(shot);
    ball.addEventListener("click", open);
    ball.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      open();
    });
    balls.append(shadow, ball);
    return { ball, shadow, path };
  }

  function flickerNet() {
    gsap.fromTo(
      net,
      { scaleY: 1 },
      {
        scaleY: 1.4,
        duration: 0.08,
        yoyo: true,
        repeat: 3,
        transformOrigin: "50% 0%",
        svgOrigin: "250 108",
      },
    );
  }

  function play() {
    token += 1;
    const run = token;
    if (timeline) timeline.kill();
    balls.replaceChildren();
    makes = 0;
    renderTally();
    showDetail(null);

    if (!shots.length) return;

    const gaps = launchGaps(shots);
    timeline = gsap.timeline();
    let at = 0;

    shots.forEach((shot, index) => {
      if (index > 0) at += gaps[index - 1];
      const state = { t: 0 };
      const visuals = {};
      timeline.to(
        state,
        {
          t: 1,
          duration: flight,
          ease: "none",
          onStart() {
            if (run !== token) return;
            Object.assign(visuals, spawn(shot));
          },
          onUpdate() {
            if (!visuals.ball || run !== token) return;
            placeBall(visuals.ball, visuals.shadow, state.t, visuals.path);
          },
          onComplete() {
            if (!visuals.ball || run !== token) return;
            makes += 1;
            renderTally();
            visuals.shadow.remove();
            for (const old of balls.querySelectorAll(".ball.scored")) old.remove();
            visuals.ball.classList.add("scored");
            visuals.ball.setAttribute("tabindex", "0");
            if (!reduced) flickerNet();
          },
        },
        at,
      );
    });
  }

  function showEnd() {
    token += 1;
    if (timeline) timeline.kill();
    balls.replaceChildren();
    makes = shots.length;
    renderTally();
    if (!shots.length) {
      showDetail(null);
      return;
    }
    const last = shots[shots.length - 1];
    const nodes = spawn(last);
    placeBall(nodes.ball, nodes.shadow, 1, nodes.path);
    nodes.shadow.remove();
    nodes.ball.classList.add("scored");
    nodes.ball.setAttribute("tabindex", "0");
    showDetail(last);
  }

  function start() {
    if (reduced) showEnd();
    else play();
  }

  replay.addEventListener("click", start);
  skip.addEventListener("click", showEnd);
  renderTally();
  showDetail(null);

  gsap.matchMedia().add(
    {
      reduce: "(prefers-reduced-motion: reduce)",
      narrow: "(max-width: 720px)",
      screen: "(min-width: 1px)",
    },
    (context) => {
      reduced = Boolean(context.conditions.reduce);
      flight = context.conditions.narrow ? 0.6 : 0.82;
      start();
      return () => {
        token += 1;
        if (timeline) timeline.kill();
        balls.replaceChildren();
      };
    },
  );
}

function drawCourt(svg) {
  const defs = svgEl("defs");
  const clip = svgEl("clipPath");
  clip.id = "floor-clip";
  const floor = span(1);
  const near = span(0);
  const floorD = `M${near.left} ${near.y} L${near.right} ${near.y} L${floor.right} ${floor.y} L${floor.left} ${floor.y} Z`;
  const floorShape = svgEl("path");
  floorShape.setAttribute("d", floorD);
  clip.append(floorShape);
  defs.append(clip);
  svg.append(defs);

  const wood = svgEl("path");
  wood.setAttribute("d", floorD);
  wood.setAttribute("fill", WOOD);
  svg.append(wood);

  const planks = svgEl("g");
  planks.setAttribute("clip-path", "url(#floor-clip)");
  for (let i = 1; i < 22; i += 1) {
    const u = i / 22;
    const from = pointOnCourt(u, 0);
    const to = pointOnCourt(u, 1);
    const plank = svgEl("line");
    plank.setAttribute("x1", String(from.x));
    plank.setAttribute("y1", String(from.y));
    plank.setAttribute("x2", String(to.x));
    plank.setAttribute("y2", String(to.y));
    plank.setAttribute("stroke", PLANK);
    plank.setAttribute("stroke-width", "2");
    planks.append(plank);
  }
  svg.append(planks);

  const laneFar = laneEdge(1);
  const laneNear = laneEdge(0.58);
  const lane = svgEl("path");
  lane.setAttribute(
    "d",
    `M${laneFar.x1} ${laneFar.y} L${laneFar.x2} ${laneFar.y} L${laneNear.x2} ${laneNear.y} L${laneNear.x1} ${laneNear.y} Z`,
  );
  lane.setAttribute("fill", LANE);
  svg.append(lane);

  const marks = svgEl("g");
  marks.setAttribute("fill", "none");
  marks.setAttribute("stroke", LINE);
  marks.setAttribute("stroke-width", "2.5");
  marks.setAttribute("stroke-linejoin", "round");

  const outline = svgEl("path");
  outline.setAttribute("d", floorD);
  marks.append(outline);

  const laneLine = svgEl("path");
  laneLine.setAttribute(
    "d",
    `M${laneFar.x1} ${laneFar.y} L${laneNear.x1} ${laneNear.y} L${laneNear.x2} ${laneNear.y} L${laneFar.x2} ${laneFar.y}`,
  );
  marks.append(laneLine);

  const ft = span(0.58);
  const ftWidth = ft.right - ft.left;
  const rx = ftWidth * (6 / 50);
  const ry = rx * 0.32;
  const cx = (ft.left + ft.right) / 2;
  const solidArc = svgEl("path");
  solidArc.setAttribute(
    "d",
    `M${cx - rx} ${ft.y} A${rx} ${ry} 0 0 1 ${cx + rx} ${ft.y}`,
  );
  marks.append(solidArc);
  const dashedArc = svgEl("path");
  dashedArc.setAttribute(
    "d",
    `M${cx - rx} ${ft.y} A${rx} ${ry} 0 0 0 ${cx + rx} ${ft.y}`,
  );
  dashedArc.setAttribute("stroke-dasharray", "7 6");
  marks.append(dashedArc);

  const arcPoints = [];
  arcPoints.push(pointOnCourt(0.07, 0.98));
  arcPoints.push(pointOnCourt(0.07, 0.7));
  for (let i = 0; i <= 10; i += 1) {
    const t = i / 10;
    const u = 0.07 + (1 - 0.14) * t;
    const v = 0.7 + (0.38 - 0.7) * Math.sin(Math.PI * t);
    arcPoints.push(pointOnCourt(u, v));
  }
  arcPoints.push(pointOnCourt(0.93, 0.98));
  const three = svgEl("path");
  three.setAttribute("d", polyline(arcPoints));
  marks.append(three);

  const mid = (NEAR_L + NEAR_R) / 2;
  const halfRx = (NEAR_R - NEAR_L) * (6 / 50);
  const centerCircle = svgEl("path");
  centerCircle.setAttribute(
    "d",
    `M${mid - halfRx} ${NEAR_Y} A${halfRx} ${halfRx * 0.28} 0 0 1 ${mid + halfRx} ${NEAR_Y}`,
  );
  marks.append(centerCircle);
  svg.append(marks);

  const board = svgEl("rect");
  board.setAttribute("x", "208");
  board.setAttribute("y", "36");
  board.setAttribute("width", "84");
  board.setAttribute("height", "62");
  board.setAttribute("fill", "#f4f1ea");
  svg.append(board);

  const square = svgEl("rect");
  square.setAttribute("x", "230");
  square.setAttribute("y", "48");
  square.setAttribute("width", "40");
  square.setAttribute("height", "34");
  square.setAttribute("fill", "none");
  square.setAttribute("stroke", "#c4551a");
  square.setAttribute("stroke-width", "2.5");
  svg.append(square);

  const net = svgEl("g");
  net.id = "net";
  for (let i = 0; i < 9; i += 1) {
    const angle = (Math.PI * 2 * i) / 9;
    const x1 = HOOP.x + Math.cos(angle) * 16;
    const y1 = 108 + Math.sin(angle) * 5;
    const x2 = HOOP.x + Math.cos(angle) * 6;
    const y2 = 142;
    const strand = svgEl("path");
    strand.setAttribute("d", `M${x1} ${y1} Q${HOOP.x} 128 ${x2} ${y2}`);
    strand.setAttribute("fill", "none");
    strand.setAttribute("stroke", "#efeae2");
    strand.setAttribute("stroke-width", "1.1");
    net.append(strand);
  }
  svg.append(net);

  const rim = svgEl("ellipse");
  rim.setAttribute("cx", String(HOOP.x));
  rim.setAttribute("cy", "108");
  rim.setAttribute("rx", "18");
  rim.setAttribute("ry", "6.5");
  rim.setAttribute("fill", "none");
  rim.setAttribute("stroke", "#d3541a");
  rim.setAttribute("stroke-width", "3.5");
  svg.append(rim);

  const balls = svgEl("g");
  balls.id = "balls";
  svg.append(balls);

  return { balls, net };
}

function laneEdge(v) {
  const edge = span(v);
  const width = (edge.right - edge.left) * (16 / 50);
  const center = (edge.left + edge.right) / 2;
  return { y: edge.y, x1: center - width / 2, x2: center + width / 2 };
}

function polyline(points) {
  return points
    .map((point, index) => `${index === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`)
    .join(" ");
}
