import gsap from "gsap";
import { BALL, BALL_R, VIEW_H, VIEW_W, VIEW_Y, depthAt, hoopLayout, presentPose } from "./court/geometry.js";
import { drawCourt } from "./court/draw.js";
import { createMarker } from "./court/markers.js";
import { SETTLE, arcPosition, buildShots, formatShort, launchSchedule, missText, settlePosition } from "./court/shots.js";

const NS = "http://www.w3.org/2000/svg";

function el(name) {
  return document.createElementNS(NS, name);
}

function place(ball, spin, shadow, pose) {
  const shown = presentPose(pose);
  const squash = shown.squash || 1;
  const scale = 0.36 + depthAt(shown.floorY ?? shown.y) * 0.62;
  ball.setAttribute("transform", `translate(${shown.x} ${shown.y}) scale(${scale} ${scale * squash})`);
  ball.setAttribute("opacity", String(shown.opacity ?? 1));
  spin.setAttribute("transform", `rotate(${shown.rotation || 0})`);
  const lift = Math.max(0, (shown.floorY ?? shown.y) - shown.y);
  const shadowScale = scale * (1 - Math.min(lift, 140) / 220);
  shadow.setAttribute("transform", `translate(${shown.shadowX ?? shown.x} ${shown.floorY ?? shown.y}) scale(${shadowScale})`);
  shadow.setAttribute("opacity", String((shown.opacity ?? 1) * 0.35 * (1 - Math.min(lift, 160) / 220)));
}

function fitCourt(svg) {
  svg.setAttribute("preserveAspectRatio", "xMidYMax meet");
}

export function mountCourt(layer, stats, payload) {
  const shots = buildShots(payload.shots || []);
  const makes = shots.filter((shot) => shot.made).length;
  const misses = shots.length - makes;
  const weeksWithMakes = new Set(shots.filter((shot) => shot.made).map((shot) => shot.week));
  layer.replaceChildren();
  stats.replaceChildren();

  const svg = el("svg");
  svg.setAttribute("viewBox", `0 ${VIEW_Y} ${VIEW_W} ${VIEW_H}`);
  svg.setAttribute("class", "court-svg");
  svg.setAttribute("role", "group");
  svg.setAttribute("aria-label", "Shot chart. One make for each commit, and one miss for each week with no commits.");
  const onFit = () => fitCourt(svg);
  window.addEventListener("resize", onFit);
  const court = drawCourt(svg);

  const tip = document.createElement("div");
  tip.className = "shot-tip";
  tip.hidden = true;
  layer.append(svg);
  fitCourt(svg);
  requestAnimationFrame(() => fitCourt(svg));
  const hero = document.getElementById("court");
  (hero || layer).append(tip);

  const tiles = {};
  for (const [key, label] of [
    ["makes", "Commits"],
    ["misses", "Missed weeks"],
    ["active", "Active weeks"],
  ]) {
    const tile = document.createElement("div");
    tile.className = "stat";
    const value = document.createElement("span");
    value.className = "stat-value";
    value.textContent = "0";
    const name = document.createElement("span");
    name.className = "stat-label";
    name.textContent = label;
    tile.append(value, name);
    tiles[key] = value;
    stats.append(tile);
  }

  const status = document.createElement("p");
  status.className = "sr-only";
  status.setAttribute("aria-live", "polite");
  stats.append(status);

  let shownMakes = 0;
  let shownMisses = 0;
  const active = new Set();
  let token = 0;
  let timeline = null;
  let netTween = null;
  let reduced = false;
  let selected = null;
  const entries = [];
  const landed = [];

  function paintStats() {
    tiles.makes.textContent = String(shownMakes);
    tiles.misses.textContent = String(shownMisses);
    tiles.active.textContent = String(active.size);
  }

  function showTip(shot, group, on) {
    if (!on) {
      tip.hidden = true;
      return;
    }
    tip.replaceChildren();
    if (!shot.made) {
      const line = document.createElement("p");
      line.textContent = missText(shot.week);
      tip.append(line);
    } else {
      const message = document.createElement("p");
      message.className = "shot-tip-message";
      message.textContent = shot.message;
      const repo = document.createElement("p");
      repo.textContent = shot.repo;
      const when = document.createElement("p");
      when.textContent = formatShort(shot.date);
      tip.append(message, repo, when);
    }
    tip.hidden = false;
    const host = document.getElementById("court") || layer;
    const hostBox = host.getBoundingClientRect();
    const box = group.getBoundingClientRect();
    const width = tip.offsetWidth;
    const height = tip.offsetHeight;
    const margin = 8;
    let left = box.left - hostBox.left + box.width / 2 - width / 2;
    const minLeft = Math.max(margin, margin - hostBox.left);
    const maxLeft = Math.min(hostBox.width - width - margin, window.innerWidth - margin - width - hostBox.left);
    left = Math.min(Math.max(minLeft, left), Math.max(minLeft, maxLeft));
    let top = box.top - hostBox.top - height - margin;
    const minTop = Math.max(margin, margin - hostBox.top);
    const maxTop = Math.min(hostBox.height - height - margin, window.innerHeight - margin - height - hostBox.top);
    if (top < minTop) top = box.bottom - hostBox.top + margin;
    top = Math.min(Math.max(minTop, top), Math.max(minTop, maxTop));
    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
  }

  function select(shot) {
    selected = shot.id;
    for (const entry of entries) {
      entry.group.classList.toggle("is-selected", entry.shot.id === shot.id);
      entry.refresh();
    }
    status.textContent = shot.made
      ? `${shot.message}. ${shot.repo}. ${formatShort(shot.date)}.`
      : missText(shot.week);
  }

  function moveFocus(current, keyName) {
    const index = entries.findIndex((entry) => entry.shot.id === current.id);
    if (index < 0) return;
    const next = keyName === "ArrowRight" || keyName === "ArrowDown" ? index + 1 : index - 1;
    if (next < 0 || next >= entries.length) return;
    entries[index].group.setAttribute("tabindex", "-1");
    entries[next].group.setAttribute("tabindex", "0");
    entries[next].group.focus();
  }

  function addMarker(shot) {
    const marker = createMarker(shot, {
      reduced,
      onSelect: select,
      onTip: showTip,
    });
    marker.group.addEventListener("keydown", (event) => {
      if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(event.key)) return;
      event.preventDefault();
      moveFocus(shot, event.key);
    });
    const tabbable = entries.some((entry) => entry.group.getAttribute("tabindex") === "0");
    marker.group.setAttribute("tabindex", tabbable ? "-1" : "0");
    if (selected === shot.id) marker.group.classList.add("is-selected");
    court.markers.append(marker.group);
    entries.push({ shot, ...marker });
  }

  function clearMarks() {
    for (const entry of entries) entry.kill();
    entries.length = 0;
    landed.length = 0;
    court.markers.replaceChildren();
    tip.hidden = true;
    selected = null;
  }

  function resolve(shot) {
    if (landed.some((item) => item.id === shot.id)) return;
    landed.push(shot);
    addMarker(shot);
    if (shot.made) {
      shownMakes += 1;
      active.add(shot.week);
    } else shownMisses += 1;
    paintStats();
    if (shot.made && !reduced) {
      const hoop = hoopLayout();
      netTween?.kill();
      netTween = gsap.fromTo(
        court.net,
        { scaleY: 1 },
        { scaleY: 1.2, duration: 0.08, yoyo: true, repeat: 3, svgOrigin: `${hoop.rimX} ${hoop.rimY}` },
      );
    }
  }

  function spawn() {
    const shadow = el("ellipse");
    shadow.setAttribute("rx", String(BALL_R * 1.15));
    shadow.setAttribute("ry", String(BALL_R * 0.32));
    shadow.setAttribute("fill", "#000");
    const ball = el("g");
    const spin = el("g");
    const orb = el("circle");
    orb.setAttribute("r", String(BALL_R));
    orb.setAttribute("fill", BALL);
    const seams = el("path");
    const r = BALL_R;
    seams.setAttribute(
      "d",
      `M${-r} 0h${r * 2}M0${-r}v${r * 2}M${-r * 0.75} ${-r * 0.66}c${r * 0.5} ${r * 0.33} ${r} ${r * 0.33} ${r * 1.5} 0M${-r * 0.75} ${r * 0.66}c${r * 0.5} ${-r * 0.33} ${r} ${-r * 0.33} ${r * 1.5} 0`,
    );
    seams.setAttribute("fill", "none");
    seams.setAttribute("stroke", "#24140c");
    seams.setAttribute("stroke-width", "1.6");
    spin.append(orb, seams);
    ball.append(spin);
    court.balls.append(shadow, ball);
    return { ball, spin, shadow };
  }

  function finishRun() {
    status.textContent = shots.length
      ? `The run has ${makes} ${makes === 1 ? "make" : "makes"} and ${misses} ${misses === 1 ? "miss" : "misses"}.`
      : "";
  }

  function play() {
    token += 1;
    const run = token;
    timeline?.kill();
    netTween?.kill();
    court.balls.replaceChildren();
    clearMarks();
    status.textContent = "";
    shownMakes = 0;
    shownMisses = 0;
    active.clear();
    paintStats();
    if (!shots.length) return;

    const times = launchSchedule(shots);
    timeline = gsap.timeline({ onComplete: finishRun });
    shots.forEach((shot, index) => {
      const total = shot.plan.flight + SETTLE;
      const arcEnd = shot.plan.flight / total;
      const state = { t: 0 };
      const nodes = {};
      let scored = false;
      timeline.to(
        state,
        {
          t: 1,
          duration: total,
          ease: "none",
          onStart() {
            if (run !== token) return;
            Object.assign(nodes, spawn());
          },
          onUpdate() {
            if (!nodes.ball || run !== token) return;
            if (state.t < arcEnd) {
              place(nodes.ball, nodes.spin, nodes.shadow, arcPosition(shot, state.t / arcEnd));
              return;
            }
            if (!scored) {
              scored = true;
              resolve(shot);
            }
            place(nodes.ball, nodes.spin, nodes.shadow, settlePosition(shot, (state.t - arcEnd) / (1 - arcEnd)));
          },
          onComplete() {
            nodes.ball?.remove();
            nodes.shadow?.remove();
          },
        },
        times[index] || 0,
      );
    });
  }

  function showEnd() {
    token += 1;
    timeline?.kill();
    netTween?.kill();
    court.balls.replaceChildren();
    clearMarks();
    shownMakes = makes;
    shownMisses = misses;
    active.clear();
    for (const week of weeksWithMakes) active.add(week);
    paintStats();
    for (const shot of shots) addMarker(shot);
    landed.push(...shots);
    finishRun();
  }

  let started = false;
  function start() {
    started = true;
    if (reduced || !shots.length) showEnd();
    else play();
  }

  paintStats();

  const watch = new IntersectionObserver(
    (observed) => {
      if (started || !observed.some((entry) => entry.isIntersecting)) return;
      start();
      watch.disconnect();
    },
    { threshold: 0.3 },
  );
  if (hero) watch.observe(hero);

  gsap.matchMedia().add(
    {
      reduce: "(prefers-reduced-motion: reduce)",
      screen: "(min-width: 1px)",
    },
    (context) => {
      reduced = Boolean(context.conditions.reduce);
      if (started) {
        if (reduced) showEnd();
        else play();
      }
      return () => {
        token += 1;
        timeline?.kill();
        netTween?.kill();
        court.balls.replaceChildren();
        clearMarks();
      };
    },
  );
}
