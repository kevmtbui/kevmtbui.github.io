# Kevin Bui

A basketball scouting report on one page. Scrolling walks through the night: the court, the locker room, the roster, then contact.

The court plays one shot for each day since October 1. A make is a day with a commit. A miss is a day without one. Projects are lockers. Skills are the roster.

## Run it locally

Install dependencies, then start the dev server.

```bash
npm install
npm run dev
```

## Change the words

Edit [`src/data.js`](src/data.js).

- `profile` is the name, the line under it, and the contact links.
- `projects` is the locker room. Each stall opens a writeup. `front: "TODO: describe"` is a placeholder still to fill in.
- `roster` is Meet the team. Each row is a skill. "Seen in" is matched from each project's `stack`. Standing badges stay only on the skills that already had one.

## Refresh the shots

The court reads [`public/shots.json`](public/shots.json). It does not call GitHub when someone opens the page.

The file currently holds the latest 150 public commits from `kevmtbui`. To refresh it, install the [GitHub CLI](https://cli.github.com/), sign in, and run:

```bash
gh auth login
npm run shots -- kevmtbui
```

The script keeps public repositories you own, skips forks, and writes at most 150 of the newest commits. The court turns those dates into one shot per day from October 1 through today.

## Publish on GitHub Pages

The workflow in [`.github/workflows/pages.yml`](.github/workflows/pages.yml) builds the site and deploys the `dist` folder. It runs on a push to `master` or `main`.

In the repository settings, set Pages to deploy from GitHub Actions.

- A user site lives in a repository named `username.github.io` and is served from `/`.
- A project site is served from `/repository-name/`.

The workflow sets `BASE_PATH` for those two cases. A local build stays relative, so `npm run build` can be opened from `dist` without a server prefix.

Push the branch when you want the workflow to run. This repository is not pushed for you.
