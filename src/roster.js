import { skills } from "./data.js";

export function mountRoster(section) {
  section.className = "skills-section";

  const head = document.createElement("div");
  head.className = "section-head";
  const heading = document.createElement("h2");
  heading.id = "skills-title";
  heading.className = "section-title";
  heading.textContent = "Skills";
  head.append(heading);

  const sheet = document.createElement("div");
  sheet.className = "skills";

  for (const group of skills) {
    const block = document.createElement("section");
    block.className = "skill-group";
    const title = document.createElement("h3");
    title.textContent = group.label;
    const list = document.createElement("ul");
    for (const item of group.items) {
      const row = document.createElement("li");
      const name = document.createElement("span");
      name.className = "skill-name";
      name.textContent = item.name;
      const used = document.createElement("span");
      used.className = "skill-used";
      used.textContent = item.used;
      row.append(name, used);
      list.append(row);
    }
    block.append(title, list);
    sheet.append(block);
  }

  section.append(head, sheet);
}
