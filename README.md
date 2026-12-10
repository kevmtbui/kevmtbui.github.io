# Kevin Bui: portfolio

A one-page portfolio set in a Raptors-red basketball arena. My commit history plays as shots on the court, and my projects hang in a rotating locker room.

**Live site: [kevmtbui.github.io](https://kevmtbui.github.io)**

| Desktop | Mobile |
| --- | --- |
| ![The court, with every commit plotted as a shot](docs/desktop-court.jpg) | ![The court on a phone](docs/mobile-court.jpg) |
| ![The locker room with MockMate lit](docs/desktop-lockers.jpg) | ![The locker room on a phone](docs/mobile-lockers.jpg) |

## Design and engineering highlights

- **The court is my real GitHub history.** Each commit is a made shot, and each calendar month with no commits is a miss. A GitHub Action rebuilds the site every day and pulls the latest commits into `public/shots.json`, so the court stays current while the page itself never calls the GitHub API. As the shots fall, the date in the hero rolls forward through every day.
- **Ball physics on a fixed budget.** The shots are scheduled once, when the page loads. A pool of 40 SVG ball nodes is reused, and a node is claimed only on the frame its shot launches. However busy a month was, balls never pop in or vanish. Made shots drop behind the net, then bounce away.
- **A 3D locker room in plain CSS.** The lockers sit on a revolving drum built from `perspective` and `rotateY`, and it turns as you scroll (GSAP ScrollTrigger and Lenis). The room stays dark, and an overhead light fades in on the locker in front. Snapping starts about 90 ms after you stop scrolling.
- **Performance first.** Animations move only `transform` and `opacity`, with no blur or `filter` effects. The court, hoop and lockers are drawn once as SVG and CSS gradients.
- **Accessible.** The lockers turn with the arrow keys, and the shot markers can be focused and stepped through with the keyboard. Hidden project text is `inert`. With `prefers-reduced-motion`, the court shows its final state and the lockers become a plain list.

## Tech stack

- **Build:** [Vite](https://vite.dev/)
- **Code:** vanilla JavaScript (ES modules), no framework
- **Motion:** [GSAP](https://gsap.com/) with ScrollTrigger, and [Lenis](https://lenis.darkroom.engineering/) for smooth scrolling
- **Graphics:** hand-built SVG and CSS
- **Hosting:** GitHub Pages, deployed by GitHub Actions

## Project structure

```
├── index.html
├── public/
│   ├── shots.json          # commit history the court plays
│   └── projects/           # locker screen illustrations (7 projects)
├── scripts/
│   └── fetch-shots.mjs     # builds shots.json from GitHub
├── src/
│   ├── main.js             # mounts the page
│   ├── data.js             # profile and projects: all the words
│   ├── court.js            # shot playback, stats and rolling date
│   ├── court/              # court geometry, drawing, shot paths, schedule
│   ├── locker-room.js      # 3D drum, lighting and snapping
│   ├── scroll.js           # Lenis, section transitions, contact
│   ├── chrome.js           # header and nav
│   └── style.css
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

The live site refreshes its commit history every day on its own. To refresh it locally, install the [GitHub CLI](https://cli.github.com/) and sign in. Then run:

```bash
npm run shots -- kevmtbui
```

The script keeps public repositories I own and skips forks.

To change the text or projects, edit [`src/data.js`](src/data.js).

## Deploy

[`pages.yml`](.github/workflows/pages.yml) builds the site and publishes it to GitHub Pages on every push to `master`, and once a day on a schedule. Before each build, it fetches the latest commits. If that fetch fails, it falls back to the committed `shots.json`.

## Credits

- **Fonts:** [Barlow Condensed](https://fonts.google.com/specimen/Barlow+Condensed) and [Public Sans](https://fonts.google.com/specimen/Public+Sans), from Google Fonts.
- **Artwork:** the court, lockers and project illustrations are original. No team logos are used.
