'use client';

const EMAIL = 'anasputhukkolli09@gmail.com';

const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black';
const glass = 'rounded-2xl border border-white/60 bg-white/40 backdrop-blur-md';
const field =
  'mt-1 w-full rounded-xl border border-white bg-white/80 px-4 py-3 text-base font-normal outline-none focus:border-black focus:bg-white';

export default function ContactPage() {
  const send = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const subject = encodeURIComponent(`Portfolio message from ${data.get('name')}`);
    const body = encodeURIComponent(`${data.get('message')}\n\nReply to: ${data.get('email')}`);
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
  };

  const details = [
    { label: 'Email', value: EMAIL, href: `mailto:${EMAIL}` },
    { label: 'Phone', value: '+91 80******32', href: 'tel:+918089471732' },
    { label: 'Location', value: 'Kerala, India' },
  ];

  return (
    <article className="min-h-dvh bg-[radial-gradient(circle_at_50%_40%,#fff27a,#ffd60a_55%,#f2a900)] text-black">
      <div className="mx-auto grid min-h-dvh max-w-7xl content-center gap-8 px-5 pb-28 pt-8 lg:grid-cols-2 lg:gap-16 lg:px-[4%]">
        <div className="min-w-0">
          <h1 className="text-center text-6xl font-semibold leading-none text-white sm:text-8xl lg:text-left">
            Let’s work together
          </h1>
          <p className="mx-auto mt-4 max-w-sm text-balance text-center text-2xl font-semibold leading-tight lg:mx-0 lg:text-left">
            Open for freelance and full-time opportunities.
          </p>

          <dl className={`${glass} mt-8 space-y-4 p-5`}>
            {details.map((d) => (
              <div key={d.label}>
                <dt className="text-xs font-semibold text-black/60">{d.label}</dt>
                <dd className="break-all text-lg font-semibold">
                  {d.href ? <a href={d.href} className={`hover:underline ${focus}`}>{d.value}</a> : d.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <form onSubmit={send} className={`${glass} space-y-4 self-center p-5 sm:p-8`}>
          <label className="block text-sm font-semibold">
            Name
            <input name="name" required autoComplete="name" className={field} />
          </label>
          <label className="block text-sm font-semibold">
            Email
            <input name="email" type="email" required autoComplete="email" className={field} />
          </label>
          <label className="block text-sm font-semibold">
            Message
            <textarea name="message" required rows={4} className={`${field} resize-none`} />
          </label>
          <button type="submit" className={`w-full rounded-full bg-black py-3 font-semibold text-white hover:bg-black/80 ${focus}`}>
            Send message
          </button>
        </form>
      </div>
    </article>
  );
} 