import { useEffect, useId, useState } from "react";
import Court from "./Court.jsx";
import { profile, projects } from "./content.js";

const LINKS = [
  { href: `mailto:${profile.email}`, label: "Email" },
  { href: profile.linkedin, label: "LinkedIn", external: true },
  { href: profile.github, label: "GitHub", external: true },
];

const Dot = () => <span className="dot" aria-hidden="true"> • </span>;

function CopyEmail() {
  const [note, setNote] = useState("");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setNote("Copied");
    } catch {
      setNote("Couldn't copy");
    }
    setTimeout(() => setNote(""), 2000);
  };
  return (
    <p className="email">
      <button type="button" onClick={copy} title="Click to copy" aria-label={`Copy ${profile.email}`}>{profile.email}</button>
      <span className="email-note" aria-hidden="true">{note}</span>
      <span className="visually-hidden" role="status">{note}</span>
    </p>
  );
}

function RepoLink({ href }) {
  return (
    <><Dot /><a className="row-repo" href={href}>
      Repo →
    </a></>
  );
}

function NameButton({ project, onOpen, aside }) {
  return (
    <button type="button" className="row-open" onClick={() => onOpen(project)}>
      <span className="row-name">{project.name}</span>
      {aside ? <span className="aside">{aside}</span> : null}
    </button>
  );
}

function SimpleRow({ project, onOpen, aside }) {
  return (
    <article className="row">
      <NameButton project={project} onOpen={onOpen} aside={aside} />
      <p className="row-meta">
        {project.blurb}
        <RepoLink href={project.repo} />
      </p>
    </article>
  );
}

function DetailRow({ project, onOpen, className }) {
  return (
    <article className={className ? `row ${className}` : "row"}>
      <NameButton project={project} onOpen={onOpen} />
      <p className="row-meta">{project.blurb}</p>
      <p className="row-meta">
        {project.tech.slice(0, 5).join(", ")}
        <RepoLink href={project.repo} />
      </p>
    </article>
  );
}

export default function App() {
  const [open, setOpen] = useState(null);
  const titleId = useId();
  const featured = projects.find((p) => p.featured);
  const simple = projects.filter((p) => !p.featured && !p.note);
  const note = projects.find((p) => p.note);

  useEffect(() => {
    const dialog = document.getElementById("project-drawer");
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <div className="board">
      <a className="skip" href="#work">Skip to work</a>
      <nav className="rail" aria-label="Contact links">
        <a className="mark" href="#top">K.B.</a>
        <div className="rail-links">
          {LINKS.map((item, index) => (
            <span className="rail-slot" key={item.label}>
              {index > 0 ? <span className="rail-dot" aria-hidden="true">•</span> : null}
              <a
                href={item.href}
                {...(item.external ? { target: "_blank", rel: "noreferrer" } : {})}
              >
                {item.label}
              </a>
            </span>
          ))}
        </div>
      </nav>

      <div className="main">
        <header className="hero" id="top">
            <h1>{profile.name}</h1>
            <p className="school">{profile.school}</p>
            <CopyEmail />
            <p className="bio">{profile.bio}</p>
            <a className="cta" href={`${import.meta.env.BASE_URL}${profile.resume}`} target="_blank" rel="noreferrer">View resume →</a>
            <p className="status">{profile.status.split(" • ").map((part, i) => <span key={part}>{i > 0 ? <Dot /> : null}{part}</span>)}</p>
        </header>

        <div className="stack">
        <section id="court" aria-label="Commit court">
          <Court />
        </section>

        <section className="ledger" id="work" aria-labelledby="work-title">
          <h2 id="work-title" className="visually-hidden">Work</h2>
          <DetailRow project={featured} onOpen={setOpen} className="featured" />
          {simple.map((project) => (
            <SimpleRow
              key={project.name}
              project={project}
              onOpen={setOpen}
              aside={project.name === "GrowFolio" ? " // Hackathon project" : null}
            />
          ))}
          <article className="note">
            <NameButton project={note} onOpen={setOpen} aside=" // Built on committed court telemetry" />
            <RepoLink href={note.repo} />
          </article>
        </section>

        <footer className="contact" id="contact">
          <a href={`mailto:${profile.email}`}>Email</a>
          <Dot />
          <a href={profile.github}>GitHub</a>
          <Dot />
          <a href={profile.linkedin}>LinkedIn</a>
          <Dot />
          <span>{profile.place}</span>
        </footer>
        </div>
      </div>

      <dialog
        id="project-drawer"
        className="drawer"
        aria-labelledby={titleId}
        onClose={() => setOpen(null)}
      >
        {open && (
          <>
            <header className="drawer-head">
              <h2 id={titleId}>{open.name}</h2>
              <button type="button" className="drawer-close" onClick={() => setOpen(null)}>Close</button>
            </header>
            <p>{open.blurb}</p>
            <ul className="tags">
              {open.tech.map((tag) => <li key={tag}>{tag}</li>)}
            </ul>
            <p className="drawer-links">
              <a href={open.repo}>Repository</a>
              {open.live && <a href={open.live}>Live site</a>}
            </p>
          </>
        )}
      </dialog>
    </div>
  );
}
