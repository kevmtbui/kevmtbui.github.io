# Kevin Bui

A basketball scouting report for a software portfolio. Basketballs leave random spots on the court, and the pause between shots follows the pause between public commits. The stat sheet and the lockers carry the same work as the software engineering resume: school, Formula Racing, WinMagic, and the projects.

## Run it locally

Install dependencies, then start the dev server.

```bash
npm install
npm run dev
```

## Change the words

Edit [`src/data.js`](src/data.js).

- `profile` is the name, the scouting note, and the contact links.
- `skills` is the table under the court. Levels stay in plain language, and counts stay out of that table.
- `lockers` is the row of doors. Locker 4 is school and the off-court shelf. The other doors are the jobs and projects.

## Refresh the shots

The court reads [`public/shots.json`](public/shots.json). It does not call GitHub when someone opens the page.

The file currently holds the latest 150 public commits from `kevmtbui`. To refresh it, install the [GitHub CLI](https://cli.github.com/), sign in, and run:

```bash
gh auth login
npm run shots -- kevmtbui
```

The script keeps public repositories you own, skips forks, and writes at most 150 of the newest commits. Shot selection on the page counts languages from that file.

## Publish on GitHub Pages

The workflow in [`.github/workflows/pages.yml`](.github/workflows/pages.yml) builds the site and deploys the `dist` folder. It runs on a push to `master` or `main`.

In the repository settings, set Pages to deploy from GitHub Actions.

- A user site lives in a repository named `username.github.io` and is served from `/`.
- A project site is served from `/repository-name/`.

The workflow sets `BASE_PATH` for those two cases. A local build stays relative, so `npm run build` can be opened from `dist` without a server prefix.

Push the branch when you want the workflow to run. This repository is not pushed for you.
