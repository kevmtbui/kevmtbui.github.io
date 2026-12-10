import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { projects } from "./data.js";
import { prefersReduced } from "./motion.js";

gsap.registerPlugin(ScrollTrigger);

const NS = "http://www.w3.org/2000/svg";

function svgEl(name, attrs) {
  const node = document.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
}

function jersey(number, player, id) {
  const shapeId = `jersey-shape-${id}`;
  const bodyId = `jersey-body-${id}`;
  const arcId = `jersey-arc-${id}`;
  const shadeId = `jersey-shade-${id}`;
  const shadowId = `jersey-shadow-${id}`;
  const label = String(player || "").toUpperCase();
  const digits = String(number).length;
  const fontSize = digits > 1 ? 68 : 104;
  const numberY = digits > 1 ? 178 : 190;
  const shape =
    "M58 42 L78 42 Q100 66 122 42 L142 42 C144 78 162 94 176 102 L178 222 Q100 234 22 222 L24 102 C38 94 56 78 58 42 Z";

  const svg = svgEl("svg", {
    viewBox: "0 0 200 250",
    class: "jersey",
    "aria-hidden": "true",
  });

  const defs = svgEl("defs", {});
  const clip = svgEl("clipPath", { id: bodyId });
  clip.append(svgEl("path", { id: shapeId, d: shape }));
  const arc = svgEl("path", { id: arcId, d: "M62 104 Q100 88 138 104", fill: "none" });
  const grad = svgEl("linearGradient", { id: shadeId, x1: "0", y1: "0", x2: "0", y2: "1" });
  grad.append(
    svgEl("stop", { offset: "0%", "stop-color": "#ffffff", "stop-opacity": "0.1" }),
    svgEl("stop", { offset: "46%", "stop-color": "#000000", "stop-opacity": "0" }),
    svgEl("stop", { offset: "100%", "stop-color": "#000000", "stop-opacity": "0.12" }),
  );
  const shadowGrad = svgEl("radialGradient", { id: shadowId, cx: "50%", cy: "46%", r: "52%" });
  shadowGrad.append(
    svgEl("stop", { offset: "0%", "stop-color": "#1a0c08", "stop-opacity": "0.32" }),
    svgEl("stop", { offset: "58%", "stop-color": "#1a0c08", "stop-opacity": "0.12" }),
    svgEl("stop", { offset: "100%", "stop-color": "#1a0c08", "stop-opacity": "0" }),
  );
  defs.append(clip, arc, grad, shadowGrad);

  const hanger = svgEl("path", {
    d: "M100 8 a6 6 0 1 1 6 6 L100 16 L100 24 M100 24 L46 46 M100 24 L154 46",
    fill: "none",
    stroke: "#b7b7bc",
    "stroke-width": "3",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
  });
  const shadow = svgEl("ellipse", {
    cx: "112",
    cy: "150",
    rx: "76",
    ry: "96",
    fill: `url(#${shadowId})`,
  });
  const body = svgEl("use", { href: `#${shapeId}`, fill: "#CE1141" });

  const panels = svgEl("g", { "clip-path": `url(#${bodyId})` });
  panels.append(
    svgEl("rect", { x: "18", y: "98", width: "16", height: "126", fill: "#9E1236" }),
    svgEl("rect", { x: "32", y: "98", width: "2", height: "126", fill: "#F4F4F2" }),
    svgEl("rect", { x: "166", y: "98", width: "16", height: "126", fill: "#9E1236" }),
    svgEl("rect", { x: "166", y: "98", width: "2", height: "126", fill: "#F4F4F2" }),
    svgEl("path", { d: "M20 206 Q100 220 180 206 L180 240 L20 240 Z", fill: "#8E0B2D" }),
  );

  const neck = svgEl("path", {
    d: "M78 42 Q100 66 122 42",
    fill: "none",
    stroke: "#8E0B2D",
    "stroke-width": "3.5",
    "stroke-linecap": "round",
  });
  const neckLine = svgEl("path", {
    d: "M80 46 Q100 68 120 46",
    fill: "none",
    stroke: "#F4F4F2",
    "stroke-width": "1.4",
  });
  const armRight = svgEl("path", {
    d: "M142 42 C144 78 162 94 176 102",
    fill: "none",
    stroke: "#8E0B2D",
    "stroke-width": "3.5",
    "stroke-linecap": "round",
  });
  const armLeft = svgEl("path", {
    d: "M58 42 C56 78 38 94 24 102",
    fill: "none",
    stroke: "#8E0B2D",
    "stroke-width": "3.5",
    "stroke-linecap": "round",
  });
  const armRightLine = svgEl("path", {
    d: "M138 46 C140 78 156 94 172 104",
    fill: "none",
    stroke: "#F4F4F2",
    "stroke-width": "1.4",
  });
  const armLeftLine = svgEl("path", {
    d: "M62 46 C60 78 44 94 28 104",
    fill: "none",
    stroke: "#F4F4F2",
    "stroke-width": "1.4",
  });

  const shade = svgEl("rect", {
    x: "0",
    y: "36",
    width: "200",
    height: "210",
    fill: `url(#${shadeId})`,
    "clip-path": `url(#${bodyId})`,
  });

  const name = svgEl("text", {
    fill: "#F4F4F2",
    "font-family": "Barlow Condensed, Arial Narrow, sans-serif",
    "font-weight": "800",
    "font-size": label.length >= 7 ? "15" : "18",
    "text-anchor": "middle",
  });
  const along = svgEl("textPath", {
    href: `#${arcId}`,
    startOffset: "50%",
    "text-anchor": "middle",
  });
  along.textContent = label;
  const arcLength = arc.getTotalLength();
  if (label.length >= 7 && arcLength > 1) {
    along.setAttribute("textLength", arcLength.toFixed(1));
    along.setAttribute("lengthAdjust", "spacingAndGlyphs");
  }
  name.append(along);

  const digitsText = svgEl("text", {
    x: "100",
    y: String(numberY),
    "text-anchor": "middle",
    "font-family": "Barlow Condensed, Arial Narrow, sans-serif",
    "font-weight": "800",
    "font-size": String(fontSize),
    fill: "#F4F4F2",
    stroke: "#1A0A0E",
    "stroke-width": "3",
    "paint-order": "stroke",
  });
  digitsText.textContent = number;

  svg.append(
    defs,
    hanger,
    shadow,
    body,
    panels,
    neck,
    neckLine,
    armRight,
    armLeft,
    armRightLine,
    armLeftLine,
    shade,
    name,
    digitsText,
  );
  return svg;
}

function shoes() {
  const svg = svgEl("svg", { viewBox: "0 0 180 52", class: "shoes", "aria-hidden": "true" });
  function shoe(x) {
    const group = svgEl("g", { transform: `translate(${x} 0)` });
    group.append(
      svgEl("ellipse", { cx: "42", cy: "44", rx: "32", ry: "4.5", fill: "#000", opacity: "0.28" }),
      svgEl("path", {
        d: "M10 36 C14 22 32 18 50 20 C66 22 78 28 80 35 C72 42 36 44 10 36 Z",
        fill: "#F4F4F2",
      }),
      svgEl("path", {
        d: "M10 36 C38 42 72 39 80 35",
        fill: "none",
        stroke: "#1A1A1C",
        "stroke-width": "2.4",
      }),
      svgEl("path", { d: "M36 20 L38 36", stroke: "#CE1141", "stroke-width": "3" }),
    );
    return group;
  }
  svg.append(shoe(0), shoe(86));
  return svg;
}

function fin(side) {
  const node = document.createElement("span");
  node.className = `fin fin-${side}`;
  const edge = document.createElement("span");
  edge.className = "fin-edge";
  edge.setAttribute("aria-hidden", "true");
  node.append(edge);
  return node;
}

const GROUPS = [
  ["starters", "Core"],
  ["role", "Supporting"],
  ["bench", "Extras"],
];

function depthChart(project) {
  const chart = document.createElement("div");
  chart.className = "depth";
  for (const [key, label] of GROUPS) {
    const items = Array.isArray(project[key]) ? project[key] : [];
    const row = document.createElement("div");
    row.className = `depth-row depth-${key}`;
    const name = document.createElement("span");
    name.className = "depth-label";
    name.textContent = label;
    const tools = document.createElement("span");
    tools.className = "depth-tools";
    tools.textContent = items.length ? items.join(", ") : "\u00a0";
    row.append(name, tools);
    chart.append(row);
  }
  return chart;
}

function projectCopy(project) {
  const copy = document.createElement("div");
  copy.className = "locker-copy";
  const shot = document.createElement("img");
  shot.className = "project-shot";
  shot.src = project.image;
  shot.alt = "";
  shot.width = 400;
  shot.height = 300;
  shot.loading = "lazy";
  shot.decoding = "async";
  const name = document.createElement("h3");
  name.className = "project-name";
  name.textContent = project.name;
  const blurb = document.createElement("p");
  blurb.className = "project-blurb";
  blurb.textContent = project.blurb;
  const repo = document.createElement("a");
  repo.className = "project-link";
  repo.href = project.repo;
  repo.target = "_blank";
  repo.rel = "noopener";
  repo.textContent = "View on GitHub";
  const external = document.createElement("span");
  external.className = "sr-only";
  external.textContent = " Opens in a new tab.";
  repo.append(external);
  copy.append(shot, name, blurb, depthChart(project), repo);
  return copy;
}

function cubby(project, index) {
  const box = document.createElement("span");
  box.className = "cubby";

  const top = document.createElement("span");
  top.className = "top-shelf";
  top.setAttribute("aria-hidden", "true");

  const led = document.createElement("span");
  led.className = "led";
  led.setAttribute("aria-hidden", "true");

  const hang = document.createElement("span");
  hang.className = "jersey-hang";
  const rod = document.createElement("span");
  rod.className = "rod";
  rod.setAttribute("aria-hidden", "true");
  hang.append(rod, jersey(project.number, project.player, index));

  const shelf = document.createElement("span");
  shelf.className = "shoe-shelf";
  shelf.append(shoes());

  box.append(top, led, hang, shelf);
  return box;
}

function openRepo(url) {
  window.open(url, "_blank", "noopener");
}

function lockerCard(project, index) {
  const card = document.createElement("div");
  card.className = "locker";

  const button = document.createElement("button");
  button.type = "button";
  button.className = "locker-unit";
  button.setAttribute("aria-label", project.name);

  const header = document.createElement("span");
  header.className = "header-band";
  const plate = document.createElement("span");
  plate.className = "nameplate";
  const title = document.createElement("span");
  title.className = "nameplate-name";
  title.textContent = project.name;
  plate.append(title);
  header.append(plate);

  const drawer = document.createElement("span");
  drawer.className = "drawer";
  const pull = document.createElement("span");
  pull.className = "drawer-pull";
  pull.setAttribute("aria-hidden", "true");
  drawer.append(pull);

  const shade = document.createElement("span");
  shade.className = "locker-shade";
  shade.setAttribute("aria-hidden", "true");

  button.append(fin("left"), header, cubby(project, index), drawer, fin("right"), shade);
  button.addEventListener("click", () => {
    const section = button.closest("#lockers");
    if (section?.dataset.wheel === "on") return;
    openRepo(project.repo);
  });

  card.append(button, projectCopy(project));
  card.dataset.index = String(index);
  return card;
}

export function mountLockers(section) {
  section.className = "locker-section";

  const pin = document.createElement("div");
  pin.className = "locker-pin";

  const heading = document.createElement("h2");
  heading.id = "lockers-title";
  heading.className = "locker-heading";
  heading.textContent = "Locker room";

  const stage = document.createElement("div");
  stage.className = "locker-stage";
  const lamp = document.createElement("div");
  lamp.className = "overhead-lamp";
  lamp.setAttribute("aria-hidden", "true");
  const cone = document.createElement("div");
  cone.className = "overhead-cone";
  cone.setAttribute("aria-hidden", "true");
  const pool = document.createElement("div");
  pool.className = "overhead-pool";
  pool.setAttribute("aria-hidden", "true");
  const drum = document.createElement("div");
  drum.className = "locker-drum";
  projects.forEach((project, index) => drum.append(lockerCard(project, index)));
  stage.append(lamp, cone, pool, drum);

  const readout = document.createElement("div");
  readout.className = "locker-readout";

  const progress = document.createElement("div");
  progress.className = "locker-progress";
  progress.setAttribute("aria-hidden", "true");
  progress.append(document.createElement("span"));

  pin.append(heading, stage, readout, progress);
  const gap = document.createElement("div");
  gap.className = "locker-gap";
  gap.setAttribute("aria-hidden", "true");
  section.append(pin, gap);
}

function smoothstep(edge0, edge1, x) {
  const span = edge1 - edge0;
  const t = span === 0 ? 1 : Math.min(1, Math.max(0, (x - edge0) / span));
  return t * t * (3 - 2 * t);
}

function bindWheel(section, scrollTo, lenis) {
  const pin = section.querySelector(".locker-pin");
  const drum = section.querySelector(".locker-drum");
  const stage = drum || section.querySelector(".locker-stage");
  const readout = section.querySelector(".locker-readout");
  const bar = section.querySelector(".locker-progress span");
  const cone = section.querySelector(".overhead-cone");
  const pool = section.querySelector(".overhead-pool");
  const setCone = gsap.quickSetter(cone, "opacity");
  const setPool = gsap.quickSetter(pool, "opacity");
  const lockers = [...stage.querySelectorAll(":scope > .locker")];
  const copies = lockers.map((locker) => {
    const copy = locker.querySelector(".locker-copy");
    readout.append(copy);
    return copy;
  });
  const lines = copies.map((copy) =>
    [
      [".project-shot", 0.1],
      [".project-name", 0],
      [".project-blurb", 0.15],
      [".depth", 0.3],
      [".project-link", 0.45],
    ].map(([selector, from]) => {
      const node = copy.querySelector(selector);
      return {
        from,
        setO: gsap.quickSetter(node, "opacity"),
        setY: gsap.quickSetter(node, "y", "px"),
      };
    }),
  );
  const buttons = lockers.map((locker) => locker.querySelector(".locker-unit"));
  const faces = lockers.map((locker) => ({
    setShade: gsap.quickSetter(locker.querySelector(".locker-shade"), "opacity"),
    setJersey: gsap.quickSetter(locker.querySelector(".jersey"), "opacity"),
    setJerseyY: gsap.quickSetter(locker.querySelector(".jersey"), "y", "px"),
    setLed: gsap.quickSetter(locker.querySelector(".led"), "opacity"),
  }));
  const count = lockers.length;
  const max = Math.max(1, count - 1);
  const state = { active: 0, shown: -1 };
  section.dataset.wheel = "on";

  function measure() {
    const vh = window.innerHeight;
    const lead = vh * 0.4;
    const span = vh * 0.7 * max;
    return { lead, span, total: lead + span + lead };
  }
  let metrics = measure();

  function showCopy(index) {
    if (index === state.shown) return;
    state.shown = index;
    copies.forEach((copy, i) => {
      const on = i === index;
      copy.classList.toggle("is-on", on);
      if (on) {
        copy.removeAttribute("aria-hidden");
        copy.inert = false;
      } else {
        copy.setAttribute("aria-hidden", "true");
        copy.inert = true;
      }
    });
  }

  let geom = null;

  function measureLockers() {
    const mobile = window.innerWidth < 760;
    const width = lockers[0]?.offsetWidth || (mobile ? window.innerWidth * 0.6 : Math.min(window.innerWidth * 0.28, 400));
    const height = lockers[0]?.offsetHeight || 0;
    const step = mobile ? 40 : 34;
    const hidePast = mobile ? 1.5 : 2.4;
    // 17° is half of the 34° step, so a neighbour sits just beside the centre locker.
    // On a phone the step is 40°, and the drum has to be tighter or that neighbour falls off the screen.
    const half = mobile ? 24 : 17;
    const radius = (0.62 * width) / Math.tan((half * Math.PI) / 180);
    const shiftX = `${-width / 2}px`;
    const shiftY = `${-height / 2}px`;
    if (lockers[0] && lockers[0].style.marginLeft !== shiftX) {
      for (const locker of lockers) {
        locker.style.marginLeft = shiftX;
        locker.style.marginTop = shiftY;
      }
    }
    geom = { step, hidePast, radius };
  }

  function layout(value, light) {
    if (!geom) measureLockers();
    const { step, hidePast, radius } = geom;
    const nearest = Math.max(0, Math.min(count - 1, Math.round(value)));
    const lit = light == null ? smoothstep(0.35, 0, Math.abs(value - nearest)) : light;
    if (nearest !== state.shown) showCopy(nearest);
    for (let i = 0; i < count; i += 1) {
      const d = i - value;
      const abs = Math.abs(d);
      const locker = lockers[i];
      locker.style.transform =
        `translateZ(${(-radius).toFixed(2)}px) rotateY(${(d * step).toFixed(3)}deg) translateZ(${radius.toFixed(2)}px)`;
      const hide = abs > hidePast;
      const visibility = hide ? "hidden" : "visible";
      if (locker.style.visibility !== visibility) {
        locker.style.visibility = visibility;
        locker.style.pointerEvents = hide ? "none" : "auto";
      }
      const z = String(-Math.round(abs * 100));
      if (locker.style.zIndex !== z) locker.style.zIndex = z;
      const level = i === nearest ? lit : 0;
      const face = faces[i];
      face.setShade(0.82 * (1 - level));
      face.setJersey(0.18 + 0.82 * level);
      face.setJerseyY(-6 * level);
      face.setLed(0.15 + 0.85 * level);
    }
    setCone(lit);
    setPool(lit);
    const shown = lines[state.shown];
    if (shown) {
      for (const line of shown) {
        const p = lit <= line.from ? 0 : (lit - line.from) / (1 - line.from);
        line.setO(p);
        line.setY((1 - p) * 10);
      }
    }
    if (bar) bar.style.transform = `scaleX(${(value / max).toFixed(4)})`;
  }

  function apply(progress) {
    const { lead, span, total } = metrics;
    const y = progress * total;
    let value = 0;
    let rise = 1;
    let light = null;
    if (y <= lead) {
      const along = lead > 0 ? y / lead : 1;
      value = 0;
      rise = along;
      light = smoothstep(0.35, 0, 1 - along);
    } else if (y >= lead + span) {
      value = max;
    } else {
      value = span > 0 ? ((y - lead) / span) * max : 0;
    }
    state.active = value;
    const offset = (1 - rise) * 4;
    const transform = offset > 0.001 ? `translate3d(0, ${offset.toFixed(3)}vh, 0)` : "";
    if (drum && drum.style.transform !== transform) drum.style.transform = transform;
    layout(value, light);
  }

  const trigger = ScrollTrigger.create({
    trigger: pin,
    start: "top top",
    end: () => {
      metrics = measure();
      return `+=${metrics.total}`;
    },
    pin: true,
    scrub: 0.15,
    invalidateOnRefresh: true,
    onUpdate(self) {
      apply(self.progress);
    },
    onRefresh(self) {
      metrics = measure();
      measureLockers();
      apply(self.progress);
    },
  });

  let snapTimer = 0;

  function cancelSnap() {
    if (!snapTimer) return;
    window.clearTimeout(snapTimer);
    snapTimer = 0;
  }

  function lockerScroll(index) {
    metrics = measure();
    const distance = trigger.end - trigger.start;
    const y = metrics.lead + (index / max) * metrics.span;
    return trigger.start + (y / metrics.total) * distance;
  }

  function runSnap() {
    snapTimer = 0;
    if (!lenis) return;
    metrics = measure();
    const distance = trigger.end - trigger.start;
    if (!(distance > 0)) return;
    const { lead, span, total } = metrics;
    const localY = ((lenis.targetScroll - trigger.start) / distance) * total;
    if (localY < lead || localY > lead + span) return;
    const value = span > 0 ? ((localY - lead) / span) * max : 0;
    const index = Math.max(0, Math.min(count - 1, Math.round(value)));
    const y = lockerScroll(index);
    if (Math.abs(lenis.targetScroll - y) <= 2) return;
    if (prefersReduced()) {
      lenis.scrollTo(y, { immediate: true });
      return;
    }
    lenis.scrollTo(y, {
      duration: 0.4,
      easing: (t) => 1 - Math.pow(1 - t, 3),
    });
  }

  function scheduleSnap() {
    cancelSnap();
    snapTimer = window.setTimeout(runSnap, 90);
  }

  function onWheel() {
    scheduleSnap();
  }

  function onTouchEnd() {
    scheduleSnap();
  }

  function onKeyUp(event) {
    if (
      (event.key === "ArrowLeft" || event.key === "ArrowRight") &&
      section.contains(document.activeElement)
    ) {
      return;
    }
    scheduleSnap();
  }

  function onTouchInput() {
    cancelSnap();
  }

  window.addEventListener("wheel", onWheel, { passive: true });
  window.addEventListener("touchend", onTouchEnd, { passive: true });
  window.addEventListener("keyup", onKeyUp, { passive: true });
  window.addEventListener("touchstart", onTouchInput, { passive: true });
  window.addEventListener("touchmove", onTouchInput, { passive: true });

  function go(index) {
    cancelSnap();
    const next = Math.max(0, Math.min(count - 1, index));
    scrollTo(lockerScroll(next));
  }

  const onClick = buttons.map((button, index) => {
    const handler = () => {
      if (index === Math.round(state.active)) {
        openRepo(projects[index].repo);
        return;
      }
      go(index);
    };
    button.addEventListener("click", handler);
    return handler;
  });

  function onKey(event) {
    if (event.repeat) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    if (!section.contains(document.activeElement)) return;
    event.preventDefault();
    const current = Math.round(state.active);
    const next = event.key === "ArrowRight" ? current + 1 : current - 1;
    if (next < 0 || next >= count) return;
    go(next);
  }
  section.addEventListener("keydown", onKey);
  apply(0);

  return () => {
    cancelSnap();
    window.removeEventListener("wheel", onWheel);
    window.removeEventListener("touchend", onTouchEnd);
    window.removeEventListener("keyup", onKeyUp);
    window.removeEventListener("touchstart", onTouchInput);
    window.removeEventListener("touchmove", onTouchInput);
    section.removeEventListener("keydown", onKey);
    buttons.forEach((button, index) => button.removeEventListener("click", onClick[index]));
    trigger.kill();
    delete section.dataset.wheel;
    lockers.forEach((locker, index) => {
      locker.append(copies[index]);
      locker.style.transform = "";
      locker.style.marginLeft = "";
      locker.style.marginTop = "";
      locker.style.opacity = "";
      locker.style.visibility = "";
      locker.style.zIndex = "";
      locker.style.pointerEvents = "";
    });
    if (drum) drum.style.transform = "";
    gsap.set(
      section.querySelectorAll(
        ".jersey, .led, .locker-shade, .project-shot, .project-name, .project-blurb, .depth, .project-link, .overhead-cone, .overhead-pool",
      ),
      { clearProps: "opacity,transform" },
    );
    copies.forEach((copy) => {
      copy.classList.remove("is-on");
      copy.removeAttribute("aria-hidden");
      copy.inert = false;
    });
    if (bar) bar.style.transform = "";
  };
}

function showLit(section) {
  gsap.set(section.querySelectorAll(".jersey"), { opacity: 1, y: 0 });
  gsap.set(section.querySelectorAll(".led"), { opacity: 1 });
  gsap.set(section.querySelectorAll(".locker-shade"), { opacity: 0 });
  return () => {
    gsap.set(section.querySelectorAll(".jersey, .led, .locker-shade"), { clearProps: "opacity,transform" });
  };
}

export function bindLockerWalk(scrollTo, lenis) {
  const section = document.getElementById("lockers");
  const stage = section?.querySelector(".locker-stage");
  if (!section || !stage || typeof scrollTo !== "function") return;

  gsap.matchMedia().add(
    {
      motion: "(prefers-reduced-motion: no-preference)",
      reduce: "(prefers-reduced-motion: reduce)",
    },
    (context) => {
      if (context.conditions.reduce) return showLit(section);
      return bindWheel(section, scrollTo, lenis);
    },
  );
}
