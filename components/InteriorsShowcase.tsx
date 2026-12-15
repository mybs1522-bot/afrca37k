import React from 'react';

/** Example interior renders (AI-made with Krea 2, local ComfyUI) in /public/web/interiors. Not student work. */
const INTERIORS = [
  'living-01', 'bedroom-01', 'washroom-01', 'living-02', 'bedroom-02', 'washroom-02', 'living-03', 'bedroom-03', 'washroom-03', 'living-04', 'bedroom-04', 'washroom-04',
  'living-05', 'bedroom-05', 'washroom-05', 'living-06', 'bedroom-06', 'washroom-06', 'living-07', 'bedroom-07', 'washroom-07', 'living-08', 'bedroom-08', 'living-09',
];
const ROWS = [INTERIORS.slice(0, 12), INTERIORS.slice(12)];

export const InteriorsShowcase: React.FC = () => (
  <section className="relative overflow-hidden bg-ink py-14 text-ivory">
    <div className="mudcloth-dark pointer-events-none absolute inset-0 opacity-25" />
    <h2 className="text-balance relative mx-auto mb-8 max-w-xl px-5 text-center font-heading text-[30px] leading-[1.12] sm:text-[40px]">
      You can create these <span className="text-clay">in 15 days</span>
    </h2>
    <div className="edge-fade relative flex flex-col gap-3">
      {ROWS.map((row, r) => (
        <div key={r} className={`${r ? 'animate-scroll-right' : 'animate-scroll-left'} gap-3 hover:pause`}>
          {[...row, ...row].map((src, i) => (
            <div key={`${r}-${i}`} className="aspect-[4/3] w-[230px] shrink-0 overflow-hidden rounded-2xl bg-ink-soft ring-1 ring-ivory/10 sm:w-[280px]">
              <img src={`/web/interiors/${src}.webp`} alt={`Example ${src.split('-')[0]} render`} loading="lazy" decoding="async" width={480} height={360} className="h-full w-full object-cover" />
            </div>
          ))}
        </div>
      ))}
    </div>
  </section>
);

export default InteriorsShowcase;
