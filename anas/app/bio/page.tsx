import AboutText from '@/components/About/AboutText';
import SkillsSection from '@/components/About/SkillsSection';

export default function BioPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-10 px-5 pt-10 pb-28">
      <h1 className="text-4xl font-black uppercase">About</h1>
      <AboutText />
      <h2 className="text-2xl font-black uppercase">Skills</h2>
      <SkillsSection />
    </article>
  );
}