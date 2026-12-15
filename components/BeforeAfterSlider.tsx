import React, { useCallback, useRef, useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';

/**
 * Drag-to-compare before/after slider.
 * Images: /public/web/before-after/{id}-before.webp and {id}-after.webp (960x720, same camera).
 * They are AI-made design examples (local ComfyUI), so the caption says so: never present them as real students.
 */
const ROOMS = [
  { id: 'living', label: 'Living room', place: 'Lagos apartment' },
  { id: 'bedroom', label: 'Bedroom', place: 'Abuja home' },
  { id: 'office', label: 'Office', place: 'Port Harcourt shop space' },
] as const;

const img = (id: string, kind: 'before' | 'after') => `/web/before-after/${id}-${kind}.webp`;

export const BeforeAfterSlider: React.FC = () => {
  const [room, setRoom] = useState<(typeof ROOMS)[number]['id']>('living');
  const [pos, setPos] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const moveTo = useCallback((clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  }, []);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); setPos((p) => Math.max(0, p - 5)); }
    if (e.key === 'ArrowRight') { e.preventDefault(); setPos((p) => Math.min(100, p + 5)); }
  };

  const current = ROOMS.find((r) => r.id === room)!;

  return (
    <div className="mx-auto max-w-2xl">
      {/* room tabs */}
      <div className="mb-5 flex justify-center gap-2" role="tablist" aria-label="Choose a room">
        {ROOMS.map((r) => (
          <button
            key={r.id}
            type="button"
            role="tab"
            aria-selected={room === r.id}
            onClick={() => { setRoom(r.id); setPos(50); }}
            className={`rounded-full border-2 border-ink px-3.5 py-1.5 text-[13.5px] font-bold transition-colors ${room === r.id ? 'bg-ink text-ivory' : 'bg-white text-ink'}`}
          >
            {r.label}
          </button>
        ))}
      </div>

      {/* taped photo frame */}
      <div className="relative -rotate-1 rounded-xl bg-white p-2.5 shadow-[0_18px_40px_-18px_rgba(23,17,13,0.45)] ring-1 ring-ink/5">
        <span aria-hidden className="absolute -top-3 left-6 z-10 h-6 w-20 -rotate-6 bg-sand-deep/70" />
        <span aria-hidden className="absolute -top-3 right-6 z-10 h-6 w-20 rotate-6 bg-sand-deep/70" />

        <div
          ref={box}
          className="relative aspect-[4/3] select-none overflow-hidden rounded-lg bg-sand"
          style={{ touchAction: 'pan-y' }}
          onPointerDown={(e) => { dragging.current = true; (e.target as HTMLElement).setPointerCapture?.(e.pointerId); moveTo(e.clientX); }}
          onPointerMove={(e) => { if (dragging.current) moveTo(e.clientX); }}
          onPointerUp={() => { dragging.current = false; }}
          onPointerCancel={() => { dragging.current = false; }}
        >
          <img src={img(room, 'before')} alt={`${current.label} before: unfinished`} loading="lazy" decoding="async" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
          <img
            src={img(room, 'after')}
            alt={`${current.label} after: finished design`}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover"
            style={{ clipPath: `inset(0 0 0 ${pos}%)` }}
          />

          <span className="absolute left-3 top-3 rounded-lg bg-white px-2.5 py-1 font-script text-[20px] leading-none text-ink shadow">Before</span>
          <span className="absolute right-3 top-3 rounded-lg bg-clay px-2.5 py-1 font-script text-[20px] leading-none text-white shadow">After</span>

          {/* divider + handle */}
          <div className="pointer-events-none absolute inset-y-0 w-[3px] -translate-x-1/2 bg-white shadow-[0_0_8px_rgba(0,0,0,0.35)]" style={{ left: `${pos}%` }} />
          <div
            role="slider"
            tabIndex={0}
            aria-label="Drag to compare before and after"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(pos)}
            onKeyDown={onKey}
            className="absolute top-[82%] flex size-14 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full border-[3px] border-white bg-clay text-white shadow-[0_6px_16px_rgba(0,0,0,0.35)] focus:outline-none focus-visible:ring-4 focus-visible:ring-ink/40"
            style={{ left: `${pos}%` }}
          >
            <ArrowLeftRight size={22} strokeWidth={2.5} />
          </div>
        </div>
      </div>

      <p className="mt-4 text-center font-script text-[22px] text-ink/70">← drag the circle →</p>
      <p className="mt-1 text-center text-[12.5px] text-ink/50">
        {current.label}, {current.place}. Design example made with AI tools, the kind of makeover you'll learn to create.
      </p>
    </div>
  );
};

export default BeforeAfterSlider;
