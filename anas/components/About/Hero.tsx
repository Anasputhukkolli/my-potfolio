import Image from 'next/image';
import Link from 'next/link';

const PHOTO = '/images/profile/anas1.png';

export default function Hero() {
  return (
    <section className="relative h-dvh overflow-hidden bg-[radial-gradient(circle_at_50%_40%,#fff27a,#ffd60a_55%,#f2a900)] text-black">
      <p className="absolute inset-x-0 top-[9%] text-center text-base font-semibold sm:left-[4%] sm:right-auto sm:top-[8%] sm:text-lg">Hi, I am</p>

      {/* Name stretches edge to edge, behind photo */}
      <h1 className="absolute inset-x-0 top-[13%] sm:left-[2%] sm:right-auto sm:top-[14%] sm:w-[96%]">
        {/* Mobile: two lines, each fitted to the exact same width */}
        <svg viewBox="0 0 1000 620" role="img" aria-label="Anas Asharaf" className="mx-auto block w-[92%] fill-white sm:hidden">
          <text x="0" y="290" textLength="1000" lengthAdjust="spacingAndGlyphs" fontSize="340">
            Anas
          </text>
          <text x="0" y="600" textLength="1000" lengthAdjust="spacingAndGlyphs" fontSize="340">
            Asharaf
          </text>
        </svg>
        <svg viewBox="0 0 1000 250" role="img" aria-label="Anas Asharaf" className="hidden w-full fill-white sm:block">
          <text x="0" y="220" textLength="1000" lengthAdjust="spacingAndGlyphs" fontSize="240">
            Anas Asharaf
          </text>
        </svg>
      </h1>

      <div className="absolute inset-x-0 bottom-0 h-[66%] sm:h-[82%]">
        <Image src={PHOTO} alt="" fill priority sizes="100vw" className="object-contain object-bottom" />
      </div>

      {/* Bottom fade keeps text readable */}
      <div className="absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-[#ffc300] from-45% to-transparent sm:h-2/5 sm:from-0%" />

      <div className="absolute bottom-20 left-5 right-5 lg:bottom-24 xl:bottom-8 text-center lg:left-[4%] lg:right-auto lg:text-left">
        <h2 className="mx-auto max-w-xs text-balance text-2xl leading-tight sm:max-w-sm sm:text-2xl sm:leading-tight lg:mx-0 lg:text-4xl">
          <span className="sm:hidden">Design. Build. Market.</span>
          <span className="hidden sm:inline">I design, build and market digital products</span>
        </h2>
        <div className="mt-4 flex items-center justify-center gap-5 sm:gap-3 text-sm font-semibold sm:mt-4 lg:justify-start">
          <Link href="/contact" className="rounded-full bg-black px-7 py-3 text-white sm:px-6">
            Start a project
          </Link>
          <Link href="/portfolio" className="py-3 underline underline-offset-4 sm:rounded-full sm:border sm:border-black sm:px-6 sm:no-underline">
            View my work
          </Link>
        </div>
      </div>

      <div className="absolute bottom-8 right-[4%] hidden w-72 rounded-2xl border border-white/60 bg-white/40 p-4 backdrop-blur-md xl:block">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <span className="size-2 rounded-full bg-green-600" />
          Available for work
        </p>
        <p className="mt-2 text-sm">Full stack developer, UI/UX designer and digital marketer </p>
        <ul className="mt-3 flex gap-2 text-xs font-semibold">
          {['UI/UX', 'React', 'Marketing'].map((skill) => (
            <li key={skill} className="rounded-full bg-white px-3 py-1">{skill}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}