export default function AboutText() {
  const text = ` Motivated B.Tech Computer Science student with hands-on experience in web development using Python,
Django, React, and modern frontend technologies. Skilled in building real-world projects, problem-solving, and mentoring
peers. Quick learner with a strong interest in developing practical, scalable, and efficient software solutions`;
  return (
    <section>
      <div className="flex gap-4 bg-[#FFE033] border-[3px] border-black rounded-2xl px-5 py-4 shadow-[4px_4px_0_#000]">
        <span
          className="text-black font-black text-lg leading-none mt-0.5 flex-shrink-0"
          style={{ fontFamily: "'Fredoka One', cursive" }}
        >
          01
        </span>
        <p className="text-sm font-bold text-black leading-relaxed">{text}</p>
      </div>
    </section>
  );
}
