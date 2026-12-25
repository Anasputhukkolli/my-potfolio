'use client';

import { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { supabase } from '@/lib/supabase';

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

const labels: Record<string, string> = {
  github: 'GitHub', figma: 'Figma', video: 'Video', dribbble: 'Dribbble', live: 'Live site',
};

const connect = [
  ['GitHub', 'https://github.com/anasputhukkolli'],
  ['Dribbble', 'https://dribbble.com/anasputhukkolli'],
  ['Figma', 'http://kalkus.in/posters'],
];

const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black';
const pill = `rounded-full border border-black px-5 py-2.5 text-sm font-semibold ${focus}`;
const glass = 'rounded-2xl border border-white/60 bg-white/40 backdrop-blur-md';

function withHttps(url: string) {
  return !url || url === '#' ? '#' : /^https?:\/\//.test(url) ? url : `https://${url}`;
}

function Links({ links }: { links: Project['links'] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {Object.entries(links ?? {}).map(([type, url]) => (
        <a key={type} href={withHttps(url)} target="_blank" rel="noopener noreferrer"
          className={`${pill} hover:bg-black hover:text-white`}>
          {labels[type] ?? 'Link'}
        </a>
      ))}
    </div>
  );
}

function Modal({ project, onClose }: { project: Project; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const gallery = [project.image, ...(project.images ?? [])].filter(Boolean);
  const [active, setActive] = useState(0);

  useEffect(() => {
    ref.current?.showModal();
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const step = (by: number) => setActive((i) => (i + by + gallery.length) % gallery.length);

  return (
    <dialog ref={ref} onClose={onClose}
      style={{ animation: 'pop .25s ease-out' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') step(1);
        if (e.key === 'ArrowLeft') step(-1);
      }}
      className="m-auto motion-reduce:!animate-none max-h-[90vh] w-[min(48rem,94vw)] overflow-y-auto rounded-2xl border border-white/60 bg-[#fffaf0] p-0 text-black backdrop:bg-black/50 backdrop:backdrop-blur-sm">
      <style>{`@keyframes pop { from { transform: translateY(16px); opacity: 0; } }`}</style>
      <div className="p-5">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-3xl font-semibold leading-tight">{project.title}</h2>
          <button onClick={onClose} aria-label="Close" className={`shrink-0 rounded-full bg-black p-3 text-white ${focus}`}>
            <X size={18} />
          </button>
        </div>
        <img src={gallery[active]} alt={project.title}
          className="max-h-96 w-full rounded-xl bg-white object-contain" />
        {gallery.length > 1 && (
          <div className="mt-3 flex gap-2 overflow-x-auto p-1">
            {gallery.map((src, i) => (
              <button key={i} onClick={() => setActive(i)} aria-label={`Image ${i + 1}`}
                className={`size-16 shrink-0 overflow-hidden rounded-lg border-2 ${focus} ${i === active ? 'border-black' : 'border-transparent'}`}>
                <img src={src} alt="" className="size-full object-cover" />
              </button>
            ))}
          </div>
        )}
        <p className="my-4 leading-relaxed">{project.description}</p>
        <ul className="mb-4 flex flex-wrap gap-2 text-xs font-semibold">
          {project.technologies?.map((t) => <li key={t} className="rounded-full bg-white px-3 py-1">{t}</li>)}
        </ul>
        <Links links={project.links} />
      </div>
    </dialog>
  );
}

export default function PortfolioPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState<'loading' | 'error' | 'ready'>('loading');
  const [selected, setSelected] = useState<Project | null>(null);

  const [index, setIndex] = useState(0);
  const startX = useRef(0);
  const swiped = useRef(false);

  useEffect(() => {
    supabase.from('projects').select('*')
      .order('sort_order', { ascending: true, nullsFirst: false })
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) return setStatus('error');
        setProjects(data as Project[]);
        setStatus('ready');
      });
  }, []);

  const categories = ['All', ...new Set(projects.map((p) => p.category))];
  const shown = category === 'All' ? projects : projects.filter((p) => p.category === category);
  const current = shown[index];
  const move = (by: number) =>
    setIndex((i) => Math.min(Math.max(i + by, 0), shown.length - 1));

  return (
    <article className="h-dvh overflow-hidden bg-[radial-gradient(circle_at_50%_40%,#fff27a,#ffd60a_55%,#f2a900)] text-black">
      <div className="mx-auto flex h-full max-w-7xl flex-col px-5 pb-20 pt-5 lg:px-[4%] lg:pb-24">
        <header className="flex shrink-0 flex-col items-center gap-3 lg:flex-row lg:items-end lg:justify-between">
          <h1 className="text-6xl font-semibold leading-none text-white sm:text-8xl">My work</h1>
          <div className="flex max-w-full gap-2 overflow-x-auto p-1">
            {categories.map((c) => (
              <button key={c} onClick={() => { setCategory(c); setIndex(0); }} aria-pressed={category === c}
                className={`${pill} shrink-0 ${category === c ? 'bg-black text-white' : ''}`}>
                {c}
              </button>
            ))}
          </div>
        </header>

        {status === 'loading' && <p className="py-20 text-center font-semibold">Loading projects…</p>}
        {status === 'error' && <p className="py-20 text-center font-semibold">Projects did not load. Refresh the page.</p>}
        {status === 'ready' && shown.length === 0 && <p className="py-20 text-center font-semibold">No projects yet.</p>}

        {current && (
          <div tabIndex={0} aria-roledescription="carousel"
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') move(1);
              if (e.key === 'ArrowLeft') move(-1);
            }}
            className="mt-3 flex min-h-0 flex-1 flex-col">
            <div className="relative min-h-0 flex-1 touch-pan-y overflow-hidden [perspective:1200px]"
              onPointerDown={(e) => { startX.current = e.clientX; swiped.current = false; }}
              onPointerUp={(e) => {
                const dx = e.clientX - startX.current;
                if (Math.abs(dx) > 40) { swiped.current = true; move(dx < 0 ? 1 : -1); }
              }}>
              {shown.map((p, i) => {
                const off = i - index;
                const far = Math.abs(off) > 2;
                return (
                  <button key={p.id} tabIndex={off ? -1 : 0} aria-hidden={far}
                    aria-label={off ? `Show ${p.title}` : `Open ${p.title}`}
                    onClick={() => { if (!swiped.current) off ? setIndex(i) : setSelected(p); }}
                    className={`absolute left-1/2 top-1/2 aspect-video max-h-[90%] w-[76%] overflow-hidden rounded-2xl border border-white/60 bg-white p-1.5 shadow-xl transition-all duration-500 motion-reduce:transition-none sm:w-[60%] ${focus}`}
                    style={{
                      transform: `translate(-50%, -50%) translateX(${off * 45}%) rotateY(${-Math.sign(off) * 45}deg) scale(${off ? 0.8 : 1})`,
                      zIndex: 10 - Math.abs(off),
                      opacity: far ? 0 : 1,
                      pointerEvents: far ? 'none' : 'auto',
                    }}>
                    <img src={p.image} alt="" draggable={false} className="size-full rounded-xl object-cover" />
                  </button>
                );
              })}
            </div>

            <div className={`${glass} mt-3 grid shrink-0 grid-cols-[minmax(0,1fr)] items-center gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto]`} aria-live="polite">
              <div className="min-w-0">
                <p className="text-xs font-semibold">{current.category}, {index + 1} of {shown.length}</p>
                <h2 title={current.title} className="truncate text-2xl font-semibold sm:text-3xl">{current.title}</h2>
              </div>
              <div className="flex items-center justify-between gap-2">
                <button onClick={() => move(-1)} disabled={index === 0} aria-label="Previous" className={`${pill} disabled:opacity-30`}>←</button>
                <button onClick={() => setSelected(current)} className={`${pill} flex-1 bg-black text-white`}>View details</button>
                <button onClick={() => move(1)} disabled={index === shown.length - 1} aria-label="Next" className={`${pill} disabled:opacity-30`}>→</button>
              </div>
            </div>
          </div>
        )}

        <footer className="mt-auto flex shrink-0 justify-center gap-6 pt-3 text-sm font-semibold lg:justify-end">
          {connect.map(([name, url]) => (
            <a key={name} href={url} target="_blank" rel="noopener noreferrer" className={`underline underline-offset-4 ${focus}`}>
              {name}
            </a>
          ))}
        </footer>
      </div>

      {selected && <Modal project={selected} onClose={() => setSelected(null)} />}
    </article>
  );
}