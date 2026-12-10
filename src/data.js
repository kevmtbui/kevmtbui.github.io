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
    number: "4",
    player: "Barnes",
    name: "NBA Projection Engine",
    blurb:
      "A daily Python pipeline that simulates each night's NBA games 10,000 times to project player minutes and box scores.",
    repo: "https://github.com/kevmtbui/nba-projection-model",
    starters: ["Python", "SQL", "DuckDB"],
    role: ["Polars", "pytest", "Parquet"],
    bench: ["launchd", "Discord webhooks", "The Odds API"],
  },
  {
    number: "7",
    player: "Lowry",
    name: "MockMate",
    blurb: "A mock-interview app that reads your resume, asks tailored questions out loud, and grades your answers.",
    repo: "https://github.com/kevmtbui/MockMate",
    starters: ["React", "FastAPI", "PostgreSQL"],
    role: ["Gemini API", "Pydantic", "JWT auth"],
    bench: ["SQLite", "Google Cloud Text-to-Speech"],
  },
  {
    number: "10",
    player: "DeRozan",
    name: "GrowFolio",
    blurb:
      "A Chrome extension, built at a hackathon, that ranks a few stocks a day with an LSTM and explains each pick with Gemini.",
    repo: "https://github.com/kevmtbui/Growfolio",
    starters: ["Python", "PyTorch", "FastAPI"],
    role: ["Gemini API", "Chrome Extensions"],
    bench: ["Yahoo Finance", "Alpha Vantage"],
  },
  {
    number: "2",
    player: "Leonard",
    name: "DeProductify",
    blurb: "A hackathon app that watches your screen and disguises how hard you're working.",
    repo: "https://github.com/kevmtbui/DeProductify",
    starters: ["Python", "OpenCV"],
    role: ["Tesseract OCR", "Gemini API"],
    bench: ["mss", "pygetwindow"],
  },
  {
    number: "15",
    player: "Carter",
    name: "Portable Pi Photobooth",
    blurb: "A Raspberry Pi photobooth that shoots a four-photo strip and prints it on a thermal printer.",
    repo: "https://github.com/kevmtbui/portable-pi-photobooth",
    starters: ["Python", "Raspberry Pi"],
    role: ["picamera2", "Pillow", "NumPy"],
    bench: ["pygame", "RPi.GPIO", "python-escpos"],
  },
  {
    number: "9",
    player: "Barrett",
    name: "Pixel Runner",
    blurb: "A 2D platformer in Unity with enemies, spike traps, coins, ladders, and multiple levels.",
    repo: "https://github.com/kevmtbui/Pixel-Runner",
    starters: ["C#", "Unity"],
    role: [],
    bench: [],
  },
];
