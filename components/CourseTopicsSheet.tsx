import React, { useEffect, useRef } from 'react';
import { X, Check } from 'lucide-react';
import { COURSES } from '../constants';

/** Popup listing each course's main topics. Closes on the X, a tap outside, or Escape. */
export const CourseTopicsSheet: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const closeBtn = useRef<HTMLButtonElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeRef.current(); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    closeBtn.current?.focus();
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-ink/60 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="topics-title"
        onClick={(e) => e.stopPropagation()}
        className="sheet-in flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border-2 border-ink bg-ivory shadow-[0_-10px_40px_rgba(23,17,13,0.35)] sm:rounded-3xl"
      >
        <div className="flex items-center justify-between gap-3 border-b-2 border-ink bg-white px-5 py-4">
          <div>
            <h3 id="topics-title" className="font-heading text-[22px] leading-tight text-ink">What you'll learn</h3>
            <p className="text-[13px] text-ink/55">12 courses and their main topics</p>
          </div>
          <button
            ref={closeBtn}
            type="button"
            onClick={onClose}
            aria-label="Close topics"
            className="flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-clay text-white"
          >
            <X size={22} strokeWidth={2.75} />
          </button>
        </div>

        <ol className="overflow-y-auto overscroll-contain px-5 py-4">
          {COURSES.map((c, i) => (
            <li key={c.id} className="border-b border-sand py-3.5 last:border-0">
              <p className="flex items-baseline gap-2">
                <span className="font-heading text-[15px] text-clay">{String(i + 1).padStart(2, '0')}</span>
                <span className="text-[16px] font-bold text-ink">{c.title}</span>
              </p>
              <p className="mt-0.5 pl-7 text-[13.5px] text-ink/60">{c.description}</p>
              <ul className="mt-2 space-y-1 pl-7">
                {c.learningPoints.map((t) => (
                  <li key={t} className="flex items-start gap-2 text-[14px] leading-snug text-ink/80">
                    <Check size={15} strokeWidth={3} className="mt-0.5 shrink-0 text-forest" /> {t}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>

        <div className="border-t-2 border-ink bg-white px-5 py-3">
          <button type="button" onClick={onClose} className="w-full rounded-full border-2 border-ink bg-ink py-3 text-[15px] font-semibold text-ivory">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default CourseTopicsSheet;
