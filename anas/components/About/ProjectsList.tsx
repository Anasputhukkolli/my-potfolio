"use client";

import { useState, useEffect } from "react";
import { ExternalLink, Github, Figma, Play, Image as ImageIcon, X, ChevronLeft, ChevronRight } from "lucide-react";
import { supabase } from "@/lib/supabase";

type Project = {
  id: number;
  title: string;
  category: string;
  image: string;
  images?: string[];
  description: string;
  technologies: string[];
  links: Record<string, string>;
};

function ensureHttps(url: string): string {
  if (!url || url === "#") return "#";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return "https://" + url;
}

const getLinkIcon = (type: string) => {
  switch (type) {
    case "github":   return <Github size={13} />;
    case "figma":    return <Figma size={13} />;
    case "video":    return <Play size={13} />;
    case "dribbble": return <ImageIcon size={13} />;
    default:         return <ExternalLink size={13} />;
  }
};

const getLinkLabel = (type: string) => {
  switch (type) {
    case "github":   return "GitHub";
    case "figma":    return "Figma";
    case "video":    return "Video";
    case "dribbble": return "Dribbble";
    case "live":     return "Live";
    default:         return "Link";
  }
};

function ProjectModal({ project, onClose }: { project: Project; onClose: () => void }) {
  const gallery = [project.image, ...(project.images ?? [])].filter(Boolean);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
  }, [project.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setActiveIndex((i) => (i + 1) % gallery.length);
      if (e.key === "ArrowLeft") setActiveIndex((i) => (i - 1 + gallery.length) % gallery.length);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [gallery.length, onClose]);

  const liveEntry = Object.entries(project.links).find(([type]) => type === "live");
  const otherLinks = Object.entries(project.links).filter(([type]) => type !== "live");

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 100,
        background: "rgba(17,17,17,0.72)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: 16, animation: "modal-fade .18s ease both",
      }}
    >
      <style>{`
        @keyframes modal-fade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes modal-pop { from { opacity: 0; transform: translateY(12px) scale(.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
      `}</style>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#fff", border: "2.5px solid #111", borderRadius: 20,
          boxShadow: "8px 8px 0 #111", maxWidth: 720, width: "100%",
          maxHeight: "90vh", overflowY: "auto",
          animation: "modal-pop .2s cubic-bezier(.34,1.56,.64,1) both",
          fontFamily: "'Fredoka One', cursive",
        }}
      >
        {/* Gallery */}
        <div style={{ position: "relative", background: "#f5f5f5", borderBottom: "2.5px solid #111" }}>
          <img
            src={gallery[activeIndex]}
            alt={project.title}
            style={{ width: "100%", height: 340, objectFit: "cover", display: "block" }}
          />

          <button
            onClick={onClose}
            aria-label="Close"
            style={{
              position: "absolute", top: 12, right: 12,
              width: 34, height: 34, borderRadius: "50%",
              background: "#fff", border: "2.5px solid #111", boxShadow: "2px 2px 0 #111",
              display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
            }}
          >
            <X size={16} />
          </button>

          <span style={{
            position: "absolute", top: 12, left: 12,
            fontSize: 10,
            background: "#FFE033", border: "2px solid #111",
            borderRadius: 8, padding: "3px 10px",
            boxShadow: "2px 2px 0 #111", color: "#111", letterSpacing: ".06em",
          }}>
            {project.category}
          </span>

          {gallery.length > 1 && (
            <>
              <button
                onClick={() => setActiveIndex((i) => (i - 1 + gallery.length) % gallery.length)}
                aria-label="Previous image"
                style={{
                  position: "absolute", top: "50%", left: 12, transform: "translateY(-50%)",
                  width: 34, height: 34, borderRadius: "50%",
                  background: "#fff", border: "2.5px solid #111", boxShadow: "2px 2px 0 #111",
                  display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
                }}
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={() => setActiveIndex((i) => (i + 1) % gallery.length)}
                aria-label="Next image"
                style={{
                  position: "absolute", top: "50%", right: 12, transform: "translateY(-50%)",
                  width: 34, height: 34, borderRadius: "50%",
                  background: "#fff", border: "2.5px solid #111", boxShadow: "2px 2px 0 #111",
                  display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
                }}
              >
                <ChevronRight size={16} />
              </button>
            </>
          )}
        </div>

        {/* Thumbnails */}
        {gallery.length > 1 && (
          <div style={{ display: "flex", gap: 8, padding: "12px 20px 0", overflowX: "auto" }}>
            {gallery.map((src, i) => (
              <button
                key={i}
                onClick={() => setActiveIndex(i)}
                style={{
                  flexShrink: 0, width: 56, height: 56, borderRadius: 10,
                  border: i === activeIndex ? "2.5px solid #111" : "2.5px solid #ddd",
                  boxShadow: i === activeIndex ? "2px 2px 0 #111" : "none",
                  overflow: "hidden", padding: 0, cursor: "pointer", background: "#f5f5f5",
                }}
              >
                <img src={src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </button>
            ))}
          </div>
        )}

        {/* Content */}
        <div style={{ padding: "18px 20px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
          <h2 style={{ fontSize: 26, color: "#111", margin: 0 }}>{project.title}</h2>

          <p style={{ fontFamily: "'Nunito', sans-serif", fontSize: 14, fontWeight: 700, color: "#555", lineHeight: 1.6, margin: 0 }}>
            {project.description}
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {project.technologies.map((tech) => (
              <span
                key={tech}
                style={{
                  fontSize: 11,
                  background: "#FFE033", border: "2px solid #111",
                  borderRadius: 8, padding: "3px 9px", color: "#111", boxShadow: "2px 2px 0 #111",
                }}
              >
                {tech}
              </span>
            ))}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, paddingTop: 6, borderTop: "2px solid #eee" }}>
            {liveEntry && (
              <a
                href={ensureHttps(liveEntry[1])}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-flex", alignItems: "center", gap: 8,
                  fontSize: 13, color: "#111", textDecoration: "none",
                  background: "#FFE033", border: "2.5px solid #111", borderRadius: 10,
                  padding: "9px 18px", boxShadow: "3px 3px 0 #111",
                }}
              >
                <ExternalLink size={14} /> View Live
              </a>
            )}
            {otherLinks.map(([type, url]) => (
              <a
                key={type}
                href={ensureHttps(url)}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-flex", alignItems: "center", gap: 6,
                  fontSize: 12, color: "#111", textDecoration: "none", background: "#fff",
                  border: "2px solid #111", borderRadius: 8, padding: "4px 10px", boxShadow: "2px 2px 0 #111",
                }}
              >
                {getLinkIcon(type)}
                {getLinkLabel(type)}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProjectsList() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  useEffect(() => {
    async function fetchProjects() {
      const { data, error } = await supabase
        .from("projects")
        .select("id, title, category, image, images, description, links, technologies")
        .order("sort_order", { ascending: true, nullsFirst: false })
        .order("created_at", { ascending: false })
        .limit(4);

      if (!error && data) {
        setProjects(
          data.map((p) => ({
            id: p.id,
            title: p.title,
            category: p.category,
            image: p.image,
            images: p.images ?? [],
            description: p.description ?? "",
            technologies: p.technologies ?? [],
            links: p.links ?? {},
          })),
        );
      }
      setLoading(false);
    }
    fetchProjects();
  }, []);

  return (
    <section className="space-y-6">
      <ul
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        style={{ listStyle: "none", padding: 0 }}
      >
        {" "}
        {loading
          ? Array.from({ length: 3 }).map((_, i) => (
              <li key={i}>
                <div
                  className="rounded-[18px] overflow-hidden"
                  style={{
                    height: 220,
                    background: "#f0f0f0",
                    border: "2.5px solid #ddd",
                    boxShadow: "5px 5px 0 #ddd",
                    animation: "pulse 1.5s ease-in-out infinite",
                  }}
                />
              </li>
            ))
          : projects.map((project, i) => (
              <li key={project.id}>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedProject(project)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") setSelectedProject(project);
                  }}
                  className="group flex flex-col h-full rounded-[18px] overflow-hidden no-underline"
                  style={{
                    background: "#FFE033",
                    border: "2.5px solid #111",
                    boxShadow: "5px 5px 0 #111",
                    transition: "transform .17s, box-shadow .17s",
                    animationDelay: `${i * 0.08}s`,
                    cursor: "pointer",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.transform =
                      "translate(-3px,-3px)";
                    (e.currentTarget as HTMLElement).style.boxShadow =
                      "8px 8px 0 #111";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.transform = "";
                    (e.currentTarget as HTMLElement).style.boxShadow =
                      "5px 5px 0 #111";
                  }}
                >
                  {/* Image */}
                  <div
                    className="relative overflow-hidden"
                    style={{
                      height: 130,
                      borderBottom: "2.5px solid #111",
                      background: "#f5f5f5",
                    }}
                  >
                    <img
                      src={project.image}
                      alt={project.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{
                        background: "#FFE033",
                        border: "2px solid #111",
                        borderRadius: 8,
                        padding: "4px 6px",
                        boxShadow: "2px 2px 0 #111",
                      }}
                    >
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#111"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                        <polyline points="15 3 21 3 21 9" />
                        <line x1="10" y1="14" x2="21" y2="3" />
                      </svg>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="flex flex-col gap-2 p-4 flex-1">
                    <div>
                      <p
                        style={{
                          fontFamily: "'Fredoka One', cursive",
                          fontSize: 11,
                          letterSpacing: ".16em",
                          textTransform: "uppercase",
                          color: "#666",
                          marginBottom: 2,
                        }}
                      >
                        {project.category}
                      </p>
                      <h3
                        style={{
                          fontFamily: "'Fredoka One', cursive",
                          fontSize: 17,
                          color: "#111",
                          lineHeight: 1.1,
                        }}
                      >
                        {project.title}
                      </h3>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-auto">
                      {project.technologies.map((tag) => (
                        <span
                          key={tag}
                          style={{
                            background: "#fff",
                            border: "2px solid #111",
                            borderRadius: 8,
                            padding: "3px 9px",
                            fontFamily: "'Fredoka One', cursive",
                            fontSize: 11,
                            color: "#111",
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </li>
            ))}
      </ul>

      {/* Explore more */}
      <a
        href="/portfolio"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          background: "#111",
          border: "2.5px solid #111",
          borderRadius: 12,
          padding: "10px 20px",
          boxShadow: "4px 4px 0 #555",
          fontFamily: "'Fredoka One', cursive",
          fontSize: 14,
          color: "#FFE033",
          letterSpacing: ".06em",
          textDecoration: "none",
          transition: "transform .15s, box-shadow .15s",
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.transform =
            "translate(-2px,-2px)";
          (e.currentTarget as HTMLElement).style.boxShadow = "6px 6px 0 #555";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.transform = "";
          (e.currentTarget as HTMLElement).style.boxShadow = "4px 4px 0 #555";
        }}
      >
        Explore more
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#FFE033"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="12 5 19 12 12 19" />
        </svg>
      </a>

      {selectedProject && (
        <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
      )}
    </section>
  );
}