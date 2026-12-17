import React, { useState, useEffect, lazy, Suspense } from 'react';
import {
  ArrowRight, Check, X, Mail, Lock, Loader2, ShieldCheck, Zap, MessageCircle, Users, Briefcase,
  Laptop, Play, Star, Download, BookOpen, User, Award, Clock, GraduationCap, Globe, Home, Building2, Ruler, Sparkles, Landmark, TrendingUp,
} from 'lucide-react';
const BelowFoldSections = lazy(() => import('../components/BelowFoldSections'));
const BeforeAfterSlider = lazy(() => import('../components/BeforeAfterSlider'));
const CourseTopicsSheet = lazy(() => import('../components/CourseTopicsSheet'));
import { COURSES } from '../constants';
import { openSelarCheckout } from '../services/razorpay';
import { trackInitiateCheckout, trackLead, trackAddPaymentInfo, trackSubmitApplication, trackPurchase, trackCompleteRegistration } from '../lib/pixel';
import { useCountry } from '../lib/CountryContext';
import { InteriorsShowcase } from '../components/InteriorsShowcase';
import { SocialProofToast } from './LandingHelpers';

/* ════════════════════════════════════════════════════════════════════
   Design building blocks (shared with BelowFoldSections)
   Palette: ivory, sand, ink (espresso), clay (terracotta), gold, forest
   ════════════════════════════════════════════════════════════════════ */

// Real software logos for the "12 courses included" grid (4 per row, 3 rows)
const SOFTWARE_LOGOS: { name: string; src: string; tile?: string }[] = [
  { name: 'AutoCAD', src: '/web/logos/autocad.webp' },
  { name: 'Revit', src: '/web/logos/revit.webp' },
  { name: 'SketchUp', src: '/web/logos/sketchup.webp' },
  { name: '3ds Max', src: '/web/logos/3dsmax.webp' },
  { name: 'V-Ray', src: '/web/logos/vray.webp' },
  { name: 'Lumion', src: '/web/logos/lumion.webp' },
  { name: 'D5 Render', src: '/web/logos/d5.webp' },
  { name: 'Enscape', src: '/web/logos/enscape.webp' },
  { name: 'Unreal Engine', src: '/web/logos/unreal.svg', tile: 'bg-black ring-1 ring-white/15' },
  { name: 'Photoshop', src: '/web/logos/photoshop.webp' },
  { name: 'Midjourney', src: '/web/logos/midjourney.svg', tile: 'bg-black ring-1 ring-white/15' },
  { name: 'Stable Diffusion', src: '/web/logos/stablediffusion.svg', tile: 'bg-white' },
];

/** What overseas clients typically pay per design, shown on the page. Edit here if you want a different figure. */
export const GLOBAL_RATE = '$100–$300';


/** Countdown that ticks on its own, so the page does not re-render every second. */
const calcTimeLeft = () => {
  const D = (3 * 3600 + 36 * 60 + 20) * 1000, r = D - (Date.now() % D);
  return { h: Math.floor((r / 3600000) % 24), m: Math.floor((r / 60000) % 60), s: Math.floor((r / 1000) % 60) };
};
const two = (v: number) => v.toString().padStart(2, '0');
export const Countdown: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [t, setT] = useState(calcTimeLeft);
  useEffect(() => { const id = window.setInterval(() => setT(calcTimeLeft()), 1000); return () => window.clearInterval(id); }, []);
  return <span className={`tabular-nums ${className}`}>{two(t.h)}:{two(t.m)}:{two(t.s)}</span>;
};

/** Big boxed timer (hrs / min / sec) for right above the main button. */
export const CountdownBoxes: React.FC = () => {
  const [t, setT] = useState(calcTimeLeft);
  useEffect(() => { const id = window.setInterval(() => setT(calcTimeLeft()), 1000); return () => window.clearInterval(id); }, []);
  const parts: [number, string][] = [[t.h, 'hrs'], [t.m, 'min'], [t.s, 'sec']];
  return (
    <div className="flex items-start justify-center gap-1.5" role="timer" aria-label="Time left for the offer">
      {parts.map(([v, l], i) => (
        <React.Fragment key={l}>
          {i > 0 && <span aria-hidden="true" className="pt-1.5 font-heading text-[24px] leading-none text-clay">:</span>}
          <span className="flex flex-col items-center">
            <span className="min-w-[52px] rounded-xl bg-ink px-2 py-2 font-heading text-[26px] leading-none tabular-nums text-gold-light shadow-[0_3px_0_#f15a22]">{two(v)}</span>
            <span className="mt-1.5 text-[10.5px] font-bold uppercase tracking-wider text-ink/50">{l}</span>
          </span>
        </React.Fragment>
      ))}
    </div>
  );
};

/** Thin woven colour band. */
export const KenteStripe: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div aria-hidden="true" className={`kente-stripe h-1 w-full ${className}`} />
);

/** Gold diamond motif used as a divider. */
export const Motif: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg aria-hidden="true" viewBox="0 0 64 12" className={`h-3 w-16 ${className}`} fill="none">
    <path d="M0 6h22M42 6h22" stroke="currentColor" strokeWidth="1" />
    <path d="M32 1l5 5-5 5-5-5z" stroke="currentColor" strokeWidth="1.2" />
    <circle cx="32" cy="6" r="1.3" fill="currentColor" />
    <path d="M24 6l2-2 2 2-2 2zM36 6l2-2 2 2-2 2z" fill="currentColor" />
  </svg>
);

/** Same picture, lighter file for mobile data; falls back to the original JPG. */
export const LightImage: React.FC<React.ImgHTMLAttributes<HTMLImageElement> & { webp: string }> = ({ webp, ...img }) => (
  <picture>
    <source srcSet={webp} type="image/webp" />
    <img {...img} />
  </picture>
);

/** Price per course, rounded nicely, in the visitor's currency. */
export const perCourse = (price: number, symbol: string) => {
  const raw = price / Math.max(COURSES.length, 1);
  const rounded = raw >= 1000 ? Math.round(raw / 50) * 50 : raw >= 100 ? Math.round(raw / 5) * 5 : Math.round(raw);
  return `${symbol}${rounded.toLocaleString('en-US')}`;
};

/** Section heading: small eyebrow, serif title, one-line sub. */
export const SectionTitle: React.FC<{ kicker?: string; title: React.ReactNode; sub?: React.ReactNode; dark?: boolean }> = ({
  kicker, title, sub, dark,
}) => (
  <div className="mx-auto mb-8 max-w-xl text-center">
    {kicker && (
      <p className={`mb-1 font-script text-[26px] leading-none ${dark ? 'text-gold-light' : 'text-clay'}`}>{kicker}</p>
    )}
    <h2 className={`text-balance font-heading text-[30px] leading-[1.12] sm:text-[40px] ${dark ? 'text-ivory' : 'text-ink'}`}>{title}</h2>
    {sub && <p className={`text-pretty mt-3 text-[15.5px] leading-relaxed ${dark ? 'text-ivory/65' : 'text-ink/60'}`}>{sub}</p>}
  </div>
);

/** Primary buy button. */
export const BuyButton: React.FC<{ onClick: () => void; label?: string; className?: string }> = ({
  onClick, label = 'Get all 12 courses', className = '',
}) => (
  <button type="button" onClick={onClick} className={`btn-buy group w-full ${className}`}>
    <span className="flex items-center justify-center gap-2 text-[16.5px] font-semibold tracking-[-0.01em]">
      {label}
      <ArrowRight size={18} strokeWidth={2.5} className="shrink-0 transition-transform group-hover:translate-x-0.5" />
    </span>
  </button>
);

/** Small reassurance row shown under buy buttons. */
export const TrustRow: React.FC<{ dark?: boolean }> = ({ dark }) => (
  <div className={`flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[12.5px] font-medium ${dark ? 'text-ivory/60' : 'text-ink/55'}`}>
    <span className="inline-flex items-center gap-1.5"><Zap size={13} className={dark ? 'text-gold-light' : 'text-gold'} /> Instant access</span>
    <span className="inline-flex items-center gap-1.5"><ShieldCheck size={13} className={dark ? 'text-gold-light' : 'text-forest'} /> 7-day money-back</span>
    <span className="inline-flex items-center gap-1.5"><MessageCircle size={13} className="text-[#25D366]" /> WhatsApp help</span>
  </div>
);

const PLAN_FEATURES = [
  'All 12 software courses, beginner to pro',
  '3 paid freelance projects ($300 value)',
  'Freelancing playbook: find, pitch and price global clients',
  'Free & student software links + setup help',
  '10,000+ textures and 2,000+ 3D models',
  'Certificate of completion',
  '24/7 support on WhatsApp',
  'Lifetime access on phone or laptop',
];

/** Single-plan pricing card (structure adapted from a 21st.dev pricing block). */
export const PricingCard: React.FC<{ onClick: () => void; dark?: boolean; label?: string }> = ({ onClick, dark, label }) => {
  const { country } = useCountry();
  return (
    <div className={`relative mx-auto w-full max-w-md overflow-hidden rounded-[28px] text-left ${dark ? 'bg-ink-soft text-ivory ring-1 ring-gold/30' : 'gold-ring bg-white text-ink'}`}>
      <div className={`relative px-6 pb-5 pt-6 ${dark ? '' : 'bg-gradient-to-b from-gold-pale/70 to-white'}`}>
        <div className={`fade-b pointer-events-none absolute inset-0 ${dark ? 'mudcloth-dark opacity-40' : 'mudcloth-light'}`} />
        <div className="relative">
          <div className="flex items-center justify-between gap-3">
            <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-semibold ${dark ? 'border-gold/40 text-gold-light' : 'border-gold/50 bg-white/70 text-ink'}`}>
              <ShieldCheck size={13} /> One plan. Full access.
            </span>
            <span className="rounded-full bg-forest px-2.5 py-1 text-[11.5px] font-bold text-white">Save 66%</span>
          </div>
          <p className={`mt-4 text-[13px] font-medium ${dark ? 'text-ivory/60' : 'text-ink/55'}`}>Complete Design Bundle {country.flag}</p>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-2.5">
            <span className="whitespace-nowrap font-heading text-[clamp(38px,12vw,52px)] leading-none">{country.formattedPrice}</span>
            <span className={`whitespace-nowrap text-[16px] line-through ${dark ? 'text-ivory/35' : 'text-ink/35'}`}>{country.formattedOriginalPrice}</span>
          </div>
          <p className={`mt-2 text-[13px] ${dark ? 'text-ivory/60' : 'text-ink/55'}`}>
            One-time payment in {country.currencyCode} · <span className={`whitespace-nowrap font-semibold ${dark ? 'text-gold-light' : 'text-forest'}`}>{perCourse(country.price, country.currencySymbol)} per course</span>
          </p>
        </div>
      </div>

      <div className={`mx-6 h-px ${dark ? 'bg-ivory/10' : 'bg-sand'}`} />

      <ul className="space-y-2.5 px-6 py-5">
        {PLAN_FEATURES.map((f) => (
          <li key={f} className="flex items-start gap-2.5 text-[14.5px] leading-snug">
            <span className={`mt-0.5 flex size-[18px] shrink-0 items-center justify-center rounded-full ${dark ? 'bg-gold/20 text-gold-light' : 'bg-forest-light text-forest'}`}><Check size={12} strokeWidth={3} /></span>
            <span className={dark ? 'text-ivory/85' : 'text-ink/80'}>{f}</span>
          </li>
        ))}
      </ul>

      <div className={`border-t px-6 pb-6 pt-5 ${dark ? 'border-ivory/10 bg-black/20' : 'border-sand bg-ivory'}`}>
        <BuyButton onClick={onClick} label={label} />
        <p className={`mt-3 text-center text-[12.5px] font-medium ${dark ? 'text-ivory/60' : 'text-ink/55'}`}>
          Students Week price ends in <Countdown className={`font-semibold ${dark ? 'text-gold-light' : 'text-clay'}`} />
        </p>
        <div className="mt-3"><TrustRow dark={dark} /></div>
      </div>
    </div>
  );
};

/* ════════════════════════════════════════════════════════════════════
   Page pieces
   ════════════════════════════════════════════════════════════════════ */

const VIDEO_BASE = 'https://vz-51ff2d50-cfd.b-cdn.net/1f7b76dd-7d47-4f39-87af-bff5a6b02d08';
const VIDEO_IFRAME = 'https://iframe.mediadelivery.net/embed/494628/1f7b76dd-7d47-4f39-87af-bff5a6b02d08?autoplay=true&loop=true&muted=true&responsive=true';

/** Hero video as a plain <video>: fills its 16:9 frame in every phone browser (in-app browsers too).
    Phones get the 480p file (about 4 MB); it only starts downloading after the page has loaded.
    If the CDN refuses the file, it falls back to the Bunny player. */
const HeroVideo: React.FC = () => {
  const [ready, setReady] = useState(false);
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    const go = () => setReady(true);
    if (document.readyState === 'complete') { const t = window.setTimeout(go, 200); return () => window.clearTimeout(t); }
    window.addEventListener('load', go, { once: true });
    const t = window.setTimeout(go, 3000);
    return () => { window.removeEventListener('load', go); window.clearTimeout(t); };
  }, []);
  const src = typeof window !== 'undefined' && window.innerWidth >= 768 ? `${VIDEO_BASE}/play_720p.mp4` : `${VIDEO_BASE}/play_480p.mp4`;
  return (
    <div className="relative overflow-hidden rounded-[20px] border-[3px] border-ink bg-ink shadow-[6px_6px_0_#f15a22]">
      <div className="relative aspect-video w-full">
        {fallback ? (
          <iframe src={VIDEO_IFRAME} title="Avada course preview" className="absolute inset-0 h-full w-full border-0" allow="autoplay;encrypted-media;picture-in-picture;fullscreen;" allowFullScreen />
        ) : (
          <video
            className="absolute inset-0 h-full w-full object-contain"
            src={ready ? src : undefined}
            poster={`${VIDEO_BASE}/thumbnail.jpg`}
            autoPlay muted loop playsInline controls preload="none"
            onError={() => ready && setFallback(true)}
          />
        )}
      </div>
    </div>
  );
};

const LandingPage: React.FC = () => {
  const { country } = useCountry();
  const [showStickyBar, setShowStickyBar] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Payment sheet state
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showTopics, setShowTopics] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [fullNameError, setFullNameError] = useState(false);
  const [emailError, setEmailError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState<string | null>(null);

  useEffect(() => { window.scrollTo(0, 0); }, []);

  useEffect(() => {
    if (paymentSuccess) {
      trackPurchase({ transaction_id: paymentSuccess, value: country.price, currency: country.currencyCode });
      trackCompleteRegistration({ status: true });
    }
  }, [paymentSuccess, country]);

  useEffect(() => {
    const h = () => setShowStickyBar(window.scrollY > 760);
    window.addEventListener('scroll', h, { passive: true });
    return () => window.removeEventListener('scroll', h);
  }, []);

  useEffect(() => {
    if (!showPaymentModal) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [showPaymentModal]);

  const validateEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());
  const openPaymentModal = () => {
    setShowPaymentModal(true);
    trackInitiateCheckout({ value: country.price, currency: country.currencyCode });
  };

  const handlePayment = () => {
    let hasError = false;
    if (!fullName.trim()) { setFullNameError(true); hasError = true; } else { setFullNameError(false); }
    if (!email || !validateEmail(email)) { setEmailError(true); hasError = true; } else { setEmailError(false); }
    if (hasError) return;

    const cleanEmail = email.trim();
    const userData = { email: cleanEmail, name: fullName.trim() };
    trackLead({ content_name: 'Landing Page Form Submission', value: country.price, currency: country.currencyCode }, userData);
    trackSubmitApplication({ name: fullName.trim(), email: cleanEmail, value: country.price, currency: country.currencyCode }, userData);
    trackAddPaymentInfo({ content_name: 'Selar Quick Checkout', value: country.price, currency: country.currencyCode }, userData);

    setIsLoading(true);
    openSelarCheckout({ email: cleanEmail, name: fullName.trim(), currency: country.currencyCode, baseUrl: country.selarCheckoutBase });
    setIsLoading(false);
    setShowPaymentModal(false);
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-ivory font-sans text-ink antialiased selection:bg-gold-light/60">

      {/* ═══ OFFER BAR ═══ */}
      <div className="bg-ink text-ivory">
        <div className="mx-auto flex max-w-5xl items-center justify-center gap-2 px-3 py-2 text-[12.5px] font-medium">
          <span className="text-gold-light">12 Courses for 1 Price</span>
          <span className="text-ivory/30">|</span>
          <span>Ends in <Countdown className="font-semibold text-gold-light" /></span>
        </div>
      </div>

      <main>
        {/* ═══ 1. HERO ═══ */}
        <section className="relative">
          <div className="mudcloth-light fade-b pointer-events-none absolute inset-x-0 top-0 h-72" />
          <div className="relative mx-auto max-w-3xl px-5 pb-14 pt-7 text-center">
            <p className="font-script text-[30px] leading-none text-clay">We will teach YOU to</p>
            <h1 className="text-balance font-heading text-[36px] uppercase leading-[0.98] text-ink sm:text-6xl">
              Design homes, offices &amp; villas <span className="mt-1 block text-[30px] leading-none text-clay sm:text-5xl">and get clients worldwide</span>
            </h1>
            <p className="text-pretty mx-auto mt-4 max-w-lg text-[17px] font-semibold leading-snug text-ink">
              Clients in the US, UK and Europe pay in dollars, pounds and euros. Learn the skills in 15 days and start earning from them, right from {country.name}.
            </p>

            <div className="mt-6"><HeroVideo /></div>
            <p className="mt-4 inline-flex items-center gap-2 text-[13px] font-semibold text-ink/70">
              <span className="flex">{[0, 1, 2, 3, 4].map((i) => <Star key={i} size={13} className="fill-gold text-gold" />)}</span>
              4.9 from 50,000+ students
            </p>

            {/* what you walk away with */}
            <ul className="mx-auto mt-5 grid max-w-md gap-2 text-left">
              {[
                { Icon: Globe, t: <>Earn <strong className="font-extrabold text-ink">{GLOBAL_RATE}</strong> per design from overseas clients</> },
                { Icon: Home, t: <>Or charge <strong className="whitespace-nowrap font-extrabold text-ink">{country.earningRange}</strong> locally</> },
                { Icon: Briefcase, t: <><strong className="font-extrabold text-ink">3 paid projects</strong> included, so you earn while you learn</> },
                { Icon: Download, t: <><strong className="font-extrabold text-ink">Software install links</strong> included</> },
              ].map(({ Icon, t }, i) => (
                <li key={i} className="flex items-center gap-3 rounded-xl border-2 border-ink bg-white px-3 py-2.5 text-[14.5px] leading-snug text-ink/75 shadow-[3px_3px_0_#17110d]">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-clay text-white"><Icon size={17} /></span>
                  <span>{t}</span>
                </li>
              ))}
              {/* certificate: highlighted to catch attention */}
              <li className="relative flex items-center gap-3 rounded-xl border-2 border-ink bg-gradient-to-r from-gold-pale via-[#fff4d6] to-gold-pale px-3 py-3 text-[14.5px] leading-snug text-ink shadow-[3px_3px_0_#17110d]">
                <span className="absolute -top-2.5 right-3 rounded-full border-2 border-ink bg-clay px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-white">Global skill</span>
                <svg viewBox="0 0 48 48" className="size-11 shrink-0 drop-shadow-[0_2px_0_#17110d]" aria-hidden>
                  <path d="M15 30 L10 46 L17 42 L21 47 L24 34 Z" fill="#f15a22" stroke="#17110d" strokeWidth="1.5" strokeLinejoin="round" />
                  <path d="M33 30 L38 46 L31 42 L27 47 L24 34 Z" fill="#f15a22" stroke="#17110d" strokeWidth="1.5" strokeLinejoin="round" />
                  <path d="M24 2 l3.6 2.8 4.5-.6 1.7 4.2 4.2 1.7-.6 4.5L44.2 18l-2.8 3.6.6 4.5-4.2 1.7-1.7 4.2-4.5-.6L24 34.2l-3.6-2.8-4.5.6-1.7-4.2-4.2-1.7.6-4.5L3.8 18l2.8-3.6-.6-4.5 4.2-1.7 1.7-4.2 4.5.6Z" fill="#c9973b" stroke="#17110d" strokeWidth="1.5" strokeLinejoin="round" />
                  <circle cx="24" cy="18" r="9.5" fill="#fff8e6" stroke="#17110d" strokeWidth="1.3" />
                  <g fill="none" stroke="#17110d" strokeWidth="1.2">
                    <circle cx="24" cy="18" r="6" />
                    <ellipse cx="24" cy="18" rx="2.6" ry="6" />
                    <path d="M18 18h12M19 14.8h10M19 21.2h10" />
                  </g>
                </svg>
                <span><strong className="font-extrabold">Global skill certificate</strong> after you finish the course</span>
              </li>
            </ul>

            <div className="mx-auto mt-7 max-w-sm">
              <p className="mb-2.5 flex items-center justify-center gap-1.5 text-[13px] font-black uppercase tracking-wider text-clay">
                <Clock size={15} strokeWidth={2.6} aria-hidden="true" /> 66% off ends in
              </p>
              <CountdownBoxes />
              <div className="mt-4">
                <BuyButton onClick={openPaymentModal} label={`12 Courses for ${country.formattedPrice}`} />
              </div>
              <p className="mt-3 text-[13px] text-ink/55">
                <span className="line-through">{country.formattedOriginalPrice}</span> · One-time payment
              </p>

              {/* free bonus */}
              <div className="relative mt-6 flex items-center gap-3.5 rounded-2xl border-2 border-gold-light bg-[#fffbea] px-4 pb-3.5 pt-5 text-left">
                <span className="absolute -top-3 left-4 rounded-full bg-gold-light px-3 py-0.5 text-[11px] font-black uppercase tracking-wider text-ink">Included free</span>
                <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-ink text-[26px]">🎁</span>
                <span>
                  <span className="block font-heading text-[24px] leading-none text-ink">10,000+</span>
                  <span className="mt-1 block text-[14.5px] text-ink/75">Models, Materials &amp; Textures</span>
                </span>
              </div>
            </div>


            {/* proof strip */}
            <dl className="mx-auto mt-8 grid max-w-lg grid-cols-3 divide-x divide-sand rounded-2xl border border-sand bg-white/70">
              {[
                { Icon: GraduationCap, v: '12', l: 'pro courses' },
                { Icon: Clock, v: '15 days', l: 'to client-ready' },
                { Icon: Briefcase, v: '3', l: 'paid projects' },
              ].map(({ Icon, v, l }) => (
                <div key={l} className="flex flex-col items-center px-2 py-3.5">
                  <Icon size={17} className="mb-1.5 text-gold" />
                  <dt className="sr-only">{l}</dt>
                  <dd className="font-heading text-[21px] leading-none text-ink">{v}</dd>
                  <dd className="mt-1 text-[11.5px] font-medium text-ink/55">{l}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ═══ 1-logos. SOFTWARE YOU LEARN ═══ */}
        <section className="bg-ink px-5 py-9 text-ivory">
          <p className="text-center text-[11px] font-bold uppercase tracking-[0.2em] text-ivory/55">12 courses included</p>
          <ul className="mx-auto mt-5 grid max-w-md grid-cols-4 gap-x-2 gap-y-5 sm:max-w-xl">
            {SOFTWARE_LOGOS.map(({ name, src, tile }) => (
              <li key={name} className="flex flex-col items-center text-center">
                <span className={`flex size-[52px] items-center justify-center overflow-hidden rounded-[14px] sm:size-[60px] ${tile ?? 'bg-[#2f3338]'}`}>
                  <img
                    src={src}
                    alt=""
                    width={60}
                    height={60}
                    loading="lazy"
                    decoding="async"
                    className={tile ? 'size-[62%]' : 'size-full scale-[1.12] object-cover'}
                  />
                </span>
                <span className="mt-1.5 text-[11px] font-semibold leading-tight text-ivory/80">{name}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* ═══ 1a. WE HELP YOU TO ═══ */}
        <section className="bg-[#f8f9fa] px-5 py-14 sm:py-16">
          <h2 className="text-balance text-center font-heading text-[30px] leading-[1.12] text-ink sm:text-[40px]">We Help You To</h2>
          <div className="mx-auto mt-7 max-w-3xl space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { e: '💼', t: 'Get a Better Job', d: 'Higher-paying design roles' },
                { e: '🏢', t: 'Own Design Firm', d: 'Freelance & studio projects' },
              ].map(({ e, t, d }) => (
                <div key={t} className="flex items-start gap-4 rounded-2xl border-2 border-[#fde047] bg-white p-5">
                  <span className="text-[26px] leading-none" aria-hidden>{e}</span>
                  <div>
                    <h3 className="text-[17px] font-bold text-ink">{t}</h3>
                    <p className="mt-0.5 text-[14.5px] text-ink/60">{d}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-start gap-4 rounded-2xl border-2 border-[#fdba74] bg-[#fff6ec] p-5">
              <span className="text-[26px] leading-none" aria-hidden>🎨</span>
              <div>
                <h3 className="text-[17px] font-bold text-ink">3 Interior Design Freelance Projects</h3>
                <p className="mt-1 text-[14.5px] text-ink/60">Freelance paid projects to every student to gather real experience</p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <span className="rounded-full bg-[#f97316] px-4 py-1.5 text-[15px] font-bold text-white">Worth $200</span>
                  <span className="flex items-center gap-1.5 text-[13.5px] font-semibold text-emerald-700">
                    <ShieldCheck size={16} className="shrink-0" /> Certificate on Completion
                  </span>
                </div>
              </div>
            </div>

            {/* the main reason people join: highlighted */}
            <div className="relative rounded-2xl border-2 border-ink bg-ink px-5 pb-6 pt-7 text-center text-ivory shadow-[4px_4px_0_#f15a22]">
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-ink bg-gold-light px-3 py-0.5 text-[11px] font-black uppercase tracking-wider text-ink">
                ⭐ #1 reason people join us
              </span>
              <p className="text-balance font-heading text-[24px] leading-[1.15] sm:text-[30px]">
                What you pay us, <span className="text-gold-light">we give you back in 30 days</span> in freelance projects
              </p>
              <p className="text-pretty mx-auto mt-3 max-w-lg text-[15.5px] leading-relaxed text-ivory/75">
                These projects build your <strong className="font-bold text-ivory">connections</strong> and <strong className="font-bold text-ivory">references</strong> in the industry. Most people join us for this reason.
              </p>
            </div>
          </div>
        </section>

        {/* ═══ 1b. EXAMPLE RENDERS ═══ */}
        <InteriorsShowcase />

        {/* ═══ 4. ALL 12 COURSES ═══ */}
        <section className="overflow-hidden border-y border-sand bg-white py-14">
          <div className="px-5">
            <SectionTitle title={<>12 Courses + AI <span className="text-clay">at one price</span></>} />
          </div>
          <div className="edge-fade flex flex-col gap-3">
            {[COURSES.slice(0, 6), COURSES.slice(6, 12)].map((row, r) => (
              <div key={r} className={`${r ? 'animate-scroll-right' : 'animate-scroll-left'} gap-3 hover:pause`}>
                {[...row, ...row].map((course, i) => (
                  <div key={`${r}-${course.id}-${i}`} className="flex w-[210px] shrink-0 items-center gap-3 rounded-2xl border border-sand bg-ivory p-2 pr-3">
                    <img src={course.imageUrl} alt="" loading="lazy" decoding="async" className="size-14 shrink-0 rounded-xl bg-sand object-cover" />
                    <div className="min-w-0 text-left">
                      <p className="truncate text-[14px] font-semibold text-ink">{course.title}</p>
                      <p className="truncate text-[12px] text-ink/50">{course.software}</p>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div className="mt-6 flex justify-center px-5">
            <button type="button" onClick={() => setShowTopics(true)} className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-white px-6 py-3 text-[15px] font-bold text-ink shadow-[3px_3px_0_#17110d] active:translate-y-0.5 active:shadow-none">
              <BookOpen size={18} className="text-clay" /> See topics
            </button>
          </div>
          <p className="mt-4 flex items-center justify-center gap-2 text-[13px] font-medium text-ink/60">
            <Award size={16} className="text-gold" /> Certificate included with every course
          </p>
        </section>

        {/* ═══ 2. MONEY: LOCAL VS GLOBAL (light, simple) ═══ */}
        <section className="bg-sand/60 px-5 py-14">
          <div className="mx-auto max-w-xl">
            <SectionTitle title={<>You can earn <span className="text-clay">per design</span></>} />

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border-2 border-ink bg-white p-4 shadow-[3px_3px_0_#17110d]">
                <p className="flex items-center gap-1.5 text-[13px] font-bold text-ink/70"><Home size={15} /> Local client</p>
                <p className="mt-2 font-heading text-[clamp(16px,5vw,21px)] leading-tight text-ink">
                  {country.earningRange.split('–').map((v, i, a) => <span key={i} className="whitespace-nowrap">{v}{i < a.length - 1 ? '–' : ''}<wbr /></span>)}
                </p>
                <p className="mt-1 text-[13px] text-ink/60">per design</p>
              </div>
              <div className="relative rounded-2xl border-2 border-ink bg-clay p-4 text-white shadow-[3px_3px_0_#17110d]">
                <span className="absolute -top-3 right-3 rounded-full border-2 border-ink bg-white px-2 py-0.5 text-[11px] font-black uppercase text-ink">Better pay</span>
                <p className="flex items-center gap-1.5 text-[13px] font-bold"><Globe size={15} /> Global client</p>
                <p className="mt-2 whitespace-nowrap font-heading text-[clamp(20px,6.5vw,28px)] leading-none">{GLOBAL_RATE}</p>
                <p className="mt-1 text-[13px] text-white/90">per design</p>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-white p-4 text-center ring-1 ring-ink/10">
              <p className="text-[15px] text-ink/70">Course price: <strong className="whitespace-nowrap font-heading text-ink">{country.formattedPrice}</strong> one time</p>
              <p className="mt-1 text-[16px] font-bold text-ink">One overseas job can pay it back.</p>
            </div>

            <ul className="mt-6 space-y-3">
              {[
                'Clients abroad pay more for the same work',
                'We show you where to find them and how to pitch',
                '3 paid projects to build your portfolio first',
              ].map((t) => (
                <li key={t} className="flex items-start gap-3 text-[16px] font-semibold leading-snug text-ink">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-forest text-white"><Check size={15} strokeWidth={3} /></span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ═══ 5. WHY AVADA (bento, layout adapted from 21st.dev bento grids) ═══ */}
        <section className="mx-auto max-w-5xl px-5 py-16">
          <SectionTitle kicker="More than videos" title={<>Why 50,000+ students <em className="not-italic text-clay">choose Avada</em></>} />
          <div className="grid gap-3 md:grid-cols-3">
            <div className="overflow-hidden rounded-[24px] bg-ink text-ivory md:col-span-2">
              <LightImage webp="/web/student1.webp" src="/student1.jpg" width={800} height={450} alt="Messages from Avada students" loading="lazy" decoding="async" className="block h-auto w-full" />
              <div className="p-5">
                <Briefcase size={20} className="text-gold-light" />
                <h3 className="mt-3 font-heading text-[22px] leading-snug">3 paid freelance projects</h3>
                <p className="text-pretty mt-1.5 text-[14.5px] leading-relaxed text-ivory/65">Real client work worth $300 when you finish. You earn, build confidence and fill your portfolio at the same time.</p>
              </div>
            </div>
            <div className="rounded-[24px] border border-sand bg-white p-5">
              <span className="flex size-10 items-center justify-center rounded-xl bg-gold-pale text-gold"><Laptop size={20} /></span>
              <h3 className="mt-4 font-heading text-[21px] leading-snug">Free software + setup help</h3>
              <p className="text-pretty mt-1.5 text-[14.5px] leading-relaxed text-ink/60">No need to pay for expensive licences. We share the free and student versions and help you install them.</p>
            </div>
            <div className="rounded-[24px] border border-sand bg-white p-5">
              <span className="flex size-10 items-center justify-center rounded-xl bg-forest-light text-forest"><Users size={20} /></span>
              <h3 className="mt-4 font-heading text-[21px] leading-snug">A community near you</h3>
              <p className="text-pretty mt-1.5 text-[14.5px] leading-relaxed text-ink/60">Meet architects, interior designers and studio owners in {country.topCities}. Share work and get referrals.</p>
            </div>
            <div className="overflow-hidden rounded-[24px] border border-sand bg-white md:col-span-2">
              <LightImage webp="/web/student2.webp" src="/student2.jpg" width={800} height={168} alt="Avada students in a live class" loading="lazy" decoding="async" className="block h-auto w-full" />
              <div className="flex items-center gap-3 p-5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-clay-light text-clay"><MessageCircle size={20} /></span>
                <p className="text-[14.5px] leading-relaxed text-ink/70"><strong className="font-semibold text-ink">Never learn alone.</strong> Live classes and 24/7 WhatsApp help whenever you get stuck.</p>
              </div>
            </div>
          </div>
        </section>

        {/* ═══ 2b. BEFORE / AFTER SLIDER ═══ */}
        <section className="px-5 py-14">
          <SectionTitle kicker="Before & after" title={<>From bare walls <span className="text-clay">to paid design</span></>} sub="Unfinished rooms turned into spaces clients pay for. Drag to see the change." />
          <Suspense fallback={<div className="mx-auto aspect-[4/3] max-w-2xl rounded-xl bg-sand" />}>
            <BeforeAfterSlider />
          </Suspense>
        </section>

        {/* ═══ 3. BANNERS (original images, swipeable) ═══ */}
        <section className="py-14">
          <div className="px-5"><SectionTitle kicker="What you'll build" title={<>Designs clients <em className="not-italic text-clay">pay for</em></>} sub="Homes, offices and villas that win local and overseas clients." /></div>
          <div className="mx-auto flex max-w-3xl flex-col gap-4 px-5">
            {[
              { webp: '/web/banner-hero.webp', src: '/banner-hero.jpg', alt: 'Learn to design homes, offices and villas. Build skills, design spaces, start earning.' },
              { webp: '/web/banner-global-clients.webp', src: '/banner-global-clients.jpg', alt: 'Design for clients from the US, UK and Europe. We teach you how to get those clients.' },
            ].map((b, i) => (
              <button key={b.src} type="button" onClick={openPaymentModal} aria-label="Get all courses" className="block w-full overflow-hidden rounded-[18px] border-2 border-ink shadow-[4px_4px_0_#17110d]">
                <LightImage webp={b.webp} src={b.src} width={800} height={450} alt={b.alt} className="block h-auto w-full" loading={i ? 'lazy' : 'eager'} decoding="async" />
              </button>
            ))}
          </div>
        </section>

        {/* ═══ 3b. JOBS YOU CAN DO ═══ */}
        <section className="mx-auto max-w-5xl px-5 pb-16">
          <SectionTitle kicker="Your new income streams" title={<>6 ways to get paid <em className="not-italic text-clay">with these skills</em></>} sub="Pick one, or do them all. Each one has clients at home and abroad." />
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { Icon: Sparkles, t: '3D render artist', who: 'Architects, builders and homeowners', d: 'Turn plans into photo-real images and walkthroughs they use to sell and approve projects.', global: true },
              { Icon: Home, t: 'Interior designer', who: 'Homeowners and Airbnb hosts', d: 'Design living rooms, bedrooms and kitchens, then show the finished space before anything is bought.', global: true },
              { Icon: Landmark, t: 'Real-estate marketing renders', who: 'Property developers and agents', d: 'Sell off-plan houses and estates with renders that make buyers commit early.', global: true },
              { Icon: Ruler, t: 'Architectural drafter', who: 'Architecture and construction firms', d: 'Draw clean AutoCAD and Revit plans that firms need every single week.', global: false },
              { Icon: Building2, t: 'Remote visualiser for studios', who: 'Design studios in the US, UK and Europe', d: 'Join overseas teams remotely and get paid monthly in foreign currency.', global: true },
              { Icon: TrendingUp, t: 'AI concept designer', who: 'Clients who want ideas fast', d: 'Use AI to produce dozens of design concepts in minutes, then polish the winner.', global: true },
            ].map(({ Icon, t, who, d, global }) => (
              <div key={t} className="flex gap-3.5 rounded-2xl border-2 border-ink bg-white p-4 text-left shadow-[4px_4px_0_#17110d]">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-clay text-white"><Icon size={21} /></span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <h3 className="font-heading text-[18px] leading-tight text-ink">{t}</h3>
                    {global && <span className="rounded-full bg-forest-light px-2 py-0.5 text-[10.5px] font-bold text-forest">🌍 Global clients</span>}
                  </div>
                  <p className="mt-1 text-[12.5px] font-semibold text-clay">{who}</p>
                  <p className="text-pretty mt-1 text-[14px] leading-relaxed text-ink/65">{d}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ═══ 3c. ROAD TO YOUR FIRST DOLLAR ═══ */}
        <section className="relative overflow-hidden bg-clay px-5 py-16 text-white">
          <div className="mudcloth-dark pointer-events-none absolute inset-0 opacity-25 mix-blend-multiply" />
          <div className="relative mx-auto max-w-xl">
            <div className="mx-auto mb-8 max-w-xl text-center">
              <p className="mb-1 font-script text-[26px] leading-none text-ink">Your roadmap</p>
              <h2 className="text-balance font-heading text-[30px] leading-[1.08] sm:text-[40px]">From beginner to your first dollar</h2>
            </div>
            <ol className="space-y-3">
              {[
                { when: 'Days 1–15', t: 'Learn the tools', d: 'AutoCAD, SketchUp, V-Ray, Lumion, D5 and AI, step by step. No experience needed.' },
                { when: 'Days 15–30', t: 'Build a portfolio that sells', d: 'Finish your 3 paid projects. Now you have real work, real money and proof.' },
                { when: 'Month 2', t: 'Land local clients', d: `Charge ${country.earningRange} per design in ${country.topCities}.` },
                { when: 'Month 3+', t: 'Go global', d: `Pitch clients in the US, UK and Europe at ${GLOBAL_RATE} per design, from your phone and laptop.` },
              ].map((s2, i) => (
                <li key={s2.when} className="flex gap-3.5 rounded-2xl bg-ink p-4 text-left shadow-[4px_4px_0_rgba(23,17,13,0.35)]">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-clay font-heading text-[16px] text-white">{i + 1}</span>
                  <div>
                    <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-gold-light">{s2.when}</p>
                    <p className="mt-0.5 font-heading text-[18px] text-ivory">{s2.t}</p>
                    <p className="text-pretty mt-1 text-[14px] leading-relaxed text-ivory/65">{s2.d}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mx-auto mt-8 max-w-sm">
              <button type="button" onClick={openPaymentModal} className="group flex w-full items-center justify-center gap-2 rounded-[14px] border-2 border-ink bg-white px-5 py-4 text-[16.5px] font-extrabold text-ink shadow-[0_4px_0_#17110d] active:translate-y-[3px] active:shadow-[0_1px_0_#17110d]">
                Start my roadmap today <ArrowRight size={18} strokeWidth={2.75} className="transition-transform group-hover:translate-x-0.5" />
              </button>
              <p className="mt-2.5 text-center text-[13px] font-semibold text-white/85">{country.formattedPrice} once · Ends in <Countdown /></p>
            </div>
          </div>
        </section>

        {/* ═══ 6. HOW IT WORKS + PRICING ═══ */}
        <section className="relative overflow-hidden bg-sand/50 px-5 py-16">
          <div className="mudcloth-light pointer-events-none absolute inset-0 opacity-60" />
          <div className="relative mx-auto max-w-md">
            <SectionTitle kicker="Start in 2 minutes" title={<>Your first step <em className="not-italic text-clay">takes 2 minutes</em></>} />
            <ol className="relative mb-12 space-y-6">
              <span aria-hidden="true" className="absolute bottom-3 left-[15px] top-3 w-px bg-gold/50" />
              {[
                { t: `Pay once in ${country.currencyCode}`, d: 'Enter your name and email, then pay on the secure Selar checkout page.' },
                { t: 'Get your access link instantly', d: 'Every course, texture and model opens right away. Save the link.' },
                { t: 'Learn, then get paid', d: 'Follow the lessons, finish your 3 paid projects, then go after local and global clients.' },
              ].map((s, i) => (
                <li key={s.t} className="relative flex gap-4">
                  <span className="relative z-10 flex size-[30px] shrink-0 items-center justify-center rounded-full bg-ink font-heading text-[15px] text-gold-light ring-4 ring-[#f4ede2]">{i + 1}</span>
                  <div className="pt-0.5 text-left">
                    <p className="font-semibold text-ink">{s.t}</p>
                    <p className="text-pretty mt-0.5 text-[14.5px] leading-relaxed text-ink/60">{s.d}</p>
                  </div>
                </li>
              ))}
            </ol>
            <PricingCard onClick={openPaymentModal} label="Yes, I want to start earning" />
          </div>
        </section>

        {/* ═══ BELOW THE FOLD (loaded separately) ═══ */}
        <Suspense fallback={<div className="py-16" />}>
          <BelowFoldSections openFaqIndex={openFaqIndex} setOpenFaqIndex={setOpenFaqIndex} openPaymentModal={openPaymentModal} />
        </Suspense>
      </main>

      <footer className="relative overflow-hidden bg-ink px-6 pb-28 pt-12 text-center text-ivory/55">
        <Motif className="mx-auto mb-5 text-gold/70" />
        <p className="font-heading text-[22px] text-ivory">Avada <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.28em] text-gold-light">Design</span></p>
        <p className="mt-2 text-[12.5px]">Design education for Africa and the world · © 2026</p>
      </footer>

      {showTopics && (
        <Suspense fallback={null}>
          <CourseTopicsSheet open={showTopics} onClose={() => setShowTopics(false)} />
        </Suspense>
      )}

      {/* ═══ STICKY BUY BAR ═══ */}
      <div className={`fixed inset-x-3 bottom-3 z-[70] transition-[transform,opacity] duration-300 ${showStickyBar ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-[130%] opacity-0'}`}>
        <div className="mx-auto max-w-xl overflow-hidden rounded-2xl border-2 border-ink bg-ink text-ivory shadow-[0_16px_40px_-12px_rgba(23,17,13,0.6)]">
          {/* timer strip */}
          <div className="flex items-center justify-center gap-2 bg-clay px-3 py-1.5 text-white">
            <Clock size={15} strokeWidth={2.75} className="shrink-0" />
            <span className="text-[12.5px] font-bold uppercase tracking-wide">66% off ends in</span>
            <Countdown className="rounded-md bg-ink px-2 py-0.5 font-heading text-[15px] leading-none text-gold-light" />
          </div>
          <div className="flex items-center gap-3 py-2 pl-4 pr-2">
            <div className="min-w-0 leading-tight">
              <p className="whitespace-nowrap font-heading text-[clamp(18px,5.4vw,21px)]">{country.formattedPrice}</p>
              <p className="whitespace-nowrap text-[11.5px] text-ivory/55"><span className="line-through">{country.formattedOriginalPrice}</span></p>
            </div>
            <button type="button" onClick={openPaymentModal} className="btn-buy ml-auto shrink-0 whitespace-nowrap !px-4 !py-3 text-[15px] font-bold">
              Get All Courses <ArrowRight size={16} strokeWidth={2.75} className="ml-0.5 inline" />
            </button>
          </div>
        </div>
      </div>

      {/* ═══ PAYMENT SHEET ═══ */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Checkout">
          <div className="absolute inset-0 bg-ink/70 backdrop-blur-sm" onClick={() => !isLoading && setShowPaymentModal(false)} />
          <div className="sheet-in relative max-h-[94dvh] w-full max-w-md overflow-y-auto rounded-t-[28px] bg-ivory shadow-2xl sm:rounded-[28px]">
            <div className="relative overflow-hidden bg-ink px-6 pb-6 pt-4 text-ivory">
              <div className="mudcloth-dark pointer-events-none absolute inset-0 opacity-30" />
              <div className="relative">
                <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-ivory/25 sm:hidden" />
                <button type="button" aria-label="Close" onClick={() => !isLoading && setShowPaymentModal(false)} className="absolute -top-1 right-0 flex size-9 items-center justify-center rounded-full bg-ivory/10 text-ivory">
                  <X size={18} />
                </button>
                <p className="text-[11.5px] font-semibold uppercase tracking-[0.2em] text-gold-light">Complete bundle · {country.flag}</p>
                <p className="mt-1.5 font-heading text-[24px]">All {COURSES.length} courses</p>
                <ul className="mt-2.5 flex flex-wrap -space-x-1.5" aria-label="Software you learn">
                  {SOFTWARE_LOGOS.map(({ name, src, tile }) => (
                    <li key={name} title={name} className={`flex size-[30px] items-center justify-center overflow-hidden rounded-full ring-2 ring-ink ${tile ? tile.replace(/ring-\S+/g, '') : 'bg-[#2f3338]'}`}>
                      <img src={src} alt={name} width={30} height={30} loading="lazy" decoding="async" className={tile ? 'size-[60%]' : 'size-full scale-[1.3] object-cover'} />
                    </li>
                  ))}
                </ul>
                <div className="mt-2 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                  <span className="whitespace-nowrap font-heading text-[clamp(30px,9.5vw,38px)] leading-none">{country.formattedPrice}</span>
                  <span className="whitespace-nowrap text-[15px] text-ivory/35 line-through">{country.formattedOriginalPrice}</span>
                  <span className="rounded-full bg-forest px-2 py-0.5 text-[11px] font-bold text-white">Save 66%</span>
                </div>
                <p className="mt-2.5 text-[12.5px] text-ivory/60">Students Week price ends in <Countdown className="font-semibold text-gold-light" /></p>
              </div>
            </div>

            <div className="p-6">
              <div className="space-y-3.5">
                <div>
                  <label htmlFor="pay-name" className="mb-1.5 block text-[13px] font-semibold text-ink/75">Full name</label>
                  <div className="relative">
                    <User size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/35" />
                    <input
                      id="pay-name" type="text" autoComplete="name" placeholder="e.g. Chioma Okafor" value={fullName}
                      onChange={(e) => { setFullName(e.target.value); setFullNameError(false); }}
                      className={`w-full rounded-2xl border bg-white py-3.5 pl-11 pr-4 text-[16px] outline-none transition placeholder:text-ink/30 focus:border-clay focus:ring-4 focus:ring-clay/10 ${fullNameError ? 'border-red-500' : 'border-sand-deep'}`}
                    />
                  </div>
                  {fullNameError && <p className="mt-1.5 text-[12.5px] font-medium text-red-600">Please enter your full name</p>}
                </div>
                <div>
                  <label htmlFor="pay-email" className="mb-1.5 block text-[13px] font-semibold text-ink/75">Email <span className="font-normal text-ink/45">· your access link is sent here</span></label>
                  <div className="relative">
                    <Mail size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/35" />
                    <input
                      id="pay-email" type="email" inputMode="email" autoComplete="email" autoCapitalize="off" placeholder="you@gmail.com" value={email}
                      onChange={(e) => { setEmail(e.target.value); setEmailError(false); }}
                      onKeyDown={(e) => { if (e.key === 'Enter') handlePayment(); }}
                      className={`w-full rounded-2xl border bg-white py-3.5 pl-11 pr-4 text-[16px] outline-none transition placeholder:text-ink/30 focus:border-clay focus:ring-4 focus:ring-clay/10 ${emailError ? 'border-red-500' : 'border-sand-deep'}`}
                    />
                  </div>
                  {emailError && <p className="mt-1.5 text-[12.5px] font-medium text-red-600">Please enter a valid email address</p>}
                </div>
              </div>

              <button type="button" onClick={handlePayment} disabled={isLoading} className="btn-buy mt-5 w-full text-[16.5px] font-semibold disabled:opacity-70">
                {isLoading ? <span className="inline-flex items-center gap-2"><Loader2 className="animate-spin" size={19} /> Opening checkout…</span> : <span className="inline-flex items-center gap-2">Continue to secure payment <ArrowRight size={18} strokeWidth={2.5} /></span>}
              </button>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-[12.5px] text-ink/50">
                <Lock size={13} /> Secure checkout by Selar · Pay in {country.currencyCode}
              </p>

              <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-sand pt-5">
                {['12 premium courses', '3 paid projects', 'Free software links', 'Certificate included', '24/7 WhatsApp help', 'Lifetime access'].map((item) => (
                  <div key={item} className="flex items-center gap-1.5 text-[13px] text-ink/70">
                    <Check size={14} strokeWidth={2.5} className="shrink-0 text-forest" /> {item}
                  </div>
                ))}
              </div>
              <p className="mt-5 flex items-start gap-2 rounded-2xl bg-forest-light px-3.5 py-3 text-[12.5px] leading-snug text-forest">
                <ShieldCheck size={16} className="mt-px shrink-0" /> 7-day money-back guarantee. Not for you? Contact us within 7 days for a full refund.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ═══ PAYMENT SUCCESS OVERLAY ═══ */}
      {paymentSuccess && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/80 p-4 backdrop-blur-md">
          <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[28px] bg-ivory p-8 text-center shadow-2xl">
            <div className="mx-auto mb-6 flex size-20 items-center justify-center rounded-full bg-forest-light">
              <Check size={40} className="text-forest" strokeWidth={3} />
            </div>
            <h2 className="mb-2 font-heading text-3xl text-ink">Payment successful</h2>
            <p className="mb-6 leading-relaxed text-ink/60">
              Your payment of <span className="font-semibold text-ink">{country.formattedPrice}</span> was received. Welcome to Avada!
            </p>
            <div className="mb-6 rounded-2xl border border-sand bg-white p-5 text-left">
              <h3 className="mb-2 font-semibold text-ink">Your course access link</h3>
              <p className="mb-3 text-sm leading-relaxed text-ink/60">
                Open all your courses on Google Drive. <strong>Please bookmark or save this link.</strong>
              </p>
              <a href="https://drive.google.com/drive/folders/1CCyv9u82HiYI8jnyULISfBoGMcbcqd9U?usp=drive_link" target="_blank" rel="noopener noreferrer" className="btn-buy block w-full text-center text-sm font-semibold">
                Access courses on Google Drive
              </a>
            </div>
            <div className="mb-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-sand bg-white p-4 text-left sm:flex-row sm:items-center">
              <div>
                <div className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-ink/40">Receipt number</div>
                <div className="truncate font-mono text-xs text-ink/60">{paymentSuccess}</div>
              </div>
              <a href="https://wa.me/2348185450153" target="_blank" rel="noopener noreferrer" className="font-semibold text-forest">WhatsApp support</a>
            </div>
            <button type="button" onClick={() => setPaymentSuccess(null)} className="w-full rounded-full bg-ink py-4 font-semibold text-ivory">
              Close &amp; start learning
            </button>
          </div>
        </div>
      )}

      <SocialProofToast />
    </div>
  );
};

export default LandingPage;
