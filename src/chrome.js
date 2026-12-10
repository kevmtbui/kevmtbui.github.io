import { profile } from "./data.js";

const LINKS = [
  ["court", "Court", "Court", "#court"],
  ["lockers", "Locker room", "Lockers", "#lockers"],
  ["contact", "Contact", "Contact", "#contact"],
];

let placeCurrent = () => {};
let activeId = "court";

export function syncHeaderHeight() {
  const header = document.querySelector("#top");
  if (!header) return;
  document.documentElement.style.setProperty("--header-h", `${header.offsetHeight}px`);
}

export function setActiveSection(id, { hash = true } = {}) {
  activeId = id;
  const nav = document.querySelector(".nav");
  if (!nav) return;
  for (const link of nav.querySelectorAll("a")) {
    if (link.dataset.section === id) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
  placeCurrent();
  if (hash && location.hash !== `#${id}`) history.replaceState(null, "", `#${id}`);
}

export function mountChrome() {
  const header = document.querySelector("#top");
  header.replaceChildren();

  const bar = document.createElement("div");
  bar.className = "bar";

  const mark = document.createElement("a");
  mark.className = "wordmark";
  mark.href = "#court";
  mark.textContent = profile.name;

  const nav = document.createElement("nav");
  nav.className = "nav";
  nav.setAttribute("aria-label", "Sections");
  const indicator = document.createElement("span");
  indicator.className = "nav-indicator";
  indicator.setAttribute("aria-hidden", "true");

  function place(link) {
    if (!link) return;
    indicator.style.width = `${link.offsetWidth}px`;
    indicator.style.transform = `translate(${link.offsetLeft}px, ${link.offsetTop + link.offsetHeight - 2}px)`;
  }

  function currentLink() {
    return nav.querySelector(`a[data-section="${activeId}"]`);
  }

  placeCurrent = () => place(currentLink());

  for (const [id, label, shortLabel, href] of LINKS) {
    const link = document.createElement("a");
    link.href = href;
    link.dataset.section = id;
    const long = document.createElement("span");
    long.className = "nav-long";
    long.textContent = label;
    const short = document.createElement("span");
    short.className = "nav-short";
    short.textContent = shortLabel;
    link.append(long, short);
    link.addEventListener("mouseenter", () => place(link));
    link.addEventListener("focus", () => place(link));
    nav.append(link);
  }
  nav.append(indicator);
  nav.addEventListener("mouseleave", () => placeCurrent());
  bar.append(mark, nav);
  header.append(bar);

  const initial = location.hash.replace("#", "");
  if (LINKS.some(([id]) => id === initial)) activeId = initial;
  setActiveSection(activeId, { hash: false });
  window.addEventListener("resize", () => {
    syncHeaderHeight();
    placeCurrent();
  });
  document.fonts?.ready.then(() => {
    syncHeaderHeight();
    placeCurrent();
  });
  syncHeaderHeight();
}

function basketball() {
  const NS = "http://www.w3.org/2000/svg";
  const wrap = document.createElement("div");
  wrap.className = "contact-ball";
  wrap.setAttribute("aria-hidden", "true");

  const shadow = document.createElement("span");
  shadow.className = "contact-ball-shadow";

  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "contact-ball-svg");
  svg.setAttribute("viewBox", "-24 -24 48 48");
  // Raptors red with black seams, shaded by one radial gradient.
  const defs = document.createElementNS(NS, "defs");
  const shade = document.createElementNS(NS, "radialGradient");
  shade.id = "contact-ball-shade";
  shade.setAttribute("cx", "35%");
  shade.setAttribute("cy", "30%");
  shade.setAttribute("r", "75%");
  for (const [offset, color] of [["0%", "#f0335f"], ["55%", "#CE1141"], ["100%", "#5e0619"]]) {
    const stop = document.createElementNS(NS, "stop");
    stop.setAttribute("offset", offset);
    stop.setAttribute("stop-color", color);
    shade.append(stop);
  }
  defs.append(shade);
  svg.append(defs);
  const spin = document.createElementNS(NS, "g");
  spin.setAttribute("class", "ball-spin");
  const orb = document.createElementNS(NS, "circle");
  orb.setAttribute("r", "20");
  orb.setAttribute("fill", "url(#contact-ball-shade)");
  const seams = document.createElementNS(NS, "path");
  const r = 20;
  seams.setAttribute(
    "d",
    `M${-r} 0h${r * 2}M0 ${-r}v${r * 2}M${-r * 0.75} ${-r * 0.66}c${r * 0.5} ${r * 0.33} ${r} ${r * 0.33} ${r * 1.5} 0M${-r * 0.75} ${r * 0.66}c${r * 0.5} ${-r * 0.33} ${r} ${-r * 0.33} ${r * 1.5} 0`,
  );
  seams.setAttribute("fill", "none");
  seams.setAttribute("stroke", "#0B0B0C");
  seams.setAttribute("stroke-width", "1.8");
  seams.setAttribute("stroke-linecap", "round");
  spin.append(orb, seams);
  svg.append(spin);
  wrap.append(shadow, svg);
  return wrap;
}

export function mountContact(section) {
  section.className = "contact-section";

  const inner = document.createElement("div");
  inner.className = "contact-inner";

  const row = document.createElement("div");
  row.className = "contact-row";

  const copy = document.createElement("div");
  copy.className = "contact-copy";

  const heading = document.createElement("h2");
  heading.id = "contact-title";
  heading.className = "contact-title";
  const email = document.createElement("a");
  email.href = `mailto:${profile.email}`;
  email.textContent = profile.email;
  heading.append(email);

  const links = document.createElement("p");
  links.className = "contact-links";
  const items = [
    ["GitHub", profile.github],
    ["LinkedIn", profile.linkedin],
  ];
  for (const [label, href] of items) {
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.textContent = label;
    anchor.target = "_blank";
    anchor.rel = "noopener";
    links.append(anchor);
  }

  const footer = document.createElement("p");
  footer.className = "site-footer";
  footer.textContent = "© 2026 Kevin Bui";

  copy.append(heading, links, footer);
  row.append(copy, basketball());
  inner.append(row);
  section.append(inner);
}
