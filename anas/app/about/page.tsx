'use client';

import { useState } from 'react';

const tabs = ['Me', 'Skills', 'Experience', 'Projects'] as const;

const skills = {
  Programming: 'Python, SQL',
  'Web and backend': 'HTML, Tailwind CSS, React, Next.js, Django',
  Databases: 'MySQL, PostgreSQL',
  'Cloud and mobile': 'Firebase, Supabase, React Native',
  'Tools and platforms': 'Git, GitHub, Vercel',
  Design: 'Photoshop, Canva, Figma',
  Leadership: 'Mentoring, Team Leadership',
  'Soft skills': 'Problem Solving, Communication, Adaptability',
};

const experience = [
  { place: 'Kalkus, digital studio', date: 'Sep 2025 – Present', role: 'Technical Lead (part-time)', text: 'Oversee website development and deployment, working with design and content teams.' },
  { place: 'Talrop / Steyp', date: 'Nov 2022 – 2026', role: 'Full Stack, React Native and Generative AI Intern, Master Tutor', text: 'Built web and mobile apps, explored AI models and mentored junior developers.' },
  { place: 'Zappq, doctor booking app', date: 'Mar – Oct 2025', role: 'Web Developer (part-time)', text: 'Maintained the company website, added user feedback features and app redirection.' },
  { place: 'TACS MEA', date: 'May 2025 – 2026', role: 'Student Lead', text: 'Organised technical events, workshops and hackathons.' },
  { place: 'IEEE MEA Student Branch', date: 'Jan 2024 – 2026', role: 'Web Master and IAS Vice Chairperson', text: 'Managed the branch website and led Industry Applications Society initiatives.' },
];

const projects = [
  { name: 'Smart Shopping Cart', text: 'RFID billing with a companion mobile app and AI product recommendations.' },
  { name: 'College Event Management System', text: 'Event creation and registration, with AI poster generation.' },
  { name: 'AI Chatbot', text: 'Answers company questions using scraped data and an LLM (Talrop).' },
  { name: 'E-commerce and web apps', text: 'Online store, static and dynamic sites with React, Next.js and databases.' },
];

const certifications = ['Django Full Stack Developer', 'React Native App Developer', 'Seven-Month Industry Experience'];

const content = {
  Me: (
    <>
      <p className="text-xl font-semibold lg:text-3xl">Developer, designer and digital marketer.</p>
      <p className="mt-3 text-sm leading-relaxed lg:text-lg">
        Motivated B.Tech Computer Science graduate with hands-on experience in web development using Python,
        Django, React, and modern frontend technologies. Skilled in building real-world projects,
        problem-solving, and mentoring peers.
      </p>
      <p className="mt-3 text-sm lg:text-base">MEA Engineering College, KTU. CGPA 7.16</p>
      <p className="mt-2 text-sm lg:text-base">Certified: {certifications.join(', ')}</p>
    </>
  ),
  Skills: Object.entries(skills).map(([group, items]) => (
    <div key={group} className="border-t border-white/20 py-2">
      <h3 className="text-[#ffd60a]">{group}</h3>
      <p className="text-sm lg:text-base">{items}</p>
    </div>
  )),
  Experience: experience.map((job) => (
    <div key={job.place} className="border-t border-white/20 py-2">
      <h3 className="text-lg">{job.place}</h3>
      <p className="text-xs font-semibold">{job.role}, {job.date}</p>
      <p className="text-sm">{job.text}</p>
    </div>
  )),
  Projects: projects.map((project) => (
    <div key={project.name} className="border-t border-white/20 py-3">
      <h3 className="text-xl">{project.name}</h3>
      <p className="text-sm lg:text-base">{project.text}</p>
    </div>
  )),
};

const stickers = {
  Me: 'bg-black text-white -rotate-3',
  Skills: 'bg-white rotate-2',
  Experience: 'bg-white rotate-1',
  Projects: 'bg-black text-white -rotate-2',
};

const tape = 'React ★ Django ★ Next.js ★ Python ★ Figma ★ Supabase ★ React Native ★ ';
const hard = 'border-2 border-black shadow-[5px_5px_0_#000]';

export default function AboutPage() {
  const [open, setOpen] = useState<(typeof tabs)[number] | null>(null);

  return (
    <article className="relative flex h-dvh flex-col overflow-hidden bg-[radial-gradient(circle_at_50%_40%,#fff27a,#ffd60a_55%,#f2a900)] pb-20 pt-5 text-black lg:pb-24">
      <style>{`
        @keyframes tape { to { transform: translateX(-50%); } }
        @keyframes pop { from { transform: scale(.6) rotate(-6deg); opacity: 0; } }
        @media (prefers-reduced-motion: reduce) { .move { animation: none !important; } }
      `}</style>

      <h1 className="shrink-0 -rotate-3 text-center text-[19vw] leading-[0.95] text-white lg:text-[9vw]">
        Yo, I&apos;m Anas!
      </h1>

      <div className="-mx-4 my-4 shrink-0 rotate-2 overflow-hidden border-y-[3px] border-black bg-black py-2 text-lg font-bold text-[#ffd60a]">
        <div className="move flex w-max whitespace-nowrap" style={{ animation: 'tape 18s linear infinite' }}>
          <span>{tape.repeat(3)}</span>
          <span aria-hidden="true">{tape.repeat(3)}</span>
        </div>
      </div>

      <div className="mx-auto grid min-h-0 w-full max-w-5xl flex-1 grid-cols-2 gap-4 px-5 pb-2 lg:grid-cols-4 lg:items-center">
        {tabs.map((t) => (
          <button key={t} onClick={() => setOpen(t)}
            className={`h-full max-h-64 min-h-0 rounded-[2rem] text-2xl font-black transition-transform hover:rotate-0 hover:scale-105 active:translate-x-1.5 active:translate-y-1.5 active:shadow-none lg:text-3xl ${hard} ${stickers[t]}`}>
            {t}
          </button>
        ))}
      </div>

      {open && (
        <div role="dialog" aria-label={open} className={`move absolute inset-x-4 bottom-24 top-4 mx-auto flex max-w-3xl flex-col rounded-[2rem] bg-black p-5 text-white ${hard}`} style={{ animation: 'pop .25s ease-out' }}>
          <div className="flex shrink-0 items-center justify-between">
            <h2 className="text-4xl text-[#ffd60a]">{open}</h2>
            <button onClick={() => setOpen(null)} aria-label="Close" className="size-11 rounded-full bg-[#ffd60a] text-xl font-black text-black">✕</button>
          </div>
          <div className="mt-4 min-h-0 flex-1 overflow-y-auto">{content[open]}</div>
        </div>
      )}
    </article>
  );
}