import React from 'react';

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-ink text-cream">
      {/* ambient spice-dust dots, decorative only */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: 'radial-gradient(circle, var(--color-saffron) 1.5px, transparent 1.5px)',
          backgroundSize: '28px 28px',
        }}
      />

      <div className="relative mx-auto max-w-6xl px-6 py-16 sm:py-24">
        <p className="font-display text-sm uppercase tracking-[0.25em] text-saffron">
          Tonight's tasting menu
        </p>
        <h1 className="mt-4 max-w-2xl font-display text-4xl font-medium leading-[1.05] sm:text-6xl">
          Cooked to order,
          <br />
          <span className="italic text-saffron">delivered like it matters.</span>
        </h1>
        <p className="mt-6 max-w-md text-clay-light">
          Every dish on this menu is plated when you order it — no steam
          trays, no guesswork. Pick a category below and build your plate.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href="#menu"
            className="rounded-full bg-saffron px-6 py-3 text-sm font-semibold text-ink transition hover:bg-saffron-dark"
          >
            See the menu
          </a>
          <a
            href="#how-it-works"
            className="rounded-full border border-cream/30 px-6 py-3 text-sm font-semibold text-cream transition hover:bg-cream/10"
          >
            How delivery works
          </a>
        </div>
      </div>

      {/* torn-edge transition into the cream page below */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 right-0 h-4 bg-cream"
        style={{
          maskImage:
            'linear-gradient(to bottom, transparent 0, transparent 8px, black 8px)',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0, transparent 8px, black 8px)',
        }}
      />
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 right-0 h-3 translate-y-px"
        style={{
          backgroundImage:
            'radial-gradient(circle at 8px 0px, transparent 6px, var(--color-cream) 6.5px)',
          backgroundSize: '18px 12px',
          backgroundRepeat: 'repeat-x',
        }}
      />
    </section>
  );
}
