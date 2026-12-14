import React from 'react';
import { Check, X, Plus, Star, Quote } from 'lucide-react';
import {
  PROBLEM_POINTS, TRANSFORMATION_STORIES, TESTIMONIALS_LANDING, FAQ_ITEMS_LANDING,
  PAGE_PREVIEWS_ROW1, PAGE_PREVIEWS_ROW2,
} from '../pages/LandingHelpers';
import { useCountry } from '../lib/CountryContext';
import { PricingCard, SectionTitle, Motif, GLOBAL_RATE } from '../pages/LandingPage';

interface BelowFoldSectionsProps {
  openFaqIndex: number | null;
  setOpenFaqIndex: (index: number | null) => void;
  openPaymentModal: () => void;
}

/** '/renders/RENDER-1.jpg' -> '/web/renders/RENDER-1.webp' (same picture, a fraction of the data) */
const light = (src: string) => src.replace('/renders/', '/web/renders/').replace(/\.jpg$/, '.webp');

/** Review card (layout adapted from a 21st.dev testimonials marquee). */
const ReviewCard: React.FC<{ name: string; role: string; content: string }> = ({ name, role, content }) => (
  <figure className="flex w-[290px] shrink-0 flex-col rounded-[22px] border border-sand bg-white p-5 text-left">
    <div className="flex gap-0.5">{[0, 1, 2, 3, 4].map((j) => <Star key={j} size={13} className="fill-gold text-gold" />)}</div>
    <blockquote className="mt-3 line-clamp-5 flex-1 whitespace-normal text-[14.5px] leading-relaxed text-ink/75">“{content}”</blockquote>
    <figcaption className="mt-4 flex items-center gap-2.5">
      <span className="flex size-9 items-center justify-center rounded-full bg-ink font-heading text-[15px] text-gold-light">{name[0]}</span>
      <span>
        <span className="block text-[14px] font-semibold text-ink">{name}</span>
        <span className="block text-[12px] text-ink/50">{role}</span>
      </span>
    </figcaption>
  </figure>
);

/** Circular guarantee seal with a woven-dot ring. */
const GuaranteeSeal: React.FC = () => (
  <svg viewBox="0 0 120 120" className="size-24 shrink-0" aria-hidden="true">
    <circle cx="60" cy="60" r="56" fill="#17110d" />
    <circle cx="60" cy="60" r="49" fill="none" stroke="#f15a22" strokeWidth="1" strokeDasharray="2 4" />
    <circle cx="60" cy="60" r="42" fill="none" stroke="#f15a22" strokeWidth="1.2" />
    <text x="60" y="58" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="900" fontSize="32" fill="#f15a22">7</text>
    <text x="60" y="74" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="8" letterSpacing="2" fill="#faf6f0">DAY</text>
    <text x="60" y="85" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="6.5" letterSpacing="1.5" fill="#faf6f0" opacity=".7">REFUND</text>
  </svg>
);

export const BelowFoldSections: React.FC<BelowFoldSectionsProps> = ({ openFaqIndex, setOpenFaqIndex, openPaymentModal }) => {
  const { country } = useCountry();

  const faqs = [
    { question: `Can I pay in ${country.currencyCode}?`, answer: `Yes. You pay ${country.formattedPrice} in ${country.currencyCode} on Selar's secure checkout page. One payment, no monthly fees, lifetime access.` },
    { question: 'Can I really work for clients abroad from here?', answer: `Yes. Design work is delivered as files, so clients in the US, UK and Europe can hire you from anywhere. We show you how to build a portfolio they trust, where to find them, and how to get paid in dollars, pounds or euros. Many pay ${GLOBAL_RATE} per design.` },
    { question: 'Do I need a laptop?', answer: 'You can watch every lesson on your phone. To practise the design software itself you will need a computer. We share the free and student versions and help you install them on WhatsApp.' },
    ...FAQ_ITEMS_LANDING,
  ];
  const half = Math.ceil(TESTIMONIALS_LANDING.length / 2);

  return (
    <>
      {/* ═══ STUDENT WORK ═══ */}
      <section className="cv-auto relative overflow-hidden bg-ink py-16 text-ivory">
        <div className="mudcloth-dark pointer-events-none absolute inset-0 opacity-25" />
        <div className="relative px-5">
          <SectionTitle dark kicker="Made by students" title={<>This could be your work <em className="not-italic text-clay">in 30 days</em></>} sub="Real renders from students who started where you are now." />
        </div>
        <div className="edge-fade relative flex flex-col gap-3">
          {[PAGE_PREVIEWS_ROW1, PAGE_PREVIEWS_ROW2].map((row, r) => (
            <div key={r} className={`${r ? 'animate-scroll-right' : 'animate-scroll-left'} gap-3 hover:pause`}>
              {[...row, ...row].map((src, i) => (
                <div key={`${r}-${i}`} className="aspect-[4/3] w-[230px] shrink-0 overflow-hidden rounded-2xl bg-ink-soft ring-1 ring-ivory/10 sm:w-[280px]">
                  <picture>
                    <source srcSet={light(src)} type="image/webp" />
                    <img src={src} alt="Student render" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                  </picture>
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className="relative mx-auto mt-12 grid max-w-5xl gap-3 px-5 md:grid-cols-2">
          {TRANSFORMATION_STORIES.map((story) => (
            <article key={story.name} className="rounded-[24px] border border-ivory/10 bg-ivory/[0.04] p-5 text-left">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-full bg-gold font-heading text-lg text-ink">{story.name[0]}</span>
                <div>
                  <p className="font-semibold">{story.name}</p>
                  <p className="text-[13px] text-gold-light">{story.role}</p>
                </div>
              </div>
              <div className="mt-4 grid gap-2.5">
                <div className="rounded-2xl bg-black/25 p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory/40">Before</p>
                  <p className="mt-1 text-[14px] leading-relaxed text-ivory/65">{story.before}</p>
                </div>
                <div className="rounded-2xl bg-gold/10 p-3.5 ring-1 ring-gold/30">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-light">After 15 days</p>
                  <p className="mt-1 text-[14px] leading-relaxed text-ivory/90">{story.after}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ═══ ALONE VS AVADA ═══ */}
      <section className="cv-auto mx-auto max-w-5xl px-5 py-16">
        <SectionTitle kicker="Why it works" title={<>Struggling alone vs. <em className="not-italic text-clay">learning with Avada</em></>} />
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-[24px] border border-sand bg-white p-5 text-left">
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.18em] text-ink/45">Learning alone</p>
            <ul className="mt-4 space-y-3.5">
              {PROBLEM_POINTS.map((p) => (
                <li key={p.text} className="flex items-start gap-3 text-[14.5px] leading-relaxed text-ink/60">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-sand text-ink/50"><X size={12} strokeWidth={3} /></span>
                  {p.text}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[24px] bg-ink p-5 text-left text-ivory">
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.18em] text-gold-light">With Avada</p>
            <ul className="mt-4 space-y-3.5">
              {[
                'A clear path: AutoCAD → Revit → SketchUp → V-Ray → AI',
                '3 real paid freelance projects included ($300 value)',
                'Free and student software download links',
                'Help on WhatsApp 24/7 whenever you get stuck',
              ].map((t) => (
                <li key={t} className="flex items-start gap-3 text-[14.5px] leading-relaxed text-ivory/85">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-gold text-ink"><Check size={12} strokeWidth={3} /></span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <figure className="relative mt-3 overflow-hidden rounded-[24px] border border-gold/30 bg-gold-pale/60 p-6 text-left">
          <Quote size={44} className="absolute right-4 top-3 text-gold/30" />
          <blockquote className="text-pretty font-heading text-[19px] leading-snug text-ink">
            Learning 3D software by yourself is hard. That's why every student gets our team on WhatsApp, 24/7, from download links to fixing your render at 2 AM.
          </blockquote>
          <figcaption className="mt-3 text-[13.5px] font-semibold text-clay">The Avada team</figcaption>
        </figure>
      </section>

      {/* ═══ REVIEWS (two rows, faded edges) ═══ */}
      <section className="cv-auto overflow-hidden border-y border-sand bg-white py-16">
        <div className="px-5">
          <SectionTitle
            kicker="Student reviews"
            title="Loved by 50,000+ learners"
            sub={<span className="inline-flex items-center gap-1.5">{[0, 1, 2, 3, 4].map((i) => <Star key={i} size={15} className="fill-gold text-gold" />)} <strong className="font-semibold text-ink">4.9</strong> average rating</span>}
          />
        </div>
        <div className="edge-fade flex flex-col gap-3">
          {[TESTIMONIALS_LANDING.slice(0, half), TESTIMONIALS_LANDING.slice(half)].map((row, r) => (
            <div key={r} className={`${r ? 'animate-scroll-right' : 'animate-scroll-left'} gap-3 hover:pause`} style={{ animationDuration: '60s' }}>
              {[...row, ...row, ...row, ...row].map((t, i) => <ReviewCard key={`${r}-${i}`} {...t} />)}
            </div>
          ))}
        </div>
      </section>

      {/* ═══ GUARANTEE ═══ */}
      <section className="cv-auto mx-auto max-w-3xl px-5 py-16">
        <div className="flex flex-col items-center gap-5 rounded-[28px] border border-sand bg-white p-7 text-center sm:flex-row sm:text-left">
          <GuaranteeSeal />
          <div>
            <h2 className="font-heading text-[26px] leading-tight text-ink">Try it for 7 days, risk-free</h2>
            <p className="text-pretty mt-2 text-[15px] leading-relaxed text-ink/60">
              Join today and look around. If it's not right for you, contact us within 7 days and we'll refund your full {country.formattedPrice}. No questions asked.
            </p>
          </div>
        </div>
      </section>

      {/* ═══ FAQ ═══ */}
      <section className="cv-auto mx-auto max-w-2xl px-5 pb-16">
        <SectionTitle kicker="Questions" title="Before you join" />
        <div className="divide-y divide-sand border-y border-sand">
          {faqs.map((faq, i) => {
            const open = openFaqIndex === i;
            return (
              <div key={faq.question}>
                <button type="button" onClick={() => setOpenFaqIndex(open ? null : i)} aria-expanded={open} className="flex w-full items-center justify-between gap-4 py-4 text-left text-[15.5px] font-semibold text-ink">
                  <span className="text-pretty">{faq.question}</span>
                  <span className={`flex size-7 shrink-0 items-center justify-center rounded-full border transition ${open ? 'rotate-45 border-clay bg-clay text-white' : 'border-sand-deep text-ink/50'}`}><Plus size={15} /></span>
                </button>
                {open && <p className="text-pretty pb-5 pr-10 text-[14.5px] leading-relaxed text-ink/60">{faq.answer}</p>}
              </div>
            );
          })}
        </div>
      </section>

      {/* ═══ COST OF WAITING ═══ */}
      <section className="cv-auto mx-auto max-w-3xl px-5 pb-16">
        <div className="rounded-[24px] border-2 border-ink bg-white p-6 text-left shadow-[5px_5px_0_#f15a22]">
          <p className="font-script text-[26px] leading-none text-clay">Think about it</p>
          <h2 className="mt-1 text-balance font-heading text-[26px] leading-[1.1] text-ink">Every month you wait is a month of client money you don't earn</h2>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-sand/60 p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/50">If you wait</p>
              <p className="mt-2 text-[14px] leading-relaxed text-ink/70">Same skills, same income, still watching others get the jobs.</p>
            </div>
            <div className="rounded-2xl bg-ink p-4 text-ivory">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-clay">If you start today</p>
              <p className="mt-2 text-[14px] leading-relaxed text-ivory/80">Client-ready in 15 days, with 3 paid projects done and global clients next.</p>
            </div>
          </div>
          <p className="mt-4 text-[14.5px] font-semibold text-ink">The course costs {country.formattedPrice} once. One design job pays that back.</p>
        </div>
      </section>

      {/* ═══ FINAL OFFER ═══ */}
      <section className="cv-auto relative overflow-hidden bg-ink px-5 py-16">
        <div className="mudcloth-dark pointer-events-none absolute inset-0 opacity-30" />
        <div className="relative">
          <Motif className="mx-auto mb-6 text-gold/80" />
          <SectionTitle dark kicker={`Students Week · ${country.name}`} title={<>Your first paid design <em className="not-italic text-clay">starts today</em></>} sub="12 courses, 3 paid projects, the playbook for global clients and 24/7 help. One small payment." />
          <PricingCard dark onClick={openPaymentModal} label="Start earning now" />
        </div>
      </section>
    </>
  );
};

export default BelowFoldSections;
