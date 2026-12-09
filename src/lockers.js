import gsap from "gsap";

const NS = "http://www.w3.org/2000/svg";

export function mountLockers(section, lockers) {
  section.replaceChildren();
  const row = document.createElement("div");
  row.className = "lockers";

  const doors = [];

  for (const locker of lockers) {
    const item = document.createElement("article");
    item.className = "locker";

    const door = document.createElement("button");
    door.type = "button";
    door.className = "door";
    door.setAttribute("aria-expanded", "false");

    const vent = document.createElement("span");
    vent.className = "vent";
    vent.setAttribute("aria-hidden", "true");

    const number = document.createElement("span");
    number.className = "locker-number";
    number.textContent = locker.number;

    const name = document.createElement("span");
    name.className = "locker-name";
    name.textContent = locker.name;

    const front = document.createElement("span");
    front.className = "locker-front";
    front.textContent = locker.front;

    const handle = document.createElement("span");
    handle.className = "handle";
    handle.setAttribute("aria-hidden", "true");

    door.append(vent, number, name, front, handle);
    door.setAttribute(
      "aria-label",
      `Locker ${locker.number}, ${locker.name}. ${locker.front}`,
    );

    const inside = document.createElement("div");
    inside.className = "inside";
    inside.hidden = true;
    if (locker.about) {
      inside.append(paragraph(locker.offCourt), shelf());
    } else {
      inside.append(details(locker));
    }

    door.addEventListener("click", () => toggle(item, doors));
    door.addEventListener("keydown", (event) => moveFocus(event, doors));

    item.append(door, inside);
    row.append(item);
    doors.push(item);
  }

  section.append(row);
}

function toggle(item, doors) {
  const willOpen = item.querySelector(".inside").hidden;
  for (const other of doors) setOpen(other, false);
  if (willOpen) setOpen(item, true);
}

function setOpen(item, open) {
  const door = item.querySelector(".door");
  const inside = item.querySelector(".inside");
  door.setAttribute("aria-expanded", String(open));
  inside.hidden = !open;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    gsap.set(door, { rotateY: 0 });
    return;
  }
  gsap.to(door, {
    rotateY: open ? -52 : 0,
    duration: 0.4,
    ease: "power2.out",
    transformOrigin: "left center",
  });
}

function moveFocus(event, doors) {
  const buttons = doors.map((item) => item.querySelector(".door"));
  const index = buttons.indexOf(event.currentTarget);
  if (event.key === "ArrowRight" || event.key === "ArrowDown") {
    event.preventDefault();
    buttons[(index + 1) % buttons.length].focus();
  } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
    event.preventDefault();
    buttons[(index - 1 + buttons.length) % buttons.length].focus();
  } else if (event.key === "Escape") {
    setOpen(doors[index], false);
  }
}

function paragraph(text) {
  const p = document.createElement("p");
  p.textContent = text;
  return p;
}

function details(locker) {
  const list = document.createElement("dl");
  const fields = [
    ["Problem", locker.problem],
    ["Built", locker.built],
    ["Changed", locker.changed],
    ["Stack", locker.stack],
  ];
  for (const [label, text] of fields) {
    const term = document.createElement("dt");
    term.textContent = label;
    const description = document.createElement("dd");
    description.textContent = text;
    list.append(term, description);
  }
  const links = document.createElement("p");
  links.className = "locker-links";
  for (const link of locker.links || []) {
    const anchor = document.createElement("a");
    anchor.href = link.href;
    anchor.textContent = link.label;
    links.append(anchor);
  }
  const wrap = document.createElement("div");
  wrap.append(list, links);
  return wrap;
}

function shelf() {
  const bar = document.createElement("div");
  bar.className = "shelf";
  bar.append(basketball(), diamond(), blade(), axe(), cup());
  return bar;
}

function mark(draw) {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 32 32");
  svg.setAttribute("aria-hidden", "true");
  draw(svg);
  return svg;
}

function stroke(el, attrs) {
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  el.setAttribute("fill", "none");
  el.setAttribute("stroke", "currentColor");
  el.setAttribute("stroke-width", "1.6");
  return el;
}

function basketball() {
  return mark((svg) => {
    const circle = document.createElementNS(NS, "circle");
    stroke(circle, { cx: "16", cy: "16", r: "10" });
    const lines = document.createElementNS(NS, "path");
    stroke(lines, { d: "M16 6v20M6 16h20M8 9.5c5 2.5 11 2.5 16 0M8 22.5c5-2.5 11-2.5 16 0" });
    svg.append(circle, lines);
  });
}

function diamond() {
  return mark((svg) => {
    const path = document.createElementNS(NS, "path");
    stroke(path, { d: "M16 4l9 12-9 12-9-12z" });
    svg.append(path);
  });
}

function blade() {
  return mark((svg) => {
    const path = document.createElementNS(NS, "path");
    stroke(path, { d: "M7 26 L23 6 M20 6h5v5" });
    svg.append(path);
  });
}

function axe() {
  return mark((svg) => {
    const path = document.createElementNS(NS, "path");
    stroke(path, { d: "M7 8h11l5 5-8 8H7z M15 21v6" });
    svg.append(path);
  });
}

function cup() {
  return mark((svg) => {
    const path = document.createElementNS(NS, "path");
    stroke(path, { d: "M10 9h11l-1 11H11z M21 12h3a3 3 0 0 1 0 6h-3 M11 24h8" });
    svg.append(path);
  });
}
