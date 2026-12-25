'use client';

import Image from 'next/image';

const EMAIL = 'anasputhukkolli09@gmail.com';
const PHOTO = '/images/profile/anas1.png';

const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black';
const field =
  'w-full rounded-none border-b border-black/60 bg-transparent py-2 text-base outline-none placeholder:text-black/70 focus:border-b-2 focus:border-black';

export default function ContactPage() {
  const send = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const subject = encodeURIComponent(`Portfolio message from ${data.get('name')}`);
    const body = encodeURIComponent(`${data.get('message')}\n\nReply to: ${data.get('email')}`);
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
  };

  return (
    <section className="relative h-dvh overflow-y-auto overflow-x-hidden bg-[radial-gradient(circle_at_50%_40%,#fff27a,#ffd60a_55%,#f2a900)] text-black">
      <div className="relative flex h-full min-h-[34rem] flex-col pb-20 pt-4 lg:pb-8">
        <p className="shrink-0 text-center text-base font-semibold lg:px-[4%] lg:text-left lg:text-lg">Say hello</p>

        <h1 className="shrink-0 px-[4%] pt-1 lg:px-[2%]">
          <svg viewBox="0 0 1000 250" role="img" aria-label="Let’s talk" className="block max-h-[30vh] w-full fill-white">
            <text x="0" y="220" textLength="1000" lengthAdjust="spacingAndGlyphs" fontSize="260">Let’s talk</text>
          </svg>
        </h1>

        {/* photo overlaps the headline, like the hero */}
        <div className="pointer-events-none relative -mt-5 min-h-0 flex-1 lg:absolute lg:inset-x-0 lg:bottom-0 lg:mt-0 lg:h-[78%]">
          <Image src={PHOTO} alt="" fill priority sizes="100vw" className="object-contain object-bottom" />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#ffc300] to-transparent" />
        </div>

        <div className="relative shrink-0 px-5 lg:absolute lg:bottom-10 lg:left-[4%] lg:max-w-xs lg:px-0">
          <h2 className="text-balance text-center text-xl font-semibold leading-tight lg:text-left lg:text-4xl">
            Open for freelance and full-time work
          </h2>
          <p className="mt-2 hidden break-all text-sm font-semibold lg:block">
            <a href={`mailto:${EMAIL}`} className={`underline underline-offset-4 ${focus}`}>{EMAIL}</a>
            <span className="mt-1 block">Kerala, India</span>
          </p>
        </div>

        <form onSubmit={send} className="relative mx-auto mt-2 w-full max-w-md shrink-0 px-5 lg:absolute lg:bottom-10 lg:right-[4%] lg:w-80 lg:rounded-2xl lg:border lg:border-white/60 lg:bg-white/40 lg:p-5 lg:backdrop-blur-md">
          <div className="grid grid-cols-2 gap-x-4 lg:grid-cols-1">
            <input name="name" required autoComplete="name" placeholder="Name" aria-label="Name" className={field} />
            <input name="email" type="email" required autoComplete="email" placeholder="Email" aria-label="Email" className={field} />
          </div>
          <textarea name="message" required rows={1} placeholder="Message" aria-label="Message" className={`${field} resize-none lg:h-24`} />
          <div className="mt-4 flex items-center justify-center gap-5 text-sm font-semibold">
            <button type="submit" className={`rounded-full bg-black px-7 py-3 text-white ${focus}`}>Send message</button>
            <a href="tel:+918089471732" className={`py-3 underline underline-offset-4 ${focus}`}>Call me</a>
          </div>
        </form>
      </div>
    </section>
  );
}