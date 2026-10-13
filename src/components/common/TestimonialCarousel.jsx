import React, { useState } from 'react';
import { testimonials } from '../../data/mockData';
import { SurfaceCard } from '../ui/SurfaceCard';

export const TestimonialCarousel = () => {
  const [index, setIndex] = useState(0);
  const count = testimonials.length;
  const item = testimonials[index];

  const show = (nextIndex) => {
    setIndex((nextIndex + count) % count);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      show(index - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      show(index + 1);
    }
  };

  return (
    <SurfaceCard
      as="section"
      className="lg:col-span-7 p-6 sm:p-8 relative flex flex-col"
      aria-roledescription="carousel"
      aria-label="Client comments"
      onKeyDown={handleKeyDown}
    >
      <span
        className="material-symbols-outlined text-5xl text-[#dae2fd] absolute top-5 right-5 pointer-events-none select-none"
        aria-hidden="true"
      >
        format_quote
      </span>

      <blockquote className="relative z-10 m-0 min-h-[19rem] sm:min-h-[11.5rem] pr-14">
        <p
          className="text-sm sm:text-base text-[#131b2e] italic leading-relaxed font-medium"
          aria-live="polite"
          aria-atomic="true"
        >
          “{item.quote}”
        </p>
      </blockquote>

      <div className="relative z-10 mt-6 flex items-center gap-4 min-h-[4.75rem]">
        <div
          className="w-12 h-12 rounded-full bg-[#00288e] text-white font-bold flex items-center justify-center text-sm shrink-0"
          aria-hidden="true"
        >
          {item.initials}
        </div>
        <div className="min-w-0">
          <div className="font-bold text-base text-[#131b2e]">{item.name}</div>
          <div className="text-xs text-[#565e74]">{item.role}</div>
          <div className="text-[11px] text-[#757785]">{item.location}</div>
        </div>
      </div>

      <div className="relative z-10 mt-6 pt-4 border-t border-[#eeedf7] flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => show(index - 1)}
            className="w-9 h-9 rounded-lg border border-[#e3e1eb] text-[#00288e] inline-flex items-center justify-center hover:border-[#00288e] hover:bg-[#f4f2fc]"
            aria-label="Previous comment"
          >
            <span className="material-symbols-outlined icon-action" aria-hidden="true">chevron_left</span>
          </button>
          <button
            type="button"
            onClick={() => show(index + 1)}
            className="w-9 h-9 rounded-lg border border-[#e3e1eb] text-[#00288e] inline-flex items-center justify-center hover:border-[#00288e] hover:bg-[#f4f2fc]"
            aria-label="Next comment"
          >
            <span className="material-symbols-outlined icon-action" aria-hidden="true">chevron_right</span>
          </button>
          <span className="text-xs font-semibold text-[#565e74] tabular-nums pl-1" aria-hidden="true">
            {index + 1} / {count}
          </span>
        </div>

        <div className="flex items-center" role="group" aria-label="Comment position">
          {testimonials.map((testimonial, dotIndex) => {
            const active = dotIndex === index;
            return (
              <button
                key={testimonial.id}
                type="button"
                onClick={() => show(dotIndex)}
                className="w-6 h-6 inline-flex items-center justify-center rounded-full"
                aria-label={`Show comment ${dotIndex + 1} of ${count}, ${testimonial.name}`}
                aria-current={active ? 'true' : undefined}
              >
                <span
                  className={`block rounded-full ${active ? 'w-5 h-2 bg-[#00288e]' : 'w-2 h-2 bg-[#c4c5d5]'}`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </SurfaceCard>
  );
};
