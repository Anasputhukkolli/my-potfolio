"use client";

import { useState, useEffect } from "react";
import { ExternalLink, Github, Figma, Play, Image as ImageIcon, Loader2, X, ChevronLeft, ChevronRight } from "lucide-react";
import { supabase } from "@/lib/supabase";

const fredoka = { fontFamily: "'Fredoka One', cursive" } as const;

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
  if (!url || url === '#') return '#';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return 'https://' + url;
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
            ...fredoka, fontSize: 10,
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
          <h2 style={{ ...fredoka, fontSize: 26, color: "#111", margin: 0 }}>{project.title}</h2>

          <p style={{ fontSize: 14, fontWeight: 700, color: "#555", lineHeight: 1.6, margin: 0 }}>
            {project.description}
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {project.technologies.map((tech) => (
              <span key={tech} className="port-tag">{tech}</span>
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
                  ...fredoka, fontSize: 13, color: "#111", textDecoration: "none",
                  background: "#FFE033", border: "2.5px solid #111", borderRadius: 10,
                  padding: "9px 18px", boxShadow: "3px 3px 0 #111",
                }}
              >
                <ExternalLink size={14} /> View Live
              </a>
            )}
            {otherLinks.map(([type, url]) => (
              <a key={type} href={ensureHttps(url)} target="_blank" rel="noopener noreferrer" className="link-btn">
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

export default function PortfolioPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  useEffect(() => {
    async function fetchProjects() {
      setLoading(true);
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .order("sort_order", { ascending: true, nullsFirst: false })
        .order("created_at", { ascending: false });

      if (error) {
        setError("Failed to load projects.");
      } else {
        setProjects(data as Project[]);
      }
      setLoading(false);
    }
    fetchProjects();
  }, []);

  const categories = ["All", ...Array.from(new Set(projects.map((p) => p.category)))];

  const filteredProjects =
    activeCategory === "All"
      ? projects
      : projects.filter((p) => p.category === activeCategory);

  return (
    <article className="min-h-screen bg-white px-6 max-w-5xl mx-auto"
      style={{ fontFamily: "'Nunito', sans-serif" }}>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fredoka+One&family=Nunito:wght@700;800;900&display=swap');
        @keyframes fade-up {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .port-card {
          display: flex; flex-direction: column;
          border: 2.5px solid #111; border-radius: 18px;
          overflow: hidden; box-shadow: 5px 5px 0 #111;
          background: #fff; cursor: pointer;
          transition: transform .18s cubic-bezier(.34,1.56,.64,1), box-shadow .18s;
          animation: fade-up .4s ease both;
        }
        .port-card:hover { transform: translate(-3px,-3px); box-shadow: 8px 8px 0 #111; }
        .port-tag {
          font-family: 'Fredoka One', cursive; font-size: 11px;
          background: #FFE033; border: 2px solid #111;
          border-radius: 8px; padding: 3px 9px; color: #111; box-shadow: 2px 2px 0 #111;
        }
        .filter-btn {
          font-family: 'Fredoka One', cursive; font-size: 12px;
          letter-spacing: .04em; padding: 7px 16px;
          border-radius: 10px; border: 2.5px solid #111;
          cursor: pointer;
          transition: transform .15s, box-shadow .15s, background .15s;
          box-shadow: 3px 3px 0 #111;
        }
        .filter-btn:hover { transform: translate(-1px,-1px); box-shadow: 4px 4px 0 #111; }
        .connect-card {
          display: flex; align-items: center; gap: 12px;
          border: 2.5px solid #111; border-radius: 14px;
          padding: 14px 18px; box-shadow: 4px 4px 0 #111;
          background: #fff; text-decoration: none;
          transition: transform .18s cubic-bezier(.34,1.56,.64,1), box-shadow .18s, background .18s;
        }
        .connect-card:hover { transform: translate(-2px,-2px); box-shadow: 6px 6px 0 #111; background: #FFE033; }
        .link-btn {
          display: inline-flex; align-items: center; gap: 6px;
          font-family: 'Fredoka One', cursive; font-size: 12px;
          color: #111; text-decoration: none; background: #fff;
          border: 2px solid #111; border-radius: 8px;
          padding: 4px 10px; box-shadow: 2px 2px 0 #111;
          transition: background .15s, transform .15s, box-shadow .15s;
        }
        .link-btn:hover { background: #FFE033; transform: translate(-1px,-1px); box-shadow: 3px 3px 0 #111; }
      `}</style>

      {/* Header */}
      <header className="mb-10" style={{ animation: 'fade-up .4s ease both' }}>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-4"
          style={{ background: '#FFE033', border: '2px solid #111', boxShadow: '3px 3px 0 #111' }}>
          <span style={{ ...fredoka, fontSize: 11, letterSpacing: '.12em', textTransform: 'uppercase' }}>Work</span>
        </div>
        <h1 style={{ ...fredoka, fontSize: 48, color: '#111', lineHeight: 1.05, margin: 0 }}>Portfolio</h1>
        <p style={{ ...fredoka, fontSize: 15, color: '#888', marginTop: 8 }}>Projects, designs and experiments.</p>
      </header>

      <div style={{ height: 3, background: '#111', borderRadius: 2, marginBottom: 28 }} />

      {/* Filter tabs */}
      {!loading && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 24 }}>
          {categories.map((cat) => (
            <button
              key={cat}
              className="filter-btn"
              onClick={() => setActiveCategory(cat)}
              style={{
                background: activeCategory === cat ? '#FFE033' : '#fff',
                fontWeight: activeCategory === cat ? 900 : 700,
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
          <Loader2 size={28} style={{ animation: 'spin 1s linear infinite', color: '#aaa' }} />
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={{ padding: '40px 0', textAlign: 'center', ...fredoka, color: '#e55', fontSize: 14 }}>
          {error}
        </div>
      )}

      {/* Projects grid */}
      {!loading && !error && (
        filteredProjects.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-16">
            {filteredProjects.map((project, i) => (
              <div
                key={project.id}
                className="port-card"
                style={{ animationDelay: `${i * 0.08}s` }}
                onClick={() => setSelectedProject(project)}
              >
                <div style={{ position: 'relative', height: 180, overflow: 'hidden', borderBottom: '2.5px solid #111', background: '#f5f5f5' }}>
                  <img src={project.image} alt={project.title} className="w-full h-full object-cover" />
                  <span style={{
                    position: 'absolute', top: 10, left: 10,
                    ...fredoka, fontSize: 10,
                    background: '#FFE033', border: '2px solid #111',
                    borderRadius: 8, padding: '3px 10px',
                    boxShadow: '2px 2px 0 #111', color: '#111', letterSpacing: '.06em',
                  }}>
                    {project.category}
                  </span>
                </div>

                <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                  <div>
                    <h3 style={{ ...fredoka, fontSize: 16, color: '#111', margin: 0 }}>{project.title}</h3>
                    <p style={{ fontSize: 12, fontWeight: 700, color: '#888', marginTop: 4, lineHeight: 1.5 }}
                      className="line-clamp-2">{project.description}</p>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {project.technologies.map((tech) => (
                      <span key={tech} className="port-tag">{tech}</span>
                    ))}
                  </div>

                  <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 10, borderTop: '2px solid #eee' }}>
                    {Object.entries(project.links).map(([type, url]) => (
                      <a
                        key={type}
                        href={ensureHttps(url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-btn"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {getLinkIcon(type)}
                        {getLinkLabel(type)}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ padding: '60px 0', textAlign: 'center', ...fredoka, color: '#aaa', fontSize: 14 }}>
            No projects in this category yet.
          </div>
        )
      )}

      <div style={{ height: 3, background: '#111', borderRadius: 2, marginBottom: 28 }} />

      {/* Connect section */}
      <section>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-6"
          style={{ background: '#FFE033', border: '2px solid #111', boxShadow: '3px 3px 0 #111' }}>
          <span style={{ ...fredoka, fontSize: 11, letterSpacing: '.12em', textTransform: 'uppercase' }}>Find more work</span>
        </div>
        <div className="flex flex-wrap gap-3">
          {[
            { label: "GitHub",   sub: "View repositories", icon: <Github size={18} />,    url: "https://github.com/anasputhukkolli" },
            { label: "Dribbble", sub: "Design shots",       icon: <ImageIcon size={18} />, url: "https://dribbble.com/anasputhukkolli" },
            { label: "Figma",    sub: "Design files",       icon: <Figma size={18} />,     url: "http://kalkus.in/posters" },
          ].map(({ label, sub, icon, url }) => (
            <a key={label} href={url} target="_blank" rel="noopener noreferrer" className="connect-card">
              <span style={{ color: '#111' }}>{icon}</span>
              <div>
                <p style={{ ...fredoka, fontSize: 14, color: '#111', margin: 0 }}>{label}</p>
                <p style={{ ...fredoka, fontSize: 11, color: '#888', margin: 0 }}>{sub}</p>
              </div>
              <ExternalLink size={13} style={{ marginLeft: 4, color: '#aaa' }} />
            </a>
          ))}
        </div>
      </section>

      {selectedProject && (
        <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
      )}
    </article>
  );
}