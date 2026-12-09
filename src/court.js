import gsap from "gsap";
import { BALL, BALL_R, HOOP, VIEW_H, VIEW_W, VIEW_Y, depthAt, poseAt, MARKS } from "./court/geometry.js";
import { drawCourt } from "./court/draw.js";
import { createMarker } from "./court/markers.js";
import { SETTLE, arcPosition, buildShots, formatShort, launchSchedule, missText, settlePosition } from "./court/shots.js";

const NS = "http://www.w3.org/2000/svg";

function el(name) {
  return document.createElementNS(NS, name);
}

function place(ball, spin, shadow, pose) {
  const squash = pose.squash || 1;
  const scale = 0.36 + depthAt(pose.floorY ?? pose.y) * 0.62;
  ball.setAttribute("transform", `translate(${pose.x} ${pose.y}) scale(${scale} ${scale * squash})`);
  ball.setAttribute("opacity", String(pose.opacity ?? 1));
  spin.setAttribute("transform", `rotate(${pose.rotation || 0})`);
  const lift = Math.max(0, (pose.floorY ?? pose.y) - pose.y);
  const shadowScale = scale * (1 - Math.min(lift, 140) / 220);
  shadow.setAttribute("transform", `translate(${pose.shadowX ?? pose.x} ${pose.floorY ?? pose.y}) scale(${shadowScale})`);
  shadow.setAttribute("opacity", String((pose.opacity ?? 1) * 0.35 * (1 - Math.min(lift, 160) / 220)));
}

function fitCourt(svg) {
  svg.setAttribute("preserveAspectRatio", "xMidYMax meet");
}

export function mountCourt(layer, boardSlot, hud, payload) {
  const shots = buildShots(payload.shots || []);
  const makes = shots.filter((shot) => shot.made).length;
  const misses = shots.length - makes;
  layer.replaceChildren();
  boardSlot.replaceChildren();
  hud.replaceChildren();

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

  const board = document.createElement("div");
  board.className = "scoreboard";
  const tiles = {};
  for (const [key, label] of [
    ["makes", "HOME"],
    ["misses", "MISS"],
    ["fg", "FG%"],
  ]) {
    const tile = document.createElement("div");
    tile.className = "tile";
    const name = document.createElement("span");
    name.className = "tile-label";
    name.textContent = label;
    const value = document.createElement("span");
    value.className = "tile-value";
    value.textContent = key === "fg" ? "—" : "0";
    tile.append(name, value);
    tiles[key] = value;
    board.append(tile);
  }

  const key = document.createElement("p");
  key.className = "shot-key";
  key.textContent = "Make = a commit. Miss = a week with no commits.";

  const actions = document.createElement("div");
  actions.className = "court-actions";
  const replay = document.createElement("button");
  replay.type = "button";
  replay.className = "text-btn";
  replay.textContent = "Replay";
  const skip = document.createElement("button");
  skip.type = "button";
  skip.className = "text-btn";
  skip.textContent = "Skip";
  actions.append(replay, skip);

  const detail = document.createElement("div");
  detail.className = "pbp is-empty";
  detail.setAttribute("aria-live", "polite");

  const status = document.createElement("p");
  status.className = "sr-only";
  status.setAttribute("aria-live", "polite");

  boardSlot.append(board);
  hud.append(actions, key, detail, status);

  let shownMakes = 0;
  let shownMisses = 0;
  let token = 0;
  let timeline = null;
  let netTween = null;
  let reduced = false;
  let selected = null;
  const entries = [];
  const landed = [];

  function paintBoard(nextMakes, nextMisses) {
    const taken = nextMakes + nextMisses;
    tiles.makes.textContent = String(nextMakes);
    tiles.misses.textContent = String(nextMisses);
    tiles.fg.textContent = taken ? ((nextMakes / taken) * 100).toFixed(1) : "—";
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
    const stageBox = (document.getElementById("court") || layer).getBoundingClientRect();
    const box = group.getBoundingClientRect();
    const width = tip.offsetWidth;
    let left = box.left - stageBox.left + box.width / 2 - width / 2;
    left = Math.min(Math.max(8, left), stageBox.width - width - 8);
    let top = box.top - stageBox.top - tip.offsetHeight - 8;
    if (top < 8) top = box.bottom - stageBox.top + 8;
    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
  }

  function showDetail(shot) {
    detail.replaceChildren();
    detail.classList.toggle("is-empty", !shot);
    if (!shot) {
      const empty = document.createElement("p");
      empty.textContent = shots.length
        ? "Select a marker to read the commit or the empty week."
        : "This chart does not have any shots yet.";
      detail.append(empty);
      return;
    }
    if (!shot.made) {
      const miss = document.createElement("p");
      miss.textContent = missText(shot.week);
      detail.append(miss);
      return;
    }
    const message = document.createElement("p");
    message.className = "pbp-message";
    message.textContent = shot.message;
    const repo = document.createElement(shot.url ? "a" : "p");
    repo.className = "pbp-repo";
    repo.textContent = shot.repo;
    if (shot.url) {
      repo.href = shot.url;
      repo.target = "_blank";
      repo.rel = "noopener";
    }
    const when = document.createElement("p");
    when.className = "pbp-date";
    when.textContent = formatShort(shot.date);
    detail.append(message, repo, when);
  }

  function select(shot) {
    selected = shot.id;
    for (const entry of entries) {
      entry.group.classList.toggle("is-selected", entry.shot.id === shot.id);
      entry.refresh();
    }
    showDetail(shot);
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
    if (shot.made) shownMakes += 1;
    else shownMisses += 1;
    paintBoard(shownMakes, shownMisses);
    if (shot.made && !reduced) {
      netTween?.kill();
      netTween = gsap.fromTo(
        court.net,
        { scaleY: 1 },
        { scaleY: 1.2, duration: 0.08, yoyo: true, repeat: 3, svgOrigin: `${HOOP.x} ${poseAt(0, MARKS.basket * 0.3048, 3.05).y}` },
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
    paintBoard(0, 0);
    showDetail(null);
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
    paintBoard(makes, misses);
    for (const shot of shots) addMarker(shot);
    landed.push(...shots);
    showDetail(null);
    finishRun();
  }

  let started = false;
  function start() {
    started = true;
    if (reduced || !shots.length) showEnd();
    else play();
  }

  replay.addEventListener("click", () => {
    started = true;
    if (reduced || !shots.length) showEnd();
    else play();
  });
  skip.addEventListener("click", () => {
    started = true;
    showEnd();
  });
  paintBoard(0, 0);
  showDetail(null);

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
