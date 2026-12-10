import { mountChrome, mountContact } from "./chrome.js";
import { mountCourt } from "./court.js";
import { profile } from "./data.js";
import { mountLockers } from "./locker-room.js";
import { mountRoster } from "./roster.js";
import { initScroll } from "./scroll.js";

mountChrome();

const court = document.getElementById("court");

const stage = document.createElement("div");
stage.className = "court-stage";
const layer = document.createElement("div");
layer.className = "court-layer";
stage.append(layer);

const copy = document.createElement("div");
copy.className = "hero-copy";
const title = document.createElement("h1");
title.className = "hero-title";
title.textContent = profile.name;
const line = document.createElement("p");
line.className = "hero-line";
line.textContent = profile.role;
const meta = document.createElement("div");
meta.className = "hero-meta";
const stats = document.createElement("div");
stats.className = "hero-stats";
const legend = document.createElement("p");
legend.className = "shot-key";
legend.textContent = "Each make is a commit. Each miss is a week with none.";
meta.append(stats, legend);
copy.append(title, line, meta);
court.append(stage, copy);

mountLockers(document.getElementById("lockers"));
mountRoster(document.getElementById("skills"));
mountContact(document.getElementById("contact"));

initScroll();

try {
  const response = await fetch(`${import.meta.env.BASE_URL}shots.json`);
  if (!response.ok) throw new Error(String(response.status));
  mountCourt(layer, stats, await response.json());
} catch {
  const failure = document.createElement("p");
  failure.className = "lede";
  failure.textContent = "The commit file could not be loaded, so the court has no shots to take.";
  meta.append(failure);
}
