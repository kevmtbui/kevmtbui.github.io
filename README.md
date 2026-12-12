# Kevin Bui: portfolio

A one-page portfolio where my GitHub history plays as a shot map. Every commit is a made shot, and each repo shoots from its own spot on the floor.

**Live site: [kevmtbui.github.io](https://kevmtbui.github.io)**

| Desktop | Mobile |
| --- | --- |
| ![The shot map mid-run, next to the bio and project list](docs/desktop.jpg) | ![The site on a phone](docs/mobile.jpg) |

## How it works

- **The shot map is my real GitHub history.** A GitHub Action rebuilds the site every day and pulls the latest commits into `public/shots.json`, so the court stays current and the page never calls the GitHub API.
- **Repos form clusters.** Commits are grouped by repo, and the busiest repos get the biggest clusters. Positions are seeded by commit hash, so the same data always draws the same map. Hovering a dot highlights its repo and shows the commit message.
- **The court is drawn in SVG from real dimensions.** One small function projects feet (across, deep, up) into an isometric view, and the lines, hoop, dots and ball arcs all go through it.
- **The animation stays light.** One `requestAnimationFrame` loop moves a small pool of reused balls, so React doesn't re-render on every frame.
- **Accessible.** With `prefers-reduced-motion`, the finished map shows right away. The map has a text description, and links and buttons work from the keyboard.

## Tech stack

- [React](https://react.dev/) and [Vite](https://vite.dev/)
- Hand-drawn SVG and plain CSS
- GitHub Actions and GitHub Pages

## Project structure

```
├── index.html
├── public/
│   ├── shots.json              # commit history the court plays
│   └── Kevin-Bui-Resume.pdf
├── scripts/
│   └── fetch-shots.mjs         # builds shots.json from GitHub
├── src/
│   ├── App.jsx                 # page layout, links and project panel
│   ├── Court.jsx               # court drawing and shot animation
│   ├── shots.js                # turns commits into grouped shots
│   ├── content.js              # bio, links and projects: all the words
│   └── styles.css
└── .github/workflows/pages.yml
```

## Run locally

```bash
git clone https://github.com/kevmtbui/kevmtbui.github.io.git
cd kevmtbui.github.io
npm install
npm run dev
```

No `.env` file is needed.

To refresh the commit history locally, install the [GitHub CLI](https://cli.github.com/), sign in, and run:

```bash
npm run shots -- kevmtbui
```

The script keeps public repositories I own and skips forks.

## Deploy

[`pages.yml`](.github/workflows/pages.yml) builds the site and publishes it to GitHub Pages on every push to `master`, and once a day on a schedule. If fetching the latest commits fails, it uses the committed `shots.json`.

## Previous version

The first version was a Raptors arena with a rotating 3D locker room. It's tagged [`v1-arena`](https://github.com/kevmtbui/kevmtbui.github.io/tree/v1-arena).

## Credits

Fonts are [Big Shoulders Display](https://fonts.google.com/specimen/Big+Shoulders+Display), [Instrument Sans](https://fonts.google.com/specimen/Instrument+Sans) and [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono), from Google Fonts. The court is original artwork.
