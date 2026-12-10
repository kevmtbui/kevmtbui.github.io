// Words on the site. Dates and claims are only the ones written down.

export const profile = {
  name: "Kevin Bui",
  role: "I study math at the University of Toronto and I'm looking for a software engineering internship.",
  email: "kevin.bui061@gmail.com",
  phone: "647-904-5439",
  phoneHref: "tel:+16479045439",
  github: "https://github.com/kevmtbui",
  githubUser: "kevmtbui",
  linkedin: "https://www.linkedin.com/in/kmtbui",
};

export const projects = [
  {
    number: "4",
    player: "Scottie Barnes",
    name: "NBA Projection Engine",
    blurb:
      "A daily Python pipeline that simulates each night's NBA games 10,000 times to project player minutes and box scores.",
    repo: "https://github.com/kevmtbui/nba-projection-model",
  },
  {
    number: "7",
    player: "Kyle Lowry",
    name: "MockMate",
    blurb: "A mock-interview app that reads your resume, asks tailored questions out loud, and grades your answers.",
    repo: "https://github.com/kevmtbui/MockMate",
  },
  {
    number: "10",
    player: "DeMar DeRozan",
    name: "GrowFolio",
    blurb:
      "A Chrome extension, built at a hackathon, that ranks a few stocks a day with an LSTM and explains each pick with Gemini.",
    repo: "https://github.com/kevmtbui/Growfolio",
  },
  {
    number: "2",
    player: "Kawhi Leonard",
    name: "DeProductify",
    blurb: "A hackathon app that watches your screen and disguises how hard you're working.",
    repo: "https://github.com/kevmtbui/DeProductify",
  },
  {
    number: "15",
    player: "Vince Carter",
    name: "Portable Pi Photobooth",
    blurb: "A Raspberry Pi photobooth that shoots a four-photo strip and prints it on a thermal printer.",
    repo: "https://github.com/kevmtbui/portable-pi-photobooth",
  },
  {
    number: "9",
    player: "RJ Barrett",
    name: "Pixel Runner",
    blurb: "A 2D platformer in Unity with enemies, spike traps, coins, ladders, and multiple levels.",
    repo: "https://github.com/kevmtbui/Pixel-Runner",
  },
];

export const skills = [
  {
    label: "Starters",
    tier: "starters",
    items: [
      {
        name: "Python",
        used: "NBA Projection Engine, MockMate, GrowFolio, DeProductify, Portable Pi Photobooth",
      },
      { name: "C++", used: "Formula Racing" },
      { name: "JavaScript", used: "MockMate, GrowFolio, WinMagic" },
      { name: "SQL", used: "NBA Projection Engine, MockMate" },
      { name: "C#", used: "Pixel Runner" },
    ],
  },
  {
    label: "Role players",
    tier: "roles",
    items: [
      { name: "React", used: "MockMate, WinMagic" },
      { name: "FastAPI", used: "MockMate, GrowFolio" },
      { name: "PostgreSQL", used: "MockMate" },
      { name: "PyTorch", used: "GrowFolio" },
      { name: "DuckDB", used: "NBA Projection Engine" },
      { name: "Polars", used: "NBA Projection Engine" },
      { name: "pytest", used: "NBA Projection Engine" },
    ],
  },
  {
    label: "Bench",
    tier: "bench",
    items: [
      { name: "ROS2" },
      { name: "Unity" },
      { name: "OpenCV" },
      { name: "Git" },
      { name: "Docker" },
      { name: "Gemini API" },
      { name: "Raspberry Pi" },
    ],
  },
];
