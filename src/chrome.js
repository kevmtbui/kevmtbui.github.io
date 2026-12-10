import { profile } from "./data.js";

const LINKS = [
  ["court", "Court", "Court", "#court"],
  ["lockers", "Locker room", "Lockers", "#lockers"],
  ["skills", "Skills", "Skills", "#skills"],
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

export function mountContact(section) {
  section.className = "contact-section";

  const circle = document.createElement("div");
  circle.className = "center-circle";
  circle.setAttribute("aria-hidden", "true");
  circle.innerHTML =
    '<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="78" fill="none" stroke="#f4f4f2" stroke-width="1.5"/><circle cx="100" cy="100" r="2.5" fill="#f4f4f2"/></svg>';

  const inner = document.createElement("div");
  inner.className = "contact-inner";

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
    [profile.phone, profile.phoneHref],
  ];
  for (const [label, href] of items) {
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.textContent = label;
    if (href.startsWith("http")) {
      anchor.target = "_blank";
      anchor.rel = "noopener";
    }
    links.append(anchor);
  }

  const footer = document.createElement("p");
  footer.className = "site-footer";
  footer.textContent = "© 2026 Kevin Bui";

  inner.append(heading, links, footer);
  section.append(circle, inner);
}
