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
const boardSlot = document.createElement("div");
boardSlot.className = "score-slot";
stage.append(layer, boardSlot);

const lower = document.createElement("div");
lower.className = "hero-lower";

const copy = document.createElement("div");
copy.className = "hero-copy";
const title = document.createElement("h1");
title.className = "hero-title";
title.textContent = profile.name;
const line = document.createElement("p");
line.className = "hero-line";
line.textContent = profile.role;
copy.append(title, line);

const hud = document.createElement("div");
hud.className = "hero-hud";
lower.append(copy, hud);
court.append(stage, lower);

mountLockers(document.getElementById("lockers"));
mountRoster(document.getElementById("skills"));
mountContact(document.getElementById("contact"));

initScroll();

try {
  const response = await fetch(`${import.meta.env.BASE_URL}shots.json`);
  if (!response.ok) throw new Error(String(response.status));
  mountCourt(layer, boardSlot, hud, await response.json());
} catch {
  const failure = document.createElement("p");
  failure.className = "lede";
  failure.textContent = "The commit file could not be loaded, so the court has no shots to take.";
  hud.append(failure);
}
