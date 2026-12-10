import gsap from "gsap";
import { MAKE, MISS, MISS_EDGE, depthAt } from "./geometry.js";
import { formatShort, missText } from "./shots.js";

const NS = "http://www.w3.org/2000/svg";

function el(name) {
  return document.createElementNS(NS, name);
}

export function markerLabel(shot) {
  if (!shot.made) return missText(shot.month);
  return `${shot.message}, ${shot.repo}, ${formatShort(shot.date)}`;
}

function cross(parent, color, width, arm, armY) {
  for (const [x1, y1, x2, y2] of [
    [-arm, -armY, arm, armY],
    [-arm, armY, arm, -armY],
  ]) {
    const line = el("line");
    line.setAttribute("x1", String(x1));
    line.setAttribute("y1", String(y1));
    line.setAttribute("x2", String(x2));
    line.setAttribute("y2", String(y2));
    line.setAttribute("stroke", color);
    line.setAttribute("stroke-width", String(width));
    line.setAttribute("stroke-linecap", "square");
    parent.append(line);
  }
}

export function createMarker(shot, { reduced, instant, onSelect, onTip }) {
  const depth = depthAt(shot.start.y);
  const rx = (10 + depth * 12) * 0.9;
  const ry = rx * 0.4;
  const group = el("g");
  group.setAttribute("class", "marker");
  group.setAttribute("transform", `translate(${shot.start.x} ${shot.start.y})`);
  group.setAttribute("role", "button");
  group.setAttribute("tabindex", "-1");
  group.setAttribute("aria-label", markerLabel(shot));

  const hit = el("circle");
  hit.setAttribute("r", String(Math.max(16, rx * 2.2)));
  hit.setAttribute("fill", "transparent");
  hit.setAttribute("class", "marker-hit");
  group.append(hit);

  const visuals = el("g");
  const pad = el("ellipse");
  pad.setAttribute("rx", String(rx + 1));
  pad.setAttribute("ry", String(ry + 0.5));
  pad.setAttribute("fill", "#1a120c");
  pad.setAttribute("opacity", "0.45");
  visuals.append(pad);

  if (shot.made) {
    const fill = el("ellipse");
    fill.setAttribute("rx", String(rx));
    fill.setAttribute("ry", String(ry));
    fill.setAttribute("fill", MAKE);
    visuals.append(fill);
  } else {
    const arm = Math.max(rx * 0.92, 3.6);
    const armY = Math.max(ry, arm * 0.62);
    cross(visuals, MISS_EDGE, 2.6, arm, armY);
    cross(visuals, MISS, 1.9, arm, armY);
  }

  const focus = el("ellipse");
  focus.setAttribute("class", "marker-focus");
  focus.setAttribute("rx", String(rx + 2.4));
  focus.setAttribute("ry", String(ry + 1.2));
  focus.setAttribute("fill", "none");
  focus.setAttribute("stroke", "#F4F4F2");
  focus.setAttribute("stroke-width", "1.2");
  focus.setAttribute("opacity", "0");
  visuals.append(focus);
  visuals.setAttribute("opacity", "0.85");
  group.append(visuals);

  const shown = Boolean(reduced || instant);
  let ready = shown;
  let scale = shown ? 1 : 0;
  let pop = null;
  const apply = () => visuals.setAttribute("transform", `scale(${scale})`);
  apply();

  if (!shown) {
    const state = { s: 0 };
    pop = gsap.to(state, {
      s: 1,
      duration: 0.16,
      ease: "power2.out",
      onUpdate: () => {
        scale = state.s;
        apply();
      },
      onComplete: () => {
        ready = true;
        scale = 1;
        apply();
      },
    });
  }

  const syncRing = () => {
    const on = group.classList.contains("is-selected") || group.classList.contains("is-focus");
    focus.setAttribute("opacity", on ? "1" : "0");
  };
  const grow = (on) => {
    syncRing();
    if (!ready) return;
    scale = on || group.classList.contains("is-selected") ? 1.12 : 1;
    apply();
  };

  group.addEventListener("mouseenter", () => {
    grow(true);
    onTip(shot, group, true);
  });
  group.addEventListener("mouseleave", () => {
    grow(false);
    onTip(shot, group, false);
  });
  group.addEventListener("focus", () => {
    group.classList.add("is-focus");
    grow(true);
    onTip(shot, group, true);
  });
  group.addEventListener("blur", () => {
    group.classList.remove("is-focus");
    grow(false);
    onTip(shot, group, false);
  });
  group.addEventListener("click", () => onSelect(shot));
  group.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onSelect(shot);
  });

  return {
    group,
    refresh() {
      grow(group.classList.contains("is-focus"));
    },
    setScale(value) {
      scale = value;
      ready = value >= 1;
      apply();
    },
    kill() {
      pop?.kill();
    },
  };
}
