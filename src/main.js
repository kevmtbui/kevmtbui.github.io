import { mountCourt } from "./court.js";
import { lockers, profile, skills } from "./data.js";
import { mountLockers } from "./lockers.js";
import { mountSheet } from "./sheet.js";

const header = document.querySelector("#top");
document.title = profile.name;

const identity = document.createElement("div");
identity.className = "identity";

const name = document.createElement("h1");
name.textContent = profile.name;

const role = document.createElement("p");
role.className = "role";
role.textContent = profile.role;

const note = document.createElement("p");
note.className = "note";
note.textContent = profile.note;

identity.append(name, role, note);

const actions = document.createElement("nav");
actions.className = "actions";
actions.setAttribute("aria-label", "Contact");

const resume = document.createElement("a");
resume.href = `${import.meta.env.BASE_URL}${profile.resume}`;
resume.textContent = "Resume";

const github = document.createElement("a");
github.href = profile.github;
github.textContent = "GitHub";

const email = document.createElement("a");
email.href = `mailto:${profile.email}`;
email.textContent = "Email";

actions.append(resume, github, email);
header.append(identity, actions);

const main = document.querySelector("#app");
const courtSection = document.createElement("section");
courtSection.className = "court";
const sheetSection = document.createElement("section");
sheetSection.className = "sheet";
const lockerSection = document.createElement("section");
lockerSection.className = "hallway";
main.append(courtSection, sheetSection, lockerSection);

let shots = [];
try {
  const response = await fetch(`${import.meta.env.BASE_URL}shots.json`);
  if (!response.ok) throw new Error(String(response.status));
  const payload = await response.json();
  shots = payload.shots || [];
  mountCourt(courtSection, payload);
} catch {
  const failure = document.createElement("p");
  failure.textContent = "The commit file could not be loaded, so the court has no shots to take.";
  courtSection.append(failure);
}

mountSheet(sheetSection, skills, shots);
mountLockers(lockerSection, lockers);
