import { useState } from "react";
import { ChevronDown, ChevronUp, ExternalLink, Github, FileText } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import useReveal from "@/hooks/use-reveal";
import { projects, type Project } from "@/world/projects";
const Portfolio = () => {
  const revealRef = useReveal<HTMLDivElement>();
  const [openProjectId, setOpenProjectId] = useState<number | null>(null);
  const [activeCategory, setActiveCategory] = useState<"All" | Project["category"]>("All");
  const [modalProjectId, setModalProjectId] = useState<number | null>(null);

  const getFirstSentence = (text: string) => {
    const match = text.trim().match(/^(.+?[.!?])(\s|$)/);
    return match ? match[1] : text;
  };

  const categories: Array<"All" | Project["category"]> = ["All", "AI", "Data", "HCI", "Viz", "Systems"];

  const ordered = [...projects].sort((a, b) => {
    const af = a.featured ? 1 : 0;
    const bf = b.featured ? 1 : 0;
    if (af !== bf) return bf - af;
    return b.id - a.id;
  });

  const visibleProjects =
    activeCategory === "All" ? ordered : ordered.filter((p) => p.category === activeCategory);

  const modalProject = projects.find((p) => p.id === modalProjectId) ?? null;

  return (
    <section id="work" className="section">
      <div className="max-w-7xl mx-auto container-padding">
        <div ref={revealRef} className="space-y-12 reveal">
          <div className="space-y-4 max-w-3xl">
            <p className="mono-label">Selected Work</p>
            <h2 className="section-title">Case studies that move real systems.</h2>
            <p className="section-lede">
              Each project pairs technical depth with clear UX outcomes, from emergency response to
              learning systems.
            </p>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={[
                  "chip transition",
                  activeCategory === cat ? "border-primary/40 text-foreground bg-accent/50" : "",
                ].join(" ")}
                aria-pressed={activeCategory === cat}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="space-y-10">
            {visibleProjects.map((project, index) => {
              const reversed = index % 2 === 1;
              const isOpen = openProjectId === project.id;
              const description = isOpen ? project.description : getFirstSentence(project.description);
              return (
                <div key={project.id} className="project-card group">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start lg:items-center">
                    <div
                      className={`lg:col-span-7 ${reversed ? "lg:order-2" : ""}`}
                    >
                      <div className="relative isolate overflow-hidden rounded-2xl border border-border bg-muted/10 h-auto sm:aspect-[16/10] lg:[aspect-ratio:auto]">
                        <button
                          type="button"
                          onClick={() => setModalProjectId(project.id)}
                          className="relative block h-full w-full overflow-hidden rounded-2xl text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                          aria-label={`Open ${project.title} quick view`}
                        >
                        <img
                          src={project.image}
                          alt={project.imageAlt}
                            className={`w-full h-auto rounded-2xl object-contain sm:object-cover sm:absolute sm:inset-0 sm:h-full object-center origin-center transition-transform duration-500 transform-gpu lg:static lg:h-auto lg:w-full ${
                            project.imageClassName ?? ""
                            } ${project.imageHoverClassName ?? "sm:group-hover:scale-105"}`}
                          loading="lazy"
                          onError={(e) => {
                            // Prevent broken-image UI if a local public/ asset is missing.
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = "/placeholder.svg";
                          }}
                        />
                        </button>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {project.metrics.map((metric) => (
                          <span key={metric} className="chip">
                            {metric}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div
                      className={`lg:col-span-5 space-y-5 ${
                        reversed ? "lg:order-1" : ""
                      }`}
                    >
                      <p className="mono-label text-[0.6rem]">{project.subtitle}</p>
                      <h3 className="text-3xl lg:text-4xl font-semibold text-foreground">
                        {project.title}
                      </h3>
                      <p className="text-muted-foreground">{description}</p>

                      {project.problem && (
                        <p className="text-sm text-muted-foreground">
                          <span className="mono-label mr-2 text-[0.6rem]">Problem</span>
                          <span className="text-foreground">{project.problem}</span>
                        </p>
                      )}

                      <p className="text-sm text-muted-foreground">
                        <span className="mono-label mr-2 text-[0.6rem]">Impact</span>
                        <span className="text-foreground">{project.impact}</span>
                      </p>

                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => setOpenProjectId(isOpen ? null : project.id)}
                          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground link-underline"
                          aria-expanded={isOpen}
                          aria-controls={`project-details-${project.id}`}
                        >
                          {isOpen ? (
                            <>
                              <ChevronUp className="h-4 w-4" />
                              Hide details
                            </>
                          ) : (
                            <>
                              <ChevronDown className="h-4 w-4" />
                              View details
                            </>
                          )}
                        </button>
                      </div>

                      {isOpen && (
                        <div id={`project-details-${project.id}`} className="space-y-5">
                      <ul className="space-y-2 text-sm text-muted-foreground">
                        {project.highlights.map((highlight) => (
                          <li key={highlight} className="flex items-start gap-2">
                            <span className="mt-2 h-1.5 w-1.5 rounded-full bg-foreground/40" />
                            <span>{highlight}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="flex flex-wrap gap-2">
                        {project.tags.map((tag) => (
                          <span key={tag} className="chip">
                            {tag}
                          </span>
                        ))}
                      </div>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-4 text-sm">
                        {project.links.dashboard && (
                          <a
                            href={project.links.dashboard}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground link-underline"
                          >
                            <ExternalLink className="h-4 w-4" />
                            Dashboard
                          </a>
                        )}
                        {project.links.demo && (
                          <a
                            href={project.links.demo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground link-underline"
                          >
                            <ExternalLink className="h-4 w-4" />
                            Demo
                          </a>
                        )}
                        {project.links.devpost && (
                          <a
                            href={project.links.devpost}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground link-underline"
                          >
                            <ExternalLink className="h-4 w-4" />
                            Devpost
                          </a>
                        )}
                        {project.links.repo && (
                          <a
                            href={project.links.repo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground link-underline"
                          >
                            <Github className="h-4 w-4" />
                            Repository
                          </a>
                        )}
                        {project.links.writeup && (
                          <a
                            href={project.links.writeup}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground link-underline"
                          >
                            <FileText className="h-4 w-4" />
                            Writeup
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quick view modal */}
      <Dialog
        open={modalProjectId !== null}
        onOpenChange={(open) => {
          if (!open) setModalProjectId(null);
        }}
      >
        <DialogContent className="max-w-3xl overflow-hidden flex flex-col">
          {modalProject && (
            <>
              <DialogHeader className="shrink-0">
                <DialogTitle>{modalProject.title}</DialogTitle>
                <DialogDescription>{modalProject.subtitle}</DialogDescription>
              </DialogHeader>

              <ScrollArea className="h-[calc(90vh-8rem)] w-full pr-4">
                <div className="space-y-4">
                <div className="relative isolate overflow-hidden rounded-2xl border border-border bg-muted/10 h-auto sm:aspect-[16/10] lg:[aspect-ratio:auto]">
                  <img
                    src={modalProject.image}
                    alt={modalProject.imageAlt}
                    className={`w-full h-auto rounded-2xl object-contain sm:object-cover sm:absolute sm:inset-0 sm:h-full object-center origin-center transform-gpu lg:static lg:h-auto lg:w-full ${modalProject.imageClassName ?? ""}`}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = "/placeholder.svg";
                    }}
                  />
                </div>

                <p className="text-sm text-muted-foreground">{modalProject.description}</p>
                {modalProject.problem && (
                  <p className="text-sm text-muted-foreground">
                    <span className="mono-label mr-2 text-[0.6rem]">Problem</span>
                    <span className="text-foreground">{modalProject.problem}</span>
                  </p>
                )}
                <p className="text-sm text-muted-foreground">
                  <span className="mono-label mr-2 text-[0.6rem]">Impact</span>
                  <span className="text-foreground">{modalProject.impact}</span>
                </p>

                <ul className="space-y-2 text-sm text-muted-foreground">
                  {modalProject.highlights.map((highlight) => (
                    <li key={highlight} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-foreground/40" />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap gap-2">
                  {modalProject.tags.map((tag) => (
                    <span key={tag} className="chip">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap gap-4 text-sm">
                  {modalProject.links.dashboard && (
                    <a
                      href={modalProject.links.dashboard}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground link-underline"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Dashboard
                    </a>
                  )}
                  {modalProject.links.demo && (
                    <a
                      href={modalProject.links.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground link-underline"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Demo
                    </a>
                  )}
                  {modalProject.links.devpost && (
                    <a
                      href={modalProject.links.devpost}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground link-underline"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Devpost
                    </a>
                  )}
                  {modalProject.links.repo && (
                    <a
                      href={modalProject.links.repo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground link-underline"
                    >
                      <Github className="h-4 w-4" />
                      Repository
                    </a>
                  )}
                  {modalProject.links.writeup && (
                    <a
                      href={modalProject.links.writeup}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground link-underline"
                    >
                      <FileText className="h-4 w-4" />
                      Writeup
                    </a>
                  )}
                </div>
                </div>
              </ScrollArea>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default Portfolio;
