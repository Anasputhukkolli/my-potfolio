"use client";

import { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";

const fredoka = { fontFamily: "'Fredoka One', cursive" } as const;
const ADMIN_PASSWORD = "123456";

type Project = {
  id: number;
  title: string;
  category: string;
  image: string;
  images?: string[];
  description: string;
  technologies: string[];
  links: Record<string, string>;
  created_at: string;
  sort_order?: number | null;
};

type GalleryItem = {
  file?: File;   // set when it's a newly picked file, not yet uploaded
  url?: string;  // set when it's already an uploaded URL (from DB or uploaded this session)
  preview: string;
};

const emptyForm = {
  title: "",
  category: "Website",
  image: "",
  description: "",
  technologies: "",
  live: "",
  github: "",
  figma: "",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px 14px",
  border: "2.5px solid #111",
  borderRadius: 12,
  fontFamily: "'Fredoka One', cursive",
  fontSize: 14,
  color: "#111",
  background: "#fff",
  boxShadow: "3px 3px 0 #111",
  outline: "none",
  boxSizing: "border-box",
};

const labelStyle: React.CSSProperties = {
  ...fredoka,
  fontSize: 12,
  letterSpacing: ".08em",
  textTransform: "uppercase" as const,
  color: "#555",
  marginBottom: 6,
  display: "block",
};

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [pwInput, setPwInput] = useState("");
  const [pwError, setPwError] = useState(false);

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [toast, setToast] = useState<{
    msg: string;
    type: "success" | "error";
  } | null>(null);

  // ── Cover image upload state ───────────────────────────────────────────
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [uploading, setUploading] = useState(false);

  // ── Gallery (multiple images) upload state ─────────────────────────────
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  // ── Project list reordering state ───────────────────────────────────────
  const [draggedProjectIndex, setDraggedProjectIndex] = useState<number | null>(null);
  const [reordering, setReordering] = useState(false);

  async function fetchProjects() {
    setLoading(true);
    const { data } = await supabase
      .from("projects")
      .select("*")
      .order("sort_order", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: false });
    setProjects((data as Project[]) ?? []);
    setLoading(false);
  }

  // ── Reorder the project list and persist the new order to Supabase ─────
  async function moveProject(from: number, to: number) {
    if (to < 0 || to >= projects.length) return;
    const reordered = [...projects];
    const [moved] = reordered.splice(from, 1);
    reordered.splice(to, 0, moved);
    setProjects(reordered); // optimistic UI update

    setReordering(true);
    const { error } = await Promise.all(
      reordered.map((p, idx) =>
        supabase.from("projects").update({ sort_order: idx }).eq("id", p.id)
      )
    ).then(
      () => ({ error: null }),
      (err) => ({ error: err })
    );
    setReordering(false);

    if (error) {
      showToast("Failed to save new order", "error");
      fetchProjects(); // re-sync with DB on failure
    }
  }

  useEffect(() => {
    if (authed) fetchProjects();
  }, [authed]);

  function showToast(msg: string, type: "success" | "error" = "success") {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }

  // ── Handle cover file pick ─────────────────────────────────────────────
  function handleFilePick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setForm((f) => ({ ...f, image: "" })); // clear old URL until uploaded
  }

  // ── Upload cover image to Supabase Storage ─────────────────────────────
  async function uploadImage(): Promise<string | null> {
    if (!imageFile) return form.image || null;
    setUploading(true);

    const fd = new FormData();
    fd.append("file", imageFile);

    const res = await fetch("/api/upload", {
      method: "POST",
      body: fd,
    });

    const json = await res.json();
    setUploading(false);

    if (!res.ok) {
      showToast("Image upload failed: " + json.error, "error");
      return null;
    }

    return json.url;
  }

  // ── Gallery: add files (from picker or drop) ───────────────────────────
  function addGalleryFiles(files: FileList | File[]) {
    const picked = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (picked.length === 0) return;
    const items: GalleryItem[] = picked.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setGalleryItems((prev) => [...prev, ...items]);
  }

  function handleGalleryPick(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files) addGalleryFiles(e.target.files);
    e.target.value = ""; // allow picking the same file again later
  }

  function removeGalleryItem(index: number) {
    setGalleryItems((prev) => {
      const item = prev[index];
      if (item.file && item.preview) URL.revokeObjectURL(item.preview);
      return prev.filter((_, i) => i !== index);
    });
  }

  // ── Reorder gallery items (drag-and-drop or arrow buttons) ─────────────
  function moveGalleryItem(from: number, to: number) {
    setGalleryItems((prev) => {
      if (to < 0 || to >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  }

  // ── Upload every new gallery file, keep already-uploaded URLs as-is ────
  async function uploadGalleryImages(): Promise<string[] | null> {
    if (galleryItems.length === 0) return [];
    setUploadingGallery(true);
    const urls: string[] = [];

    for (const item of galleryItems) {
      if (item.url && !item.file) {
        urls.push(item.url);
        continue;
      }
      if (item.file) {
        const fd = new FormData();
        fd.append("file", item.file);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const json = await res.json();
        if (!res.ok) {
          setUploadingGallery(false);
          showToast("Gallery image upload failed: " + json.error, "error");
          return null;
        }
        urls.push(json.url);
      }
    }

    setUploadingGallery(false);
    return urls;
  }

  // ── Save project ───────────────────────────────────────────────────────
  async function handleSave() {
    if (!form.title.trim()) return showToast("Title is required", "error");
    if (!imageFile && !form.image)
      return showToast("Please upload an image", "error");

    setSaving(true);
    const imageUrl = await uploadImage();
    if (!imageUrl) {
      setSaving(false);
      return;
    }

    const galleryUrls = await uploadGalleryImages();
    if (galleryUrls === null) {
      setSaving(false);
      return;
    }

    const payload = {
      title: form.title.trim(),
      category: form.category.trim(),
      image: imageUrl,
      images: galleryUrls,
      description: form.description.trim(),
      technologies: form.technologies
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      links: {
        ...(form.live ? { live: form.live.trim() } : {}),
        ...(form.github ? { github: form.github.trim() } : {}),
        ...(form.figma ? { figma: form.figma.trim() } : {}),
      },
    };

    const { error } = editId
      ? await supabase.from("projects").update(payload).eq("id", editId)
      : await supabase
          .from("projects")
          .insert({ ...payload, sort_order: projects.length });

    setSaving(false);
    if (error) return showToast(error.message, "error");

    showToast(editId ? "Project updated!" : "Project added!");
    resetForm();
    fetchProjects();
  }

  function resetForm() {
    setForm(emptyForm);
    setEditId(null);
    setImageFile(null);
    setImagePreview("");
    if (fileInputRef.current) fileInputRef.current.value = "";
    galleryItems.forEach((item) => {
      if (item.file && item.preview) URL.revokeObjectURL(item.preview);
    });
    setGalleryItems([]);
    if (galleryInputRef.current) galleryInputRef.current.value = "";
  }

  function handleEdit(p: Project) {
    setEditId(p.id);
    setForm({
      title: p.title,
      category: p.category,
      image: p.image ?? "",
      description: p.description ?? "",
      technologies: (p.technologies ?? []).join(", "),
      live: p.links?.live ?? "",
      github: p.links?.github ?? "",
      figma: p.links?.figma ?? "",
    });
    setImagePreview(p.image ?? "");
    setImageFile(null);
    setGalleryItems((p.images ?? []).map((url) => ({ url, preview: url })));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id: number) {
    const { error } = await supabase.from("projects").delete().eq("id", id);
    setDeleteId(null);
    if (error) return showToast(error.message, "error");
    showToast("Project deleted!");
    fetchProjects();
  }

  // ─────────────────────────────────────────────────────────────────────────
  // LOGIN SCREEN
  // ─────────────────────────────────────────────────────────────────────────
  if (!authed)
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#fafafa",
        }}
      >
        <style>{`@import url('https://fonts.googleapis.com/css2?family=Fredoka+One&display=swap');`}</style>
        <div
          style={{
            background: "#fff",
            border: "2.5px solid #111",
            borderRadius: 20,
            padding: "40px 36px",
            boxShadow: "6px 6px 0 #111",
            width: 340,
          }}
        >
          <div
            style={{
              background: "#FFE033",
              border: "2px solid #111",
              borderRadius: 10,
              padding: "4px 14px",
              display: "inline-block",
              marginBottom: 16,
              boxShadow: "2px 2px 0 #111",
            }}
          >
            <span
              style={{
                ...fredoka,
                fontSize: 11,
                letterSpacing: ".12em",
                textTransform: "uppercase",
              }}
            >
              Admin
            </span>
          </div>
          <h1 style={{ ...fredoka, fontSize: 28, margin: "0 0 24px" }}>
            Sign in
          </h1>
          <label style={labelStyle}>Password</label>
          <input
            type="password"
            value={pwInput}
            onChange={(e) => {
              setPwInput(e.target.value);
              setPwError(false);
            }}
            onKeyDown={(e) =>
              e.key === "Enter" &&
              (pwInput === ADMIN_PASSWORD ? setAuthed(true) : setPwError(true))
            }
            placeholder="Enter password"
            style={{
              ...inputStyle,
              marginBottom: 8,
              borderColor: pwError ? "#e55" : "#111",
            }}
          />
          {pwError && (
            <p
              style={{
                ...fredoka,
                fontSize: 12,
                color: "#e55",
                marginBottom: 12,
              }}
            >
              Wrong password
            </p>
          )}
          <button
            onClick={() =>
              pwInput === ADMIN_PASSWORD ? setAuthed(true) : setPwError(true)
            }
            style={{
              width: "100%",
              marginTop: 8,
              padding: "11px",
              background: "#111",
              color: "#FFE033",
              border: "2.5px solid #111",
              borderRadius: 12,
              ...fredoka,
              fontSize: 15,
              cursor: "pointer",
              boxShadow: "3px 3px 0 #555",
            }}
          >
            Enter →
          </button>
        </div>
      </div>
    );

  // ─────────────────────────────────────────────────────────────────────────
  // ADMIN DASHBOARD
  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#fafafa",
        padding: "40px 24px",
        fontFamily: "'Nunito', sans-serif",
      }}
    >
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Fredoka+One&family=Nunito:wght@700;800&display=swap');`}</style>

      {/* Toast */}
      {toast && (
        <div
          style={{
            position: "fixed",
            top: 24,
            right: 24,
            zIndex: 999,
            background: toast.type === "success" ? "#FFE033" : "#fee",
            border: `2.5px solid ${toast.type === "success" ? "#111" : "#e55"}`,
            borderRadius: 12,
            padding: "12px 20px",
            boxShadow: "4px 4px 0 #111",
            ...fredoka,
            fontSize: 14,
            color: "#111",
          }}
        >
          {toast.msg}
        </div>
      )}

      <div style={{ maxWidth: 860, margin: "0 auto" }}>
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 32,
          }}
        >
          <div>
            <div
              style={{
                background: "#FFE033",
                border: "2px solid #111",
                borderRadius: 10,
                padding: "3px 12px",
                display: "inline-block",
                marginBottom: 8,
                boxShadow: "2px 2px 0 #111",
              }}
            >
              <span
                style={{
                  ...fredoka,
                  fontSize: 11,
                  letterSpacing: ".12em",
                  textTransform: "uppercase",
                }}
              >
                Admin Panel
              </span>
            </div>
            <h1 style={{ ...fredoka, fontSize: 36, margin: 0 }}>Projects</h1>
          </div>
          <button
            onClick={() => setAuthed(false)}
            style={{
              ...fredoka,
              fontSize: 13,
              background: "#fff",
              border: "2px solid #111",
              borderRadius: 10,
              padding: "8px 16px",
              cursor: "pointer",
              boxShadow: "3px 3px 0 #111",
            }}
          >
            Sign out
          </button>
        </div>

        {/* ── Form ── */}
        <div
          style={{
            background: "#fff",
            border: "2.5px solid #111",
            borderRadius: 20,
            padding: "28px 28px",
            boxShadow: "5px 5px 0 #111",
            marginBottom: 36,
          }}
        >
          <h2 style={{ ...fredoka, fontSize: 20, margin: "0 0 22px" }}>
            {editId ? "✏️ Edit project" : "＋ Add new project"}
          </h2>

          <div
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}
          >
            {/* Title */}
            <div>
              <label style={labelStyle}>Title *</label>
              <input
                style={inputStyle}
                placeholder="e.g. KALKUS"
                value={form.title}
                onChange={(e) =>
                  setForm((f) => ({ ...f, title: e.target.value }))
                }
              />
            </div>

            {/* Category */}
            <div>
              <label style={labelStyle}>Category</label>
              <select
                style={inputStyle}
                value={form.category}
                onChange={(e) =>
                  setForm((f) => ({ ...f, category: e.target.value }))
                }
              >
                {["Website", "Application", "Design", "Other"].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* ── Cover Image Upload ── */}
            <div style={{ gridColumn: "1 / -1" }}>
              <label style={labelStyle}>Project Image (cover) *</label>

              {/* Drop zone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                style={{
                  border: "2.5px dashed #111",
                  borderRadius: 14,
                  padding: imagePreview ? 0 : "32px 20px",
                  textAlign: "center",
                  cursor: "pointer",
                  background: imagePreview ? "#000" : "#fafafa",
                  overflow: "hidden",
                  position: "relative",
                  minHeight: imagePreview ? 180 : "auto",
                  transition: "background .2s",
                }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files?.[0];
                  if (file && file.type.startsWith("image/")) {
                    setImageFile(file);
                    setImagePreview(URL.createObjectURL(file));
                  }
                }}
              >
                {imagePreview ? (
                  <>
                    <img
                      src={imagePreview}
                      alt="preview"
                      style={{
                        width: "100%",
                        height: 180,
                        objectFit: "cover",
                        display: "block",
                      }}
                    />
                    {/* Overlay on hover */}
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        background: "rgba(0,0,0,.5)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        opacity: 0,
                        transition: "opacity .2s",
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.opacity = "1")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.opacity = "0")
                      }
                    >
                      <span
                        style={{ ...fredoka, color: "#FFE033", fontSize: 14 }}
                      >
                        Click to change image
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <div style={{ fontSize: 32, marginBottom: 8 }}>🖼️</div>
                    <p
                      style={{
                        ...fredoka,
                        fontSize: 13,
                        color: "#888",
                        margin: 0,
                      }}
                    >
                      Click or drag & drop to upload
                    </p>
                    <p
                      style={{
                        ...fredoka,
                        fontSize: 11,
                        color: "#bbb",
                        margin: "4px 0 0",
                      }}
                    >
                      PNG, JPG, WEBP up to 5MB
                    </p>
                  </>
                )}
              </div>

              {/* Hidden file input */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={handleFilePick}
              />

              {/* File name badge */}
              {imageFile && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    marginTop: 10,
                  }}
                >
                  <span
                    style={{
                      ...fredoka,
                      fontSize: 12,
                      background: "#FFE033",
                      border: "2px solid #111",
                      borderRadius: 8,
                      padding: "3px 10px",
                      boxShadow: "2px 2px 0 #111",
                    }}
                  >
                    {imageFile.name}
                  </span>
                  <button
                    onClick={() => {
                      setImageFile(null);
                      setImagePreview(editId ? form.image : "");
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    style={{
                      ...fredoka,
                      fontSize: 11,
                      background: "#fff",
                      border: "2px solid #e55",
                      borderRadius: 8,
                      padding: "3px 10px",
                      cursor: "pointer",
                      color: "#e55",
                    }}
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            {/* ── Gallery Images Upload (multiple) ── */}
            <div style={{ gridColumn: "1 / -1" }}>
              <label style={labelStyle}>
                Gallery images (optional — shown in the popup)
              </label>

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 10,
                }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  // Only treat as a file-drop if nothing is mid-reorder
                  if (draggedIndex === null && e.dataTransfer.files) {
                    addGalleryFiles(e.dataTransfer.files);
                  }
                }}
              >
                {galleryItems.map((item, i) => (
                  <div
                    key={i}
                    draggable
                    onDragStart={() => setDraggedIndex(i)}
                    onDragEnd={() => setDraggedIndex(null)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (draggedIndex !== null && draggedIndex !== i) {
                        moveGalleryItem(draggedIndex, i);
                      }
                      setDraggedIndex(null);
                    }}
                    style={{
                      position: "relative",
                      width: 84,
                      height: 84,
                      borderRadius: 12,
                      overflow: "hidden",
                      border: "2.5px solid #111",
                      boxShadow: "2px 2px 0 #111",
                      flexShrink: 0,
                      background: "#f5f5f5",
                      cursor: "grab",
                      opacity: draggedIndex === i ? 0.4 : 1,
                    }}
                  >
                    <img
                      src={item.preview}
                      alt=""
                      draggable={false}
                      style={{ width: "100%", height: "100%", objectFit: "cover", pointerEvents: "none" }}
                    />

                    {/* Order number badge */}
                    <span
                      style={{
                        position: "absolute",
                        top: 4,
                        left: 4,
                        minWidth: 18,
                        height: 18,
                        borderRadius: 6,
                        background: "#FFE033",
                        border: "1.5px solid #111",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 10,
                        padding: "0 3px",
                        ...fredoka,
                        color: "#111",
                      }}
                    >
                      {i + 1}
                    </span>

                    {/* Remove */}
                    <button
                      onClick={() => removeGalleryItem(i)}
                      aria-label="Remove image"
                      style={{
                        position: "absolute",
                        top: 4,
                        right: 4,
                        width: 20,
                        height: 20,
                        borderRadius: "50%",
                        background: "#fff",
                        border: "2px solid #111",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        fontSize: 11,
                        lineHeight: 1,
                        padding: 0,
                        ...fredoka,
                      }}
                    >
                      ×
                    </button>

                    {/* Move left / right */}
                    <div
                      style={{
                        position: "absolute",
                        bottom: 4,
                        left: 4,
                        right: 4,
                        display: "flex",
                        justifyContent: "space-between",
                      }}
                    >
                      <button
                        onClick={() => moveGalleryItem(i, i - 1)}
                        disabled={i === 0}
                        aria-label="Move earlier"
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: 6,
                          background: "#fff",
                          border: "1.5px solid #111",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          cursor: i === 0 ? "default" : "pointer",
                          opacity: i === 0 ? 0.35 : 1,
                          fontSize: 10,
                          lineHeight: 1,
                          padding: 0,
                          ...fredoka,
                        }}
                      >
                        ‹
                      </button>
                      <button
                        onClick={() => moveGalleryItem(i, i + 1)}
                        disabled={i === galleryItems.length - 1}
                        aria-label="Move later"
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: 6,
                          background: "#fff",
                          border: "1.5px solid #111",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          cursor: i === galleryItems.length - 1 ? "default" : "pointer",
                          opacity: i === galleryItems.length - 1 ? 0.35 : 1,
                          fontSize: 10,
                          lineHeight: 1,
                          padding: 0,
                          ...fredoka,
                        }}
                      >
                        ›
                      </button>
                    </div>
                  </div>
                ))}

                {/* Add-more tile */}
                <div
                  onClick={() => galleryInputRef.current?.click()}
                  style={{
                    width: 84,
                    height: 84,
                    borderRadius: 12,
                    border: "2.5px dashed #111",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    flexShrink: 0,
                    background: "#fafafa",
                    ...fredoka,
                    fontSize: 22,
                    color: "#888",
                  }}
                >
                  +
                </div>
              </div>

              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*"
                multiple
                style={{ display: "none" }}
                onChange={handleGalleryPick}
              />

              <p style={{ ...fredoka, fontSize: 11, color: "#bbb", margin: "8px 0 0" }}>
                {galleryItems.length > 0
                  ? `${galleryItems.length} image${galleryItems.length > 1 ? "s" : ""} · drag a thumbnail to reorder, or use ‹ › to move it — order shown here is the order it'll appear in the popup.`
                  : "Click the + tile or drag multiple images in. These show as a gallery in the project popup, alongside the cover image."}
              </p>
            </div>

            {/* Description */}
            <div style={{ gridColumn: "1 / -1" }}>
              <label style={labelStyle}>Description</label>
              <textarea
                style={{ ...inputStyle, minHeight: 80, resize: "vertical" }}
                placeholder="Short description of the project..."
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
              />
            </div>

            {/* Technologies */}
            <div style={{ gridColumn: "1 / -1" }}>
              <label style={labelStyle}>Technologies (comma separated)</label>
              <input
                style={inputStyle}
                placeholder="Next.js, Tailwind CSS, Supabase"
                value={form.technologies}
                onChange={(e) =>
                  setForm((f) => ({ ...f, technologies: e.target.value }))
                }
              />
            </div>

            {/* Links */}
            <div>
              <label style={labelStyle}>Live URL</label>
              <input
                style={inputStyle}
                placeholder="https://..."
                value={form.live}
                onChange={(e) =>
                  setForm((f) => ({ ...f, live: e.target.value }))
                }
              />
            </div>
            <div>
              <label style={labelStyle}>GitHub URL</label>
              <input
                style={inputStyle}
                placeholder="https://github.com/..."
                value={form.github}
                onChange={(e) =>
                  setForm((f) => ({ ...f, github: e.target.value }))
                }
              />
            </div>
            <div>
              <label style={labelStyle}>Figma URL</label>
              <input
                style={inputStyle}
                placeholder="https://figma.com/..."
                value={form.figma}
                onChange={(e) =>
                  setForm((f) => ({ ...f, figma: e.target.value }))
                }
              />
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
            <button
              onClick={handleSave}
              disabled={saving || uploading || uploadingGallery}
              style={{
                ...fredoka,
                fontSize: 14,
                background: "#FFE033",
                border: "2.5px solid #111",
                borderRadius: 12,
                padding: "11px 28px",
                cursor: "pointer",
                boxShadow: "3px 3px 0 #111",
                opacity: saving || uploading || uploadingGallery ? 0.6 : 1,
              }}
            >
              {uploading
                ? "Uploading image…"
                : uploadingGallery
                  ? "Uploading gallery…"
                  : saving
                    ? "Saving…"
                    : editId
                      ? "Update project"
                      : "Add project"}
            </button>
            {editId && (
              <button
                onClick={resetForm}
                style={{
                  ...fredoka,
                  fontSize: 14,
                  background: "#fff",
                  border: "2.5px solid #111",
                  borderRadius: 12,
                  padding: "11px 20px",
                  cursor: "pointer",
                  boxShadow: "3px 3px 0 #111",
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </div>

        {/* ── Project list ── */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
          <h2 style={{ ...fredoka, fontSize: 20, margin: 0 }}>
            All projects ({projects.length})
          </h2>
          {reordering && (
            <span style={{ ...fredoka, fontSize: 11, color: "#aaa" }}>saving order…</span>
          )}
        </div>

        {!loading && projects.length > 0 && (
          <p style={{ ...fredoka, fontSize: 11, color: "#bbb", marginBottom: 12 }}>
            Drag a card (or use ‹ ›) to reorder — the top card shows first on your live portfolio.
          </p>
        )}

        {loading ? (
          <p style={{ ...fredoka, color: "#aaa" }}>Loading…</p>
        ) : projects.length === 0 ? (
          <p style={{ ...fredoka, color: "#aaa" }}>
            No projects yet. Add one above!
          </p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {projects.map((p, i) => (
              <div
                key={p.id}
                draggable
                onDragStart={() => setDraggedProjectIndex(i)}
                onDragEnd={() => setDraggedProjectIndex(null)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (draggedProjectIndex !== null && draggedProjectIndex !== i) {
                    moveProject(draggedProjectIndex, i);
                  }
                  setDraggedProjectIndex(null);
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  background: "#fff",
                  border: "2.5px solid #111",
                  borderRadius: 16,
                  padding: "14px 18px",
                  boxShadow: "4px 4px 0 #111",
                  cursor: "grab",
                  opacity: draggedProjectIndex === i ? 0.4 : 1,
                }}
              >
                {/* Order number + move arrows */}
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, flexShrink: 0 }}>
                  <span
                    style={{
                      minWidth: 22,
                      height: 22,
                      borderRadius: 7,
                      background: "#FFE033",
                      border: "2px solid #111",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 11,
                      ...fredoka,
                      color: "#111",
                    }}
                  >
                    {i + 1}
                  </span>
                  <div style={{ display: "flex", gap: 3 }}>
                    <button
                      onClick={() => moveProject(i, i - 1)}
                      disabled={i === 0}
                      aria-label="Move up"
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: 6,
                        background: "#fff",
                        border: "1.5px solid #111",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: i === 0 ? "default" : "pointer",
                        opacity: i === 0 ? 0.35 : 1,
                        fontSize: 10,
                        lineHeight: 1,
                        padding: 0,
                        ...fredoka,
                      }}
                    >
                      ‹
                    </button>
                    <button
                      onClick={() => moveProject(i, i + 1)}
                      disabled={i === projects.length - 1}
                      aria-label="Move down"
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: 6,
                        background: "#fff",
                        border: "1.5px solid #111",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: i === projects.length - 1 ? "default" : "pointer",
                        opacity: i === projects.length - 1 ? 0.35 : 1,
                        fontSize: 10,
                        lineHeight: 1,
                        padding: 0,
                        ...fredoka,
                      }}
                    >
                      ›
                    </button>
                  </div>
                </div>

                <div
                  style={{
                    width: 64,
                    height: 48,
                    borderRadius: 10,
                    overflow: "hidden",
                    border: "2px solid #111",
                    flexShrink: 0,
                    background: "#f5f5f5",
                  }}
                >
                  <img
                    src={p.image}
                    alt={p.title}
                    draggable={false}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      pointerEvents: "none",
                    }}
                  />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ ...fredoka, fontSize: 15, margin: 0 }}>
                    {p.title}
                  </p>
                  <p
                    style={{
                      ...fredoka,
                      fontSize: 11,
                      color: "#888",
                      margin: 0,
                    }}
                  >
                    {p.category} · {(p.technologies ?? []).join(", ")}
                    {p.images && p.images.length > 0
                      ? ` · ${p.images.length} gallery image${p.images.length > 1 ? "s" : ""}`
                      : ""}
                  </p>
                </div>
                <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                  <button
                    onClick={() => handleEdit(p)}
                    style={{
                      ...fredoka,
                      fontSize: 12,
                      background: "#FFE033",
                      border: "2px solid #111",
                      borderRadius: 10,
                      padding: "7px 14px",
                      cursor: "pointer",
                      boxShadow: "2px 2px 0 #111",
                    }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setDeleteId(p.id)}
                    style={{
                      ...fredoka,
                      fontSize: 12,
                      background: "#fff",
                      border: "2px solid #e55",
                      borderRadius: 10,
                      padding: "7px 14px",
                      cursor: "pointer",
                      boxShadow: "2px 2px 0 #e55",
                      color: "#e55",
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Delete confirm modal ── */}
      {deleteId && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 50,
          }}
        >
          <div
            style={{
              background: "#fff",
              border: "2.5px solid #111",
              borderRadius: 20,
              padding: "32px 28px",
              boxShadow: "6px 6px 0 #111",
              width: 320,
              textAlign: "center",
            }}
          >
            <p style={{ ...fredoka, fontSize: 18, marginBottom: 8 }}>
              Delete project?
            </p>
            <p
              style={{
                ...fredoka,
                fontSize: 13,
                color: "#888",
                marginBottom: 24,
              }}
            >
              This can't be undone.
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button
                onClick={() => handleDelete(deleteId)}
                style={{
                  ...fredoka,
                  fontSize: 14,
                  background: "#e55",
                  color: "#fff",
                  border: "2px solid #e55",
                  borderRadius: 12,
                  padding: "10px 22px",
                  cursor: "pointer",
                  boxShadow: "3px 3px 0 #a00",
                }}
              >
                Yes, delete
              </button>
              <button
                onClick={() => setDeleteId(null)}
                style={{
                  ...fredoka,
                  fontSize: 14,
                  background: "#fff",
                  border: "2.5px solid #111",
                  borderRadius: 12,
                  padding: "10px 22px",
                  cursor: "pointer",
                  boxShadow: "3px 3px 0 #111",
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}