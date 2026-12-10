import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { projects } from "./data.js";
import { prefersReduced } from "./motion.js";

gsap.registerPlugin(ScrollTrigger);

let leadOut = 0;
let onLeadOut = () => {};

export function setLockerLeadOut(handler) {
  onLeadOut = typeof handler === "function" ? handler : () => {};
  onLeadOut(leadOut);
}

function publishLeadOut(out) {
  leadOut = out;
  onLeadOut(out);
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
  copy.append(name, blurb, depthChart(project), repo);
  return copy;
}

function cubby(project) {
  const box = document.createElement("span");
  box.className = "cubby";

  const top = document.createElement("span");
  top.className = "top-shelf";
  top.setAttribute("aria-hidden", "true");

  const led = document.createElement("span");
  led.className = "led";
  led.setAttribute("aria-hidden", "true");

  const screen = document.createElement("span");
  screen.className = "locker-screen";
  const img = document.createElement("img");
  img.className = "locker-screen-img";
  img.src = project.image;
  img.alt = "";
  img.width = 400;
  img.height = 300;
  img.decoding = "async";
  screen.append(img);

  function hook(side) {
    const node = document.createElement("span");
    node.className = `hooks hooks-${side}`;
    node.setAttribute("aria-hidden", "true");
    return node;
  }

  const seat = document.createElement("span");
  seat.className = "bench";
  seat.setAttribute("aria-hidden", "true");

  box.append(top, led, hook("left"), hook("right"), screen, seat);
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
  const number = document.createElement("span");
  number.className = "nameplate-number";
  number.textContent = project.number;
  const title = document.createElement("span");
  title.className = "nameplate-name";
  title.textContent = project.name;
  plate.append(number, title);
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

  button.append(fin("left"), header, cubby(project), drawer, fin("right"), shade);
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

  const veil = document.createElement("div");
  veil.className = "locker-veil";
  veil.append(heading, stage, readout, progress);
  pin.append(veil);
  section.append(pin);
}

function smoothstep(edge0, edge1, x) {
  const span = edge1 - edge0;
  const t = span === 0 ? 1 : Math.min(1, Math.max(0, (x - edge0) / span));
  return t * t * (3 - 2 * t);
}

function bindWheel(section, scrollTo, lenis) {
  const pin = section.querySelector(".locker-pin");
  const veil = section.querySelector(".locker-veil");
  const drum = section.querySelector(".locker-drum");
  const room = section.querySelector(".locker-stage");
  const stage = drum || room;
  const readout = section.querySelector(".locker-readout");
  const bar = section.querySelector(".locker-progress span");
  const cone = section.querySelector(".overhead-cone");
  const pool = section.querySelector(".overhead-pool");
  const setFade = gsap.quickSetter(veil, "opacity");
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
    setScreen: gsap.quickSetter(locker.querySelector(".locker-screen"), "opacity"),
    setScreenY: gsap.quickSetter(locker.querySelector(".locker-screen"), "y", "px"),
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
      face.setScreen(0.18 + 0.82 * level);
      face.setScreenY(-6 * level);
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
    let out = 0;
    if (y <= lead) {
      const along = lead > 0 ? y / lead : 1;
      value = 0;
      rise = along;
      light = smoothstep(0.35, 0, 1 - along);
    } else if (y > lead + span) {
      value = max;
      out = progress >= 1 || !(lead > 0) ? 1 : Math.min(1, (y - lead - span) / lead);
    } else {
      value = span > 0 ? ((y - lead) / span) * max : 0;
    }
    state.active = value;
    const offset = (1 - rise) * 4;
    const transform = offset > 0.001 ? `translate3d(0, ${offset.toFixed(3)}vh, 0)` : "";
    if (drum && drum.style.transform !== transform) drum.style.transform = transform;
    const fade = 1 - smoothstep(0, 0.45, out);
    setFade(fade);
    const visibility = out >= 0.45 ? "hidden" : "visible";
    if (veil.style.visibility !== visibility) veil.style.visibility = visibility;
    if (room) {
      const shift = out > 0.001 ? `translate3d(0, ${(-6 * out).toFixed(3)}vh, 0)` : "";
      if (room.style.transform !== shift) room.style.transform = shift;
    }
    publishLeadOut(out);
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
  apply(trigger.progress);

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
    if (veil) gsap.set(veil, { clearProps: "opacity,visibility" });
    if (drum) drum.style.transform = "";
    if (room) {
      room.style.opacity = "";
      room.style.transform = "";
    }
    gsap.set(
      section.querySelectorAll(
        ".locker-screen, .led, .locker-shade, .project-name, .project-blurb, .depth, .project-link, .overhead-cone, .overhead-pool",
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
  gsap.set(section.querySelectorAll(".locker-screen"), { opacity: 1, y: 0 });
  gsap.set(section.querySelectorAll(".led"), { opacity: 1 });
  gsap.set(section.querySelectorAll(".locker-shade"), { opacity: 0 });
  return () => {
    gsap.set(section.querySelectorAll(".locker-screen, .led, .locker-shade"), { clearProps: "opacity,transform" });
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
