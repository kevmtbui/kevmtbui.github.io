import { setActiveSection, syncHeaderHeight } from "./chrome.js";
import { prefersReduced } from "./motion.js";

const SECTIONS = ["court", "lockers", "skills", "contact"];

function scrollToId(id) {
  const target = document.getElementById(id);
  if (!target) return;
  target.scrollIntoView({ behavior: prefersReduced() ? "auto" : "smooth", block: "start" });
}

function updateSpy() {
  const line = window.scrollY + (document.querySelector("#top")?.offsetHeight || 0) + 24;
  let next = SECTIONS[0];
  for (const id of SECTIONS) {
    const el = document.getElementById(id);
    if (el && el.offsetTop <= line) next = id;
  }
  setActiveSection(next);
}

export function initScroll() {
  document.documentElement.style.scrollBehavior = "auto";
  syncHeaderHeight();

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    const id = link.getAttribute("href").slice(1);
    if (!document.getElementById(id)) return;
    link.addEventListener("click", (event) => {
      event.preventDefault();
      scrollToId(id);
      if (location.hash !== `#${id}`) history.replaceState(null, "", `#${id}`);
      setActiveSection(id);
    });
  });

  window.addEventListener("scroll", updateSpy, { passive: true });

  const hash = location.hash.replace("#", "");
  if (hash && document.getElementById(hash) && hash !== "court") scrollToId(hash);
  updateSpy();
}
