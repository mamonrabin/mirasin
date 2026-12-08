"use client";

import { useRef } from "react";
import type { PointerEvent } from "react";

import gsap from "gsap";
import { useGSAP } from "@gsap/react";

import HeroPortrait from "@/components/alloy/HeroPortrait";

gsap.registerPlugin(useGSAP);

const services = [
  "Product interfaces",
  "AI agents & copilots",
  "Brand systems",
  "Research & prototyping",
];

type ParallaxItem = {
  depth: number;
  x: (value: number) => void;
  y: (value: number) => void;
};

export default function Page() {
  const pageRef = useRef<HTMLElement>(null);
  const parallaxSetters = useRef<ParallaxItem[]>([]);

  useGSAP(
    () => {
      // ENTRANCE ANIMATION
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
      });

      tl.from(".alloy-nav", {
        y: -35,
        opacity: 0,
        duration: 0.9,
      })
        .from(
          ".alloy-title",
          {
            y: 120,
            opacity: 0,
            scale: 0.9,
            duration: 1.3,
          },
          "-=0.5",
        )
        .from(
          ".alloy-left",
          {
            x: -50,
            opacity: 0,
            duration: 1,
          },
          "-=0.7",
        )
        .from(
          ".alloy-service",
          {
            x: 50,
            opacity: 0,
            stagger: 0.12,
            duration: 0.8,
          },
          "-=0.8",
        )
        .from(
          ".alloy-footer",
          {
            y: 30,
            opacity: 0,
            duration: 0.8,
          },
          "-=0.5",
        );

      // MOUSE PARALLAX SETUP
      const elements =
        pageRef.current?.querySelectorAll<HTMLElement>("[data-parallax]");

      if (!elements) return;

      parallaxSetters.current = Array.from(elements).map((element) => ({
        depth: Number(element.dataset.parallax || 1),

        x: gsap.quickTo(element, "--parallax-x", {
          duration: 0.7,
          ease: "power3.out",
        }),

        y: gsap.quickTo(element, "--parallax-y", {
          duration: 0.7,
          ease: "power3.out",
        }),
      }));
    },
    { scope: pageRef },
  );

  // MOUSE MOVE
  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch") return;

    const rect = e.currentTarget.getBoundingClientRect();

    const x = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);

    const y = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);

    parallaxSetters.current.forEach((item) => {
      item.x(x * item.depth * 24);
      item.y(y * item.depth * 16);
    });
  };

  // RESET POSITION
  const handlePointerLeave = () => {
    parallaxSetters.current.forEach((item) => {
      item.x(0);
      item.y(0);
    });
  };

  return (
    <main
      ref={pageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative h-screen min-h-[650px] w-full overflow-hidden bg-[#ff4b0b] text-[#20130e]"
    >
      {/* BACKGROUND */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#ff5b16] via-[#ff4b0b] to-[#ed3900]" />

      {/* NAVBAR */}
      <nav className="alloy-nav relative z-50 flex justify-between px-10 pt-7">
        <div className="flex items-center gap-10">
          <h2 className="text-2xl font-bold tracking-[-2px]">
            Titas<sup className="text-xs">®</sup>
          </h2>

          <div className="hidden gap-8 text-sm md:flex">
            <a href="#studio">Studio</a>
            <a href="#projects">Projects</a>
            <a href="#process">Process</a>
            <a href="#journal">Journal</a>
          </div>
        </div>

        <button className="rounded-full bg-[#fff5e9] px-5 py-3 text-sm">
          <span className="mr-2 text-green-500">●</span>
          Book a call
        </button>
      </nav>

      {/* HUGE TITLE */}
      <div
        data-parallax="-0.55"
        className="parallax-motion absolute left-0 top-[13%] z-10 w-full overflow-hidden"
      >
        <h1 className="alloy-title whitespace-nowrap text-center text-[25vw] font-semibold leading-[0.85] tracking-[-0.09em] text-[#ffe0c7]">
          ALLOY
        </h1>
      </div>

      {/* PORTRAIT */}
      <HeroPortrait />

      {/* LEFT CONTENT */}
      <section className="alloy-left absolute bottom-[12%] left-10 z-30 w-[350px]">
        <div data-parallax="0.4" className="parallax-motion">
          <p className="mb-4 text-xs">(01) — The studio</p>

          <h2 className="text-[38px] leading-[1.05] tracking-[-1.8px]">
            We make AI feel human.
          </h2>

          <p className="mt-4 text-sm leading-relaxed text-[#71321d]">
            Interfaces, agents and brand systems for teams building with AI.
            Designed by people, tuned like machines.
          </p>

          <div className="mt-6 flex items-center gap-5">
            <button className="rounded-full bg-[#21130f] px-6 py-3 text-sm text-white transition hover:scale-105">
              Start a project →
            </button>

            <a href="#process" className="border-b border-black text-sm">
              Our process
            </a>
          </div>
        </div>
      </section>

      {/* RIGHT SERVICES */}
      <section className="absolute right-10 top-1/2 z-30 hidden w-[250px] -translate-y-1/2 md:block">
        <div data-parallax="-0.4" className="parallax-motion">
          {services.map((service, i) => (
            <div
              key={service}
              className="alloy-service group flex cursor-pointer gap-4 border-t border-[#8e351d]/30 py-3 text-sm transition hover:pl-2"
            >
              <span className="text-[#8e351d]">0{i + 1}</span>

              <span className="transition group-hover:text-[#ffe0c7]">
                {service}
              </span>
            </div>
          ))}

          <div className="border-t border-[#8e351d]/30" />
        </div>
      </section>

      {/* FOOTER */}
      <footer className="alloy-footer text-white absolute bottom-0 left-10 right-10 z-40 border-t border-[#ffe0c7]/50 py-4">
        <div
          data-parallax="0.2"
          className="parallax-motion flex justify-between text-xs"
        >
          <p>Est. 2019 · Lisbon & remote</p>

          <p className="hidden md:block">◯ Brush her face to reveal</p>

          <p>
            <span className="mr-2 text-green-500">●</span>
            Booking projects for Q1 2027
          </p>
        </div>
      </footer>
    </main>
  );
}
