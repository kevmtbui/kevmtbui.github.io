# Kevin Bui

My portfolio, live at **https://kevmtbui.github.io**.

One page, three parts:

- **The court.** Every GitHub commit I've made is a made shot. A month with no commits is a miss. The date rolls forward as the shots fall.
- **The locker room.** A turning closet of six project lockers. The one in front lights up, with its tools and a link to the code.
- **Contact.**

Built with Vite, vanilla JavaScript and GSAP.

## Run it locally

Install dependencies, then start the dev server.

```bash
npm install
npm run dev
```

## Change the words

Edit [`src/data.js`](src/data.js).

- `profile` is the name and the contact links.
- `projects` is the locker room. `number` is the locker number, `image` is the picture on the locker's screen (in `public/projects/`), and `starters`, `role` and `bench` fill the Core, Supporting and Extras rows.

## Refresh the shots

The court reads [`public/shots.json`](public/shots.json). It does not call GitHub when someone opens the page.

The file holds the public commits from `kevmtbui`, plus `repoCount` and `languages`. To refresh it, install the [GitHub CLI](https://cli.github.com/), sign in, and run:

```bash
gh auth login
npm run shots -- kevmtbui
```

The script keeps public repositories you own, skips forks, and writes every commit you authored. `repoCount` includes repositories with no matching commits. `languages` is the primary language of each repository after ShaderLab and HLSL are counted as C# and tooling languages are left out.

## Publish on GitHub Pages

The workflow in [`.github/workflows/pages.yml`](.github/workflows/pages.yml) builds the site and deploys the `dist` folder. It runs on a push to `master` or `main`.

In the repository settings, set Pages to deploy from GitHub Actions.

- A user site lives in a repository named `username.github.io` and is served from `/`.
- A project site is served from `/repository-name/`.

The workflow sets `BASE_PATH` for those two cases. A local build stays relative, so `npm run build` can be opened from `dist` without a server prefix.
