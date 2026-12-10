import { projects } from "./data.js";

const NS = "http://www.w3.org/2000/svg";

function svgEl(name, attrs) {
  const node = document.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
}

function jersey(number, id) {
  const shapeId = `jersey-shape-${id}`;
  const bodyId = `jersey-body-${id}`;
  const digits = String(number).length;
  const fontSize = digits > 1 ? 68 : 104;
  const numberY = digits > 1 ? 178 : 190;

  const svg = svgEl("svg", {
    viewBox: "0 0 200 250",
    class: "jersey",
    "aria-hidden": "true",
  });

  const defs = svgEl("defs", {});
  const clip = svgEl("clipPath", { id: bodyId });
  clip.append(
    svgEl("path", {
      id: shapeId,
      d: "M58 42 L78 42 Q100 66 122 42 L142 42 C144 78 162 94 176 102 L178 222 Q100 234 22 222 L24 102 C38 94 56 78 58 42 Z",
    }),
  );
  defs.append(clip);

  const hanger = svgEl("path", {
    d: "M100 6 a6 6 0 1 1 6 6 L100 14 L100 22 M100 22 L44 46 M100 22 L156 46",
    fill: "none",
    stroke: "var(--silver)",
    "stroke-width": "3",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
  });

  const body = svgEl("use", { href: `#${shapeId}`, fill: "var(--red)" });

  const trim = svgEl("g", { "clip-path": `url(#${bodyId})` });
  trim.append(
    svgEl("rect", { x: "14", y: "90", width: "22", height: "150", fill: "var(--black)" }),
    svgEl("rect", { x: "34", y: "90", width: "3", height: "150", fill: "var(--ink)" }),
    svgEl("rect", { x: "164", y: "90", width: "22", height: "150", fill: "var(--black)" }),
    svgEl("rect", { x: "163", y: "90", width: "3", height: "150", fill: "var(--ink)" }),
    svgEl("path", {
      d: "M70 120 Q76 170 66 226",
      stroke: "#000",
      "stroke-opacity": ".12",
      "stroke-width": "6",
      fill: "none",
    }),
    svgEl("path", {
      d: "M134 130 Q128 180 138 226",
      stroke: "#000",
      "stroke-opacity": ".12",
      "stroke-width": "6",
      fill: "none",
    }),
    svgEl("path", { d: "M20 214 Q100 226 180 214 L180 246 L20 246 Z", fill: "var(--black)" }),
  );

  const neck = svgEl("path", {
    d: "M78 42 Q100 66 122 42",
    fill: "none",
    stroke: "var(--black)",
    "stroke-width": "7",
  });
  const neckLine = svgEl("path", {
    d: "M78 46 Q100 70 122 46",
    fill: "none",
    stroke: "var(--ink)",
    "stroke-width": "2",
  });
  const armRight = svgEl("path", {
    d: "M142 42 C144 78 162 94 176 102",
    fill: "none",
    stroke: "var(--black)",
    "stroke-width": "7",
  });
  const armLeft = svgEl("path", {
    d: "M58 42 C56 78 38 94 24 102",
    fill: "none",
    stroke: "var(--black)",
    "stroke-width": "7",
  });
  const armRightLine = svgEl("path", {
    d: "M138 44 C140 78 158 96 174 106",
    fill: "none",
    stroke: "var(--ink)",
    "stroke-width": "2",
  });
  const armLeftLine = svgEl("path", {
    d: "M62 44 C60 78 42 96 26 106",
    fill: "none",
    stroke: "var(--ink)",
    "stroke-width": "2",
  });

  const name = svgEl("text", {
    x: "100",
    y: "96",
    "text-anchor": "middle",
    "font-family": "Barlow Condensed, Arial Narrow, sans-serif",
    "font-weight": "800",
    "font-size": "22",
    "letter-spacing": "3",
    fill: "var(--ink)",
  });
  name.textContent = "BUI";

  const digitsText = svgEl("text", {
    x: "100",
    y: String(numberY),
    "text-anchor": "middle",
    "font-family": "Barlow Condensed, Arial Narrow, sans-serif",
    "font-weight": "800",
    "font-size": String(fontSize),
    fill: "var(--ink)",
    stroke: "var(--black)",
    "stroke-width": digits > 1 ? "4" : "6",
    "paint-order": "stroke",
  });
  digitsText.textContent = number;

  svg.append(defs, hanger, body, trim, neck, neckLine, armRight, armLeft, armRightLine, armLeftLine, name, digitsText);
  return svg;
}

export function mountLockers(section) {
  section.className = "locker-section";

  const head = document.createElement("div");
  head.className = "section-head";
  const heading = document.createElement("h2");
  heading.id = "lockers-title";
  heading.className = "section-title";
  heading.textContent = "Locker room";
  head.append(heading);

  const scroller = document.createElement("div");
  scroller.className = "locker-scroll";

  const row = document.createElement("div");
  row.className = "locker-row";

  projects.forEach((project, index) => {
    const stall = document.createElement("a");
    stall.className = "stall is-lit";
    stall.href = project.repo;
    stall.target = "_blank";
    stall.rel = "noopener";

    const light = document.createElement("span");
    light.className = "stall-light";
    light.setAttribute("aria-hidden", "true");

    const plate = document.createElement("span");
    plate.className = "nameplate";
    const name = document.createElement("span");
    name.className = "nameplate-name";
    name.textContent = project.name;
    plate.append(name);

    const player = document.createElement("span");
    player.className = "player-line";
    player.textContent = `${project.player}'s ${project.number}`;

    const interior = document.createElement("span");
    interior.className = "stall-interior";
    interior.append(jersey(project.number, index));

    const card = document.createElement("span");
    card.className = "name-card";
    card.textContent = project.blurb;

    const external = document.createElement("span");
    external.className = "sr-only";
    external.textContent = " Opens in a new tab.";

    stall.append(light, plate, player, interior, card, external);
    row.append(stall);
  });

  scroller.append(row);

  const bench = document.createElement("div");
  bench.className = "bench";
  bench.setAttribute("aria-hidden", "true");
  const top = document.createElement("span");
  top.className = "bench-top";
  const front = document.createElement("span");
  front.className = "bench-front";
  const legLeft = document.createElement("span");
  legLeft.className = "bench-leg bench-leg-left";
  const legRight = document.createElement("span");
  legRight.className = "bench-leg bench-leg-right";
  bench.append(top, front, legLeft, legRight);

  const carpet = document.createElement("div");
  carpet.className = "carpet";
  carpet.setAttribute("aria-hidden", "true");

  section.append(head, scroller, bench, carpet);
}
