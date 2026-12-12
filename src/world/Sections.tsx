import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowLeft,
  GraduationCap,
  BriefcaseBusiness,
  Radio,
  BookOpen,
} from "lucide-react";
import { projects } from "./projects";
import { techStack } from "./tech";
import Contact from "@/components/Contact";
import { names } from "./places";

export function Resume() {
  return (
    <a
      className="resume"
      href="/Aritra-Resume-2026.pdf"
      target="_blank"
      rel="noreferrer"
    >
      Résumé <ArrowUpRight size={18} />
    </a>
  );
}

function Projects() {
  const [filter, setFilter] = useState("All");
  const [selected, select] = useState<number>();
  const project = projects.find((p) => p.id === selected);
  if (project)
    return (
      <>
        <button className="back" onClick={() => select(undefined)}>
          <ArrowLeft size={16} /> All projects
        </button>
        <img className="cover" src={project.image} alt={project.imageAlt} />
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        <div className="links">
          {Object.entries(project.links).map(([label, href]) => (
            <a href={href} key={label} target="_blank" rel="noreferrer">
              {label === "repo"
                ? "GitHub"
                : label === "devpost"
                  ? "Devpost"
                  : label}{" "}
              <ArrowUpRight size={16} />
            </a>
          ))}
        </div>
        <h4>Impact</h4>
        <p>{project.impact}</p>
        <h4>How it works</h4>
        <ul>
          {project.highlights.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <div className="tags">
          {project.tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
      </>
    );
  return (
    <>
      <div className="filters">
        {["All", "AI", "Systems", "Data", "Viz", "HCI"].map((c) => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            aria-pressed={filter === c}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="rows">
        {projects
          .filter((p) => filter === "All" || filter === p.category)
          .sort((a, b) => b.id - a.id)
          .map((p) => (
            <button
              className="project"
              key={p.id}
              onClick={(e) => {
                select(p.id);
                e.currentTarget.closest(".scroll")?.scrollTo(0, 0);
              }}
            >
              <span>
                <b>{p.title.split(" - ")[0]}</b>
                <small>{p.title.split(" - ")[1] || p.subtitle}</small>
              </span>
              <ArrowRight size={20} />
            </button>
          ))}
      </div>
    </>
  );
}

function Experience() {
  return (
    <>
      <h4>
        <BriefcaseBusiness />
        Engineering
      </h4>
      <div className="rows">
        <div>
          <b>xAI</b>Software Engineer
        </div>
        <div>
          <b>Apple</b>Machine Learning Engineering Intern
        </div>
        <div>
          <b>Siemens</b>Software Engineering Intern
          <p>
            Built Python and SQL tools for bulk Snowflake edits and an Azure
            chatbot for SAP support.
          </p>
        </div>
      </div>
      <h4>
        <BookOpen />
        Research
      </h4>
      <div className="rows">
        <div>
          <b>Computing Education Research Group</b>Head Researcher · Georgia
          Tech
          <p>
            I built a study tool inside Canvas and trained a grading model that
            matched instructors on over 85% of free responses.
          </p>
        </div>
        <div>
          <b>ITS &amp; CAV Lab</b>Undergraduate Researcher · Georgia Tech
          <p>
            I turned over 100 million vehicle messages into dashboards for first
            responders, cutting decision time by 30%.
          </p>
        </div>
        <div>
          <b>NVIDIA AI Makerspace Nexus</b>Project Manager &amp; Data Science
          Lead
          <p>
            I helped build ChatGT, a private, on-device study assistant used by
            5,000+ students.
          </p>
        </div>
      </div>
      <h4>
        <GraduationCap />
        Education
      </h4>
      <div className="rows">
        <div>
          <b>Georgia Tech · MS Computer Science</b>Machine learning · 2025–2027
        </div>
        <div>
          <b>Georgia Tech · BS Computer Science</b>AI and human-computer
          interaction · 2023–2026
        </div>
      </div>
      <Resume />
    </>
  );
}

function Skills() {
  return (
    <>
      {["Languages & web", "Machine learning & data", "Tools & cloud"].map(
        (title, i) => (
          <div key={title}>
            <h4>{title}</h4>
            <div className="tags">
              {techStack.slice([0, 11, 17][i], [11, 17, 24][i]).map((s) => (
                <a href={s.href} target="_blank" rel="noreferrer" key={s.name}>
                  {s.name}
                  <ArrowUpRight size={13} />
                </a>
              ))}
            </div>
          </div>
        ),
      )}
      <h4>Interactive 3D</h4>
      <p>
        I’ve used Three.js to simulate solar farms, visualize wastewater
        treatment, and build a surgical rehearsal tool. It also powers this
        portfolio.
      </p>
    </>
  );
}

export default function Sections({
  id,
  go,
}: {
  id: number;
  go: (i: number) => void;
}) {
  if (id === 1) return <Experience />;
  if (id === 2) return <Projects />;
  if (id === 3) return <Skills />;
  if (id === 4) return <Contact />;
  return (
    <>
      <img className="portrait" alt="" src="/explorer.svg" />
      <h3>Hey, I’m Aritra.</h3>
      <p>
        I’m a software engineer in Atlanta studying computer science at Georgia
        Tech. I work on AI, data systems, and the interfaces people use to make
        decisions.
      </p>
      <p>
        My projects range from a private study assistant for Georgia Tech
        students to a 3D simulator that lets firefighters rehearse emergencies
        in real buildings.
      </p>
      <div className="links">
        <button onClick={() => go(2)}>
          Explore projects <ArrowRight size={17} />
        </button>
        <Resume />
      </div>
      <h4>
        <Radio />
        Find me
      </h4>
      <div className="rows">
        {[1, 3, 4].map((i) => (
          <button key={i} onClick={() => go(i)}>
            {names[i]}
            <ArrowRight size={18} />
          </button>
        ))}
      </div>
    </>
  );
}
