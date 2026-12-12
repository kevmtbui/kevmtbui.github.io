export const profile = {
  name: "Kevin Bui",
  school: "Math at the University of Toronto",
  bio: "I'm just a guy who likes to code and always has a few hobbies going. Basketball is the big one, and I'm a Raptors fan. I also boulder, lift and cook. Right now I'm looking for a software engineering internship.",
  status: "TORONTO, ON • DEV_LOG • 2026",
  place: "Toronto, ON",
  email: "kevin.bui061@gmail.com",
  resume: "Kevin-Bui-Resume.pdf",
  github: "https://github.com/kevmtbui",
  linkedin: "https://www.linkedin.com/in/kmtbui",
};

export const projects = [
  {
    name: "NBA Projection Engine",
    blurb: "A daily Python pipeline that simulates each night's NBA games 10,000 times to project player minutes and box scores.",
    repo: "https://github.com/kevmtbui/nba-projection-model",
    tech: ["Python", "SQL", "DuckDB", "Polars", "pytest", "Parquet", "launchd", "Discord webhooks", "The Odds API"],
    featured: true,
  },
  {
    name: "MockMate",
    blurb: "A mock-interview app that reads your resume, asks tailored questions out loud, and grades your answers.",
    repo: "https://github.com/kevmtbui/MockMate",
    tech: ["React", "FastAPI", "PostgreSQL", "Gemini API", "Pydantic", "JWT auth", "SQLite", "Google Cloud Text-to-Speech"],
  },
  {
    name: "GrowFolio",
    blurb: "A Chrome extension, built at a hackathon, that ranks a few stocks a day with an LSTM and explains each pick with Gemini.",
    repo: "https://github.com/kevmtbui/Growfolio",
    tech: ["Python", "PyTorch", "FastAPI", "Gemini API", "Chrome Extensions", "Yahoo Finance", "Alpha Vantage"],
  },
  {
    name: "DeProductify",
    blurb: "A hackathon app that watches your screen and disguises how hard you're working.",
    repo: "https://github.com/kevmtbui/DeProductify",
    tech: ["Python", "OpenCV", "Tesseract OCR", "Gemini API", "mss", "pygetwindow"],
  },
  {
    name: "Pixel Runner",
    blurb: "A 2D platformer in Unity with enemies, spike traps, coins, ladders, and multiple levels.",
    repo: "https://github.com/kevmtbui/Pixel-Runner",
    tech: ["C#", "Unity", "Unity Input System", "Cinemachine", "Tilemap", "TextMesh Pro", "Animator"],
  },
  {
    name: "Portable Pi Photobooth",
    blurb: "A Raspberry Pi photobooth that shoots a four-photo strip and prints it on a thermal printer.",
    repo: "https://github.com/kevmtbui/portable-pi-photobooth",
    tech: ["Python", "Raspberry Pi", "picamera2", "Pillow", "NumPy", "pygame", "RPi.GPIO", "python-escpos"],
  },
  {
    name: "This Portfolio",
    blurb: "This site. GitHub commits play as shots on a basketball court, and a GitHub Action refreshes them every day.",
    repo: "https://github.com/kevmtbui/kevmtbui.github.io",
    live: "https://kevmtbui.github.io",
    tech: ["React", "Vite", "SVG", "JavaScript", "GitHub Actions", "GitHub Pages"],
    note: true,
  },
];
