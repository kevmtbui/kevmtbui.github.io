import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { setActiveSection, syncHeaderHeight } from "./chrome.js";
import { bindLockerScroll } from "./locker-room.js";
import { prefersReduced } from "./motion.js";

gsap.registerPlugin(ScrollTrigger);

const SECTIONS = ["court", "lockers", "skills", "contact"];

function updateSpy() {
  const line = (document.querySelector("#top")?.offsetHeight || 0) + 24;
  let next = SECTIONS[0];
  for (const id of SECTIONS) {
    const el = document.getElementById(id);
    if (!el) continue;
    if (el.getBoundingClientRect().top <= line) next = id;
  }
  setActiveSection(next);
}

function bindAnchors(scrollTo) {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    const id = link.getAttribute("href").slice(1);
    if (!document.getElementById(id)) return;
    link.addEventListener("click", (event) => {
      event.preventDefault();
      scrollTo(id);
      if (location.hash !== `#${id}`) history.replaceState(null, "", `#${id}`);
      setActiveSection(id);
    });
  });
}

function plainScroll(id) {
  const target = document.getElementById(id);
  if (!target) return;
  target.scrollIntoView({ behavior: "auto", block: "start" });
}

function bindCourtFade() {
  const hero = document.getElementById("court");
  const layer = hero?.querySelector(".court-layer");
  if (!hero || !layer) return;

  const state = { dissolve: 0 };
  gsap.to(state, {
    dissolve: 1,
    ease: "none",
    scrollTrigger: {
      trigger: hero,
      start: "top top",
      end: () => `+=${hero.offsetHeight * 0.7}`,
      scrub: true,
      invalidateOnRefresh: true,
    },
    onUpdate() {
      layer.style.opacity = String(1 - state.dissolve);
      const solid = (1 - state.dissolve) * 58;
      const end = Math.max(solid + 8, 96 - state.dissolve * 82);
      layer.style.setProperty("--fade-solid", `${solid.toFixed(2)}%`);
      layer.style.setProperty("--fade-end", `${end.toFixed(2)}%`);
    },
  });
}

function bindContactBall() {
  const ball = document.querySelector(".contact-ball-svg");
  const shadow = document.querySelector(".contact-ball-shadow");
  const section = document.getElementById("contact");
  if (!ball || !shadow || !section) return;

  gsap.set(ball, { y: -180 });
  gsap.set(shadow, { scaleX: 0.35, opacity: 0.12, transformOrigin: "center center" });

  ScrollTrigger.create({
    trigger: section,
    start: "top 78%",
    once: true,
    onEnter() {
      const drop = gsap.timeline();
      drop.to(ball, { y: 0, duration: 0.48, ease: "power2.in" }, 0);
      drop.to(shadow, { scaleX: 1, opacity: 0.42, duration: 0.48, ease: "power2.in" }, 0);
      drop.to(ball, { y: -40, duration: 0.2, ease: "power2.out" });
      drop.to(shadow, { scaleX: 0.62, opacity: 0.22, duration: 0.2, ease: "power2.out" }, "<");
      drop.to(ball, { y: 0, duration: 0.2, ease: "power2.in" });
      drop.to(shadow, { scaleX: 1, opacity: 0.42, duration: 0.2, ease: "power2.in" }, "<");
      drop.to(ball, { y: -14, duration: 0.13, ease: "power2.out" });
      drop.to(shadow, { scaleX: 0.82, opacity: 0.3, duration: 0.13, ease: "power2.out" }, "<");
      drop.to(ball, { y: 0, duration: 0.13, ease: "power2.in" });
      drop.to(shadow, { scaleX: 1, opacity: 0.42, duration: 0.13, ease: "power2.in" }, "<");
    },
  });
}

export function refreshScroll() {
  if (!prefersReduced()) ScrollTrigger.refresh();
}

export function initScroll() {
  document.documentElement.style.scrollBehavior = "auto";
  syncHeaderHeight();

  if (prefersReduced()) {
    bindAnchors(plainScroll);
    window.addEventListener("scroll", updateSpy, { passive: true });
    const hash = location.hash.replace("#", "");
    if (hash && document.getElementById(hash) && hash !== "court") plainScroll(hash);
    updateSpy();
    return;
  }

  const lenis = new Lenis({ lerp: 0.08, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  bindAnchors((id) => {
    const target = document.getElementById(id);
    if (target) lenis.scrollTo(target, { offset: -8 });
  });

  bindCourtFade();
  bindLockerScroll();
  bindContactBall();
  lenis.on("scroll", updateSpy);

  const hash = location.hash.replace("#", "");
  if (hash && document.getElementById(hash) && hash !== "court") {
    requestAnimationFrame(() => lenis.scrollTo(`#${hash}`, { immediate: true, force: true }));
  }
  updateSpy();
}
