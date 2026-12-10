// Words on the site. Dates and claims are only the ones written down.

export const profile = {
  name: "Kevin Bui",
  role: "I study math at the University of Toronto and I'm looking for a software engineering internship.",
  email: "kevin.bui061@gmail.com",
  github: "https://github.com/kevmtbui",
  githubUser: "kevmtbui",
  linkedin: "https://www.linkedin.com/in/kmtbui",
};

export const projects = [
  {
    player: "Barnes",
    name: "NBA Projection Engine",
    image: "/projects/nba-projection-engine.svg",
    blurb:
      "A daily Python pipeline that simulates each night's NBA games 10,000 times to project player minutes and box scores.",
    repo: "https://github.com/kevmtbui/nba-projection-model",
    starters: ["Python", "SQL", "DuckDB"],
    role: ["Polars", "pytest", "Parquet"],
    bench: ["launchd", "Discord webhooks", "The Odds API"],
  },
  {
    player: "Lowry",
    name: "MockMate",
    image: "/projects/mockmate.svg",
    blurb: "A mock-interview app that reads your resume, asks tailored questions out loud, and grades your answers.",
    repo: "https://github.com/kevmtbui/MockMate",
    starters: ["React", "FastAPI", "PostgreSQL"],
    role: ["Gemini API", "Pydantic", "JWT auth"],
    bench: ["SQLite", "Google Cloud Text-to-Speech"],
  },
  {
    player: "DeRozan",
    name: "GrowFolio",
    image: "/projects/growfolio.svg",
    blurb:
      "A Chrome extension, built at a hackathon, that ranks a few stocks a day with an LSTM and explains each pick with Gemini.",
    repo: "https://github.com/kevmtbui/Growfolio",
    starters: ["Python", "PyTorch", "FastAPI"],
    role: ["Gemini API", "Chrome Extensions"],
    bench: ["Yahoo Finance", "Alpha Vantage"],
  },
  {
    player: "Leonard",
    name: "DeProductify",
    image: "/projects/deproductify.svg",
    blurb: "A hackathon app that watches your screen and disguises how hard you're working.",
    repo: "https://github.com/kevmtbui/DeProductify",
    starters: ["Python", "OpenCV"],
    role: ["Tesseract OCR", "Gemini API"],
    bench: ["mss", "pygetwindow"],
  },
  {
    player: "Carter",
    name: "Portable Pi Photobooth",
    image: "/projects/portable-pi-photobooth.svg",
    blurb: "A Raspberry Pi photobooth that shoots a four-photo strip and prints it on a thermal printer.",
    repo: "https://github.com/kevmtbui/portable-pi-photobooth",
    starters: ["Python", "Raspberry Pi"],
    role: ["picamera2", "Pillow", "NumPy"],
    bench: ["pygame", "RPi.GPIO", "python-escpos"],
  },
  {
    player: "Barrett",
    name: "Pixel Runner",
    image: "/projects/pixel-runner.svg",
    blurb: "A 2D platformer in Unity with enemies, spike traps, coins, ladders, and multiple levels.",
    repo: "https://github.com/kevmtbui/Pixel-Runner",
    starters: ["C#", "Unity"],
    role: ["Unity Input System", "Cinemachine", "Tilemap"],
    bench: ["TextMesh Pro", "Animator"],
  },
  {
    player: "Siakam",
    name: "This Portfolio",
    image: "/projects/portfolio.svg",
    blurb:
      "This site. My GitHub commits play as shots on the court, and a GitHub Action refreshes them every day.",
    repo: "https://github.com/kevmtbui/kevmtbui.github.io",
    starters: ["JavaScript", "GSAP", "Vite"],
    role: ["ScrollTrigger", "Lenis", "SVG"],
    bench: ["GitHub Actions", "GitHub Pages"],
  },
];
