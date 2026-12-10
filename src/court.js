import gsap from "gsap";
import { BALL_R, VIEW_H, VIEW_W, VIEW_Y, depthAt, presentPose, unit } from "./court/geometry.js";
import { drawCourt } from "./court/draw.js";
import { createMarker } from "./court/markers.js";
import { arcPosition, buildShots, floorContacts, formatShort, missText, settlePosition } from "./court/shots.js";
import { buildBallSchedule, buildDateAnchors, formatDayNumber, rollingDay } from "./court/schedule.js";
import { playCues, setSoundArmed } from "./court/sound.js";

const RUN = 9;
const FLIGHT = 1;
const BOUNCE = 1.4;
const REST = 1.0;
const FADE = 0.35;
const LIFE = FLIGHT + BOUNCE + REST + FADE;
const CAP = 36;
const POOL = 40;
const KEEP = 8;
const RIM_H = 3.05;
const FT = 0.3048;
const NET_TOP = RIM_H + 0.6 * FT;
const NET_BOTTOM = RIM_H - 1.8 * FT;

const power1In = gsap.parseEase("power1.in");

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

function attachCues(list) {
  for (const shot of list) {
    const pitch = 0.94 + unit(`pitch:${shot.id}`) * 0.12;
    const cues = [];
    const atSettle = (q) => FLIGHT + q * BOUNCE;
    if (shot.made) cues.push({ kind: "swish", at: FLIGHT, pitch, rank: 0 });
    else if (shot.plan.shake === "board") cues.push({ kind: "board", at: FLIGHT, pitch, rank: 0 });
    else if (shot.plan.shake === "rim") cues.push({ kind: "rim", at: FLIGHT, pitch, rank: 0 });
    floorContacts(shot).forEach((q, bounce) => {
      cues.push({ kind: "bounce", at: atSettle(q), bounce, pitch, rank: 1 });
    });
    cues.sort((a, b) => a.at - b.at || a.rank - b.rank);
    shot.cues = cues;
    shot.cue = 0;
  }
}

export function mountCourt(layer, stats, payload) {
  const shots = buildShots(payload.shots || []);
  attachCues(shots);
  const makes = shots.filter((shot) => shot.made).length;
  const misses = shots.length - makes;
  layer.replaceChildren();
  stats.replaceChildren();

  const svg = el("svg");
  svg.setAttribute("viewBox", `0 ${VIEW_Y} ${VIEW_W} ${VIEW_H}`);
  svg.setAttribute("class", "court-svg");
  svg.setAttribute("role", "group");
  svg.setAttribute("aria-label", "Shot chart");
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

  const commitTotal = Array.isArray(payload.shots) ? payload.shots.length : 0;
  const repoTotal = Number.isFinite(payload.repoCount) ? payload.repoCount : 0;
  const commitEl = document.createElement("span");
  const repoEl = document.createElement("span");
  const dateEl = document.createElement("span");
  for (const [label, number, initial] of [
    ["Commits", commitEl, "0"],
    ["Repos", repoEl, "0"],
  ]) {
    const tile = document.createElement("div");
    tile.className = "stat";
    number.className = "stat-value";
    number.textContent = initial;
    const name = document.createElement("span");
    name.className = "stat-label";
    name.textContent = label;
    tile.append(number, name);
    stats.append(tile);
  }
  const dateTile = document.createElement("div");
  dateTile.className = "stat";
  dateEl.className = "stat-value stat-date";
  dateEl.textContent = "";
  dateTile.append(dateEl);
  stats.append(dateTile);

  const status = document.createElement("p");
  status.className = "sr-only";
  status.setAttribute("aria-live", "polite");
  stats.append(status);

  let selected = null;
  let announced = false;
  const entries = [];
  const active = new Map();
  const heard = [];
  const repos = new Set();
  const seen = new Set();

  function showTip(shot, group, on) {
    if (!on) {
      tip.hidden = true;
      return;
    }
    tip.replaceChildren();
    if (!shot.made) {
      const line = document.createElement("p");
      line.textContent = missText(shot.month);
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
      : missText(shot.month);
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
      instant: true,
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
    const entry = { shot, ...marker };
    entries.push(entry);
    return entry;
  }

  function clearMarks() {
    for (const entry of entries) entry.kill();
    entries.length = 0;
    court.markers.replaceChildren();
    tip.hidden = true;
    selected = null;
  }

  function fixTab() {
    let seen = false;
    for (const entry of entries) {
      entry.group.setAttribute("tabindex", seen ? "-1" : "0");
      seen = true;
    }
  }

  function shake(node, dx, dy, deg) {
    if (!dx && !dy && !deg) {
      node.removeAttribute("transform");
      return;
    }
    node.setAttribute(
      "transform",
      `translate(${dx.toFixed(2)} ${dy.toFixed(2)}) rotate(${deg.toFixed(2)} ${court.rimX} ${court.rimY})`,
    );
  }

  function writeCount(node, value) {
    const text = String(value);
    if (node.textContent !== text) node.textContent = text;
  }

  function spawn() {
    const shadow = el("ellipse");
    shadow.setAttribute("rx", String(BALL_R * 1.15));
    shadow.setAttribute("ry", String(BALL_R * 0.32));
    shadow.setAttribute("fill", "#000");
    shadow.setAttribute("opacity", "0");
    const ball = el("g");
    const spin = el("g");
    const orb = el("circle");
    orb.setAttribute("r", String(BALL_R));
    orb.setAttribute("fill", "url(#ball-shade)");
    const seams = el("path");
    const r = BALL_R;
    seams.setAttribute(
      "d",
      `M${-r} 0h${r * 2}M0${-r}v${r * 2}M${-r * 0.75} ${-r * 0.66}c${r * 0.5} ${r * 0.33} ${r} ${r * 0.33} ${r * 1.5} 0M${-r * 0.75} ${r * 0.66}c${r * 0.5} ${-r * 0.33} ${r} ${-r * 0.33} ${r * 1.5} 0`,
    );
    seams.setAttribute("fill", "none");
    seams.setAttribute("stroke", "#1a0f08");
    seams.setAttribute("stroke-width", "1.8");
    spin.append(orb, seams);
    ball.append(spin);
    ball.setAttribute("opacity", "0");
    court.balls.append(shadow, ball);
    return { ball, spin, shadow, free: true };
  }

  const pool = Array.from({ length: POOL }, spawn);
  const nodeOwner = Array.from({ length: POOL }, () => -1);

  function releaseEntry(entry) {
    const { ball, shadow } = entry.node;
    ball.setAttribute("opacity", "0");
    shadow.setAttribute("opacity", "0");
    ball.style.removeProperty("opacity");
    shadow.style.removeProperty("opacity");
    if (nodeOwner[entry.nodeIndex] === entry.index) nodeOwner[entry.nodeIndex] = -1;
    if (entry.inHoop) {
      court.balls.append(ball);
      entry.inHoop = false;
    }
    active.delete(entry.shot.id);
  }

  function setInHoop(entry, inHoop) {
    if (entry.inHoop === inHoop) return;
    entry.inHoop = inHoop;
    (inHoop ? court.ballsHoop : court.balls).append(entry.node.ball);
  }

  function throughNet(shot, pose) {
    if (!shot.made) return false;
    const height = pose?.height;
    return height > 0 && height <= NET_TOP && height >= NET_BOTTOM;
  }

  function releaseAll() {
    for (const entry of [...active.values()]) releaseEntry(entry);
  }

  function poseAtRest(shot, opacity) {
    if (!shot.rest) shot.rest = settlePosition(shot, 1);
    shot.rest.opacity = opacity;
    return shot.rest;
  }

  function claim(shot, index, start) {
    const sched = schedule[index];
    if (!sched || sched.kind !== "ball" || sched.node < 0) return null;
    if (nodeOwner[sched.node] !== -1) return null;
    const node = pool[sched.node];
    nodeOwner[sched.node] = index;
    const entry = { shot, index, node, nodeIndex: sched.node, start, held: false, inHoop: false };
    active.set(shot.id, entry);
    return entry;
  }

  function finishRun() {
    status.textContent = shots.length
      ? `The run has ${makes} ${makes === 1 ? "make" : "makes"} and ${misses} ${misses === 1 ? "miss" : "misses"}.`
      : "";
  }

  function showFinished() {
    releaseAll();
    clearMarks();
    for (const shot of shots) addMarker(shot);
    fixTab();
    calmRim();
    writeCount(commitEl, commitTotal);
    writeCount(repoEl, repoTotal);
    writeRolling(total);
    announced = true;
    finishRun();
  }

  function calmRim() {
    shake(court.rimBack, 0, 0, 0);
    shake(court.rimFront, 0, 0, 0);
    shake(court.board, 0, 0, 0);
    court.net.removeAttribute("transform");
  }

  // The shot index follows power1.in, so launch time is the inverse: the first
  // shots stay apart, then the pace picks up without power2.in's end crush.
  function launchAt(index, totalShots) {
    if (totalShots <= 1) return 0;
    const along = index / (totalShots - 1);
    let low = 0;
    let high = 1;
    for (let step = 0; step < 24; step += 1) {
      const mid = (low + high) * 0.5;
      if (power1In(mid) < along) low = mid;
      else high = mid;
    }
    return RUN * (low + high) * 0.5;
  }

  const count = shots.length;
  const launch = shots.map((_, index) => launchAt(index, count));
  const total = RUN + LIFE;
  const keepFrom = Math.max(0, count - KEEP);
  const schedule = buildBallSchedule(launch, {
    flight: FLIGHT,
    bounce: BOUNCE,
    rest: REST,
    fade: FADE,
    cap: CAP,
    pool: POOL,
    keep: KEEP,
  });
  const dates = buildDateAnchors(shots, launch, FLIGHT);
  let dateKey = NaN;
  const byId = new Map();

  function writeRolling(time) {
    const key = rollingDay(dates.anchors, dates.firstDay, dates.lastDay, time);
    if (key === dateKey) return;
    dateKey = key;
    const text = formatDayNumber(key);
    if (dateEl.textContent !== text) dateEl.textContent = text;
  }

  writeRolling(0);

  function render(time, hear = true) {
    const t = Math.min(total, Math.max(0, time));
    heard.length = 0;
    repos.clear();
    seen.clear();
    let commits = 0;
    let rimW = 0;
    let rimSide = 1;
    let boardW = 0;
    let netStretch = 0;
    let markersChanged = false;
    const done = t >= total - 0.02;

    for (let index = 0; index < count; index += 1) {
      const shot = shots[index];
      const start = launch[index];
      if (t < start) break;
      const age = t - start;

      if (hear && shot.cue < shot.cues.length && age >= shot.cues[shot.cue].at) {
        while (shot.cue < shot.cues.length && age >= shot.cues[shot.cue].at) {
          heard.push(shot.cues[shot.cue]);
          shot.cue += 1;
        }
      }

      if (age >= FLIGHT) {
        if (shot.made) {
          commits += 1;
          if (shot.repo) repos.add(shot.repo);
        }
        if (!byId.has(shot.id)) {
          const marker = addMarker(shot);
          byId.set(shot.id, marker);
          markersChanged = true;
        }
        const mark = byId.get(shot.id);
        if (!mark.full) {
          const grown = Math.min(1, (age - FLIGHT) / 0.15);
          mark.setScale(0.35 + 0.65 * grown);
          if (grown >= 1) mark.full = true;
        }
        seen.add(shot.id);
      }

      const sched = schedule[index];
      let entry = active.get(shot.id);
      const alive = sched.kind === "ball" && t < sched.goneAt;
      if (entry && !alive) {
        releaseEntry(entry);
        entry = null;
      }
      // Claim only while the ball is still on the way up. A later frame must
      // not invent a ball partway along the arc.
      if (!entry && alive && age < FLIGHT) entry = claim(shot, index, start);
      if (!entry) continue;

      const nodes = entry.node;
      if (age < FLIGHT) {
        entry.held = false;
        const pose = arcPosition(shot, age / FLIGHT);
        place(nodes.ball, nodes.spin, nodes.shadow, pose);
        setInHoop(entry, throughNet(shot, pose));
      } else if (age < FLIGHT + BOUNCE) {
        entry.held = false;
        const settle = (age - FLIGHT) / BOUNCE;
        const pose = settlePosition(shot, settle);
        pose.opacity = 1;
        place(nodes.ball, nodes.spin, nodes.shadow, pose);
        setInHoop(entry, throughNet(shot, pose));
        const wobble = settle < 0.16 ? Math.sin((settle / 0.16) * Math.PI * 5) * (1 - settle / 0.16) : 0;
        if (shot.plan.shake === "rim" && Math.abs(wobble) >= Math.abs(rimW)) {
          rimW = wobble;
          rimSide = shot.plan.side || 1;
        }
        if (shot.plan.shake === "board" && Math.abs(wobble) >= Math.abs(boardW)) boardW = wobble;
        if (shot.made && settle < 0.22) netStretch = Math.max(netStretch, Math.sin((settle / 0.22) * Math.PI));
      } else {
        const fading = Number.isFinite(sched.fadeAt) && t >= sched.fadeAt;
        if (!entry.held) {
          place(nodes.ball, nodes.spin, nodes.shadow, poseAtRest(shot, 1));
          entry.held = true;
          setInHoop(entry, false);
        }
        if (fading) {
          const opacity = Math.max(0, 1 - (t - sched.fadeAt) / FADE);
          nodes.ball.setAttribute("opacity", opacity.toFixed(3));
          nodes.shadow.setAttribute("opacity", (opacity * 0.35).toFixed(3));
        }
      }
    }

    for (const id of byId.keys()) {
      if (seen.has(id)) continue;
      const entry = byId.get(id);
      entry.kill();
      entry.group.remove();
      const index = entries.findIndex((item) => item.shot.id === id);
      if (index >= 0) entries.splice(index, 1);
      byId.delete(id);
      markersChanged = true;
      if (selected === id) {
        selected = null;
        tip.hidden = true;
      }
    }
    if (markersChanged) fixTab();

    if (done) {
      for (const entry of [...active.values()]) {
        if (entry.index < keepFrom) releaseEntry(entry);
      }
      for (let index = keepFrom; index < count; index += 1) {
        const shot = shots[index];
        let entry = active.get(shot.id);
        if (!entry) entry = claim(shot, index, launch[index]);
        if (!entry || entry.held) continue;
        place(entry.node.ball, entry.node.spin, entry.node.shadow, poseAtRest(shot, 1));
        entry.held = true;
        setInHoop(entry, false);
      }
    }

    writeCount(commitEl, done ? commitTotal : commits);
    writeCount(repoEl, done ? repoTotal : repos.size);
    writeRolling(done ? total : t);

    shake(court.rimBack, rimW * rimSide * 7, Math.abs(rimW) * 2, rimW * rimSide * -2.2);
    shake(court.rimFront, rimW * rimSide * 7, Math.abs(rimW) * 2, rimW * rimSide * -2.2);
    shake(court.board, boardW * 3.5, boardW * 2.2, boardW * -0.6);
    if (netStretch) {
      const y = 1 + netStretch * 0.22;
      court.net.setAttribute(
        "transform",
        `translate(${court.rimX} ${court.rimY}) scale(1 ${y.toFixed(3)}) translate(${-court.rimX} ${-court.rimY})`,
      );
    } else {
      court.net.removeAttribute("transform");
    }

    if (done && !announced) {
      announced = true;
      finishRun();
    } else if (!done && announced) {
      announced = false;
      status.textContent = "";
    }

    if (hear && heard.length) playCues(heard);
  }

  function resetStage() {
    releaseAll();
    clearMarks();
    byId.clear();
    dateKey = NaN;
    for (const shot of shots) {
      shot.cue = 0;
      shot.rest = null;
    }
    calmRim();
    announced = false;
    status.textContent = "";
  }

  if (!hero || !shots.length) {
    showFinished();
    return;
  }

  let timeline = null;
  let fadeTween = null;
  let live = false;
  let settled = false;
  let enterObserver = null;
  let leaveObserver = null;

  function stopClock() {
    live = false;
    setSoundArmed(false);
    timeline?.kill();
    timeline = null;
    fadeTween?.kill();
    fadeTween = null;
  }

  function finishNatural() {
    if (settled) return;
    settled = true;
    live = false;
    setSoundArmed(false);
    render(total, false);
    leaveObserver?.disconnect();
    const nodes = [];
    for (const entry of active.values()) nodes.push(entry.node.ball, entry.node.shadow);
    if (!nodes.length) {
      releaseAll();
      return;
    }
    fadeTween = gsap.to(nodes, {
      opacity: 0,
      duration: 0.6,
      stagger: 0.04,
      delay: 0.8,
      ease: "power1.out",
      onComplete: releaseAll,
    });
  }

  function finishEarly() {
    if (settled) return;
    settled = true;
    stopClock();
    leaveObserver?.disconnect();
    enterObserver?.disconnect();
    showFinished();
  }

  function play() {
    if (settled || live) return;
    if (hero.getBoundingClientRect().bottom <= 0) return;
    live = true;
    setSoundArmed(true);
    const clock = { t: 0 };
    timeline = gsap.timeline({ onComplete: finishNatural });
    timeline.to(clock, {
      t: total,
      duration: total,
      ease: "none",
      onUpdate() {
        if (!live) return;
        render(clock.t);
      },
    });
    leaveObserver = new IntersectionObserver((entries) => {
      if (settled) return;
      const away = entries.some((entry) => !entry.isIntersecting && entry.boundingClientRect.bottom <= 0);
      if (away) finishEarly();
    });
    leaveObserver.observe(hero);
  }

  function watch() {
    enterObserver = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        enterObserver?.disconnect();
        play();
      },
      { threshold: 0.2 },
    );
    enterObserver.observe(hero);
  }

  gsap.matchMedia().add(
    {
      reduce: "(prefers-reduced-motion: reduce)",
      motion: "(prefers-reduced-motion: no-preference)",
    },
    (context) => {
      if (context.conditions.reduce) {
        setSoundArmed(false);
        showFinished();
        return () => resetStage();
      }

      watch();
      return () => {
        settled = true;
        stopClock();
        enterObserver?.disconnect();
        leaveObserver?.disconnect();
        resetStage();
        settled = false;
      };
    },
  );
}
