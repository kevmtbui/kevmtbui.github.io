// Words on the site. They follow the 2026 software engineering resume.

export const profile = {
  name: "Kevin Bui",
  role: "Toronto, Ontario",
  note: "Mathematics student at the University of Toronto, seeking a software engineering internship.",
  email: "kevin.bui061@gmail.com",
  phone: "647-904-5439",
  phoneHref: "tel:+16479045439",
  github: "https://github.com/kevmtbui",
  githubUser: "kevmtbui",
  linkedin: "https://www.linkedin.com/in/kmtbui",
};

export const skills = [
  { skill: "Python", level: "Proficient", where: "NBA Projection Engine" },
  { skill: "C++", level: "Proficient", where: "Formula Racing" },
  { skill: "JavaScript", level: "Proficient", where: "MockMate" },
  { skill: "SQL", level: "Proficient", where: "NBA Projection Engine" },
  { skill: "C#", level: "Prior experience", where: "Not tied to one project on this page" },
  { skill: "HTML and CSS", level: "Prior experience", where: "WinMagic" },
  {
    skill: "FastAPI, React, Polars, DuckDB, PostgreSQL, OpenCV, PyTorch, Flask, Pydantic",
    level: "Libraries",
    where: "The project lockers",
  },
  {
    skill: "ROS2, Git, pytest, Linux, Docker, Cloudflare, Render, Unity, Vite",
    level: "Tools",
    where: "Formula Racing and the projects",
  },
];

export const lockers = [
  {
    number: "4",
    name: "Kevin Bui",
    front:
      "Mathematics student at the University of Toronto, expected to finish a Bachelor of Science in May 2028.",
    about: true,
    coursework:
      "Relevant coursework covers data structures and algorithms, linear algebra, and mathematical reasoning for computer science.",
    offCourt:
      "Away from the keyboard I watch basketball, play League of Legends, and keep coming back to Sekiro, God of War, and Cuphead.",
  },
  {
    number: "7",
    name: "Formula Racing",
    front:
      "Driverless control member at the University of Toronto Formula Racing team since September 2025.",
    where: "Formula Racing Design Team, University of Toronto. September 2025 to the present.",
    points: [
      "Cut cross-track error 10 to 15 percent across more than 100 ROS2 simulation runs by extending the team's existing C++ controller to support 4WD, with guidance from team leads.",
      "Implemented a variable-rate control loop, from 60 to 120 Hz, with spline-reuse logic, lowering latency 25 to 30 percent through sharp turns and speed transitions in ROS2 simulation.",
      "Isolated stale spline publishes with path-planning teammates through telemetry logging and timing diagnostics, then reduced heading oscillation and micro-corrections in simulation with timestamp validation and a callback queue.",
    ],
    stack: "The work is in C++ and ROS2.",
  },
  {
    number: "8",
    name: "WinMagic",
    front:
      "Front-end development intern at WinMagic from November 2022 to April 2023.",
    where: "WinMagic. November 2022 to April 2023.",
    points: [
      "Replaced scattered check-ins and informal notes with a single React dashboard for assigning, filtering, and tracking weekly deliverables, used by more than 25 employees and integrated with the backend team's existing REST APIs.",
      "Built 10 to 12 reusable, accessible UI components and shared React hooks and context providers so forms, modals, tables, and task views reused one implementation, refined through code reviews with designers and senior engineers.",
      "Lowered average daily support tickets 5 percent month over month by resolving more than 15 UI bugs from internal QA and end users.",
    ],
    stack: "The work is in React, JavaScript, and HTML and CSS.",
  },
  {
    number: "11",
    name: "NBA Projection Engine",
    front:
      "Python and SQL pipeline for NBA minutes and box scores, started in October 2026.",
    where: "October 2026 to the present.",
    points: [
      "Built an end-to-end ETL pipeline that lands 2023 to 2026 NBA play-by-play and box-score data, from the nba api and pbpstats, into hive-partitioned Parquet, updated daily and queried with DuckDB SQL and Polars.",
      "Built a leakage-safe feature pipeline and a seeded Monte Carlo simulator that models pre-tip pace, rest, travel, and injuries to allocate player minutes and box scores under blowout caps, foul attrition, and usage shifts.",
      "Automated 4 daily macOS launchd jobs that pull live odds from The Odds API, price de-vigged expected value with fractional Kelly sizing, re-check late injury scratches, and push delta-only Discord alerts.",
      "Tested the pipeline and projection math with 235 pytest unit and integration tests at 85 percent line coverage, and forward-tests every pick on an idempotent Parquet ledger graded daily against box scores and closing line value.",
    ],
    stack: "The stack is Python, SQL, pytest, Polars, and DuckDB.",
    links: [{ label: "Repository", href: "https://github.com/kevmtbui/nba-projection-model" }],
  },
  {
    number: "22",
    name: "MockMate",
    front:
      "Full-stack mock-interview platform used by more than 40 people, built from August to September 2025.",
    where: "August 2025 to September 2025. Sole developer.",
    points: [
      "Built a full-stack mock-interview platform that parses uploaded PDF resumes, generates tailored technical questions with Gemini, and grades answers against structured rubrics.",
      "Designed the PostgreSQL schema and FastAPI endpoints, with JWT auth and Pydantic validation, for users and interview transcripts, and used SQLite for local development.",
      "Cut a multi-second freeze between interview questions to a near-instant change by decoupling React state transitions from blocking transcript-save and question-generation calls.",
      "Enforced Pydantic schema validation on Gemini responses with automatic retries and fallback defaults, so malformed model output no longer crashed a session mid-interview.",
    ],
    stack: "The stack is React, FastAPI, PostgreSQL, and Gemini.",
    links: [{ label: "Repository", href: "https://github.com/kevmtbui/MockMate" }],
  },
  {
    number: "33",
    name: "GrowFolio",
    front:
      "Hackathon stock pipeline that ranks a few tickers a day, built with three teammates in October 2025.",
    where: "October 2025. Four people, 24 hours.",
    points: [
      "Co-built a Python time-series pipeline that turns Yahoo Finance and Alpha Vantage data into MA20, MA50, and RSI features for an LSTM model ranking 3 to 5 tickers daily.",
      "Owned the FastAPI inference backend, which serves confidence and volatility scores with Gemini explanations to a browser extension, so a person can ask once instead of tracking a spreadsheet by hand.",
    ],
    stack: "The stack is Python, FastAPI, PyTorch, and Gemini.",
    links: [{ label: "Repository", href: "https://github.com/kevmtbui/Growfolio" }],
  },
  {
    number: "44",
    name: "DeProductify",
    front:
      "Screen-capture pipeline from an eight-hour hackathon in October 2025, built with one teammate.",
    where: "October 2025. Two people, 8 hours.",
    points: [
      "Built the screen-capture pipeline with mss, OpenCV, and Tesseract OCR, classifying windows with local heuristics and a Gemini fallback that checks its own answers for consistency.",
    ],
    stack: "The stack is Python, OpenCV, Tesseract OCR, and Gemini.",
    links: [{ label: "Repository", href: "https://github.com/kevmtbui/DeProductify" }],
  },
];
