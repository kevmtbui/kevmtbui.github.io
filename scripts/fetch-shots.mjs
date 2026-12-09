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
    const stdout = execFileSync("gh", ["api", "--paginate", path], {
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

let repos;
try {
  repos = gh(`users/${user}/repos?per_page=100&sort=pushed&direction=desc&type=owner`);
} catch (error) {
  if (error.code === "ENOENT") {
    console.error("The GitHub CLI is required. Install gh and run gh auth login, then try again.");
  } else {
    console.error("Could not read repositories. Run gh auth login and try again.");
    console.error(String(error.message).split("\n")[0]);
  }
  process.exit(1);
}

if (!Array.isArray(repos)) {
  console.error("GitHub did not return a repository list.");
  process.exit(1);
}

const chosen = repos.filter((repo) => !repo.private && !repo.fork).slice(0, 12);
const shots = [];

for (const repo of chosen) {
  if (!/^[\w.-]+$/.test(repo.name)) continue;
  let commits;
  try {
    commits = gh(`repos/${user}/${repo.name}/commits?per_page=100`);
  } catch (error) {
    const message = String(error.message);
    if (message.includes("Git Repository is empty") || message.includes("409")) continue;
    console.error(`Skipped ${repo.name}.`);
    continue;
  }
  if (!Array.isArray(commits)) continue;

  for (const commit of commits) {
    const date = commit.commit?.author?.date || commit.commit?.committer?.date;
    if (!date || !commit.sha || !commit.html_url) continue;
    const firstLine = (commit.commit?.message || "").split("\n")[0].trim();
    shots.push({
      sha: commit.sha,
      message: firstLine || "Commit message was left blank.",
      repo: repo.name,
      date,
      url: commit.html_url,
      language: repo.language || "",
    });
  }
}

shots.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
const newest = shots.slice(0, 150).sort((a, b) => Date.parse(a.date) - Date.parse(b.date));

const output = {
  sample: false,
  user,
  generated: new Date().toISOString(),
  shots: newest,
};

const dest = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "shots.json");
writeFileSync(dest, `${JSON.stringify(output, null, 2)}\n`);
console.log(`Wrote ${newest.length} shots for ${user} to public/shots.json.`);
