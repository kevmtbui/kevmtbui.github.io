import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const user = process.argv[2];

if (!user || !/^[A-Za-z0-9-]+$/.test(user)) {
  console.error("Usage: node scripts/fetch-shots.mjs GITHUB_USERNAME");
  process.exit(1);
}

function gh(path) {
  try {
    const stdout = execFileSync("gh", ["api", path], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      maxBuffer: 20 * 1024 * 1024,
    });
    return JSON.parse(stdout);
  } catch (error) {
    if (error.code === "ENOENT") {
      const missing = new Error("missing-gh");
      missing.code = "ENOENT";
      throw missing;
    }
    const stderr = error.stderr?.toString?.() || error.message;
    const failed = new Error(stderr.trim());
    failed.status = error.status;
    throw failed;
  }
}

function ghPages(path) {
  const items = [];
  for (let page = 1; page <= 100; page += 1) {
    const join = path.includes("?") ? "&" : "?";
    let batch;
    try {
      batch = gh(`${path}${join}per_page=100&page=${page}`);
    } catch (error) {
      if (page === 1) throw error;
      break;
    }
    if (!Array.isArray(batch) || batch.length === 0) break;
    items.push(...batch);
    if (batch.length < 100) break;
  }
  return items;
}

let repos;
try {
  repos = ghPages(`users/${user}/repos?sort=pushed&direction=desc&type=owner`);
} catch (error) {
  if (error.code === "ENOENT") {
    console.error("The GitHub CLI is required. Install gh and run gh auth login, then try again.");
  } else {
    console.error("Could not read repositories. Run gh auth login and try again.");
    console.error(String(error.message).split("\n")[0]);
  }
  process.exit(1);
}

const TOOLING_LANGUAGES = new Set(["Batchfile", "Procfile", "Roff", "Dockerfile", "TeX"]);
const LANGUAGE_ALIASES = new Map([
  ["ShaderLab", "C#"],
  ["HLSL", "C#"],
]);

function primaryLanguage(breakdown, fallback) {
  const totals = new Map();
  const source = breakdown && typeof breakdown === "object" ? Object.entries(breakdown) : [];
  if (source.length) {
    for (const [name, bytes] of source) {
      if (TOOLING_LANGUAGES.has(name)) continue;
      const key = LANGUAGE_ALIASES.get(name) || name;
      totals.set(key, (totals.get(key) || 0) + Number(bytes || 0));
    }
  } else if (fallback && !TOOLING_LANGUAGES.has(fallback)) {
    totals.set(LANGUAGE_ALIASES.get(fallback) || fallback, 1);
  }
  let best = null;
  let bestBytes = -1;
  for (const [name, bytes] of totals) {
    if (bytes > bestBytes) {
      best = name;
      bestBytes = bytes;
    }
  }
  return best;
}

const chosen = repos.filter((repo) => !repo.private && !repo.fork);
const shots = [];
const languages = new Set();
let repoCount = 0;

for (const repo of chosen) {
  if (!/^[\w.-]+$/.test(repo.name)) continue;
  repoCount += 1;
  let breakdown = null;
  try {
    breakdown = gh(`repos/${user}/${repo.name}/languages`);
  } catch {
    breakdown = null;
  }
  const language = primaryLanguage(breakdown, repo.language);
  if (language) languages.add(language);
  let commits;
  try {
    commits = ghPages(`repos/${user}/${repo.name}/commits?author=${user}`);
  } catch (error) {
    const message = String(error.message);
    if (message.includes("Git Repository is empty") || message.includes("409")) continue;
    console.error(`Skipped ${repo.name}.`);
    continue;
  }

  for (const commit of commits) {
    if (commit.author?.login !== user) continue;
    const date = commit.commit?.author?.date || commit.commit?.committer?.date;
    if (!date || !commit.sha || !commit.html_url) continue;
    const firstLine = (commit.commit?.message || "").split("\n")[0].trim();
    shots.push({
      sha: commit.sha,
      message: firstLine || "Commit message was left blank.",
      repo: repo.name,
      date,
      url: commit.html_url,
    });
  }
}

shots.sort((a, b) => Date.parse(a.date) - Date.parse(b.date));

const output = {
  sample: false,
  user,
  generated: new Date().toISOString(),
  repoCount,
  languages: [...languages].sort((a, b) => a.localeCompare(b, "en")),
  shots,
};

const dest = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "shots.json");
writeFileSync(dest, `${JSON.stringify(output, null, 2)}\n`);
console.log(
  `Wrote ${shots.length} shots for ${user} (${repoCount} repos, languages: ${output.languages.join(", ") || "none"}) to public/shots.json.`,
);
