import { useEffect, useMemo, useRef, useState } from "react";
import { buildChart, monthLabel, RIM } from "./shots.js";

// Feet to viewBox pixels: x runs along the baseline, y is depth, h is height.
const P = (x, y, h = 0) => [417 + 8.86 * (x - y), 5.04 * (x + y) - 9.5 * h];
const arc = (cx, cy, r, a, b, n = 48) => Array.from({ length: n + 1 }, (_, i) => {
  const t = ((a + ((b - a) * i) / n) * Math.PI) / 180;
  return [cx + r * Math.cos(t), cy + r * Math.sin(t)];
});
const T = (Math.acos(22 / 23.75) * 180) / Math.PI;
const line = (points) => points.map(([x, y, h = 0]) => P(x, y, h).map((n) => n.toFixed(2)).join(",")).join(" ");

const stroke = { fill: "none", stroke: "#a1a1a4", strokeWidth: 1.3 };
const THREE = [[3, 0], [3, 14], ...arc(25, 5.25, 23.75, 180 - T, T), [47, 14], [47, 0]];
const rimRing = (r, h) => arc(...RIM, r, 0, 360, 8).map(([x, y]) => P(x, y, h));
const NET_TOP = rimRing(0.75, 10);
const NET_LOW = rimRing(0.42, 8.3);
const NET = [3, 4, 5, 6, 7, 8, 1].flatMap((i) => [i + 1, i + 7].map((j) => [NET_TOP[i], NET_LOW[j % 8]]));

// Playback, in milliseconds.
const RUN = 13000;
const FLIGHT = 850;
const DROP = 110;
const FADE = 260;

// A point on the shot's arc: u is 0 on the floor spot and 1 at the rim.
function onArc([x, y], u) {
  const dist = Math.hypot(x - RIM[0], y - RIM[1]);
  const h = 10 * u + (5 + dist * 0.14) * 4 * u * (1 - u);
  return P(x + (RIM[0] - x) * u, y + (RIM[1] - y) * u, h);
}

// The dotted line from the floor spot up to wherever the ball is.
function trail(at, u) {
  const steps = Math.max(1, Math.ceil(u * 28));
  return Array.from({ length: steps + 1 }, (_, i) => onArc(at, (u * i) / steps).map((n) => n.toFixed(1)).join(",")).join(" ");
}

function Tip({ shot }) {
  const [x, y] = P(...shot.at);
  const message = shot.message.split("\n")[0];
  const first = `${shot.repo}: ${shot.count} ${shot.count === 1 ? "commit" : "commits"}`;
  const second = `${monthLabel(shot.date)}: ${message.length > 44 ? `${message.slice(0, 43)}…` : message}`;
  const w = Math.max(first.length, second.length) * 5.5 + 18;
  const bx = Math.max(4, Math.min(857 - w, x - w / 2));
  const by = y > 60 ? y - 46 : y + 12;
  return (
    <g pointerEvents="none" className="court-tip">
      <rect x={bx} y={by} width={w} height={34} fill="#000" stroke="#4a4a4d" />
      <text x={bx + 9} y={by + 14} fill="#f3f3f4">{first}</text>
      <text x={bx + 9} y={by + 26} fill="#9a9aa0">{second}</text>
    </g>
  );
}

export default function Court() {
  const [commits, setCommits] = useState([]);
  const [hover, setHover] = useState(null);
  const [run, setRun] = useState(0);
  const [done, setDone] = useState(false);
  const root = useRef(null);
  const marks = useRef([]);
  const balls = useRef([]);
  const trails = useRef([]);
  const madeRef = useRef(null);

  const shots = useMemo(() => buildChart(commits), [commits]);

  // Enough balls for every shot that can be in the air at once.
  const pool = Math.ceil(((FLIGHT + FADE) * shots.length) / RUN) + 1;

  useEffect(() => {
    const stop = new AbortController();
    fetch(`${import.meta.env.BASE_URL}shots.json`, { signal: stop.signal })
      .then((res) => (res.ok ? res.json() : { shots: [] }))
      .then((data) => setCommits(data.shots || []))
      .catch(() => { /* the court stays empty when the file cannot be read */ });
    return () => stop.abort();
  }, []);

  useEffect(() => {
    if (!shots.length) return undefined;
    const gap = RUN / shots.length;
    let frame = 0;
    let start = 0;
    let shown = 0;
    let landed = -1;

    // The floor dot appears as the ball leaves it; the count goes up as it drops in.
    const show = (upTo) => {
      for (; shown < upTo; shown += 1) marks.current[shown].style.visibility = "visible";
    };
    const land = (count) => {
      if (count === landed) return;
      landed = count;
      madeRef.current.textContent = count;
    };
    const clear = () => [...balls.current, ...trails.current].forEach((el) => { if (el) el.style.opacity = 0; });

    marks.current.forEach((el) => { if (el) el.style.visibility = "hidden"; });
    setDone(false);
    land(0);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      show(shots.length);
      land(shots.length);
      setDone(true);
      return undefined;
    }

    const tick = (now) => {
      if (!start) start = now;
      const t = now - start;
      const launched = Math.min(shots.length, Math.floor(t / gap) + 1);
      const first = Math.max(0, Math.ceil((t - FLIGHT - FADE) / gap));
      show(launched);
      land(Math.min(shots.length, Math.max(0, Math.floor((t - FLIGHT) / gap) + 1)));
      clear();
      for (let i = first; i < launched; i += 1) {
        const age = t - i * gap;
        const u = Math.min(1, age / FLIGHT);
        const path = trails.current[i % pool];
        path.setAttribute("points", trail(shots[i].at, u));
        path.style.opacity = age <= FLIGHT ? 0.7 : 0.7 * (1 - (age - FLIGHT) / FADE);
        if (age > FLIGHT + DROP) continue;
        // Through the net, then gone.
        const [x, y] = age <= FLIGHT ? onArc(shots[i].at, u) : P(...RIM, 10 - (1.7 * (age - FLIGHT)) / DROP);
        const ball = balls.current[i % pool];
        ball.setAttribute("cx", x.toFixed(1));
        ball.setAttribute("cy", y.toFixed(1));
        ball.style.opacity = 1;
      }
      if (first >= shots.length) { setDone(true); return; }
      frame = requestAnimationFrame(tick);
    };

    // On a phone the court starts below the fold, so wait until it is seen.
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      frame = requestAnimationFrame(tick);
    }, { threshold: 0.3 });
    seen.observe(root.current);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
      clear();
    };
  }, [shots, run, pool]);

  return (
    <figure className="court" ref={root}>
      <svg viewBox="0 0 861 378" role="img" aria-label={`Shot map of my GitHub history: ${shots.length} commits as made shots, grouped by repository.`}>
        <polygon points={line([[0, 0], [50, 0], [50, 47], [0, 47]])} {...stroke} fill="#0d0d0d" />
        <polyline points={line([[17, 0], [17, 19], [33, 19], [33, 0]])} {...stroke} />
        <polyline points={line(THREE)} {...stroke} />
        <polyline points={line(arc(25, 19, 6, 0, 180))} {...stroke} />
        <polyline points={line(arc(25, 19, 6, 180, 360))} {...stroke} strokeDasharray="9 7" />
        <polyline points={line(arc(...RIM, 4, 0, 180))} {...stroke} />
        <polyline points={line(arc(...RIM, 0.75, 0, 360))} {...stroke} />
        <polyline points={line(arc(25, 47, 6, 180, 360))} {...stroke} />
        <polyline points={line(arc(25, 47, 2, 180, 360))} {...stroke} />
        <polyline points={line([[0, 28], [3, 28]])} {...stroke} />
        <polyline points={line([[50, 28], [47, 28]])} {...stroke} />

        {shots.map((shot, i) => {
          const [x, y] = P(...shot.at);
          return (
            <g
              key={shot.id}
              ref={(el) => { marks.current[i] = el; }}
              style={{ visibility: "hidden" }}
              opacity={hover && hover.repo !== shot.repo ? 0.3 : 1}
              onPointerEnter={() => setHover(shot)}
              onPointerLeave={() => setHover(null)}
            >
              <ellipse cx={x} cy={y} rx={8} ry={6} fill="transparent" />
              <ellipse cx={x} cy={y} rx={4.6} ry={2.9} fill="#ce1141" />
            </g>
          );
        })}

        <polygon points={line([[24.7, -3, 0], [24.7, -3, 11.4], [24.7, 4, 11.4], [24.7, 4, 10.7], [25.5, -3, 10.7], [25.5, -3, 0]])} {...stroke} fill="#000" />
        <polygon points={line([[22, 4, 9], [28, 4, 9], [28, 4, 12.5], [22, 4, 12.5]])} {...stroke} fill="#0d0d0d" />
        <polygon points={line([[24, 4, 10], [26, 4, 10], [26, 4, 11.5], [24, 4, 11.5]])} {...stroke} />
        {Array.from({ length: pool }, (_, i) => (
          <polyline
            key={i}
            ref={(el) => { trails.current[i] = el; }}
            fill="none"
            stroke="#f3f3f4"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeDasharray="0.1 5"
            style={{ opacity: 0 }}
            pointerEvents="none"
          />
        ))}
        {Array.from({ length: pool }, (_, i) => (
          <circle key={i} ref={(el) => { balls.current[i] = el; }} r={4.5} fill="#753bbd" style={{ opacity: 0 }} pointerEvents="none" />
        ))}
        <polyline points={line(arc(...RIM, 0.75, 0, 360).map(([x, y]) => [x, y, 10]))} {...stroke} />
        {NET.map(([a, b], i) => (
          <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} {...stroke} strokeWidth={0.7} />
        ))}
        {hover ? <Tip shot={hover} /> : null}
      </svg>
      <figcaption className="court-caption" style={{ visibility: shots.length ? "visible" : "hidden" }}>
        <span><i className="key-made" /><b ref={madeRef}>0</b> commits made</span>
        <span className="court-when">
          {done ? <button type="button" onClick={() => setRun((n) => n + 1)}>Replay</button> : null}
        </span>
      </figcaption>
    </figure>
  );
}
