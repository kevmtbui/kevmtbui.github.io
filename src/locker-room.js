import { projects } from "./data.js";

const NS = "http://www.w3.org/2000/svg";

function jersey(number) {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 140 168");
  svg.setAttribute("class", "jersey");
  svg.setAttribute("aria-hidden", "true");

  const hanger = document.createElementNS(NS, "path");
  hanger.setAttribute("d", "M70 8 v14 M52 22 h36 M48 22 c10 12 34 12 44 0");
  hanger.setAttribute("fill", "none");
  hanger.setAttribute("stroke", "var(--silver)");
  hanger.setAttribute("stroke-width", "3");
  hanger.setAttribute("stroke-linecap", "square");

  const shirt = document.createElementNS(NS, "path");
  shirt.setAttribute(
    "d",
    "M38 46 L22 68 L40 78 L48 62 L48 150 L92 150 L92 62 L100 78 L118 68 L102 46 Q70 62 38 46 Z",
  );
  shirt.setAttribute("fill", "var(--red)");

  const leftWhite = document.createElementNS(NS, "path");
  leftWhite.setAttribute("d", "M48 74 L51 72 L51 150 L48 150 Z");
  leftWhite.setAttribute("fill", "var(--ink)");
  const leftBlack = document.createElementNS(NS, "path");
  leftBlack.setAttribute("d", "M51 72 L55 70 L55 150 L51 150 Z");
  leftBlack.setAttribute("fill", "var(--black)");

  const rightBlack = document.createElementNS(NS, "path");
  rightBlack.setAttribute("d", "M85 70 L89 72 L89 150 L85 150 Z");
  rightBlack.setAttribute("fill", "var(--black)");
  const rightWhite = document.createElementNS(NS, "path");
  rightWhite.setAttribute("d", "M89 72 L92 74 L92 150 L89 150 Z");
  rightWhite.setAttribute("fill", "var(--ink)");

  const collar = document.createElementNS(NS, "path");
  collar.setAttribute("d", "M56 48 Q70 64 84 48 L78 58 Q70 68 62 58 Z");
  collar.setAttribute("fill", "var(--black)");

  const label = document.createElementNS(NS, "text");
  label.setAttribute("x", "70");
  label.setAttribute("y", "118");
  label.setAttribute("text-anchor", "middle");
  label.setAttribute("fill", "var(--ink)");
  label.setAttribute("font-family", "Barlow Condensed, Arial Narrow, sans-serif");
  label.setAttribute("font-size", "42");
  label.setAttribute("font-weight", "600");
  label.textContent = number;

  svg.append(hanger, shirt, leftWhite, leftBlack, rightBlack, rightWhite, collar, label);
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

  for (const project of projects) {
    const stall = document.createElement("a");
    stall.className = "stall";
    stall.href = project.repo;
    stall.target = "_blank";
    stall.rel = "noopener";

    const light = document.createElement("span");
    light.className = "stall-light";
    light.setAttribute("aria-hidden", "true");

    const plate = document.createElement("span");
    plate.className = "nameplate";
    const number = document.createElement("span");
    number.className = "nameplate-num";
    number.textContent = project.number;
    const name = document.createElement("span");
    name.className = "nameplate-name";
    name.textContent = project.name;
    plate.append(number, name);

    const interior = document.createElement("span");
    interior.className = "stall-interior";
    const shelf = document.createElement("span");
    shelf.className = "shelf";
    shelf.setAttribute("aria-hidden", "true");
    interior.append(shelf, jersey(project.number));

    const blurb = document.createElement("span");
    blurb.className = "stall-blurb";
    blurb.textContent = project.blurb;

    const external = document.createElement("span");
    external.className = "sr-only";
    external.textContent = " Opens in a new tab.";

    stall.append(light, plate, interior, blurb, external);
    row.append(stall);
  }

  scroller.append(row);

  const bench = document.createElement("div");
  bench.className = "bench";
  bench.setAttribute("aria-hidden", "true");
  const carpet = document.createElement("div");
  carpet.className = "carpet";
  carpet.setAttribute("aria-hidden", "true");

  section.append(head, scroller, bench, carpet);
}
