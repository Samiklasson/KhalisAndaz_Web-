import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Star } from 'lucide-react';
import { TESTIMONIALS } from '../data/products';

gsap.registerPlugin(ScrollTrigger);

export function TestimonialsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.testimonial-item', {
        y: 22,
        opacity: 0,
        duration: 0.75,
        stagger: 0.14,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="reviews"
      ref={sectionRef}
      className="bg-[#FAF7F0] py-20 md:py-24"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <div className="max-w-xl mb-14">
          <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#875C3B]">
            Reviews
          </p>
          <h2
            className="font-serif font-semibold text-[#1B3022] mt-3 leading-[1.12]"
            style={{ fontSize: 'clamp(2rem, 3.5vw, 3rem)' }}
          >
            What Our Customers Say
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {TESTIMONIALS.map((item) => (
            <figure
              key={item.id}
              className="testimonial-item flex flex-col justify-between pt-6 border-t border-[#DDD0B8]"
            >
              <div>
                <div
                  className="flex items-center gap-1 text-[#C88A2B] mb-5"
                  aria-label={`${item.rating} out of 5 stars`}
                >
                  {Array.from({ length: item.rating }).map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-current" />
                  ))}
                </div>

                <blockquote className="font-serif text-xl text-[#1B3022] leading-relaxed">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
              </div>

              <figcaption className="mt-7">
                <div className="text-sm font-semibold text-[#1B3022]">
                  {item.name}
                </div>
                <div className="mt-0.5 text-xs text-[#875C3B]">
                  {item.city} · {item.productPurchased}
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
