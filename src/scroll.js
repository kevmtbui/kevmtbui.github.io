import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { setActiveSection, syncHeaderHeight } from "./chrome.js";
import { bindLockerWalk } from "./locker-room.js";
import { prefersReduced } from "./motion.js";

gsap.registerPlugin(ScrollTrigger);

const SECTIONS = ["court", "lockers", "contact"];
let lenis;
let pendingHash = "";

function hashId() {
  const hash = pendingHash || location.hash.replace("#", "");
  if (!hash || hash === "court" || !document.getElementById(hash)) return "";
  return hash;
}

function updateSpy() {
  const line = (document.querySelector("#top")?.offsetHeight || 0) + 24;
  const vh = window.innerHeight || 1;
  let next = SECTIONS[0];
  for (const id of SECTIONS) {
    const el = document.getElementById(id);
    if (!el) continue;
    if (el.getBoundingClientRect().top <= line) next = id;
  }
  const contact = document.getElementById("contact");
  const scrolled = window.pageYOffset || document.documentElement.scrollTop || 0;
  const atBottom = scrolled + vh >= document.documentElement.scrollHeight - 2;
  if (contact && (contact.getBoundingClientRect().top <= vh * 0.65 || atBottom)) next = "contact";
  setActiveSection(next, { hash: !pendingHash });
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

function bindCourtExit() {
  const hero = document.getElementById("court");
  const layer = hero?.querySelector(".court-layer");
  if (!hero || !layer) return;

  gsap.fromTo(
    layer,
    { opacity: 1, yPercent: 0 },
    {
      opacity: 0.25,
      yPercent: () => ((1 - 0.85) * hero.offsetHeight) / (layer.offsetHeight || 1) * 100,
      ease: "none",
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        end: () => {
          const gap = document.querySelector(".court-gap");
          const vh = window.innerHeight || 1;
          const gapH = gap?.offsetHeight || vh * 0.3;
          const remain = Math.max(40, gapH * 0.16);
          const past = Math.max(0, gapH - remain);
          return `bottom -${((past / vh) * 100).toFixed(2)}%`;
        },
        scrub: true,
        invalidateOnRefresh: true,
      },
    },
  );
}

function bindContactCard() {
  const section = document.getElementById("contact");
  const card = section?.querySelector(".contact-inner");
  if (!section || !card) return;
  const tween = gsap.fromTo(
    card,
    { opacity: 0, y: 40 },
    {
      opacity: 1,
      y: 0,
      ease: "none",
      scrollTrigger: {
        trigger: section,
        start: "top 95%",
        end: () => {
          const vh = window.innerHeight || 1;
          const scroll = window.pageYOffset || document.documentElement.scrollTop || 0;
          const top = section.getBoundingClientRect().top + scroll;
          const atTop = top - vh * 0.45;
          const atBottom = top + section.offsetHeight - vh;
          return Math.min(atTop, atBottom);
        },
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate(self) {
          if (contactBounced || self.progress < 0.98) return;
          contactBounced = true;
          if (prefersReduced()) return;
          bounceContactBall();
        },
      },
    },
  );
  // A full refresh measures this trigger while the locker pin's spacer is
  // collapsed, which parks the fade inside the pin. Re-measure afterwards,
  // once that spacer is back, so the card fades in as it reaches the viewport.
  const realign = () => {
    const st = tween.scrollTrigger;
    if (!st) return;
    st.refresh(false, true);
    st.update();
  };
  ScrollTrigger.addEventListener("refresh", realign);
}

let contactBounced = false;

function bounceContactBall() {
  const ball = document.querySelector(".contact-ball-svg");
  const shadow = document.querySelector(".contact-ball-shadow");
  if (!ball || !shadow) return;
  const bounce = gsap.timeline();
  bounce.to(ball, { y: -36, duration: 0.16, ease: "power2.out" });
  bounce.to(shadow, { scaleX: 0.48, opacity: 0.16, duration: 0.16, ease: "power2.out" }, "<");
  bounce.to(ball, { y: 0, duration: 0.18, ease: "power2.in" });
  bounce.to(shadow, { scaleX: 1.28, opacity: 0.5, duration: 0.18, ease: "power2.in" }, "<");
  bounce.to(ball, { y: -12, duration: 0.16, ease: "power2.out" });
  bounce.to(shadow, { scaleX: 0.7, opacity: 0.24, duration: 0.16, ease: "power2.out" }, "<");
  bounce.to(ball, { y: 0, duration: 0.16, ease: "power2.in" });
  bounce.to(shadow, { scaleX: 1.12, opacity: 0.46, duration: 0.16, ease: "power2.in" }, "<");
  bounce.to(shadow, { scaleX: 1, opacity: 0.42, duration: 0.06, ease: "power2.out" });
}

function bindContactBall() {
  const ball = document.querySelector(".contact-ball-svg");
  const shadow = document.querySelector(".contact-ball-shadow");
  if (!ball || !shadow) return;

  gsap.set(ball, { y: 0 });
  gsap.set(shadow, { scaleX: 1, opacity: 0.42, transformOrigin: "center center" });
}

function jumpToHash() {
  const hash = hashId();
  if (!hash || !lenis) return;
  const target = document.getElementById(hash);
  if (!target) return;
  pendingHash = "";
  lenis.scrollTo(target, { immediate: true, force: true, offset: -8 });
  ScrollTrigger.update();
}

export function getLenis() {
  return lenis;
}

export function refreshScroll() {
  if (prefersReduced()) return;
  ScrollTrigger.refresh();
  jumpToHash();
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

  lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  bindAnchors((id) => {
    const target = document.getElementById(id);
    if (target) lenis.scrollTo(target, { offset: -8 });
  });

  bindCourtExit();
  bindLockerWalk((target) => {
    lenis.scrollTo(target, { duration: 0.6, force: true });
  }, lenis);
  bindContactCard();
  bindContactBall();
  lenis.on("scroll", updateSpy);

  pendingHash = hashId();
  if (pendingHash) requestAnimationFrame(() => jumpToHash());
  updateSpy();
}
