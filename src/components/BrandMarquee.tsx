
"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { brands } from "@/data/portfolio";

gsap.registerPlugin(useGSAP);

export default function BrandMarquee() {
  const container = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.to(".brand-track", {
        xPercent: -50,
        duration: 28,
        ease: "none",
        repeat: -1,
      });
    },
    { scope: container }
  );

  return (
    <section
      ref={container}
      className="overflow-hidden bg-[#f0f1f5] py-16"
    >
      <div className="mb-7 px-6 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-black/40">
          Brands I&apos;ve helped come alive
        </p>
      </div>

      <div className="overflow-hidden">
        <div className="brand-track flex w-max items-center gap-14">
          {[...brands, ...brands].map((brand, index) => (
            <span
              key={`${brand}-${index}`}
              className="font-bodoni whitespace-nowrap text-4xl font-semibold tracking-tight text-[#181818] md:text-6xl"
            >
              {brand}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
