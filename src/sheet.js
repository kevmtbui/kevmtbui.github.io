export function mountSheet(section, skills, shots) {
  section.replaceChildren();

  const skillTable = document.createElement("table");
  const skillCaption = document.createElement("caption");
  skillCaption.textContent =
    "Replace each skill row with a skill you use, a plain label such as starter, rotation, or developing, and the locker where it shows up.";
  skillTable.append(skillCaption, headerRow(["Skill", "Level", "Locker"]));

  const skillBody = document.createElement("tbody");
  for (const row of skills) {
    skillBody.append(bodyRow([row.skill, row.level, row.locker]));
  }
  skillTable.append(skillBody);
  section.append(skillTable);

  const counts = new Map();
  for (const shot of shots) {
    const language = shot.language || "Unlabeled";
    counts.set(language, (counts.get(language) || 0) + 1);
  }

  if (counts.size === 0) {
    const empty = document.createElement("p");
    empty.className = "sheet-empty";
    empty.textContent = "Shot selection stays empty until the commit file has shots in it.";
    section.append(empty);
    return;
  }

  const selection = document.createElement("table");
  const selectionCaption = document.createElement("caption");
  selectionCaption.textContent = "Shot selection counts the languages in the commit file.";
  selection.append(selectionCaption, headerRow(["Language", "Shots"]));

  const selectionBody = document.createElement("tbody");
  const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  for (const [language, count] of ranked) {
    selectionBody.append(bodyRow([language, String(count)]));
  }
  selection.append(selectionBody);
  section.append(selection);
}

function headerRow(labels) {
  const head = document.createElement("thead");
  const row = document.createElement("tr");
  for (const label of labels) {
    const cell = document.createElement("th");
    cell.scope = "col";
    cell.textContent = label;
    row.append(cell);
  }
  head.append(row);
  return head;
}

function bodyRow(values) {
  const row = document.createElement("tr");
  for (const value of values) {
    const cell = document.createElement("td");
    cell.textContent = value;
    row.append(cell);
  }
  return row;
}
