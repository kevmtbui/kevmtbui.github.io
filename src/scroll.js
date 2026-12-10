import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { setActiveSection, syncHeaderHeight } from "./chrome.js";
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

function buildStory(lenis) {
  const desktop = window.matchMedia("(min-width: 900px)").matches;
  const walk = document.getElementById("walk");
  const court = document.querySelector(".court-stage");
  const title = document.querySelector(".hero-title");
  const line = document.querySelector(".hero-line");
  const meta = document.querySelector(".hero-meta");
  const lockers = document.getElementById("lockers");
  if (!walk || !court || !lockers) return;

  const heroHold = desktop ? 2 : 1;
  const lightHold = desktop ? 1.5 : 0;
  const stalls = [...lockers.querySelectorAll(".stall")];

  if (desktop) {
    gsap.set(
      stalls.map((stall) => stall.querySelector(".stall-light")),
      { opacity: 0 },
    );
    gsap.set(
      stalls.map((stall) => stall.querySelector(".stall-interior")),
      { rotate: -4, transformOrigin: "50% 0%" },
    );
  }

  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger: walk,
      start: "top top",
      end: () => `+=${window.innerHeight * (heroHold + lightHold)}`,
      pin: true,
      scrub: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  });

  timeline.to(court, { scale: desktop ? 1.6 : 1.28, y: () => window.innerHeight * 0.1, duration: heroHold * 0.4, ease: "none" }, 0);
  timeline.to([title, line], { y: () => -window.innerHeight * 0.05, duration: heroHold * 0.4, ease: "none" }, 0);
  timeline.to(meta, { y: () => window.innerHeight * 0.45, duration: heroHold * 0.4, ease: "none" }, 0);
  timeline.to(court, { opacity: 0, duration: heroHold * 0.28, ease: "none" }, heroHold * 0.4);
  timeline.to([title, line, meta], { opacity: 0, duration: heroHold * 0.35, ease: "none" }, heroHold * 0.4);
  timeline.fromTo(
    lockers,
    { yPercent: 100 },
    { yPercent: 0, duration: heroHold * 0.6, ease: "none" },
    heroHold * 0.4,
  );

  if (desktop) {
    stalls.forEach((stall, index) => {
      const at = heroHold + (index / stalls.length) * lightHold;
      const span = lightHold / stalls.length;
      timeline.to(stall.querySelector(".stall-light"), { opacity: 1, duration: span, ease: "none" }, at);
      timeline.to(stall.querySelector(".stall-interior"), { rotate: 0, duration: span, ease: "none" }, at);
    });
  }

  const tiers = [
    [".starters .skill-row", -110, 0.94],
    [".roles .skill-row", -64, 0.97],
    [".bench .skill-row", -36, 0.98],
  ];
  for (const [selector, x, scale] of tiers) {
    for (const row of document.querySelectorAll(selector)) {
      gsap.from(row, {
        x,
        scale,
        scrollTrigger: {
          trigger: row,
          start: "top 88%",
          end: "top 58%",
          scrub: true,
        },
      });
    }
  }

  const email = document.querySelector(".contact-title");
  const mark = document.querySelector(".center-circle svg");
  if (email) {
    gsap.fromTo(
      email,
      { scale: 0.42 },
      {
        scale: 1,
        transformOrigin: "left center",
        scrollTrigger: {
          trigger: "#contact",
          start: "top 75%",
          end: "center center",
          scrub: true,
        },
      },
    );
  }
  if (mark) {
    gsap.fromTo(
      mark,
      { scale: 0.35 },
      {
        scale: 1,
        transformOrigin: "center",
        scrollTrigger: {
          trigger: "#contact",
          start: "top 75%",
          end: "center center",
          scrub: true,
        },
      },
    );
  }

  lenis.on("scroll", updateSpy);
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

  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  bindAnchors((id) => {
    const target = document.getElementById(id);
    if (target) lenis.scrollTo(target, { offset: -8 });
  });

  buildStory(lenis);

  const hash = location.hash.replace("#", "");
  if (hash && document.getElementById(hash) && hash !== "court") {
    requestAnimationFrame(() => lenis.scrollTo(`#${hash}`, { immediate: true, force: true }));
  }
  updateSpy();
}
